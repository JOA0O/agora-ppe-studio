import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  GitBranch,
  History,
  Orbit,
} from 'lucide-react';
import { AgoraLeftSidebar } from '../components/AgoraLeftSidebar';
import { ConceptCardSidebar } from '../components/ConceptCardSidebar';
import { FloatingPromptComposer } from '../components/FloatingPromptComposer';
import { SocraticResponseCard } from '../components/SocraticResponseCard';
import type {
  ConceptGlossaryEntry,
  CurriculumPack,
  QuickModeId,
  SocraticFollowUpKind,
  SocraticTurn,
  StanceChoice,
  UserProfile,
  WeekModule,
} from '../types/atlas';

export interface LearningTreePageProps {
  readonly pack: CurriculumPack;
  readonly user: UserProfile;
  readonly activeWeek: WeekModule;
  readonly activeDay: number;
  readonly leftSidebarOpen: boolean;
  readonly focusMode: boolean;
  readonly activeThreadId: string;
  readonly isFlagship: boolean;
  readonly turns: readonly SocraticTurn[];
  readonly activeTerm: string | null;
  readonly quickMode: QuickModeId;
  readonly onChangeQuickMode: (mode: QuickModeId) => void;
  readonly onSelectFlagship: () => void;
  readonly onSelectWeek: (weekId: string) => void;
  readonly onSelectDay: (day: number) => void;
  readonly onOpenTerm: (term: string) => void;
  readonly onCloseTerm: () => void;
  readonly onFollowUp: (kind: SocraticFollowUpKind, turn: SocraticTurn) => string;
  readonly onSubmitComposer: (text: string) => string;
  readonly onPickStance: (propId: string, stance: StanceChoice) => void;
  readonly onToggleDone: (propId: string, thinkerId: string) => void;
  readonly onCopyTurnPrompt: (turn: SocraticTurn) => void;
  readonly onSaveGlossaryCard: (entry: ConceptGlossaryEntry) => void;
  readonly onCopyConceptPrompt: (entry: ConceptGlossaryEntry) => void;
  readonly onJumpView: (weekId: string, route: '/library' | '/constellation' | '/timeline' | '/debate') => void;
  readonly onFlyToThinker: (weekId: string, thinkerId: string) => void;
  readonly onOpenSettings: () => void;
}

