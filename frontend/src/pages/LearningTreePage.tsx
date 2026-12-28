import React, { useRef } from 'react';
import { Archive, ArchiveRestore, BookOpen, Orbit, PlugZap } from 'lucide-react';
import { AgoraColumnLogo } from '../components/AgoraColumnLogo';
import { AgoraLeftSidebar } from '../components/AgoraLeftSidebar';
import { ConceptCardSidebar } from '../components/ConceptCardSidebar';
import { FloatingPromptComposer } from '../components/FloatingPromptComposer';
import { PropositionTray } from '../components/PropositionTray';
import { SocraticResponseCard } from '../components/SocraticResponseCard';
import { usePropositionSuggestions } from '../hooks/usePropositionSuggestions';
import type {
  ChatDepthId,
  ChatSession,
  ConceptGlossaryEntry,
  CurriculumPack,
  UserProfile,
  WeekModule,
} from '../types/atlas';

export interface LearningTreePageProps {
  readonly pack: CurriculumPack;
  readonly user: UserProfile;
  readonly leftSidebarOpen: boolean;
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
  readonly llmReady: boolean;
  readonly llmModelLabel: string;
  readonly onChangeDepth: (depth: ChatDepthId) => void;
  readonly onNewChat: () => void;
  readonly onSelectSession: (sessionId: string) => void;
  readonly onRenameSession: (sessionId: string, newTitle: string) => void;
  readonly onArchiveSession: (sessionId: string) => void;
  readonly onUnarchiveSession: (sessionId: string) => void;
  readonly onDeleteSession: (sessionId: string) => void;
  readonly onOpenCurriculumWeek: (week: WeekModule) => Promise<void>;
  readonly onResetCurriculumWeek: (weekId: string) => void;
  readonly onSendMessage: (question: string) => Promise<string | null>;
  readonly onStopStreaming: () => void;
  readonly onOpenTerm: (term: string) => void;
  readonly onCloseTerm: () => void;
  readonly onSaveGlossaryCard: (entry: ConceptGlossaryEntry) => void;
  readonly onCopyConceptPrompt: (entry: ConceptGlossaryEntry) => void;
  readonly onJumpView: (
    weekId: string,
    route: '/library' | '/constellation' | '/timeline' | '/debate',
  ) => void;
  readonly onFlyToThinker: (weekId: string, thinkerId: string) => void;
  readonly onOpenApiConfig: () => void;
}

