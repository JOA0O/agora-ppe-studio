import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ApiConfigModal } from './components/ApiConfigModal';
import { AtlasModals } from './components/AtlasModals';
import { CardsNotesDrawer } from './components/CardsNotesDrawer';
import { SettingsDrawer } from './components/SettingsDrawer';
import { TopNavBar } from './components/TopNavBar';
import { useAgoraChat } from './hooks/useAgoraChat';
import { useAtlasStore } from './hooks/useAtlasStore';
import { useGuidedTour } from './hooks/useGuidedTour';
import { useLlmConfig } from './hooks/useLlmConfig';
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
} from './types/atlas';

export interface AtlasShellProps {
  readonly className?: string;
}

const AtlasShell: React.FC<AtlasShellProps> = ({ className = '' }) => {
  const store = useAtlasStore();
  const llm = useLlmConfig(store.showToast);
  const pathFinder = usePathFinder();
  const tour = useGuidedTour();
  const navigate = useNavigate();
  const location = useLocation();

  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [selectedThinkerId, setSelectedThinkerId] = useState<string | null>(null);
  const [cardsDrawerOpen, setCardsDrawerOpen] = useState(false);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);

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

  const chat = useAgoraChat(
    store.user?.chatSessions ?? [],
    llm.config,
    store.pack?.weeks ?? [],
    store.saveChatSessions,
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCardsDrawerOpen(false);
        setSettingsDrawerOpen(false);
        setApiModalOpen(false);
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
  const activeWeek = pack.weeks.find((w) => w.id === store.activeWeekId) ?? pack.weeks[0];
  const debateWeekScope = store.scope === 'ALL' ? activeWeek.id : store.scope;

  const handleScopeChange = (val: string) => {
    pathFinder.clear();
    tour.stop();
    if (location.pathname === '/debate' && val === 'ALL') {
      store.showToast('辩论树按周聚焦展示，请切换到星图或时间轴浏览全景总图');
      return;
    }
    store.setScope(val);
  };

  const handleJumpView = (
    wid: string,
    route: '/library' | '/constellation' | '/timeline' | '/debate',
  ) => {
    store.setScope(wid);
    navigate(route);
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
    const w = pack.weeks.find((x) => x.id === tour.weekId) ?? activeWeek;
    tour.stop();
    navigate('/');
    void chat.openCurriculumWeek(w);
  };

  const handleSendExcerptToAgora = (book: LibraryBook, ann: PdfAnnotation) => {
    const formattedTitle = book.title.startsWith('《') ? book.title : `《${book.title}》`;
    const question = [
      `我在精读 ${formattedTitle} 第 ${ann.page} 页时标了一处【${ann.tag}】：`,
      ann.quote ? `“${ann.quote}”` : '',
      ann.note ? `我的想法是：${ann.note}` : '',
      '请先帮我通俗讲清这段话的要点，再带我往深处拆解。',
    ]
      .filter(Boolean)
      .join(' ');
    navigate('/');
    void chat.sendMessage(question, {
      forceNewFree: true,
      kind: 'free',
      newSessionTitle: `精读：${book.title.slice(0, 14)}`,
      weekId: book.weekId,
      chapterContext: `${book.weekId} 原典精读：${book.title}（${book.author}），第 ${ann.page} 页。`,
    });
    store.showToast('已将 PDF 摘录与笔记送往自由对话');
  };

  const handleSaveGlossaryCard = (entry: ConceptGlossaryEntry) => {
    const firstPhil = entry.philosophers[0];
    void store.upsertCard({
      quarter: chat.activeSession?.weekId ?? '雅典广场',
      thinkerId: firstPhil?.thinkerId ?? '',
      thinker: entry.philosophers.map((p) => p.name).join(' / ') || '哲学概念',
      work: entry.category,
      concept: entry.term,
      proposition: entry.definition,
      boundary: entry.premiseAndBoundary,
      adversaries: entry.relatedTerms.join('、'),
      realCase: `来自 Agora 思辨：${chat.activeSession?.title ?? entry.term}`,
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
        leftSidebarOpen={leftSidebarOpen}
        isNightTheme={store.isNightTheme}
        llmReady={llm.config.ready}
        llmModelLabel={llm.config.model || llm.config.provider}
        onToggleLeftSidebar={() => setLeftSidebarOpen((p) => !p)}
        onToggleDayNight={() => void store.toggleDayNight()}
        onOpenApiConfig={() => setApiModalOpen(true)}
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
              leftSidebarOpen={leftSidebarOpen}
              freeSessions={chat.freeSessions}
              activeFreeSessions={chat.activeFreeSessions}
              archivedFreeSessions={chat.archivedFreeSessions}
              curriculumSessions={chat.curriculumSessions}
              curriculumSessionsByWeek={chat.curriculumSessionsByWeek}
              activeSessionId={chat.activeSessionId}
              activeSession={chat.activeSession}
              depth={chat.depth}
              isStreaming={chat.isStreaming}
              activeTerm={chat.activeTerm}
              llmReady={llm.config.ready}
              llmModelLabel={llm.config.model || llm.config.provider}
              onChangeDepth={chat.setDepth}
              onNewChat={chat.startNewChat}
              onSelectSession={chat.selectSession}
              onRenameSession={(id, title) => {
                chat.renameSession(id, title);
                store.showToast('已重命名对话');
              }}
              onArchiveSession={(id) => {
                chat.archiveSession(id);
                store.showToast('已归档至「已归档对话」');
              }}
              onUnarchiveSession={(id) => {
                chat.unarchiveSession(id);
                store.showToast('已取消归档，移回自由对话');
              }}
              onDeleteSession={chat.deleteSession}
              onOpenCurriculumWeek={chat.openCurriculumWeek}
              onResetCurriculumWeek={chat.resetCurriculumWeek}
              onSendMessage={chat.sendMessage}
              onStopStreaming={chat.stopStreaming}
              onOpenTerm={chat.openConceptTerm}
              onCloseTerm={chat.closeConceptSidebar}
              onSaveGlossaryCard={handleSaveGlossaryCard}
              onCopyConceptPrompt={handleCopyConceptPrompt}
              onJumpView={handleJumpView}
              onFlyToThinker={handleFlyToThinker}
              onOpenApiConfig={() => setApiModalOpen(true)}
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
              focusMode={false}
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
              focusMode={false}
              selectedThinkerId={selectedThinkerId}
              onSelectThinkerId={setSelectedThinkerId}
              pathModeActive={pathFinder.active}
              pathPicks={pathFinder.picks}
              pathResult={pathFinder.result}
              pathStatusText={pathFinder.statusText}
              onPathPick={pathFinder.pickNode}
              onExitPathMode={pathFinder.clear}
              onScopeChange={handleScopeChange}
              onTogglePathMode={() => {
                tour.stop();
                pathFinder.toggle();
              }}
              onStartTour={handleStartTour}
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
              focusMode={false}
              selectedThinkerId={selectedThinkerId}
              onSelectThinkerId={setSelectedThinkerId}
              pathModeActive={pathFinder.active}
              pathPicks={pathFinder.picks}
              pathResult={pathFinder.result}
              pathStatusText={pathFinder.statusText}
              onPathPick={pathFinder.pickNode}
              onExitPathMode={pathFinder.clear}
              onScopeChange={handleScopeChange}
              onTogglePathMode={() => {
                tour.stop();
                pathFinder.toggle();
              }}
              onStartTour={handleStartTour}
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
              focusMode={false}
              onScopeChange={handleScopeChange}
              onAddChildBranch={(wid, pid) => setDebateModal({ open: true, weekId: wid, parentId: pid })}
              onDeleteCustomBranch={(wid, nid) => void store.deleteCustomDebateNode(wid, nid)}
              onCopyDebatePrompt={handleCopyDebatePrompt}
              onJumpToThinker={handleFlyToThinker}
            />
          }
        />
      </Routes>

      <ApiConfigModal
        open={apiModalOpen}
        config={llm.config}
        saving={llm.saving}
        onClose={() => setApiModalOpen(false)}
        onSave={llm.saveConfig}
        onTest={llm.testConnection}
      />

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
