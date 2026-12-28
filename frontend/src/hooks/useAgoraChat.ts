import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildComposerTurn,
  buildDailyPropositionTurn,
  FLAGSHIP_FREE_WILL_THREAD,
} from '../data/conceptGlossary';
import type {
  ChatDepthId,
  ChatSession,
  ChatSessionKind,
  LlmPublicConfig,
  SocraticTurn,
  WeekModule,
} from '../types/atlas';
import { parseSocraticStream } from '../utils/socraticParser';

export const SAMPLE_SESSION_ID = 'sample-free-will';

export function isCurriculumSession(session: ChatSession): boolean {
  if (session.kind === 'curriculum') return true;
  if (session.kind === 'free') return false;
  if (session.id.startsWith('curriculum-')) return true;
  return Boolean(session.weekId) && /^W\d{2}\s*[·\-]/.test(session.title);
}

export function curriculumSessionIdForWeek(weekId: string): string {
  return `curriculum-${weekId}`;
}

export interface SendMessageOptions {
  readonly targetSessionId?: string;
  readonly kind?: ChatSessionKind;
  readonly forceNewFree?: boolean;
  readonly newSessionTitle?: string;
  readonly weekId?: string;
  readonly chapterContext?: string;
  readonly forceDepth?: ChatDepthId;
}

export interface AgoraChatState {
  readonly sessions: readonly ChatSession[];
  readonly freeSessions: readonly ChatSession[];
  readonly activeFreeSessions: readonly ChatSession[];
  readonly archivedFreeSessions: readonly ChatSession[];
  readonly curriculumSessions: readonly ChatSession[];
  readonly curriculumSessionsByWeek: Readonly<Record<string, ChatSession>>;
  readonly activeSessionId: string | null;
  readonly activeSession: ChatSession | null;
  readonly depth: ChatDepthId;
  readonly isStreaming: boolean;
  readonly activeTerm: string | null;
  readonly setDepth: (depth: ChatDepthId) => void;
  readonly selectSession: (sessionId: string) => void;
  readonly startNewChat: () => void;
  readonly deleteSession: (sessionId: string) => void;
  readonly renameSession: (sessionId: string, newTitle: string) => void;
  readonly archiveSession: (sessionId: string) => void;
  readonly unarchiveSession: (sessionId: string) => void;
  readonly openCurriculumWeek: (week: WeekModule) => Promise<void>;
  readonly resetCurriculumWeek: (weekId: string) => void;
  readonly openConceptTerm: (term: string) => void;
  readonly closeConceptSidebar: () => void;
  readonly sendMessage: (question: string, opts?: SendMessageOptions) => Promise<string | null>;
  readonly stopStreaming: () => void;
}

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildSampleSession(): ChatSession {
  const base = FLAGSHIP_FREE_WILL_THREAD.initialTurns[0];
  return {
    id: SAMPLE_SESSION_ID,
    kind: 'free',
    title: '示例：自由意志与决定论',
    depth: 'beginner',
    updatedAt: '精选导读示例',
    turns: [
      {
        ...base,
        modeLabel: '精选示例 · 可点击正文高亮术语',
        followUps: [
          '如果性格也是因果决定的，相容论还成立吗？',
          '对比硬决定论、相容论和自由意志主义',
          '神经科学和算法推荐会怎么改写道德责任？',
        ],
      },
    ],
  };
}

function normalizePersistedSessions(raw: readonly ChatSession[]): readonly ChatSession[] {
  const freeList: ChatSession[] = [];
  const curriculumByWeek = new Map<string, ChatSession>();

  for (const s of raw) {
    if (isCurriculumSession(s) && s.weekId) {
      const canonicalId = curriculumSessionIdForWeek(s.weekId);
      const normalized: ChatSession = {
        ...s,
        id: canonicalId,
        kind: 'curriculum',
      };
      const prev = curriculumByWeek.get(s.weekId);
      if (!prev || normalized.turns.length >= prev.turns.length) {
        curriculumByWeek.set(s.weekId, normalized);
      }
    } else {
      freeList.push({
        ...s,
        kind: 'free',
      });
    }
  }

  return [...freeList, ...Array.from(curriculumByWeek.values())];
}