export const LearningTreePage: React.FC<LearningTreePageProps> = ({
  pack,
  user,
  leftSidebarOpen,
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
  llmReady,
  llmModelLabel,
  onChangeDepth,
  onNewChat,
  onSelectSession,
  onRenameSession,
  onArchiveSession,
  onUnarchiveSession,
  onDeleteSession,
  onOpenCurriculumWeek,
  onResetCurriculumWeek,
  onSendMessage,
  onStopStreaming,
  onOpenTerm,
  onCloseTerm,
  onSaveGlossaryCard,
  onCopyConceptPrompt,
  onJumpView,
  onFlyToThinker,
  onOpenApiConfig,
}) => {
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);

  const suggestions = usePropositionSuggestions(
    pack,
    user,
    freeSessions,
    curriculumSessions,
    activeSession,
    llmReady,
  );

  const scrollToTurn = (turnId: string) => {
    window.setTimeout(() => {
      document.getElementById(turnId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleSend = (text: string) => {
    void onSendMessage(text).then((newId) => {
      if (newId) scrollToTurn(newId);
    });
  };

  const isInActiveChat = Boolean(activeSession && activeSession.turns.length > 0);
  const linkedWeek = activeSession?.weekId
    ? pack.weeks.find((w) => w.id === activeSession.weekId)
    : undefined;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-paper dark:bg-paper pt-[52px] transition-colors duration-200">
      {/* Collapsible Left Sidebar: Free Conversations (Top) + Systematic 12-Week Framework (Bottom) */}
      <AgoraLeftSidebar
        open={leftSidebarOpen}
        pack={pack}
        activeFreeSessions={activeFreeSessions}
        archivedFreeSessions={archivedFreeSessions}
        curriculumSessionsByWeek={curriculumSessionsByWeek}
        activeSession={activeSession}
        activeSessionId={activeSessionId}
        onNewChat={() => {
          onNewChat();
          window.setTimeout(() => composerInputRef.current?.focus(), 60);
        }}
        onSelectSession={onSelectSession}
        onRenameSession={onRenameSession}
        onArchiveSession={onArchiveSession}
        onUnarchiveSession={onUnarchiveSession}
        onDeleteSession={onDeleteSession}
        onOpenCurriculumWeek={(w) => void onOpenCurriculumWeek(w)}
        onResetCurriculumWeek={onResetCurriculumWeek}
        onJumpTurn={scrollToTurn}
      />

      {/* Center Column: Serene Welcome Stage OR 720px Dialogue Stream + Composer */}
      <main className="custom-scroll relative flex flex-1 flex-col overflow-y-auto bg-paper dark:bg-paper">
        <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-5 pb-36 pt-8 sm:px-6">
          {!isInActiveChat || !activeSession ? (
            /* Zero-Friction Open Inquiry Welcome Stage with Contextual Propositions */
            <div className="my-auto flex flex-col items-center py-6 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-sheet dark:bg-sheet text-academy shadow-composer">
                <AgoraColumnLogo className="h-7 w-7" />
              </div>

              <h1 className="font-serif text-[28px] font-semibold tracking-tight text-ink dark:text-ink sm:text-[31px]">
                在雅典广场，从任何困惑开始
              </h1>
              <p className="mt-2.5 max-w-[540px] text-[14.5px] leading-[1.75] text-graphite dark:text-graphite">
                直接发问即可开启自由对话；也可以基于你最近学过的章节、书库批注或刚聊过的话题，一键生成思辨命题。
              </p>

              {/* Context-Aware Propositions: Study-driven vs Chat-driven */}
              <PropositionTray
                variant="welcome"
                mode={suggestions.mode}
                propositions={suggestions.propositions}
                contextHint={suggestions.contextHint}
                generating={suggestions.generating}
                llmReady={llmReady}
                generatedBy={suggestions.generatedBy}
                disabled={isStreaming}
                onChangeMode={suggestions.setMode}
                onRefresh={() => void suggestions.refreshPropositions()}
                onSelectProposition={(prop) => handleSend(prop.question)}
              />

              {/* Quiet API Setup Prompt when API key is not configured yet */}
              {!llmReady && (
                <button
                  type="button"
                  onClick={onOpenApiConfig}
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-hairline bg-parchment/80 dark:bg-parchment/80 px-4 py-1.5 text-[12px] text-softInk dark:text-softInk transition-colors hover:border-academy hover:text-academy"
                >
                  <PlugZap className="h-3.5 w-3.5 text-academy" />
                  <span>尚未接入模型 API（支持 DeepSeek / OpenAI / Gemini / Ollama）· 点击 10 秒配置</span>
                </button>
              )}
            </div>
          ) : (
            /* Active Conversation Stream */
            <div className="space-y-8">
              {/* Quiet Archived Banner when browsing an archived free chat */}
              {activeSession.archived && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-4 py-2.5 text-[12px]">
                  <div className="flex items-center gap-2 text-softInk dark:text-softInk">
                    <Archive className="h-3.5 w-3.5 text-graphite" />
                    <span>
                      此对话已归档
                      {activeSession.archivedAt ? `（${activeSession.archivedAt}）` : ''}
                      ，继续发问将自动移回自由对话。
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnarchiveSession(activeSession.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-hairlineStrong bg-sheet dark:bg-sheet px-2.5 py-1 text-[11.5px] font-medium text-academy transition-colors hover:border-academy"
                  >
                    <ArchiveRestore className="h-3.5 w-3.5" />
                    <span>取消归档</span>
                  </button>
                </div>
              )}

              {/* Whisper-quiet Chapter Context Strip when inside a systematic curriculum thread */}
              {linkedWeek && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-hairline bg-parchment/60 dark:bg-parchment/60 px-4 py-2.5 text-[12px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-softInk dark:text-softInk">
                      <strong className="font-mono text-academy">{linkedWeek.id}</strong> ·{' '}
                      {linkedWeek.title}
                    </span>
                    {activeSession.kind === 'curriculum' && (
                      <span className="rounded-full border border-hairline bg-sheet dark:bg-sheet px-2 py-0.5 text-[10.5px] text-graphite dark:text-graphite">
                        已收纳于系统学习框架
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => onJumpView(linkedWeek.id, '/library')}
                      className="inline-flex items-center gap-1 text-academy hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>精读本章原典 PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpView(linkedWeek.id, '/constellation')}
                      className="inline-flex items-center gap-1 text-graphite dark:text-graphite hover:text-academy"
                    >
                      <Orbit className="h-3.5 w-3.5" />
                      <span>本章知识图谱</span>
                    </button>
                  </div>
                </div>
              )}

              {activeSession.turns.map((turn) => (
                <SocraticResponseCard
                  key={turn.id}
                  turn={turn}
                  activeTerm={activeTerm}
                  disabledFollowUps={isStreaming}
                  onTermClick={onOpenTerm}
                  onFollowUpQuestion={handleSend}
                  onOpenApiConfig={onOpenApiConfig}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sticky Minimalist Bottom Composer */}
        <FloatingPromptComposer
          depth={depth}
          isStreaming={isStreaming}
          llmReady={llmReady}
          llmModelLabel={llmModelLabel}
          showPropositionTrigger={isInActiveChat}
          propositionMode={suggestions.mode}
          propositions={suggestions.propositions}
          propositionHint={suggestions.contextHint}
          propositionGenerating={suggestions.generating}
          propositionGeneratedBy={suggestions.generatedBy}
          onChangePropositionMode={suggestions.setMode}
          onRefreshPropositions={() => void suggestions.refreshPropositions()}
          onChangeDepth={onChangeDepth}
          onSubmit={handleSend}
          onStop={onStopStreaming}
          onOpenApiConfig={onOpenApiConfig}
          inputRef={composerInputRef}
        />
      </main>

      {/* Slide-out Right Concept Card Sidebar (Collapsed by default; opens on highlighted term click) */}
      <ConceptCardSidebar
        open={Boolean(activeTerm)}
        term={activeTerm}
        onClose={onCloseTerm}
        onSelectRelatedTerm={onOpenTerm}
        onSaveToMyCards={onSaveGlossaryCard}
        onCopyConceptPrompt={onCopyConceptPrompt}
        onFlyToPhilosopher={onFlyToThinker}
      />
    </div>
  );
};

export default LearningTreePage;
