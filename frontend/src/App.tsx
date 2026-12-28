import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AtlasModals } from './components/AtlasModals';
import { CardsNotesDrawer } from './components/CardsNotesDrawer';
import { SettingsDrawer } from './components/SettingsDrawer';
import { TopNavBar } from './components/TopNavBar';
import { useAgoraDialogue } from './hooks/useAgoraDialogue';
import { useAtlasStore } from './hooks/useAtlasStore';
import { useGuidedTour } from './hooks/useGuidedTour';
import { usePathFinder } from './hooks/usePathFinder';
import { ConstellationPage } from './pages/ConstellationPage';
import { DebateTreePage } from './pages/DebateTreePage';
import { LearningTreePage } from './pages/LearningTreePage';
import { LibraryPage } from './pages/LibraryPage';
import { TimelinePage } from './pages/TimelinePage';
import type {
  ConceptCard,
  ConceptGlossaryEntry,
  DebateNode,
  LibraryBook,
  PdfAnnotation,
  ScopedThinker,
  SocraticTurn,
  WeekModule,
} from './types/atlas';

export interface AtlasShellProps {
  readonly className?: string;
}

const FALLBACK_WEEK: WeekModule = {
  id: 'W01',
  volumeId: 'V1',
  order: 1,
  prereq: [],
  title: '认识的边界',
  theme: '认识论与科学哲学',
  difficulty: '入门→硬核',
  estHours: 6,
  coreQuestion: '',
  readings: [],
  thinkers: [],
  edges: [],
  dailyPropositions: [
    {
      id: 'W01-D1',
      day: 1,
      thinkerId: 'hume',
      nextTopic: '',
      proposition: '',
      context: '',
      rebuttals: [],
      leadsTo: '',
    },
  ],
  debateTree: [],
};