function turnToAssistantText(t: SocraticTurn): string {
  if (t.rawMarkdown) return t.rawMarkdown;
  const parts: string[] = [];
  if (t.coreIntuition) parts.push(`【核心直觉】${t.coreIntuition}`);
  if (t.paragraphs.length) parts.push(t.paragraphs.join('\n\n'));
  if (t.quote) parts.push(`【原典参考】“${t.quote.text}” —— ${t.quote.source}`);
  return parts.join('\n\n');
}

function buildOfflineFallbackTurn(
  question: string,
  turnIndex: number,
  depth: ChatDepthId,
  weekContext?: WeekModule,
): SocraticTurn {
  if (weekContext) {
    const dp = weekContext.dailyPropositions[0];
    const th = weekContext.thinkers.find((x) => x.id === dp.thinkerId) ?? weekContext.thinkers[0];
    const built = buildDailyPropositionTurn(weekContext, dp, th);
    return {
      ...built,
      id: `off-${Date.now()}`,
      turnIndex,
      modeLabel: `${weekContext.id} · 离线入门导读`,
      userQuestion: question,
      isOfflineDemo: true,
      followUps: [
        `用更通俗的生活例子解释「${th.name}」的核心观点`,
        `历史上谁最强烈地反对「${th.name}」？`,
        '这一章的思想怎么看今天的现实问题？',
      ],
    };
  }

  if (question.includes('自由意志')) {
    const fw = FLAGSHIP_FREE_WILL_THREAD.initialTurns[0];
    return {
      ...fw,
      id: `off-${Date.now()}`,
      turnIndex,
      userQuestion: question,
      modeLabel: `${depth === 'beginner' ? '零基础导读' : '深入思辨'} · 离线示例`,
      isOfflineDemo: true,
      followUps: [
        '如果连我的欲望也是基因和环境决定的，我还算自由吗？',
        '量子随机性可以拯救自由意志吗？',
        '如果决定论为真，法律还能惩罚犯罪吗？',
      ],
    };
  }

  if (
    question.includes('越卷越累') ||
    question.includes('更累了') ||
    question.includes('学区房') ||
    question.includes('纳什均衡')
  ) {
    return {
      id: `off-${Date.now()}`,
      turnIndex,
      modeLabel: `${depth === 'beginner' ? '零基础导读' : '深入思辨'} · 离线示例`,
      logicNodeTitle: '为什么个体理性导致集体更累',
      logicNodeKind: 'thesis',
      userQuestion: question,
      coreIntuition:
        '当资源按“相对排名”而不是“绝对产出”分配时，每个人出于理性的多努力一点，最终会把所有人一起锁进更累却没更富有的纳什均衡。',
      paragraphs: [
        '想象一场露天音乐会：大家原本坐着都能看清舞台。突然第一排有人为了看得更清楚站了起来，后面的人为了不被挡住也只能跟着站起来——最后全场人都站着，腿酸了一倍，视野却一点没变好。经济学把学区房、名校学历这类靠“排在别人前面”才值钱的东西称为位置商品。',
        '更关键的是，这并不是因为大家“太愚蠢”，恰恰是因为每个个体都在做对自己最理性的防卫选择：如果你一个人先坐下，你就会彻底看不见。博弈论把这种“谁单方面退让谁吃亏、所以大家都被卡在糟糕结果里”的状态叫做纳什均衡。',
      ],
      quote: {
        text: '当所有人都踮起脚尖时，没有一个人能看得更远。',
        source: '弗雷德·赫希，《增长的社会极限》，1976',
      },
      counterPerspectives: [
        {
          title: '竞争也可能是进步的引擎',
          body: '市场派经济学家会提醒：并非所有竞争都是零和内卷。如果竞争发生在能把蛋糕做大的技术创新上（如芯片或医药研发），个体追逐优势反而会提升全社会福利；只有把精力耗在纯排名筛选上，才构成内耗。',
        },
      ],
      followUps: [
        '怎么用制度设计打破这种“内卷均衡”？',
        '为什么靠个人自觉很难退出内卷？',
        '交易成本和搭便车困境在这里扮演什么角色？',
      ],
      isOfflineDemo: true,
    };
  }

  if (question.includes('太阳明天') || question.includes('休谟')) {
    return {
      id: `off-${Date.now()}`,
      turnIndex,
      modeLabel: `${depth === 'beginner' ? '零基础导读' : '深入思辨'} · 离线示例`,
      logicNodeTitle: '休谟归纳问题：经验为何不是必然证明',
      logicNodeKind: 'thesis',
      userQuestion: question,
      coreIntuition:
        '“过去一直如此”只是历史事实，要推出“明天一定如此”，必须暗中加上一句“自然规律明天不会突变”——而这句话本身无法靠过去证明。',
      paragraphs: [
        '哲学家罗素讲过一个著名的“火鸡故事”：一只火鸡每天早上 9 点都会被农场主准时喂食。它像严谨的科学家一样观察了 364 天，无论晴雨寒暑从未例外，于是得出铁律：“每天 9 点必有美食。”直到第 365 天感恩节早晨 9 点，它等来的不是饲料，而是屠刀。',
        '这就是大卫·休谟在 1748 年提出的归纳问题：我们相信“因果必然”和“明天太阳照常升起”，靠的其实是人类心理上的习惯联想，而不是严密的逻辑证明。后来卡尔·波普尔接过这个难题，提出科学真正的力量不在于“百分百证实”，而在于敢于接受反例检验的可证伪性。',
      ],
      quote: {
        text: '对于一切来自经验的推论，习惯才是人生的伟大指南。',
        source: '大卫·休谟，《人类理解研究》，1748',
      },
      counterPerspectives: [
        {
          title: '康德的先验反击',
          body: '康德不甘心让科学彻底沦为“心理习惯”。他提出：因果律不是我们被动从世界里“归纳”出来的，而是人类理性自带的认识滤镜——没有因果框架，我们连有序的经验本身都无法形成。',
        },
      ],
      followUps: [
        '如果归纳法不能绝对证明，我们为什么还信任现代科学？',
        '波普尔的可证伪性怎么区分科学与占星术？',
        '金融危机和黑天鹅事件和“火鸡故事”有什么关系？',
      ],
      isOfflineDemo: true,
    };
  }

  const generic = buildComposerTurn(
    question,
    depth === 'beginner' ? '概念辨析' : '流派交锋',
    turnIndex,
    question.slice(0, 18),
  );
  return {
    ...generic,
    modeLabel: `${depth === 'beginner' ? '零基础导读' : '深入思辨'} · 离线示例（接入 API 可实时自由作答）`,
    isOfflineDemo: true,
    followUps: [
      '请先帮我用通俗例子解释这个问题的核心',
      '历史上哪位哲学家最擅长拆解这类问题？',
      '这个问题在今天现实生活里有什么具体体现？',
    ],
  };
}

