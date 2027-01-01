import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BootstrapPayload,
  ChatSession,
  ConceptCard,
  CurriculumPack,
  DebateNode,
  DebateStyleId,
  GraphEdge,
  MarginNote,
  MarginNoteTag,
  PackSummary,
  PdfAnnotation,
  StanceChoice,
  ThemeId,
  ThinkerStudyStatus,
  UserProfile,
  UserSettings,
} from '../types/atlas';
import { hexToRgbTriplet } from '../utils/graphLayouts';

export interface AtlasStoreValue {
  readonly loading: boolean;
  readonly error: string | null;
  readonly packs: readonly PackSummary[];
  readonly pack: CurriculumPack | null;
  readonly user: UserProfile | null;
  readonly promptPresets: Readonly<Record<DebateStyleId, string>>;
  readonly scope: string;
  readonly setScope: (scope: string) => void;
  readonly activeWeekId: string;
  readonly activeDay: number;
  readonly selectWeekAndDay: (weekId: string, day?: number) => void;
  readonly isNightTheme: boolean;
  readonly toggleDayNight: () => Promise<void>;
  readonly toastMsg: string | null;
  readonly showToast: (msg: string) => void;
  readonly copyToClipboard: (text: string, toast?: string) => Promise<void>;
  readonly renderPromptTemplate: (vars: Readonly<Record<string, string>>) => string;
  readonly pickStance: (propId: string, stance: StanceChoice) => Promise<void>;
  readonly saveReflection: (propId: string, reflection: string) => Promise<void>;
  readonly togglePropDone: (propId: string, thinkerId: string) => Promise<void>;
  readonly cycleThinkerStatus: (thinkerId: string) => Promise<void>;
  readonly saveNodeCoord: (scopeKey: string, thinkerId: string, xy: readonly [number, number]) => Promise<void>;
  readonly updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => Promise<void>;
  readonly switchDebateStyle: (style: DebateStyleId) => Promise<void>;
  readonly upsertCard: (card: Omit<ConceptCard, 'id' | 'updatedAt'>, editId?: string) => Promise<void>;
  readonly deleteCard: (id: string) => Promise<void>;
  readonly addMarginNote: (tag: MarginNoteTag, book: string, content: string) => Promise<void>;
  readonly deleteMarginNote: (id: string) => Promise<void>;
  readonly addCustomDebateNode: (weekId: string, node: Omit<DebateNode, 'id' | 'turn'>) => Promise<string>;
  readonly deleteCustomDebateNode: (weekId: string, nodeId: string) => Promise<void>;
  readonly addCustomEdge: (weekId: string, edge: Omit<GraphEdge, 'id'>) => Promise<void>;
  readonly addPdfAnnotation: (
    bookId: string,
    bookTitle: string,
    ann: Omit<PdfAnnotation, 'id' | 'bookId' | 'createdAt' | 'updatedAt'>,
    syncToMarginNotes?: boolean,
  ) => Promise<PdfAnnotation | null>;
  readonly updatePdfAnnotation: (
    bookId: string,
    annId: string,
    patch: { readonly note?: string; readonly tag?: PdfAnnotation['tag'] },
  ) => Promise<void>;
  readonly deletePdfAnnotation: (bookId: string, annId: string) => Promise<void>;
  readonly savePdfProgress: (bookId: string, page: number, totalPages: number) => Promise<void>;
  readonly exportAnnotatedPdf: (bookId: string, relPath: string, bookTitle: string) => Promise<void>;
  readonly saveChatSessions: (sessions: readonly ChatSession[]) => Promise<void>;
  readonly exportExcel: () => Promise<void>;
  readonly importPackFile: (file: File) => Promise<void>;
  readonly reloadBootstrap: () => Promise<void>;
}

const DEFAULT_ACCENT_HEXES = new Set([
  '',
  'auto',
  '#3ec1b0',
  '#3bb8a8',
  '#2c4a6e',
  '#d8a24a',
]);