const AtlasShell: React.FC<AtlasShellProps> = ({ className = '' }) => {
  const store = useAtlasStore();
  const pathFinder = usePathFinder();
  const tour = useGuidedTour();
  const navigate = useNavigate();
  const location = useLocation();

  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [selectedThinkerId, setSelectedThinkerId] = useState<string | null>(null);
  const [cardsDrawerOpen, setCardsDrawerOpen] = useState(false);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);

  const [cardModal, setCardModal] = useState<{
    open: boolean;
    editCard?: ConceptCard | null;
    prefillThinker?: ScopedThinker | null;
  }>({ open: false });

  const [debateModal, setDebateModal] = useState<{
    open: boolean;
    parentId: string | null;
    weekId: string;
  }>({ open: false, parentId: null, weekId: 'W01' });

  const [edgeModal, setEdgeModal] = useState<{
    open: boolean;
    thinkers: readonly ScopedThinker[];
    defaultSourceId: string | null;
  }>({ open: false, thinkers: [], defaultSourceId: null });

  const activeWeek =
    store.pack?.weeks.find((w) => w.id === store.activeWeekId) ??
    store.pack?.weeks[0] ??
    FALLBACK_WEEK;

  const agora = useAgoraDialogue(activeWeek, store.activeDay);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCardsDrawerOpen(false);
        setSettingsDrawerOpen(false);
        setCardModal({ open: false });
        setDebateModal((p) => ({ ...p, open: false }));
        setEdgeModal((p) => ({ ...p, open: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (store.loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-paper font-serif text-sm text-graphite">
        正在展开 Agora · 雅典广场...
      </div>
    );
  }

  if (store.error || !store.pack || !store.user) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-paper text-sm text-terracotta">
        <div>无法连接本地服务：{store.error ?? '数据为空'}</div>
        <button
          type="button"
          onClick={() => void store.reloadBootstrap()}
          className="rounded-control bg-academy px-4 py-1.5 text-xs font-medium text-onAcademy"
        >
          重试加载
        </button>
      </div>
    );
  }

  const { pack, user } = store;
  const debateWeekScope = store.scope === 'ALL' ? activeWeek.id : store.scope;

  const handleScopeChange = (val: string) => {
    pathFinder.clear();
    tour.stop();
    if (location.pathname === '/debate' && val === 'ALL') {
      store.showToast('辩论树按周聚焦展示，请切换到星图或时间轴浏览全景总图');
      return;
    }
    store.setScope(val);
    if (location.pathname === '/' && val !== 'ALL') {
      agora.selectWeekThread(val);
    }
  };

  const handleSelectWeekFromSidebar = (wid: string) => {
    const w = pack.weeks.find((x) => x.id === wid) ?? pack.weeks[0];
    const firstUndone = w.dailyPropositions.find((dp) => !user.propProgress[dp.id]?.done);
    store.selectWeekAndDay(wid, firstUndone ? firstUndone.day : 1);
    agora.selectWeekThread(wid);
  };

  const handleJumpView = (
    wid: string,
    route: '/library' | '/constellation' | '/timeline' | '/debate',
  ) => {
    store.setScope(wid);
    navigate(route);
  };

  const handleSendExcerptToAgora = (book: LibraryBook, ann: PdfAnnotation) => {
    store.selectWeekAndDay(book.weekId, 1);
    agora.selectWeekThread(book.weekId);
    agora.setQuickMode('原典精读');
    const formattedTitle = book.title.startsWith('《') ? book.title : `《${book.title}》`;
    const promptPiece = [
      `精读 ${formattedTitle} 第 ${ann.page} 页【${ann.tag}】：`,
      ann.quote ? `“${ann.quote}”` : '',
      ann.note ? `我的批注：${ann.note}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    agora.submitUserPrompt(promptPiece, {
      threadKey: `${book.weekId}-D1`,
      mode: '原典精读',
      topicTitle: `${book.weekId} · ${book.title}`,
    });
    navigate('/');
    store.showToast('已将 PDF 摘录与批注送往雅典广场展开思辨');
  };

  const handleFlyToThinker = (wid: string, thinkerId: string) => {
    store.setScope(wid);
    setSelectedThinkerId(thinkerId);
    navigate('/constellation');
  };

  const handleStartTour = () => {
    const targetWeekId = store.scope === 'ALL' ? activeWeek.id : store.scope;
    const w = pack.weeks.find((x) => x.id === targetWeekId) ?? activeWeek;
    store.setScope(w.id);
    pathFinder.clear();
    const firstStop = tour.startForWeek(w);
    if (firstStop) setSelectedThinkerId(firstStop.thinkerId);
    if (location.pathname !== '/constellation' && location.pathname !== '/timeline') {
      navigate('/constellation');
    }
  };

  const handleTourStep = (delta: number) => {
    const stop = tour.step(delta);
    if (stop) {
      setSelectedThinkerId(stop.thinkerId);
    } else if (delta > 0) {
      store.showToast('本周 7 天每日命题巡游完成！');
    }
  };

  const handleTourJumpArena = () => {
    if (tour.currentStop) {
      store.selectWeekAndDay(tour.weekId, tour.currentStop.day);
      agora.selectWeekThread(tour.weekId);
    }
    tour.stop();
    navigate('/');
  };

  const handleToggleLeftSidebar = () => {
    if (focusMode) {
      setFocusMode(false);
      setLeftSidebarOpen(true);
    } else {
      setLeftSidebarOpen((p) => !p);
    }
  };

  const handleToggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      store.showToast(next ? '已进入专注模式（隐藏侧边栏）' : '已退出专注模式');
      return next;
    });
  };

  const handleCopyTurnPrompt = (turn: SocraticTurn) => {
    const dpRec = turn.propId ? user.propProgress[turn.propId] : undefined;
    const txt = store.renderPromptTemplate({
      weekTitle: agora.currentTopicTitle,
      propId: turn.propId ?? turn.id,
      proposition: turn.userQuestion,
      stance: dpRec?.stance ?? '尚未表态（请先审问我的立场）',
      reflection: dpRec?.reflection ?? turn.coreIntuition,
      thinker: turn.quote.source,
      work: turn.quote.source,
      nextTopic: turn.nextBridge ?? '延伸主题交锋',
    });
    void store.copyToClipboard(txt, '已按当前陪练人格复制对抗 Prompt');
  };

  const handleSaveGlossaryCard = (entry: ConceptGlossaryEntry) => {
    const firstPhil = entry.philosophers[0];
    void store.upsertCard({
      quarter: agora.isFlagship ? '雅典广场' : activeWeek.id,
      thinkerId: firstPhil?.thinkerId ?? '',
      thinker: entry.philosophers.map((p) => p.name).join(' / ') || '哲学概念',
      work: entry.category,
      concept: entry.term,
      proposition: entry.definition,
      boundary: entry.premiseAndBoundary,
      adversaries: entry.relatedTerms.join('、'),
      realCase: `来自 Agora 思辨：${agora.currentTopicTitle}`,
      mastery: '已拆解',
    });
  };

  const handleCopyConceptPrompt = (entry: ConceptGlossaryEntry) => {
    const txt = `围绕核心哲学术语【${entry.term}（${entry.en}）】：\n定义：${entry.definition}\n隐含前提与边界：${entry.premiseAndBoundary}\n\n请站在对手学派（关联概念：${entry.relatedTerms.join('、')}）内部向我提出 1 个最尖锐的思想实验或反例。`;
    void store.copyToClipboard(txt, `已复制「${entry.term}」对抗 Prompt`);
  };

  const handleCopyThinkerPrompt = (t: ScopedThinker) => {
    const txt = store.renderPromptTemplate({
      weekTitle: `${t.weekId} · ${t.domain}`,
      propId: t.id,
      proposition: t.propositions.join(' '),
      stance: '请先审问我对这位思想家的理解',
      reflection: '【在此粘贴你的观点或质疑】',
      thinker: t.name,
      work: t.work,
      nextTopic: '对立学派核心交锋',
    });
    void store.copyToClipboard(txt, `已复制「${t.name}」对抗 Prompt`);
  };

  const handleCopyDebatePrompt = (node: DebateNode) => {
    const txt = `围绕辩论树节点【${node.title}（${node.speaker} · ${node.turn}）】：\n${node.summary}\n\n请禁止礼貌附和，找出最脆弱的隐含前提并提出 1 个能帮我长出新分支的尖锐追问。`;
    void store.copyToClipboard(txt, '已复制辩论分支对抗 Prompt');
  };

  const handleCopyCardPrompt = (card: ConceptCard) => {
    const txt = `基于我的概念边界卡 ${card.id}（${card.thinker} ${card.work} — ${card.concept}）：\n命题：${card.proposition}\n边界：${card.boundary}\n\n请扮演对手学派（${card.adversaries}）向我开火：禁止附和，找最易击穿的隐含前提并给 1 个硬核反例。`;
    void store.copyToClipboard(txt, `已复制 ${card.id} 对抗 Prompt`);
  };

  return (
    <div className={`h-screen w-screen overflow-hidden bg-paper text-ink ${className}`}>
      <TopNavBar
        pack={pack}
        scope={store.scope}
        currentTopicTitle={agora.currentTopicTitle}
        leftSidebarOpen={leftSidebarOpen}
        focusMode={focusMode}
        isNightTheme={store.isNightTheme}
        pathModeActive={pathFinder.active}
        tourActive={tour.active}
        onToggleLeftSidebar={handleToggleLeftSidebar}
        onScopeChange={handleScopeChange}
        onToggleFocusMode={handleToggleFocusMode}
        onToggleDayNight={() => void store.toggleDayNight()}
        onTogglePathMode={() => {
          tour.stop();
          pathFinder.toggle();
        }}
        onStartTour={handleStartTour}
        onOpenCards={() => setCardsDrawerOpen(true)}
        onOpenSettings={() => setSettingsDrawerOpen(true)}
      />

      <Routes>
        <Route
          path="/"
          element={
            <LearningTreePage
              pack={pack}
              user={user}
              activeWeek={activeWeek}
              activeDay={store.activeDay}
              leftSidebarOpen={leftSidebarOpen}
              focusMode={focusMode}
              activeThreadId={agora.activeThreadId}
              isFlagship={agora.isFlagship}
              turns={agora.turns}
              activeTerm={agora.activeTerm}
              quickMode={agora.quickMode}
              onChangeQuickMode={agora.setQuickMode}
              onSelectFlagship={agora.selectFlagship}
              onSelectWeek={handleSelectWeekFromSidebar}
              onSelectDay={(d) => store.selectWeekAndDay(activeWeek.id, d)}
              onOpenTerm={(term) => {
                if (focusMode) setFocusMode(false);
                agora.openConceptTerm(term);
              }}
              onCloseTerm={agora.closeConceptSidebar}
              onFollowUp={agora.appendFollowUp}
              onSubmitComposer={(txt) => {
                if (!agora.isFlagship) {
                  const currProp = activeWeek.dailyPropositions.find((x) => x.day === store.activeDay);
                  if (currProp) {
                    void store.saveReflection(currProp.id, txt);
                  }
                }
                return agora.submitUserPrompt(txt);
              }}
              onPickStance={(pid, st) => void store.pickStance(pid, st)}
              onToggleDone={(pid, tid) => void store.togglePropDone(pid, tid)}
              onCopyTurnPrompt={handleCopyTurnPrompt}
              onSaveGlossaryCard={handleSaveGlossaryCard}
              onCopyConceptPrompt={handleCopyConceptPrompt}
              onJumpView={handleJumpView}
              onFlyToThinker={handleFlyToThinker}
              onOpenSettings={() => setSettingsDrawerOpen(true)}
            />
          }
        />
        <Route
          path="/library"
          element={
            <LibraryPage
              pack={pack}
              user={user}
              scope={store.scope}
              leftSidebarOpen={leftSidebarOpen}
              focusMode={focusMode}
              isNightTheme={store.isNightTheme}
              onAddPdfAnnotation={store.addPdfAnnotation}
              onUpdatePdfAnnotation={store.updatePdfAnnotation}
              onDeletePdfAnnotation={store.deletePdfAnnotation}
              onSavePdfProgress={store.savePdfProgress}
              onExportAnnotatedPdf={store.exportAnnotatedPdf}
              onSendExcerptToAgora={handleSendExcerptToAgora}
              onShowToast={store.showToast}
            />
          }
        />
        <Route
          path="/constellation"
          element={
            <ConstellationPage
              pack={pack}
              user={user}
              scope={store.scope}
              focusMode={focusMode}
              selectedThinkerId={selectedThinkerId}
              onSelectThinkerId={setSelectedThinkerId}
              pathModeActive={pathFinder.active}
              pathPicks={pathFinder.picks}
              pathResult={pathFinder.result}
              pathStatusText={pathFinder.statusText}
              onPathPick={pathFinder.pickNode}
              onExitPathMode={pathFinder.clear}
              tourActive={tour.active}
              tourWeekId={tour.weekId}
              tourIndex={tour.index}
              tourTotal={tour.stops?.length ?? 0}
              tourStop={tour.currentStop}
              onTourStep={handleTourStep}
              onTourStop={tour.stop}
              onTourJumpArena={handleTourJumpArena}
              onCycleStatus={(tid) => void store.cycleThinkerStatus(tid)}
              onSaveCoord={(sc, tid, xy) => void store.saveNodeCoord(sc, tid, xy)}
              onCopyThinkerPrompt={handleCopyThinkerPrompt}
              onOpenCreateCard={(t) => setCardModal({ open: true, prefillThinker: t })}
              onOpenCardsDrawer={() => setCardsDrawerOpen(true)}
              onOpenAddEdge={(thinkers, defaultSrc) =>
                setEdgeModal({ open: true, thinkers, defaultSourceId: defaultSrc })
              }
            />
          }
        />
        <Route
          path="/timeline"
          element={
            <TimelinePage
              pack={pack}
              user={user}
              scope={store.scope}
              focusMode={focusMode}
              selectedThinkerId={selectedThinkerId}
              onSelectThinkerId={setSelectedThinkerId}
              pathModeActive={pathFinder.active}
              pathPicks={pathFinder.picks}
              pathResult={pathFinder.result}
              pathStatusText={pathFinder.statusText}
              onPathPick={pathFinder.pickNode}
              onExitPathMode={pathFinder.clear}
              tourActive={tour.active}
              tourWeekId={tour.weekId}
              tourIndex={tour.index}
              tourTotal={tour.stops?.length ?? 0}
              tourStop={tour.currentStop}
              onTourStep={handleTourStep}
              onTourStop={tour.stop}
              onTourJumpArena={handleTourJumpArena}
              onCycleStatus={(tid) => void store.cycleThinkerStatus(tid)}
              onCopyThinkerPrompt={handleCopyThinkerPrompt}
              onOpenCreateCard={(t) => setCardModal({ open: true, prefillThinker: t })}
              onOpenCardsDrawer={() => setCardsDrawerOpen(true)}
              onOpenAddEdge={(thinkers, defaultSrc) =>
                setEdgeModal({ open: true, thinkers, defaultSourceId: defaultSrc })
              }
            />
          }
        />
        <Route
          path="/debate"
          element={
            <DebateTreePage
              pack={pack}
              user={user}
              weekScope={debateWeekScope}
              focusMode={focusMode}
              onAddChildBranch={(wid, pid) => setDebateModal({ open: true, weekId: wid, parentId: pid })}
              onDeleteCustomBranch={(wid, nid) => void store.deleteCustomDebateNode(wid, nid)}
              onCopyDebatePrompt={handleCopyDebatePrompt}
              onJumpToThinker={handleFlyToThinker}
            />
          }
        />
      </Routes>

      <CardsNotesDrawer
        open={cardsDrawerOpen}
        activeWeekId={activeWeek.id}
        cards={user.cards}
        marginNotes={user.marginNotes}
        onClose={() => setCardsDrawerOpen(false)}
        onNewCard={() => setCardModal({ open: true })}
        onEditCard={(c) => setCardModal({ open: true, editCard: c })}
        onDeleteCard={(id) => void store.deleteCard(id)}
        onCopyCardPrompt={handleCopyCardPrompt}
        onAddMarginNote={(tag, book, content) => void store.addMarginNote(tag, book, content)}
        onDeleteMarginNote={(id) => void store.deleteMarginNote(id)}
      />

      <SettingsDrawer
        open={settingsDrawerOpen}
        pack={pack}
        settings={user.settings}
        onClose={() => setSettingsDrawerOpen(false)}
        onUpdateSetting={(k, v) => void store.updateSetting(k, v)}
        onSwitchDebateStyle={(s) => void store.switchDebateStyle(s)}
        onExportExcel={() => void store.exportExcel()}
        onImportPackFile={(f) => void store.importPackFile(f)}
      />

      <AtlasModals
        cardModal={{ ...cardModal, defaultWeekId: activeWeek.id }}
        debateModal={debateModal}
        edgeModal={edgeModal}
        onCloseCard={() => setCardModal({ open: false })}
        onSaveCard={(payload, editId) => {
          void store.upsertCard(payload, editId);
          setCardModal({ open: false });
        }}
        onCloseDebate={() => setDebateModal((p) => ({ ...p, open: false }))}
        onSaveDebate={(payload) => {
          void store.addCustomDebateNode(debateModal.weekId, { ...payload, thinkers: [] });
          setDebateModal((p) => ({ ...p, open: false }));
        }}
        onCloseEdge={() => setEdgeModal((p) => ({ ...p, open: false }))}
        onSaveEdge={(payload) => {
          const targetWeek = store.scope === 'ALL' ? activeWeek.id : store.scope;
          void store.addCustomEdge(targetWeek, payload);
          setEdgeModal((p) => ({ ...p, open: false }));
        }}
      />

      {/* Quiet Bookish Toast Notification */}
      {store.toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border border-hairlineStrong bg-ink px-4 py-2 text-xs font-medium text-paper shadow-observatory">
          {store.toastMsg}
        </div>
      )}
    </div>
  );
};

export interface AppProps {
  readonly className?: string;
}

export const App: React.FC<AppProps> = ({ className = '' }) => (
  <BrowserRouter>
    <AtlasShell className={className} />
  </BrowserRouter>
);

export default App;