export function useAgoraChat(
  savedSessions: readonly ChatSession[],
  llmConfig: LlmPublicConfig,
  weeks: readonly WeekModule[],
  onPersistSessions: (sessions: readonly ChatSession[]) => Promise<void>,
): AgoraChatState {
  const [sessions, setSessions] = useState<readonly ChatSession[]>(() => {
    const normalized = normalizePersistedSessions(savedSessions);
    const hasFree = normalized.some((s) => !isCurriculumSession(s));
    return hasFree ? normalized : [buildSampleSession(), ...normalized];
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [depth, setDepth] = useState<ChatDepthId>('beginner');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeTerm, setActiveTerm] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const sessionsRef = useRef<readonly ChatSession[]>(sessions);
  const syncedInitRef = useRef(false);

  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  useEffect(() => {
    if (syncedInitRef.current) return;
    if (savedSessions.length > 0) {
      syncedInitRef.current = true;
      const normalized = normalizePersistedSessions(savedSessions);
      const hasFree = normalized.some((s) => !isCurriculumSession(s));
      setSessions(hasFree ? normalized : [buildSampleSession(), ...normalized]);
    }
  }, [savedSessions]);

  const freeSessions = useMemo(
    () => sessions.filter((s) => !isCurriculumSession(s)),
    [sessions],
  );

  const activeFreeSessions = useMemo(
    () => freeSessions.filter((s) => !s.archived),
    [freeSessions],
  );

  const archivedFreeSessions = useMemo(
    () => freeSessions.filter((s) => Boolean(s.archived)),
    [freeSessions],
  );

  const curriculumSessions = useMemo(
    () => sessions.filter((s) => isCurriculumSession(s)),
    [sessions],
  );

  const curriculumSessionsByWeek = useMemo(() => {
    const map: Record<string, ChatSession> = {};
    for (const s of curriculumSessions) {
      if (s.weekId) map[s.weekId] = s;
    }
    return map;
  }, [curriculumSessions]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );

  const commitSessions = useCallback(
    (next: readonly ChatSession[], persist = true) => {
      setSessions(next);
      sessionsRef.current = next;
      if (persist) {
        const cleanToSave = next.map((s) => ({
          ...s,
          turns: s.turns.map((t) => ({ ...t, isStreaming: false })),
        }));
        void onPersistSessions(cleanToSave);
      }
    },
    [onPersistSessions],
  );

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const selectSession = useCallback(
    (sessionId: string) => {
      stopStreaming();
      setActiveSessionId(sessionId);
      setActiveTerm(null);
      const found = sessionsRef.current.find((s) => s.id === sessionId);
      if (found) setDepth(found.depth);
    },
    [stopStreaming],
  );

  const startNewChat = useCallback(() => {
    stopStreaming();
    setActiveSessionId(null);
    setActiveTerm(null);
  }, [stopStreaming]);

  const deleteSession = useCallback(
    (sessionId: string) => {
      stopStreaming();
      const next = sessionsRef.current.filter((s) => s.id !== sessionId);
      commitSessions(next, true);
      if (activeSessionId === sessionId) {
        const nextFree = next.find((s) => !isCurriculumSession(s) && !s.archived);
        setActiveSessionId(nextFree ? nextFree.id : null);
        setActiveTerm(null);
      }
    },
    [activeSessionId, commitSessions, stopStreaming],
  );

  const renameSession = useCallback(
    (sessionId: string, rawTitle: string) => {
      const nextTitle = rawTitle.trim();
      if (!nextTitle) return;
      const next = sessionsRef.current.map((s) =>
        s.id === sessionId ? { ...s, title: nextTitle.slice(0, 48) } : s,
      );
      commitSessions(next, true);
    },
    [commitSessions],
  );

  const archiveSession = useCallback(
    (sessionId: string) => {
      stopStreaming();
      const stamp = nowStamp();
      const next = sessionsRef.current.map((s) =>
        s.id === sessionId ? { ...s, archived: true, archivedAt: stamp } : s,
      );
      commitSessions(next, true);
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setActiveTerm(null);
      }
    },
    [activeSessionId, commitSessions, stopStreaming],
  );

  const unarchiveSession = useCallback(
    (sessionId: string) => {
      const next = sessionsRef.current.map((s) => {
        if (s.id !== sessionId) return s;
        return { ...s, archived: false, archivedAt: undefined };
      });
      commitSessions(next, true);
    },
    [commitSessions],
  );

  const resetCurriculumWeek = useCallback(
    (weekId: string) => {
      stopStreaming();
      const canonicalId = curriculumSessionIdForWeek(weekId);
      const next = sessionsRef.current.filter(
        (s) => !(isCurriculumSession(s) && (s.weekId === weekId || s.id === canonicalId)),
      );
      commitSessions(next, true);
      if (activeSessionId === canonicalId) {
        setActiveSessionId(null);
        setActiveTerm(null);
      }
    },
    [activeSessionId, commitSessions, stopStreaming],
  );

  const openConceptTerm = useCallback((term: string) => {
    setActiveTerm(term);
  }, []);

  const closeConceptSidebar = useCallback(() => {
    setActiveTerm(null);
  }, []);

  const sendMessage = useCallback(
    async (rawQuestion: string, opts?: SendMessageOptions): Promise<string | null> => {
      const question = rawQuestion.trim();
      if (!question || isStreaming) return null;

      const useDepth = opts?.forceDepth ?? depth;

      let existingTarget: ChatSession | null = null;
      if (opts?.targetSessionId) {
        existingTarget =
          sessionsRef.current.find((s) => s.id === opts.targetSessionId) ?? null;
      } else if (!opts?.forceNewFree && activeSessionId) {
        existingTarget =
          sessionsRef.current.find((s) => s.id === activeSessionId) ?? null;
      }

      const targetSessionId =
        opts?.targetSessionId ?? (existingTarget ? existingTarget.id : `chat-${Date.now()}`);

      const sessionKind: ChatSessionKind =
        opts?.kind ??
        (existingTarget
          ? isCurriculumSession(existingTarget)
            ? 'curriculum'
            : 'free'
          : 'free');

      const priorTurns = existingTarget ? existingTarget.turns : [];
      const nextTurnIndex = priorTurns.length + 1;
      const newTurnId = `turn-${Date.now()}`;
      const sessionTitle =
        existingTarget?.title ??
        opts?.newSessionTitle ??
        (question.length > 18 ? `${question.slice(0, 17)}…` : question);
      const chapterContext = opts?.chapterContext ?? existingTarget?.chapterContext ?? '';
      const weekId = opts?.weekId ?? existingTarget?.weekId;

      if (!llmConfig.ready) {
        const matchedWeek =
          sessionKind === 'curriculum' && weekId
            ? weeks.find((w) => w.id === weekId)
            : undefined;
        const offlineTurn = buildOfflineFallbackTurn(
          question,
          nextTurnIndex,
          useDepth,
          priorTurns.length === 0 ? matchedWeek : undefined,
        );
        const updatedSession: ChatSession = {
          id: targetSessionId,
          kind: sessionKind,
          title: sessionTitle,
          depth: useDepth,
          weekId,
          chapterContext,
          archived: false,
          archivedAt: undefined,
          updatedAt: nowStamp(),
          turns: [...priorTurns, offlineTurn],
        };
        const others = sessionsRef.current.filter((s) => s.id !== targetSessionId);
        commitSessions([updatedSession, ...others], true);
        setActiveSessionId(targetSessionId);
        return offlineTurn.id;
      }

      const placeholderTurn: SocraticTurn = {
        id: newTurnId,
        turnIndex: nextTurnIndex,
        modeLabel: `${useDepth === 'beginner' ? '零基础导读' : '深入思辨'} · ${llmConfig.model}`,
        logicNodeTitle: question.length > 20 ? `${question.slice(0, 19)}…` : question,
        logicNodeKind: nextTurnIndex === 1 ? 'thesis' : 'followup',
        userQuestion: question,
        coreIntuition: '',
        paragraphs: [],
        counterPerspectives: [],
        followUps: [],
        rawMarkdown: '',
        isStreaming: true,
      };

      const initialSession: ChatSession = {
        id: targetSessionId,
        kind: sessionKind,
        title: sessionTitle,
        depth: useDepth,
        weekId,
        chapterContext,
        archived: false,
        archivedAt: undefined,
        updatedAt: nowStamp(),
        turns: [...priorTurns, placeholderTurn],
      };

      const others = sessionsRef.current.filter((s) => s.id !== targetSessionId);
      commitSessions([initialSession, ...others], false);
      setActiveSessionId(targetSessionId);
      setIsStreaming(true);

      const historyMessages: { role: 'user' | 'assistant'; content: string }[] = [];
      for (const t of priorTurns.slice(-5)) {
        historyMessages.push({ role: 'user', content: t.userQuestion });
        const ans = turnToAssistantText(t);
        if (ans) historyMessages.push({ role: 'assistant', content: ans });
      }
      historyMessages.push({ role: 'user', content: question });

      const controller = new AbortController();
      abortRef.current = controller;

      let accumulated = '';
      let streamError = '';

      const updateTurnInState = (patch: Partial<SocraticTurn>, persistNow = false) => {
        const nextSessions = sessionsRef.current.map((s) => {
          if (s.id !== targetSessionId) return s;
          return {
            ...s,
            updatedAt: nowStamp(),
            turns: s.turns.map((t) => (t.id === newTurnId ? { ...t, ...patch } : t)),
          };
        });
        commitSessions(nextSessions, persistNow);
      };

      try {
        const res = await fetch('/api/chat/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: historyMessages,
            depth: useDepth,
            chapterContext,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === '[DONE]') continue;
            try {
              const evt = JSON.parse(jsonStr) as { type: string; text?: string; error?: string };
              if (evt.type === 'delta' && evt.text) {
                accumulated += evt.text;
                const parsed = parseSocraticStream(accumulated);
                updateTurnInState({
                  rawMarkdown: accumulated,
                  coreIntuition: parsed.coreIntuition,
                  paragraphs: parsed.paragraphs,
                  quote: parsed.quote,
                  counterPerspectives: parsed.counterPerspectives,
                  followUps: parsed.followUps,
                  isStreaming: true,
                });
              } else if (evt.type === 'error' && evt.error) {
                streamError = evt.error;
              }
            } catch {
              // ignore incomplete SSE line
            }
          }
        }
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          streamError = err instanceof Error ? err.message : '流式连接中断';
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
        const parsed = parseSocraticStream(accumulated);
        updateTurnInState(
          {
            rawMarkdown: accumulated,
            coreIntuition: parsed.coreIntuition,
            paragraphs: parsed.paragraphs,
            quote: parsed.quote,
            counterPerspectives: parsed.counterPerspectives,
            followUps: parsed.followUps,
            isStreaming: false,
            errorMsg: streamError || undefined,
          },
          true,
        );
      }

      return newTurnId;
    },
    [activeSessionId, commitSessions, depth, isStreaming, llmConfig, weeks],
  );

  // Systematic week threads live strictly inside the 12-week framework: resume if already started!
  const openCurriculumWeek = useCallback(
    async (week: WeekModule) => {
      const canonicalId = curriculumSessionIdForWeek(week.id);
      const existing = sessionsRef.current.find(
        (s) => isCurriculumSession(s) && (s.weekId === week.id || s.id === canonicalId),
      );
      if (existing && existing.turns.length > 0) {
        stopStreaming();
        setActiveSessionId(existing.id);
        setDepth(existing.depth);
        setActiveTerm(null);
        return;
      }

      const introQ = `我想入门「${week.id} ${week.title}」：${week.coreQuestion} 请先用生活直觉带我理解这个核心问题。`;
      const ctx = `${week.id} ${week.title}（${week.theme}）。核心问题：${week.coreQuestion}。代表思想家：${week.thinkers
        .slice(0, 5)
        .map((t) => `${t.name}(${t.work})`)
        .join('、')}`;
      setDepth('beginner');
      setActiveTerm(null);
      await sendMessage(introQ, {
        targetSessionId: canonicalId,
        kind: 'curriculum',
        newSessionTitle: `${week.id} · ${week.theme}`,
        weekId: week.id,
        chapterContext: ctx,
        forceDepth: 'beginner',
      });
    },
    [sendMessage, stopStreaming],
  );

  return {
    sessions,
    freeSessions,
    activeFreeSessions,
    archivedFreeSessions,
    curriculumSessions,
    curriculumSessionsByWeek,
    activeSessionId,
    activeSession,
    depth,
    isStreaming,
    activeTerm,
    setDepth,
    selectSession,
    startNewChat,
    deleteSession,
    renameSession,
    archiveSession,
    unarchiveSession,
    openCurriculumWeek,
    resetCurriculumWeek,
    openConceptTerm,
    closeConceptSidebar,
    sendMessage,
    stopStreaming,
  };
}