function normalizeThemeId(theme?: ThemeId): 'agora-day' | 'agora-night' | 'oxford' | 'blueprint' {
  if (theme === 'parchment' || theme === 'agora-day' || !theme) return 'agora-day';
  if (theme === 'dark' || theme === 'agora-night') return 'agora-night';
  if (theme === 'oxford' || theme === 'blueprint') return theme;
  return 'agora-day';
}

function isDarkThemeId(theme?: ThemeId): boolean {
  return normalizeThemeId(theme) !== 'agora-day';
}

function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function useAtlasStore(): AtlasStoreValue {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [packs, setPacks] = useState<readonly PackSummary[]>([]);
  const [pack, setPack] = useState<CurriculumPack | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [promptPresets, setPromptPresets] = useState<Readonly<Record<DebateStyleId, string>>>({
    inquisitor: '',
    socratic: '',
    oxford: '',
    four_lens: '',
  });
  const [scope, setScopeState] = useState('W01');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const userRef = useRef<UserProfile | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const applyThemeTokens = useCallback((settings: UserSettings) => {
    const html = document.documentElement;
    const normTheme = normalizeThemeId(settings.theme);
    html.setAttribute('data-theme', normTheme);
    if (normTheme === 'agora-day') {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
    const accent = (settings.accentColor || '').trim().toLowerCase();
    // Let theme-native Academic Navy (#2C4A6E) & Night Amber Gold (#D8A24A) flow cleanly via CSS variables
    if (DEFAULT_ACCENT_HEXES.has(accent)) {
      html.style.removeProperty('--c-accent');
    } else {
      html.style.setProperty('--c-accent', hexToRgbTriplet(accent));
    }
  }, []);

  const reloadBootstrap = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bootstrap', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: BootstrapPayload = await res.json();
      const normTheme = normalizeThemeId(data.user.settings.theme);
      const normalizedUser: UserProfile = {
        ...data.user,
        settings: {
          ...data.user.settings,
          theme: normTheme,
        },
      };
      setPacks(data.packs);
      setPack(data.activePack);
      setUser(normalizedUser);
      setPromptPresets(data.promptPresets);
      const initialWeek = normalizedUser.activeWeekId || data.activePack.weeks[0]?.id || 'W01';
      setScopeState(initialWeek);
      applyThemeTokens(normalizedUser.settings);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载课包失败');
    } finally {
      setLoading(false);
    }
  }, [applyThemeTokens]);

  useEffect(() => {
    void reloadBootstrap();
  }, [reloadBootstrap]);

  // Each PUT is a complete snapshot. Keep writes in UI order even on a slow disk.
  const pendingSave = useRef<Promise<boolean>>(Promise.resolve(true));
  const persistUser = useCallback(
    async (nextUser: UserProfile, toastOnSuccess?: string) => {
      setUser(nextUser);
      userRef.current = nextUser;
      const write = pendingSave.current.then(async () => {
        try {
          const res = await fetch('/api/user', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextUser),
          });
          const d = await res.json();
          if (!res.ok || !d.ok) {
            showToast(d.error ? `本地保存失败：${d.error}` : '本地保存失败，请检查后端服务');
            return false;
          }
          if (toastOnSuccess) showToast(toastOnSuccess);
          return true;
        } catch {
          showToast('保存到本地失败，请检查后端服务');
          return false;
        }
      });
      pendingSave.current = write;
      await write;
    },
    [showToast],
  );

  const setScope = useCallback(
    (nextScope: string) => {
      setScopeState(nextScope);
      const cur = userRef.current;
      if (nextScope !== 'ALL' && cur && cur.activeWeekId !== nextScope) {
        const nextUser: UserProfile = { ...cur, activeWeekId: nextScope, activeDay: 1 };
        void persistUser(nextUser);
      }
    },
    [persistUser],
  );

  const selectWeekAndDay = useCallback(
    (weekId: string, day?: number) => {
      setScopeState(weekId);
      const cur = userRef.current;
      if (!cur) return;
      const targetDay = day ?? cur.activeDay ?? 1;
      const nextUser: UserProfile = { ...cur, activeWeekId: weekId, activeDay: targetDay };
      void persistUser(nextUser);
    },
    [persistUser],
  );

  const copyToClipboard = useCallback(
    async (text: string, toast = '已复制到剪贴板') => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(toast);
    },
    [showToast],
  );

  const renderPromptTemplate = useCallback(
    (vars: Readonly<Record<string, string>>) => {
      const cur = userRef.current;
      const style = cur?.settings.debateStyle ?? 'inquisitor';
      const tpl = cur?.settings.customPrompt || promptPresets[style] || promptPresets.inquisitor || '';
      return tpl.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '');
    },
    [promptPresets],
  );

  const pickStance = useCallback(
    async (propId: string, stance: StanceChoice) => {
      const cur = userRef.current;
      if (!cur) return;
      const prev = cur.propProgress[propId] ?? {};
      const next: UserProfile = {
        ...cur,
        propProgress: { ...cur.propProgress, [propId]: { ...prev, stance } },
      };
      await persistUser(next);
    },
    [persistUser],
  );

  const saveReflection = useCallback(
    async (propId: string, reflection: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const prev = cur.propProgress[propId] ?? {};
      const next: UserProfile = {
        ...cur,
        propProgress: { ...cur.propProgress, [propId]: { ...prev, reflection } },
      };
      await persistUser(next);
    },
    [persistUser],
  );

  const togglePropDone = useCallback(
    async (propId: string, thinkerId: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const prev = cur.propProgress[propId] ?? {};
      const done = !prev.done;
      const nextThinkerStatus = { ...cur.thinkerStatus };
      if (done && !nextThinkerStatus[thinkerId]) {
        nextThinkerStatus[thinkerId] = 'reading';
      }
      const next: UserProfile = {
        ...cur,
        propProgress: {
          ...cur.propProgress,
          [propId]: { ...prev, done, doneDate: done ? todayStr() : '' },
        },
        thinkerStatus: nextThinkerStatus,
      };
      await persistUser(next, done ? '已打卡完成今日命题' : '已取消完成标记');
    },
    [persistUser],
  );

  const cycleThinkerStatus = useCallback(
    async (thinkerId: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const order: readonly ThinkerStudyStatus[] = ['locked', 'reading', 'unlocked'];
      const now = cur.thinkerStatus[thinkerId] ?? 'locked';
      const nextStatus = order[(order.indexOf(now) + 1) % order.length];
      const next: UserProfile = {
        ...cur,
        thinkerStatus: { ...cur.thinkerStatus, [thinkerId]: nextStatus },
      };
      await persistUser(next, '已更新研读状态');
    },
    [persistUser],
  );

  const saveNodeCoord = useCallback(
    async (scopeKey: string, thinkerId: string, xy: readonly [number, number]) => {
      const cur = userRef.current;
      if (!cur) return;
      const scopeCoords = { ...(cur.savedCoords[scopeKey] ?? {}), [thinkerId]: xy };
      const next: UserProfile = {
        ...cur,
        savedCoords: { ...cur.savedCoords, [scopeKey]: scopeCoords },
      };
      await persistUser(next);
    },
    [persistUser],
  );

  const updateSetting = useCallback(
    async <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
      const cur = userRef.current;
      if (!cur) return;
      let nextSettings: UserSettings = { ...cur.settings, [key]: value };
      if (key === 'theme') {
        const norm = normalizeThemeId(value as ThemeId);
        nextSettings = {
          ...nextSettings,
          theme: norm,
          accentColor: norm === 'agora-day' ? '#2c4a6e' : '#d8a24a',
        };
      }
      applyThemeTokens(nextSettings);
      const next: UserProfile = { ...cur, settings: nextSettings };
      await persistUser(next);
    },
    [applyThemeTokens, persistUser],
  );

  const toggleDayNight = useCallback(async () => {
    const cur = userRef.current;
    if (!cur) return;
    const currentlyDark = isDarkThemeId(cur.settings.theme);
    const nextTheme: ThemeId = currentlyDark ? 'agora-day' : 'agora-night';
    const nextSettings: UserSettings = {
      ...cur.settings,
      theme: nextTheme,
      accentColor: currentlyDark ? '#2c4a6e' : '#d8a24a',
    };
    applyThemeTokens(nextSettings);
    await persistUser(
      { ...cur, settings: nextSettings },
      currentlyDark ? '已切换至日间纸墨主题' : '已切换至深夜琥珀主题',
    );
  }, [applyThemeTokens, persistUser]);

  const switchDebateStyle = useCallback(
    async (style: DebateStyleId) => {
      const cur = userRef.current;
      if (!cur) return;
      const nextSettings: UserSettings = {
        ...cur.settings,
        debateStyle: style,
        customPrompt: promptPresets[style] || cur.settings.customPrompt,
      };
      const next: UserProfile = { ...cur, settings: nextSettings };
      await persistUser(next, '已切换 AI 陪练人格');
    },
    [persistUser, promptPresets],
  );

  const upsertCard = useCallback(
    async (payload: Omit<ConceptCard, 'id' | 'updatedAt'>, editId?: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const stamp = todayStr();
      let nextCards: ConceptCard[];
      if (editId) {
        nextCards = cur.cards.map((c) => (c.id === editId ? { id: editId, ...payload, updatedAt: stamp } : c));
      } else {
        const maxNum = cur.cards.reduce((m, c) => {
          const n = parseInt(c.id.replace(/\D/g, ''), 10);
          return Number.isNaN(n) ? m : Math.max(m, n);
        }, 0);
        const newId = `C-${String(maxNum + 1).padStart(3, '0')}`;
        nextCards = [...cur.cards, { id: newId, ...payload, updatedAt: stamp }];
      }
      await persistUser({ ...cur, cards: nextCards }, '概念边界卡已保存');
    },
    [persistUser],
  );

  const deleteCard = useCallback(
    async (id: string) => {
      const cur = userRef.current;
      if (!cur) return;
      await persistUser({ ...cur, cards: cur.cards.filter((c) => c.id !== id) }, '已删除概念卡');
    },
    [persistUser],
  );

  const addMarginNote = useCallback(
    async (tag: MarginNoteTag, book: string, content: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const note: MarginNote = {
        id: `N-${Date.now().toString().slice(-5)}`,
        tag,
        book,
        location: '',
        content,
        createdAt: todayStr(),
      };
      await persistUser({ ...cur, marginNotes: [...cur.marginNotes, note] }, '已记入三色边注');
    },
    [persistUser],
  );

  const deleteMarginNote = useCallback(
    async (id: string) => {
      const cur = userRef.current;
      if (!cur) return;
      await persistUser({ ...cur, marginNotes: cur.marginNotes.filter((n) => n.id !== id) }, '已删除边注');
    },
    [persistUser],
  );

  const addCustomDebateNode = useCallback(
    async (weekId: string, node: Omit<DebateNode, 'id' | 'turn'>): Promise<string> => {
      const cur = userRef.current;
      const newId = `${weekId}-U${Date.now().toString().slice(-4)}`;
      if (!cur) return newId;
      const existing = cur.customDebateNodes[weekId] ?? [];
      const created: DebateNode = { ...node, id: newId, turn: todayStr() };
      const next: UserProfile = {
        ...cur,
        customDebateNodes: { ...cur.customDebateNodes, [weekId]: [...existing, created] },
      };
      await persistUser(next, '已在辩论树长出新分支');
      return newId;
    },
    [persistUser],
  );

  const deleteCustomDebateNode = useCallback(
    async (weekId: string, nodeId: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const existing = cur.customDebateNodes[weekId] ?? [];
      const next: UserProfile = {
        ...cur,
        customDebateNodes: { ...cur.customDebateNodes, [weekId]: existing.filter((n) => n.id !== nodeId) },
      };
      await persistUser(next, '已删除自定义分支');
    },
    [persistUser],
  );

  const addCustomEdge = useCallback(
    async (weekId: string, edge: Omit<GraphEdge, 'id'>) => {
      const cur = userRef.current;
      if (!cur) return;
      const existing = cur.customEdges[weekId] ?? [];
      const created: GraphEdge = { ...edge, id: `ce-${Date.now().toString().slice(-4)}` };
      const next: UserProfile = {
        ...cur,
        customEdges: { ...cur.customEdges, [weekId]: [...existing, created] },
      };
      await persistUser(next, '已添加思想交锋连线');
    },
    [persistUser],
  );

  const addPdfAnnotation = useCallback(
    async (
      bookId: string,
      bookTitle: string,
      ann: Omit<PdfAnnotation, 'id' | 'bookId' | 'createdAt' | 'updatedAt'>,
      syncToMarginNotes = true,
    ): Promise<PdfAnnotation | null> => {
      const cur = userRef.current;
      if (!cur) return null;
      const stamp = todayStr();
      const created: PdfAnnotation = {
        ...ann,
        id: `PA-${Date.now().toString().slice(-6)}`,
        bookId,
        createdAt: stamp,
        updatedAt: stamp,
      };
      const existingMap = cur.pdfAnnotations ?? {};
      const existingList = existingMap[bookId] ?? [];
      let nextMarginNotes = cur.marginNotes;
      if (syncToMarginNotes && (ann.tag === '命' || ann.tag === '前' || ann.tag === '漏')) {
        const mergedText = [
          ann.quote ? `「${ann.quote.slice(0, 140)}」` : '',
          ann.note ? ann.note : '',
        ]
          .filter(Boolean)
          .join(' — ');
        if (mergedText) {
          const mn: MarginNote = {
            id: `N-${Date.now().toString().slice(-5)}`,
            tag: ann.tag,
            book: `${bookTitle} (p.${ann.page})`,
            location: `p.${ann.page}`,
            content: mergedText,
            createdAt: stamp,
          };
          nextMarginNotes = [...cur.marginNotes, mn];
        }
      }
      const next: UserProfile = {
        ...cur,
        pdfAnnotations: { ...existingMap, [bookId]: [...existingList, created] },
        marginNotes: nextMarginNotes,
      };
      await persistUser(next, `已保存第 ${ann.page} 页【${ann.tag}】批注`);
      return created;
    },
    [persistUser],
  );

  const updatePdfAnnotation = useCallback(
    async (
      bookId: string,
      annId: string,
      patch: { readonly note?: string; readonly tag?: PdfAnnotation['tag'] },
    ) => {
      const cur = userRef.current;
      if (!cur) return;
      const existingMap = cur.pdfAnnotations ?? {};
      const list = existingMap[bookId] ?? [];
      const stamp = todayStr();
      const updated = list.map((item) =>
        item.id === annId
          ? {
              ...item,
              note: patch.note !== undefined ? patch.note : item.note,
              tag: patch.tag !== undefined ? patch.tag : item.tag,
              updatedAt: stamp,
            }
          : item,
      );
      await persistUser(
        { ...cur, pdfAnnotations: { ...existingMap, [bookId]: updated } },
        '已更新 PDF 批注',
      );
    },
    [persistUser],
  );

  const deletePdfAnnotation = useCallback(
    async (bookId: string, annId: string) => {
      const cur = userRef.current;
      if (!cur) return;
      const existingMap = cur.pdfAnnotations ?? {};
      const list = existingMap[bookId] ?? [];
      await persistUser(
        { ...cur, pdfAnnotations: { ...existingMap, [bookId]: list.filter((x) => x.id !== annId) } },
        '已删除该条批注',
      );
    },
    [persistUser],
  );

  const savePdfProgress = useCallback(
    async (bookId: string, page: number, totalPages: number) => {
      const cur = userRef.current;
      if (!cur) return;
      const existing = cur.pdfProgress ?? {};
      const prev = existing[bookId];
      if (prev && prev.page === page && prev.totalPages === totalPages) return;
      const next: UserProfile = {
        ...cur,
        pdfProgress: {
          ...existing,
          [bookId]: { page, totalPages, updatedAt: todayStr() },
        },
      };
      await persistUser(next);
    },
    [persistUser],
  );

  const exportAnnotatedPdf = useCallback(
    async (bookId: string, relPath: string, bookTitle: string) => {
      try {
        showToast('正在将笔记写入批注版 PDF...');
        const cur = userRef.current;
        const anns = cur?.pdfAnnotations?.[bookId] ?? [];
        const res = await fetch('/api/library/export-annotated', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, relPath, annotations: anns }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${bookTitle.replace(/[\\/:*?"<>|]/g, '_')}_笔记版.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast(`已下载批注版 PDF（含 ${anns.length} 条批注）`);
      } catch (e) {
        showToast(`导出批注版 PDF 失败：${e instanceof Error ? e.message : String(e)}`);
      }
    },
    [showToast],
  );

  const saveChatSessions = useCallback(
    async (sessions: readonly ChatSession[]) => {
      const cur = userRef.current;
      if (!cur) return;
      const next: UserProfile = { ...cur, chatSessions: sessions };
      await persistUser(next);
    },
    [persistUser],
  );

  const exportExcel = useCallback(async () => {
    try {
      if (!(await pendingSave.current)) {
        showToast('最新修改尚未保存，已暂停导出。请重新保存后重试');
        return;
      }
      const res = await fetch('/api/export/xlsx', { method: 'POST' });
      const d = await res.json();
      showToast(d.ok ? '已导出 5-Sheet Excel 档案（含 PDF 精读笔记）' : `导出失败：${d.error}`);
    } catch {
      showToast('Excel 导出请求失败');
    }
  }, [showToast]);

  const importPackFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        if (!(await pendingSave.current)) {
          showToast('最新修改尚未保存，已暂停导入。请重新保存后重试');
          return;
        }
        const res = await fetch('/api/pack/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: text,
        });
        const d = await res.json();
        if (d.ok) {
          showToast(`已导入课包：${d.packId}`);
          await reloadBootstrap();
        } else {
          showToast(`导入失败：${d.error}`);
        }
      } catch (e) {
        showToast(`JSON 解析失败：${e instanceof Error ? e.message : String(e)}`);
      }
    },
    [reloadBootstrap, showToast],
  );

  return {
    loading,
    error,
    packs,
    pack,
    user,
    promptPresets,
    scope,
    setScope,
    activeWeekId: user?.activeWeekId || pack?.weeks[0]?.id || 'W01',
    activeDay: user?.activeDay || 1,
    selectWeekAndDay,
    isNightTheme: isDarkThemeId(user?.settings.theme),
    toggleDayNight,
    toastMsg,
    showToast,
    copyToClipboard,
    renderPromptTemplate,
    pickStance,
    saveReflection,
    togglePropDone,
    cycleThinkerStatus,
    saveNodeCoord,
    updateSetting,
    switchDebateStyle,
    upsertCard,
    deleteCard,
    addMarginNote,
    deleteMarginNote,
    addCustomDebateNode,
    deleteCustomDebateNode,
    addCustomEdge,
    addPdfAnnotation,
    updatePdfAnnotation,
    deletePdfAnnotation,
    savePdfProgress,
    exportAnnotatedPdf,
    saveChatSessions,
    exportExcel,
    importPackFile,
    reloadBootstrap,
  };
}
