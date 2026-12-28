import { CONCEPT_GLOSSARY } from '../data/conceptGlossary';
import { BEGINNER_STARTER_PROMPTS } from '../data/uiConfig';
import { SAMPLE_SESSION_ID } from '../hooks/useAgoraChat';
import type {
  ChatSession,
  CurriculumPack,
  LibraryBook,
  PdfAnnotation,
  SuggestedProposition,
  UserProfile,
  WeekModule,
} from '../types/atlas';

export interface PropositionDigest {
  readonly hasContext: boolean;
  readonly contextHint: string;
  readonly llmDigest: string;
  readonly candidates: readonly SuggestedProposition[];
}

function cleanSnippet(text: string, maxLen: number): string {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1)}…`;
}

function dedupePropositions(list: readonly SuggestedProposition[]): readonly SuggestedProposition[] {
  const seen = new Set<string>();
  const out: SuggestedProposition[] = [];
  for (const item of list) {
    const key = item.title.replace(/[？?！!。，“”"'\s]/g, '').slice(0, 14);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Build contextual propositions strictly from the user's recent systematic study:
 * curriculum week threads, PDF library reading/annotations, concept cards, margin notes & thinkers.
 */
export function buildStudyContextDigest(
  pack: CurriculumPack,
  user: UserProfile,
  curriculumSessions: readonly ChatSession[],
  libraryBooks: readonly LibraryBook[],
): PropositionDigest {
  const candidates: SuggestedProposition[] = [];
  const digestLines: string[] = [];
  const hintChips: string[] = [];

  const booksById = new Map<string, LibraryBook>();
  for (const b of libraryBooks) booksById.set(b.id, b);

  // 1. Recently studied systematic curriculum weeks (sorted by updatedAt desc)
  const sortedCurriculum = [...curriculumSessions]
    .filter((s) => s.turns.length > 0 && s.weekId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const studiedWeekIds: string[] = [];
  for (const sess of sortedCurriculum.slice(0, 3)) {
    const week = pack.weeks.find((w) => w.id === sess.weekId);
    if (!week) continue;
    studiedWeekIds.push(week.id);
    if (hintChips.length < 2) {
      hintChips.push(`${week.id} ${week.theme}`);
    }

    const lastTurn = sess.turns[sess.turns.length - 1];
    const askedText = sess.turns.map((t) => t.userQuestion).join(' ');
    digestLines.push(
      `[系统学习 ${week.id} ${week.title}] 已聊 ${sess.turns.length} 轮；最近问题：${cleanSnippet(
        lastTurn.userQuestion,
        60,
      )}；核心直觉：${cleanSnippet(lastTurn.coreIntuition, 70)}`,
    );

    // Pull untouched daily propositions from this studied week
    for (const dp of week.dailyPropositions) {
      if (askedText.includes(dp.proposition.slice(0, 8))) continue;
      const thinker = week.thinkers.find((t) => t.id === dp.thinkerId);
      candidates.push({
        id: `study-dp-${dp.id}`,
        title: cleanSnippet(dp.proposition, 26),
        question: `结合我最近学的「${week.id} ${week.theme}」，想探讨这个命题：“${dp.proposition}” 请先讲清${thinker ? thinker.name : '原典'}为什么这样主张，再指出它最容易被反驳的地方。`,
        source: 'study',
        sourceBadge: `源自最近所学 · ${week.id}`,
        reason: `延伸你在 ${week.id} ${week.theme} 的系统学习`,
        weekId: week.id,
        generatedBy: 'local',
      });
    }

    // Opposing thinker tension inside this studied week
    for (const edge of week.edges.filter((e) => e.type === 'opposes').slice(0, 2)) {
      const src = week.thinkers.find((t) => t.id === edge.source);
      const tgt = week.thinkers.find((t) => t.id === edge.target);
      if (!src || !tgt) continue;
      candidates.push({
        id: `study-clash-${week.id}-${edge.id}`,
        title: `${src.name} vs ${tgt.name}：谁更站得住脚？`,
        question: `在「${week.id} ${week.theme}」里，${src.name}和${tgt.name}在「${edge.label}」上正面交锋。用生活案例帮我拆解他们到底在争什么？`,
        source: 'study',
        sourceBadge: `学派交锋 · ${week.id}`,
        reason: `把你在 ${week.id} 学到的两位思想家拉到一起对撞`,
        weekId: week.id,
        generatedBy: 'local',
      });
    }

    // Bridge to the next week in sequence
    const nextWeek = pack.weeks.find((w) => w.order === week.order + 1);
    if (nextWeek) {
      candidates.push({
        id: `study-bridge-${week.id}-${nextWeek.id}`,
        title: cleanSnippet(nextWeek.coreQuestion, 26),
        question: `刚学完「${week.id} ${week.theme}」，如果顺着往下一章「${nextWeek.id} ${nextWeek.theme}」走：${nextWeek.coreQuestion}`,
        source: 'study',
        sourceBadge: `进阶衔接 · ${week.id}→${nextWeek.id}`,
        reason: `从 ${week.theme} 自然过渡到 ${nextWeek.theme}`,
        weekId: nextWeek.id,
        generatedBy: 'local',
      });
    }
  }

  // 2. Recent PDF Library annotations & reading progress
  const allPdfAnns: { readonly bookId: string; readonly ann: PdfAnnotation }[] = [];
  for (const [bookId, list] of Object.entries(user.pdfAnnotations ?? {})) {
    for (const ann of list) {
      allPdfAnns.push({ bookId, ann });
    }
  }
  allPdfAnns.sort((a, b) => b.ann.updatedAt.localeCompare(a.ann.updatedAt));

  for (const { bookId, ann } of allPdfAnns.slice(0, 3)) {
    const book = booksById.get(bookId);
    const title = book ? (book.title.startsWith('《') ? book.title : `《${book.title}》`) : '原典书库';
    if (hintChips.length < 3) {
      hintChips.push(cleanSnippet(title, 12));
    }
    const focusText = ann.note || ann.quote;
    digestLines.push(
      `[原典批注 ${title} P.${ann.page} 【${ann.tag}】] ${cleanSnippet(focusText, 85)}`,
    );
    if (focusText) {
      candidates.push({
        id: `study-pdfann-${ann.id}`,
        title: `重审${cleanSnippet(title, 10)}第${ann.page}页的【${ann.tag}】`,
        question: `结合我最近在 ${title} 第 ${ann.page} 页记下的【${ann.tag}】批注：“${cleanSnippet(
          focusText,
          75,
        )}”，帮我把这句话背后的核心命题和隐含漏洞彻底拆开。`,
        source: 'study',
        sourceBadge: `书库批注 · ${cleanSnippet(title, 10)}`,
        reason: `基于你在第 ${ann.page} 页标出的【${ann.tag}】笔记`,
        weekId: book?.weekId,
        generatedBy: 'local',
      });
    }
  }

  const recentProgress = Object.entries(user.pdfProgress ?? {})
    .filter(([, p]) => p.page > 0)
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));

  for (const [bookId, prog] of recentProgress.slice(0, 2)) {
    const book = booksById.get(bookId);
    if (!book) continue;
    const title = book.title.startsWith('《') ? book.title : `《${book.title}》`;
    if (hintChips.length < 3 && !hintChips.some((h) => h.includes(book.title.slice(0, 6)))) {
      hintChips.push(cleanSnippet(title, 12));
    }
    digestLines.push(
      `[正在精读 ${title}（${book.author}）] 读至第 ${prog.page}/${prog.totalPages || '?'} 页，对应 ${book.weekId}`,
    );
    candidates.push({
      id: `study-pdfprog-${bookId}`,
      title: `读${cleanSnippet(title, 10)}：${book.author}最锋利的洞见是什么？`,
      question: `我最近正在读 ${book.author} 的 ${title}（读到第 ${prog.page} 页）。这本书放到今天，最值得提出讨论的一个核心命题是什么？`,
      source: 'study',
      sourceBadge: `正在精读 · ${book.weekId}`,
      reason: `你最近读到第 ${prog.page} 页，顺势检验理解`,
      weekId: book.weekId,
      generatedBy: 'local',
    });
  }

  // 3. Recent Concept Cards & Margin Notes
  for (const card of [...user.cards].slice(-2).reverse()) {
    if (hintChips.length < 3) hintChips.push(`卡片·${card.concept}`);
    digestLines.push(
      `[概念边界卡 ${card.concept}（${card.thinker}）] 命题：${cleanSnippet(
        card.proposition,
        60,
      )}；边界：${cleanSnippet(card.boundary, 50)}`,
    );
    candidates.push({
      id: `study-card-${card.id}`,
      title: `「${card.concept}」在什么现实场景下会失效？`,
      question: `我最近整理了「${card.concept}」（${card.thinker}）的概念卡：${cleanSnippet(
        card.proposition,
        55,
      )}。请给我一个当代最棘手的反例，检验它的边界条件。`,
      source: 'study',
      sourceBadge: `概念边界卡 · ${card.concept}`,
      reason: `回访你沉淀的概念卡，用反例做压力测试`,
      generatedBy: 'local',
    });
  }

  for (const note of [...user.marginNotes].slice(-2).reverse()) {
    digestLines.push(`[边注【${note.tag}】${note.book}] ${cleanSnippet(note.content, 70)}`);
    candidates.push({
      id: `study-margin-${note.id}`,
      title: `深挖《${cleanSnippet(note.book.replace(/[《》]/g, ''), 10)}》的【${note.tag}】边注`,
      question: `我之前在 ${note.book} 记过一条【${note.tag}】笔记：“${cleanSnippet(
        note.content,
        70,
      )}”。这个判断经得起对立学派的拷问吗？`,
      source: 'study',
      sourceBadge: `三色边注 · 【${note.tag}】`,
      reason: `重新激活你在 ${note.book} 留下的思考火花`,
      generatedBy: 'local',
    });
  }

  // 4. Fallback / enrichment from activeWeek & W01/W02 when study history is light
  const hasRealStudy = digestLines.length > 0;
  const fallbackWeeks: WeekModule[] = [];
  const activeWk = pack.weeks.find((w) => w.id === user.activeWeekId);
  if (activeWk && !studiedWeekIds.includes(activeWk.id)) fallbackWeeks.push(activeWk);
  for (const w of pack.weeks.slice(0, 3)) {
    if (!fallbackWeeks.some((x) => x.id === w.id) && !studiedWeekIds.includes(w.id)) {
      fallbackWeeks.push(w);
    }
  }

  for (const w of fallbackWeeks) {
    const dp = w.dailyPropositions[0];
    candidates.push({
      id: `study-week-intro-${w.id}`,
      title: cleanSnippet(w.coreQuestion, 26),
      question: `从「${w.id} ${w.theme}」切入：${w.coreQuestion} 请先用零基础也能秒懂的生活例子带我入门。`,
      source: 'study',
      sourceBadge: `系统路线 · ${w.id} ${w.theme}`,
      reason: dp ? `由「${cleanSnippet(dp.proposition, 18)}」引入本章` : `12 周 PPE 体系导读`,
      weekId: w.id,
      generatedBy: 'local',
    });
  }

  const deduped = dedupePropositions(candidates);
  const contextHint = hasRealStudy
    ? `结合你最近学习的 ${hintChips.slice(0, 3).join('、')} 为你拟定命题`
    : '还没有系统学习记录，先从 PPE 体系的核心入门命题开始；学完章节或批注原典后会自动定制';

  return {
    hasContext: hasRealStudy,
    contextHint,
    llmDigest: digestLines.slice(0, 8).join('\n'),
    candidates: deduped,
  };
}

/**
 * Build contextual propositions strictly from the user's recent conversations:
 * active dialog + recent free sessions, unasked follow-ups, counter-perspectives & concept bridges.
 */
export function buildChatContextDigest(
  pack: CurriculumPack,
  freeSessions: readonly ChatSession[],
  activeSession: ChatSession | null,
): PropositionDigest {
  const candidates: SuggestedProposition[] = [];
  const digestLines: string[] = [];
  const topicChips: string[] = [];

  // Prioritize active session first, then recent non-archived free sessions (fall back to archived only if none)
  const activeFree = freeSessions.filter(
    (s) => s.id !== SAMPLE_SESSION_ID && !s.archived && s.turns.length > 0,
  );
  const archivedFree = freeSessions.filter(
    (s) => s.id !== SAMPLE_SESSION_ID && Boolean(s.archived) && s.turns.length > 0,
  );
  const realFree = activeFree.length > 0 ? activeFree : archivedFree;
  const ordered: ChatSession[] = [];
  if (activeSession && activeSession.turns.length > 0 && activeSession.id !== SAMPLE_SESSION_ID) {
    ordered.push(activeSession);
  }
  for (const s of realFree) {
    if (!ordered.some((x) => x.id === s.id)) ordered.push(s);
  }

  const hasRealChat = ordered.length > 0;
  const sourceSessions = hasRealChat ? ordered.slice(0, 3) : freeSessions.slice(0, 1);

  const askedSet = new Set<string>();
  const mentionedTextParts: string[] = [];

  for (const sess of sourceSessions) {
    if (hasRealChat && topicChips.length < 2) {
      topicChips.push(`「${cleanSnippet(sess.title, 12)}」`);
    }
    for (const t of sess.turns) {
      askedSet.add(t.userQuestion.trim());
      mentionedTextParts.push(t.userQuestion, t.coreIntuition, ...t.paragraphs);
    }

    const recentTurns = sess.turns.slice(-2).reverse();
    for (const turn of recentTurns) {
      digestLines.push(
        `[对话「${sess.title}」] 用户问：${cleanSnippet(turn.userQuestion, 65)}；要点：${cleanSnippet(
          turn.coreIntuition,
          75,
        )}`,
      );

      // 1. Direct unasked follow-up questions from recent assistant replies
      for (const [idx, fu] of (turn.followUps ?? []).entries()) {
        if (askedSet.has(fu.trim())) continue;
        candidates.push({
          id: `chat-fu-${turn.id}-${idx}`,
          title: cleanSnippet(fu, 26),
          question: fu,
          source: 'chat',
          sourceBadge: hasRealChat ? `延续所聊 · ${cleanSnippet(sess.title, 9)}` : '延伸追问示例',
          reason: '顺着刚聊到的脉络继续往深处推演',
          generatedBy: 'local',
        });
      }

      // 2. Turn counter-perspectives into fresh debate propositions
      for (const [idx, cp] of turn.counterPerspectives.slice(0, 2).entries()) {
        candidates.push({
          id: `chat-cp-${turn.id}-${idx}`,
          title: `${cleanSnippet(cp.title, 22)}，真的能推翻刚才的结论吗？`,
          question: `承接我们刚聊的「${cleanSnippet(sess.title, 14)}」，反方提出「${cp.title}」：${cleanSnippet(
            cp.body,
            55,
          )} 如果把这条反驳推到极致，原立场该如何自救？`,
          source: 'chat',
          sourceBadge: hasRealChat ? `反方追击 · ${cleanSnippet(sess.title, 8)}` : '反方视角延伸',
          reason: '把刚才折叠的反方意见变成正面命题',
          generatedBy: 'local',
        });
      }
    }
  }

  // 3. Bridge detected concepts from recent chat to related unexplored glossary terms
  const joinedChatText = mentionedTextParts.join(' ');
  const glossaryEntries = Object.values(CONCEPT_GLOSSARY);
  const matchedEntries = glossaryEntries.filter((g) => joinedChatText.includes(g.term));
  for (const entry of matchedEntries.slice(0, 3)) {
    for (const relTerm of entry.relatedTerms) {
      if (joinedChatText.includes(relTerm)) continue;
      const relEntry = CONCEPT_GLOSSARY[relTerm];
      candidates.push({
        id: `chat-bridge-${entry.term}-${relTerm}`,
        title: `从「${entry.term}」走到「${relTerm}」：边界在哪？`,
        question: `刚才聊到了「${entry.term}」，它和「${relTerm}」到底是什么关系？${
          relEntry ? `请结合现实案例帮我区分两者的核心分歧。` : '请带我顺着这个概念继续往下挖。'
        }`,
        source: 'chat',
        sourceBadge: `概念延展 · ${entry.term}→${relTerm}`,
        reason: `由你刚聊过的「${entry.term}」自然引出相邻关键概念`,
        generatedBy: 'local',
      });
      break;
    }
  }

  // 4. Cross-week thinker connection if recent chat touches a thinker's domain/name
  if (hasRealChat) {
    for (const w of pack.weeks) {
      const hitThinker = w.thinkers.find(
        (th) => joinedChatText.includes(th.name) || joinedChatText.includes(w.theme.slice(0, 2)),
      );
      if (hitThinker) {
        const dp = w.dailyPropositions.find((p) => p.thinkerId === hitThinker.id) ?? w.dailyPropositions[0];
        if (dp) {
          candidates.push({
            id: `chat-thinker-${hitThinker.id}`,
            title: cleanSnippet(dp.proposition, 26),
            question: `结合我们最近聊到的话题，${hitThinker.name}（${hitThinker.work}）提出：“${dp.proposition}” 放在今天的语境下还成立吗？`,
            source: 'chat',
            sourceBadge: `跨界引申 · ${hitThinker.name}`,
            reason: `把最近所聊连接到 ${w.id} 的经典思想家`,
            weekId: w.id,
            generatedBy: 'local',
          });
        }
      }
    }
  }

  // 5. Beginner starter fallback when user hasn't chatted yet (or to pad to >= 3)
  const starters: SuggestedProposition[] = BEGINNER_STARTER_PROMPTS.map((item, idx) => ({
    id: `starter-${idx}`,
    title: item.title,
    question: item.question,
    source: 'starter',
    sourceBadge: item.tag,
    reason: '零基础生活直觉切入，点击直接开聊',
    generatedBy: 'local',
  }));

  const deduped = hasRealChat
    ? dedupePropositions([...candidates, ...starters])
    : dedupePropositions([...starters, ...candidates]);

  const contextHint = hasRealChat
    ? `顺着你最近聊过的 ${topicChips.join('、')} 为你延展新命题`
    : '还没有自由对话记录，先从 3 个生活化哲学引子开始；聊过几轮后会自动按你的对话出题';

  return {
    hasContext: hasRealChat,
    contextHint,
    llmDigest: digestLines.slice(0, 8).join('\n'),
    candidates: deduped,
  };
}

export function pickPropositionBatch(
  candidates: readonly SuggestedProposition[],
  batchIndex: number,
  count = 3,
): readonly SuggestedProposition[] {
  if (candidates.length <= count) return candidates;
  const total = candidates.length;
  const start = (batchIndex * count) % total;
  const picked: SuggestedProposition[] = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(candidates[(start + i) % total]);
  }
  return picked;
}