export const LearningTreePage: React.FC<LearningTreePageProps> = ({
  pack,
  user,
  activeWeek,
  activeDay,
  leftSidebarOpen,
  focusMode,
  activeThreadId,
  isFlagship,
  turns,
  activeTerm,
  quickMode,
  onChangeQuickMode,
  onSelectFlagship,
  onSelectWeek,
  onSelectDay,
  onOpenTerm,
  onCloseTerm,
  onFollowUp,
  onSubmitComposer,
  onPickStance,
  onToggleDone,
  onCopyTurnPrompt,
  onSaveGlossaryCard,
  onCopyConceptPrompt,
  onJumpView,
  onFlyToThinker,
  onOpenSettings,
}) => {
  const [readingsOpen, setReadingsOpen] = useState(false);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);

  const scrollToTurn = (turnId: string) => {
    window.setTimeout(() => {
      document.getElementById(turnId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleFollowUpClick = (kind: SocraticFollowUpKind, turn: SocraticTurn) => {
    const newId = onFollowUp(kind, turn);
    scrollToTurn(newId);
  };

  const handleComposerSubmit = (text: string) => {
    const newId = onSubmitComposer(text);
    scrollToTurn(newId);
  };

  const handleNewInquiry = () => {
    composerInputRef.current?.focus();
    composerInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-paper dark:bg-paper pt-[52px] transition-colors duration-200">
      {/* Left Collapsible Sidebar: Exploration History & 12-Week Tree + Current Dialogue Logic Tree */}
      <AgoraLeftSidebar
        open={leftSidebarOpen && !focusMode}
        pack={pack}
        propProgress={user.propProgress}
        activeThreadId={activeThreadId}
        activeWeekId={activeWeek.id}
        turns={turns}
        onNewInquiry={handleNewInquiry}
        onSelectFlagship={onSelectFlagship}
        onSelectWeek={onSelectWeek}
        onJumpView={onJumpView}
        onJumpTurn={scrollToTurn}
        onOpenSettings={onOpenSettings}
      />

      {/* Central Main Area: 720px Socratic Dialogue Stream + Fixed Floating Composer */}
      <main className="custom-scroll relative flex flex-1 flex-col overflow-y-auto bg-paper dark:bg-paper">
        <div className="mx-auto w-full max-w-[720px] flex-1 px-5 pb-44 pt-7 sm:px-6">
          {/* Weekly 7-Day Proposition Strip & Primary Readings Bar (shown when studying any of W01-W12) */}
          {!isFlagship && (
            <div className="mb-7 space-y-3 rounded-card border border-hairline bg-sheet dark:bg-sheet p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] font-semibold text-academy dark:text-academy">
                    {activeWeek.id} · {activeWeek.theme} · {activeWeek.difficulty}
                  </div>
                  <h1 className="mt-0.5 font-serif text-[19px] font-semibold text-ink dark:text-ink">
                    {activeWeek.title}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onJumpView(activeWeek.id, '/library')}
                    className="inline-flex items-center gap-1 rounded-control border border-academy/40 bg-academy/10 px-2.5 py-1 text-[11.5px] font-medium text-academy hover:bg-academy hover:text-onAcademy"
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>本周原典 PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpView(activeWeek.id, '/constellation')}
                    className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk hover:border-academy hover:text-academy"
                  >
                    <Orbit className="h-3 w-3" />
                    <span>本周星图</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpView(activeWeek.id, '/timeline')}
                    className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk hover:border-academy hover:text-academy"
                  >
                    <History className="h-3 w-3" />
                    <span>时间轴</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpView(activeWeek.id, '/debate')}
                    className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk hover:border-academy hover:text-academy"
                  >
                    <GitBranch className="h-3 w-3" />
                    <span>辩论树</span>
                  </button>
                </div>
              </div>

              {/* 7-Day Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeWeek.dailyPropositions.map((dp) => {
                    const isCurr = dp.day === activeDay;
                    const isDone = Boolean(user.propProgress[dp.id]?.done);
                    return (
                      <button
                        key={dp.id}
                        type="button"
                        onClick={() => onSelectDay(dp.day)}
                        className={
                          isCurr
                            ? 'inline-flex items-center gap-1 rounded-full bg-academy px-3 py-1 font-mono text-[11.5px] font-semibold text-onAcademy transition-all'
                            : isDone
                              ? 'inline-flex items-center gap-1 rounded-full border border-sage/40 bg-sage/10 px-2.5 py-1 font-mono text-[11.5px] font-medium text-sage transition-all hover:border-sage'
                              : 'inline-flex items-center gap-1 rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 font-mono text-[11.5px] text-softInk dark:text-softInk transition-all hover:border-hairlineStrong hover:text-ink'
                        }
                      >
                        <span>Day {dp.day}</span>
                        {isDone && <Check className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setReadingsOpen((p) => !p)}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-graphite dark:text-graphite hover:text-academy"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>本周原典书单 ({activeWeek.readings.length})</span>
                  <ChevronDown
                    className={
                      readingsOpen
                        ? 'h-3.5 w-3.5 rotate-180 transition-transform'
                        : 'h-3.5 w-3.5 transition-transform'
                    }
                  />
                </button>
              </div>

              {/* Collapsible Weekly Primary Readings */}
              <div className="accordion-grid" data-open={readingsOpen ? 'true' : 'false'}>
                <div className="accordion-inner">
                  <div className="grid grid-cols-1 gap-2 border-t border-hairline pt-3 sm:grid-cols-2">
                    {activeWeek.readings.map((r, idx) => (
                      <div
                        key={`${activeWeek.id}-rd-${idx}`}
                        className="rounded-control border border-hairline bg-parchment/55 dark:bg-parchment/55 px-3 py-2"
                      >
                        <div className="text-[11px] font-semibold text-academy dark:text-academy">
                          {r.type}
                        </div>
                        <div className="mt-0.5 text-[12.5px] font-medium text-ink dark:text-ink">
                          {r.title}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-graphite dark:text-graphite">
                          {r.note}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Socratic Dialogue Turn Stream */}
          <div className="space-y-9">
            {turns.map((turn) => (
              <SocraticResponseCard
                key={turn.id}
                turn={turn}
                activeTerm={activeTerm}
                propRecord={turn.propId ? user.propProgress[turn.propId] : undefined}
                blindFirst={user.settings.blindFirst}
                onTermClick={onOpenTerm}
                onFollowUp={handleFollowUpClick}
                onCopyPrompt={onCopyTurnPrompt}
                onPickStance={onPickStance}
                onToggleDone={onToggleDone}
                onFlyToThinker={(tid) => onFlyToThinker(activeWeek.id, tid)}
              />
            ))}
          </div>
        </div>

        {/* Sticky Floating Rounded Composer with 4 Quick-Mode Pills */}
        <FloatingPromptComposer
          activeMode={quickMode}
          onChangeMode={onChangeQuickMode}
          onSubmit={handleComposerSubmit}
          inputRef={composerInputRef}
        />
      </main>

      {/* Right Slide-Out Concept Card Sidebar (Collapsed by Default; Slides Out on Highlighted Term Click) */}
      <ConceptCardSidebar
        open={Boolean(activeTerm) && !focusMode}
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
