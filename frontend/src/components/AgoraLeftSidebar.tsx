import React, { useEffect, useState } from 'react';
import {
  Archive,
  ChevronDown,
  ChevronRight,
  Compass,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { ChatSession, CurriculumPack, WeekModule } from '../types/atlas';
import { ChatSessionRow } from './ChatSessionRow';

export interface AgoraLeftSidebarProps {
  readonly open: boolean;
  readonly pack: CurriculumPack;
  readonly activeFreeSessions: readonly ChatSession[];
  readonly archivedFreeSessions: readonly ChatSession[];
  readonly curriculumSessionsByWeek: Readonly<Record<string, ChatSession>>;
  readonly activeSession: ChatSession | null;
  readonly activeSessionId: string | null;
  readonly onNewChat: () => void;
  readonly onSelectSession: (sessionId: string) => void;
  readonly onRenameSession: (sessionId: string, newTitle: string) => void;
  readonly onArchiveSession: (sessionId: string) => void;
  readonly onUnarchiveSession: (sessionId: string) => void;
  readonly onDeleteSession: (sessionId: string) => void;
  readonly onOpenCurriculumWeek: (week: WeekModule) => void;
  readonly onResetCurriculumWeek: (weekId: string) => void;
  readonly onJumpTurn: (turnId: string) => void;
}

export const AgoraLeftSidebar: React.FC<AgoraLeftSidebarProps> = ({
  open,
  pack,
  activeFreeSessions,
  archivedFreeSessions,
  curriculumSessionsByWeek,
  activeSession,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onRenameSession,
  onArchiveSession,
  onUnarchiveSession,
  onDeleteSession,
  onOpenCurriculumWeek,
  onResetCurriculumWeek,
  onJumpTurn,
}) => {
  const [roadmapOpen, setRoadmapOpen] = useState(true);
  const [archivedOpen, setArchivedOpen] = useState(false);
  const [expandedVols, setExpandedVols] = useState<ReadonlySet<string>>(() => new Set(['V1']));

  const startedWeekCount = Object.values(curriculumSessionsByWeek).filter(
    (s) => s.turns.length > 0,
  ).length;

  // Auto-expand the volume containing the currently active curriculum week
  useEffect(() => {
    if (activeSession?.kind !== 'curriculum' || !activeSession.weekId) return;
    const matchedWeek = pack.weeks.find((w) => w.id === activeSession.weekId);
    if (!matchedWeek) return;
    setRoadmapOpen(true);
    setExpandedVols((prev) => {
      if (prev.has(matchedWeek.volumeId)) return prev;
      const next = new Set(prev);
      next.add(matchedWeek.volumeId);
      return next;
    });
  }, [activeSession, pack.weeks]);

  // Auto-expand archived section if user navigates into an archived thread
  useEffect(() => {
    if (activeSession?.archived) {
      setArchivedOpen(true);
    }
  }, [activeSession]);

  const toggleVolume = (volId: string) => {
    setExpandedVols((prev) => {
      const next = new Set(prev);
      if (next.has(volId)) next.delete(volId);
      else next.add(volId);
      return next;
    });
  };

  return (
    <aside
      aria-label="自由对话与系统学习框架"
      className={
        open
          ? 'flex h-full w-[268px] shrink-0 flex-col border-r border-hairline bg-parchment dark:bg-parchment transition-all duration-300'
          : 'pointer-events-none flex h-full w-0 shrink-0 flex-col overflow-hidden border-r-0 bg-parchment dark:bg-parchment opacity-0 transition-all duration-300'
      }
    >
      {/* Top CTA: Only starts a non-systematic free inquiry */}
      <div className="p-3.5 pb-2.5">
        <button
          type="button"
          onClick={onNewChat}
          title="仅开启非系统学习类自由对话；系统学习请在下方框架内点选对应周次"
          className="flex w-full items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[13px] font-medium text-onAcademy transition-opacity hover:opacity-90 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          <span>新建自由对话</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="custom-scroll flex-1 space-y-5 overflow-y-auto px-3.5 py-2">
        {/* Section 1: Non-systematic Free Conversations Only */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1.5">
            <h2 className="text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
              自由对话
            </h2>
            <span className="font-mono text-[10.5px] text-graphite dark:text-graphite">
              {activeFreeSessions.length}
            </span>
          </div>

          {activeFreeSessions.length === 0 ? (
            <p className="rounded-control border border-dashed border-hairline px-2.5 py-2.5 text-[11.5px] leading-relaxed text-graphite dark:text-graphite">
              暂无进行中的自由对话。直接提问或点选右侧推荐命题，将在此保留探讨记录。
            </p>
          ) : (
            <div className="space-y-1">
              {activeFreeSessions.map((sess) => (
                <ChatSessionRow
                  key={sess.id}
                  session={sess}
                  isActive={sess.id === activeSessionId}
                  onSelect={onSelectSession}
                  onRename={onRenameSession}
                  onArchive={onArchiveSession}
                  onUnarchive={onUnarchiveSession}
                  onDelete={onDeleteSession}
                />
              ))}
            </div>
          )}

          {/* Collapsible Archived Conversations (only shown when at least 1 archived chat exists) */}
          {archivedFreeSessions.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-hairline/70">
              <button
                type="button"
                data-testid="archived-chats-toggle"
                onClick={() => setArchivedOpen((p) => !p)}
                className="flex w-full items-center justify-between rounded-control px-1.5 py-1 text-left transition-colors hover:bg-linen/60 dark:hover:bg-linen/60"
              >
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-graphite dark:text-graphite">
                  <Archive className="h-3.5 w-3.5" />
                  <span>已归档对话</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[10.5px] text-graphite dark:text-graphite">
                    {archivedFreeSessions.length}
                  </span>
                  {archivedOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-graphite dark:text-graphite" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-graphite dark:text-graphite" />
                  )}
                </div>
              </button>

              {archivedOpen && (
                <div className="mt-1.5 space-y-1">
                  {archivedFreeSessions.map((sess) => (
                    <ChatSessionRow
                      key={sess.id}
                      session={sess}
                      isActive={sess.id === activeSessionId}
                      isArchived
                      onSelect={onSelectSession}
                      onRename={onRenameSession}
                      onArchive={onArchiveSession}
                      onUnarchive={onUnarchiveSession}
                      onDelete={onDeleteSession}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Section 2: Current Conversation Logic Tree (Shown when active thread has >=2 turns) */}
        {activeSession && activeSession.turns.length >= 2 && (
          <section className="border-t border-hairline pt-4">
            <div className="mb-2.5 flex items-center justify-between px-1.5">
              <h2 className="text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
                本次思考脉络
              </h2>
              <span className="font-mono text-[10px] text-graphite dark:text-graphite">
                {activeSession.turns.length} 轮
              </span>
            </div>
            <div className="relative space-y-2 pl-2.5">
              <div className="pointer-events-none absolute bottom-2 left-[13px] top-2 w-px bg-hairlineStrong" />
              {activeSession.turns.map((turn, idx) => (
                <button
                  key={turn.id}
                  type="button"
                  onClick={() => onJumpTurn(turn.id)}
                  className="group relative flex w-full items-start gap-2 text-left"
                >
                  <span
                    className={
                      idx === 0
                        ? 'relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-academy bg-sheet dark:bg-sheet'
                        : 'relative z-10 mt-1.5 h-2 w-2 shrink-0 rounded-full bg-academy/75'
                    }
                  />
                  <span className="line-clamp-2 text-[11.5px] leading-snug text-softInk dark:text-softInk group-hover:text-academy">
                    {turn.logicNodeTitle}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Systematic 12-Week Learning Framework (Houses all curriculum study threads) */}
        <section className="border-t border-hairline pt-4">
          <button
            type="button"
            onClick={() => setRoadmapOpen((p) => !p)}
            className="flex w-full items-center justify-between rounded-control px-1.5 py-1.5 text-left transition-colors hover:bg-linen/60 dark:hover:bg-linen/60"
          >
            <div className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-academy" />
              <span className="text-[12px] font-semibold text-ink dark:text-ink">
                系统学习框架
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-sheet dark:bg-sheet px-1.5 py-0.5 font-mono text-[10px] text-graphite dark:text-graphite">
                {startedWeekCount}/{pack.weeks.length}
              </span>
              {roadmapOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-graphite dark:text-graphite" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-graphite dark:text-graphite" />
              )}
            </div>
          </button>

          <p className="mt-1 px-1.5 text-[10.5px] leading-relaxed text-graphite dark:text-graphite">
            系统学习按周收纳于此，点击章节即进入或续聊，不在上方重复新建。
          </p>

          {roadmapOpen && (
            <div className="mt-2.5 space-y-1.5">
              {pack.volumes.map((vol) => {
                const isOpen = expandedVols.has(vol.id);
                const volWeeks = pack.weeks.filter((w) => w.volumeId === vol.id);
                const volStarted = volWeeks.filter(
                  (w) => (curriculumSessionsByWeek[w.id]?.turns.length ?? 0) > 0,
                ).length;

                return (
                  <div key={vol.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => toggleVolume(vol.id)}
                      className="flex w-full items-center justify-between rounded px-1.5 py-1 text-[11px] font-semibold text-graphite dark:text-graphite hover:text-ink dark:hover:text-ink"
                    >
                      <span className="truncate">
                        {vol.code} · {vol.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        {volStarted > 0 && (
                          <span className="font-mono text-[10px] text-academy">
                            {volStarted}/{volWeeks.length}
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronDown className="h-3 w-3 shrink-0" />
                        ) : (
                          <ChevronRight className="h-3 w-3 shrink-0" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="space-y-0.5 pl-1">
                        {volWeeks.map((w) => {
                          const weekSess = curriculumSessionsByWeek[w.id];
                          const turnCount = weekSess?.turns.length ?? 0;
                          const isWeekActive =
                            Boolean(weekSess) && weekSess.id === activeSessionId;

                          return (
                            <div
                              key={w.id}
                              className={
                                isWeekActive
                                  ? 'group flex items-center justify-between gap-1 rounded-control border-l-2 border-academy bg-sheet dark:bg-sheet px-2 py-1.5 transition-colors'
                                  : 'group flex items-center justify-between gap-1 rounded-control border-l-2 border-transparent px-2 py-1.5 transition-colors hover:bg-sheet/80 dark:hover:bg-sheet/80'
                              }
                            >
                              <button
                                type="button"
                                onClick={() => onOpenCurriculumWeek(w)}
                                title={
                                  turnCount > 0
                                    ? `继续学习 ${w.id}（已收纳 ${turnCount} 轮对话）`
                                    : `以入门问题开启 ${w.id}：${w.coreQuestion}`
                                }
                                className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left"
                              >
                                <span
                                  className={
                                    isWeekActive
                                      ? 'truncate text-[12px] font-semibold text-academy dark:text-academy'
                                      : 'truncate text-[12px] text-softInk dark:text-softInk group-hover:text-academy'
                                  }
                                >
                                  <span className="mr-1 font-mono text-[10.5px] text-academy opacity-85">
                                    {w.id}
                                  </span>
                                  {w.theme}
                                </span>

                                {turnCount > 0 && (
                                  <span
                                    className={
                                      isWeekActive
                                        ? 'shrink-0 rounded-full bg-academy/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-academy'
                                        : 'shrink-0 rounded-full bg-linen dark:bg-linen px-1.5 py-0.5 font-mono text-[10px] text-graphite dark:text-graphite'
                                    }
                                  >
                                    {turnCount}轮
                                  </span>
                                )}
                              </button>

                              {turnCount > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onResetCurriculumWeek(w.id);
                                  }}
                                  title={`清空 ${w.id} 已收纳对话，重新开始本周学习`}
                                  aria-label={`重置 ${w.id} 学习对话`}
                                  className="shrink-0 rounded p-0.5 text-graphite opacity-0 transition-opacity hover:text-terracotta group-hover:opacity-100"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                </button>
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
          )}
        </section>
      </div>
    </aside>
  );
};

export default AgoraLeftSidebar;
