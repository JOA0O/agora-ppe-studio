import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  GitBranch,
  History,
  Orbit,
  Plus,
  Settings,
  Sparkles,
} from 'lucide-react';
import { FLAGSHIP_FREE_WILL_THREAD } from '../data/conceptGlossary';
import { APP_BRAND } from '../data/uiConfig';
import type {
  CurriculumPack,
  PropProgressRecord,
  SocraticTurn,
} from '../types/atlas';

export interface AgoraLeftSidebarProps {
  readonly open: boolean;
  readonly pack: CurriculumPack;
  readonly propProgress: Readonly<Record<string, PropProgressRecord>>;
  readonly activeThreadId: string;
  readonly activeWeekId: string;
  readonly turns: readonly SocraticTurn[];
  readonly onNewInquiry: () => void;
  readonly onSelectFlagship: () => void;
  readonly onSelectWeek: (weekId: string) => void;
  readonly onJumpView: (weekId: string, route: '/library' | '/constellation' | '/timeline' | '/debate') => void;
  readonly onJumpTurn: (turnId: string) => void;
  readonly onOpenSettings: () => void;
}

export const AgoraLeftSidebar: React.FC<AgoraLeftSidebarProps> = ({
  open,
  pack,
  propProgress,
  activeThreadId,
  activeWeekId,
  turns,
  onNewInquiry,
  onSelectFlagship,
  onSelectWeek,
  onJumpView,
  onJumpTurn,
  onOpenSettings,
}) => {
  const [expandedVols, setExpandedVols] = useState<ReadonlySet<string>>(
    () => new Set(['V1', 'V2']),
  );

  const toggleVolume = (volId: string) => {
    setExpandedVols((prev) => {
      const next = new Set(prev);
      if (next.has(volId)) next.delete(volId);
      else next.add(volId);
      return next;
    });
  };

  let totalProps = 0;
  let doneProps = 0;
  pack.weeks.forEach((w) => {
    w.dailyPropositions.forEach((dp) => {
      totalProps += 1;
      if (propProgress[dp.id]?.done) doneProps += 1;
    });
  });

  const isFlagshipActive = activeThreadId === APP_BRAND.flagshipThreadId;

  return (
    <aside
      aria-label="探索历史与对话逻辑脉络树"
      className={
        open
          ? 'flex h-full w-[272px] shrink-0 flex-col border-r border-hairline bg-parchment dark:bg-parchment transition-all duration-300'
          : 'pointer-events-none flex h-full w-0 shrink-0 flex-col overflow-hidden border-r-0 bg-parchment dark:bg-parchment opacity-0 transition-all duration-300'
      }
    >
      {/* Top CTA */}
      <div className="p-3.5 pb-2.5">
        <button
          type="button"
          onClick={onNewInquiry}
          className="flex w-full items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[13px] font-medium text-onAcademy transition-opacity hover:opacity-90 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          <span>新建思辨追问</span>
        </button>
      </div>

      {/* Scrollable Middle: Section 1 (Exploration History & 12-Week Tree) + Section 2 (Current Logic Tree) */}
      <div className="custom-scroll flex-1 space-y-5 overflow-y-auto px-3.5 py-2">
        {/* Section 1: 探索历史 & 12周学习树 */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1.5">
            <h2 className="text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
              探索历史 & 12周学习树
            </h2>
            <span className="font-mono text-[10.5px] text-graphite dark:text-graphite">
              {doneProps}/{totalProps}
            </span>
          </div>

          {/* Pinned Flagship Socratic Showcase */}
          <button
            type="button"
            onClick={onSelectFlagship}
            className={
              isFlagshipActive
                ? 'mb-2.5 flex w-full items-center justify-between gap-2 rounded-control border-l-2 border-academy bg-sheet dark:bg-sheet px-2.5 py-2 text-left transition-colors'
                : 'mb-2.5 flex w-full items-center justify-between gap-2 rounded-control border-l-2 border-transparent px-2.5 py-2 text-left text-softInk dark:text-softInk transition-colors hover:bg-linen/70 dark:hover:bg-linen/70'
            }
          >
            <div className="flex min-w-0 items-center gap-2">
              <Sparkles
                className={
                  isFlagshipActive
                    ? 'h-3.5 w-3.5 shrink-0 text-academy'
                    : 'h-3.5 w-3.5 shrink-0 text-graphite'
                }
              />
              <span
                className={
                  isFlagshipActive
                    ? 'truncate text-[13px] font-semibold text-academy dark:text-academy'
                    : 'truncate text-[13px] font-medium text-ink dark:text-ink'
                }
              >
                {FLAGSHIP_FREE_WILL_THREAD.title}
              </span>
            </div>
            <span
              className={
                isFlagshipActive
                  ? 'h-2 w-2 shrink-0 rounded-full bg-academy'
                  : 'h-2 w-2 shrink-0 rounded-full bg-hairlineStrong'
              }
            />
          </button>

          {/* 4 Volumes × 12 Weeks Compact Tree */}
          <div className="space-y-1.5">
            {pack.volumes.map((vol) => {
              const isOpen = expandedVols.has(vol.id);
              const volWeeks = pack.weeks.filter((w) => w.volumeId === vol.id);
              return (
                <div key={vol.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => toggleVolume(vol.id)}
                    className="flex w-full items-center justify-between rounded-md px-1.5 py-1 text-[11px] font-semibold text-graphite dark:text-graphite transition-colors hover:text-ink dark:hover:text-ink"
                  >
                    <span className="truncate">
                      {vol.code} · {vol.title}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-0.5 pl-1">
                      {volWeeks.map((w) => {
                        const isWeekActive = !isFlagshipActive && activeWeekId === w.id;
                        const wDone = w.dailyPropositions.filter((dp) => propProgress[dp.id]?.done).length;
                        return (
                          <div
                            key={w.id}
                            className={
                              isWeekActive
                                ? 'rounded-control border-l-2 border-academy bg-sheet dark:bg-sheet px-2.5 py-1.5 transition-colors'
                                : 'rounded-control border-l-2 border-transparent px-2.5 py-1.5 transition-colors hover:bg-linen/65 dark:hover:bg-linen/65'
                            }
                          >
                            <button
                              type="button"
                              onClick={() => onSelectWeek(w.id)}
                              className="flex w-full items-center justify-between gap-1.5 text-left"
                            >
                              <span
                                className={
                                  isWeekActive
                                    ? 'truncate text-[12.5px] font-semibold text-academy dark:text-academy'
                                    : 'truncate text-[12.5px] text-softInk dark:text-softInk'
                                }
                              >
                                <span className="mr-1 font-mono text-[11px] opacity-75">{w.id}</span>
                                {w.theme}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-graphite dark:text-graphite">
                                {wDone}/{w.dailyPropositions.length}
                              </span>
                            </button>

                            {/* 7 Daily Pips + Micro Route Shortcuts when Week is Active */}
                            {isWeekActive && (
                              <div className="mt-1.5 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1">
                                  {w.dailyPropositions.map((dp) => {
                                    const done = Boolean(propProgress[dp.id]?.done);
                                    const hasStance = Boolean(propProgress[dp.id]?.stance);
                                    return (
                                      <span
                                        key={dp.id}
                                        title={`Day ${dp.day}`}
                                        className={
                                          done
                                            ? 'h-1.5 w-3 rounded-full bg-sage'
                                            : hasStance
                                              ? 'h-1.5 w-3 rounded-full bg-academy/70'
                                              : 'h-1.5 w-2.5 rounded-full bg-hairlineStrong'
                                        }
                                      />
                                    );
                                  })}
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5 text-[10.5px] text-graphite">
                                  <button
                                    type="button"
                                    onClick={() => onJumpView(w.id, '/library')}
                                    className="inline-flex items-center gap-0.5 hover:text-academy whitespace-nowrap"
                                    title="精读本周原典 PDF"
                                  >
                                    <BookOpen className="h-2.5 w-2.5" />
                                    <span>原典</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onJumpView(w.id, '/constellation')}
                                    className="inline-flex items-center gap-0.5 hover:text-academy whitespace-nowrap"
                                    title="查看本周星图"
                                  >
                                    <Orbit className="h-2.5 w-2.5" />
                                    <span>星图</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onJumpView(w.id, '/timeline')}
                                    className="inline-flex items-center gap-0.5 hover:text-academy whitespace-nowrap"
                                    title="查看本周时间轴"
                                  >
                                    <History className="h-2.5 w-2.5" />
                                    <span>年轴</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onJumpView(w.id, '/debate')}
                                    className="inline-flex items-center gap-0.5 hover:text-academy whitespace-nowrap"
                                    title="查看本周辩论树"
                                  >
                                    <GitBranch className="h-2.5 w-2.5" />
                                    <span>辩树</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: 当前对话的逻辑脉络树 */}
        <section className="border-t border-hairline pt-4">
          <div className="mb-3 flex items-center justify-between px-1.5">
            <h2 className="text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
              当前对话的逻辑脉络树
            </h2>
            <span className="font-mono text-[10px] text-graphite dark:text-graphite">
              {turns.length} 节点
            </span>
          </div>

          <div className="relative space-y-2.5 pl-2.5">
            {/* Vertical Connecting Hairline */}
            <div className="pointer-events-none absolute bottom-3 left-[13px] top-2 w-px bg-hairlineStrong" />

            {turns.map((turn, idx) => {
              const indentClass = idx === 0 ? '' : idx === 1 ? 'pl-2.5' : 'pl-5';
              const dotClass =
                turn.logicNodeKind === 'thesis'
                  ? 'border-2 border-academy bg-sheet'
                  : turn.logicNodeKind === 'antithesis'
                    ? 'bg-terracotta'
                    : 'bg-academy';
              return (
                <button
                  key={turn.id}
                  type="button"
                  onClick={() => onJumpTurn(turn.id)}
                  className={`group relative flex w-full items-start gap-2.5 text-left ${indentClass}`}
                >
                  <span
                    className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-medium leading-snug text-ink dark:text-ink transition-colors group-hover:text-academy">
                      {turn.logicNodeTitle}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-graphite dark:text-graphite">
                      {turn.modeLabel}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Always show subtle sub-branch preview on Flagship initial turn to illustrate logic hierarchy */}
            {isFlagshipActive && turns.length === 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onJumpTurn(turns[0].id)}
                  className="group relative flex w-full items-start gap-2.5 pl-3 text-left"
                >
                  <span className="relative z-10 mt-1.5 h-2 w-2 shrink-0 rounded-full bg-academy" />
                  <span className="text-[11.5px] leading-snug text-academy dark:text-academy">
                    回应：休谟相容论与二阶欲望
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpTurn(turns[0].id)}
                  className="group relative flex w-full items-start gap-2.5 pl-6 text-left"
                >
                  <span className="relative z-10 mt-1.5 h-2 w-2 shrink-0 rounded-full bg-terracotta" />
                  <span className="text-[11.5px] leading-snug text-graphite dark:text-graphite group-hover:text-ink">
                    反方：康德先验自由与量子质疑
                  </span>
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Quiet Footer */}
      <div className="border-t border-hairline px-3.5 py-2.5">
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-[12px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-linen/70 dark:hover:bg-linen/70 hover:text-ink dark:hover:text-ink"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>个性化与开源课包设置</span>
        </button>
      </div>
    </aside>
  );
};

export default AgoraLeftSidebar;
