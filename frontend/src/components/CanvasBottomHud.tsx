import React from 'react';
import { ChevronLeft, ChevronRight, Crosshair, GitBranchPlus, Minus, Plus, RefreshCw, X } from 'lucide-react';
import { EDGE_FILTER_OPTIONS } from '../data/uiConfig';
import type { EdgeRelationType, TourStop } from '../types/atlas';

export interface CanvasBottomHudProps {
  readonly mode: 'constellation' | 'timeline' | 'debate';
  readonly scope: string;
  readonly scopeLabel: string;
  readonly inspectorVisible: boolean;
  readonly zoomPercent: number;
  readonly edgeFilter: 'all' | EdgeRelationType;
  readonly onChangeEdgeFilter: (f: 'all' | EdgeRelationType) => void;
  readonly onZoomIn: () => void;
  readonly onZoomOut: () => void;
  readonly onFitView: () => void;
  readonly onReheat?: () => void;
  readonly onAddEdge?: () => void;
  readonly onAddDebateBranch?: () => void;
  readonly tourActive: boolean;
  readonly tourWeekId: string;
  readonly tourIndex: number;
  readonly tourTotal: number;
  readonly tourStop: TourStop | null;
  readonly onTourStep: (delta: number) => void;
  readonly onTourStop: () => void;
  readonly onTourJumpArena: () => void;
}

export const CanvasBottomHud: React.FC<CanvasBottomHudProps> = ({
  mode,
  scope,
  scopeLabel,
  inspectorVisible,
  zoomPercent,
  edgeFilter,
  onChangeEdgeFilter,
  onZoomIn,
  onZoomOut,
  onFitView,
  onReheat,
  onAddEdge,
  onAddDebateBranch,
  tourActive,
  tourWeekId,
  tourIndex,
  tourTotal,
  tourStop,
  onTourStep,
  onTourStop,
  onTourJumpArena,
}) => {
  const rightMarginClass = inspectorVisible ? 'right-[352px]' : 'right-5';

  return (
    <div className={`pointer-events-none fixed bottom-5 left-5 z-20 flex flex-col gap-2 ${rightMarginClass}`}>
      {/* Upper Row: Filter chips */}
      <div className="pointer-events-auto flex w-fit flex-wrap items-center gap-1 rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 px-2 py-1 shadow-composer backdrop-blur-sm">
        {mode === 'debate' ? (
          <>
            <span className="inline-flex items-center gap-1.5 px-2 text-[11.5px] text-graphite dark:text-graphite">
              <span className="h-2 w-2 rounded-full bg-academy" /> 立论
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 text-[11.5px] text-graphite dark:text-graphite">
              <span className="h-2 w-2 rounded-full bg-terracotta" /> 反击
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 text-[11.5px] text-graphite dark:text-graphite">
              <span className="h-2 w-2 rounded-full bg-sage" /> 综合
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 text-[11.5px] text-graphite dark:text-graphite">
              <span className="h-2 w-2 rounded-full bg-amethyst" /> 靶题
            </span>
            {onAddDebateBranch && (
              <>
                <span className="mx-1 h-3.5 w-px bg-hairline" />
                <button
                  type="button"
                  onClick={onAddDebateBranch}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold text-academy transition-colors hover:bg-parchment"
                >
                  <GitBranchPlus className="h-3 w-3" />
                  <span>长出新分支</span>
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {EDGE_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeEdgeFilter(opt.key)}
                className={
                  edgeFilter === opt.key
                    ? 'rounded-full bg-academy px-3 py-0.5 text-[11.5px] font-medium text-onAcademy transition-all'
                    : 'rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-softInk dark:text-softInk transition-all hover:bg-parchment hover:text-ink'
                }
              >
                {opt.label}
              </button>
            ))}
            {scope !== 'ALL' && onAddEdge && (
              <>
                <span className="mx-1 h-3.5 w-px bg-hairline" />
                <button
                  type="button"
                  onClick={onAddEdge}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-academy transition-colors hover:bg-parchment"
                >
                  <Plus className="h-3 w-3" />
                  <span>关系</span>
                </button>
              </>
            )}
          </>
        )}
      </div>

      {/* Lower Row: Zoom/Fit/Scope Pill + Single-Line Guided Tour Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 px-2.5 py-1 shadow-composer backdrop-blur-sm">
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="缩小画布"
            className="flex h-6 w-6 items-center justify-center rounded-full text-graphite transition-colors hover:bg-parchment hover:text-ink"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[38px] text-center font-mono text-[11px] text-softInk dark:text-softInk">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="放大画布"
            className="flex h-6 w-6 items-center justify-center rounded-full text-graphite transition-colors hover:bg-parchment hover:text-ink"
          >
            <Plus className="h-3 w-3" />
          </button>

          <span className="mx-1 h-3.5 w-px bg-hairline" />

          <button
            type="button"
            onClick={onFitView}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium text-graphite transition-colors hover:bg-parchment hover:text-ink"
          >
            <Crosshair className="h-3 w-3" />
            <span>居中</span>
          </button>

          {mode === 'constellation' && onReheat && (
            <button
              type="button"
              onClick={onReheat}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium text-graphite transition-colors hover:bg-parchment hover:text-ink"
            >
              <RefreshCw className="h-3 w-3" />
              <span>重排</span>
            </button>
          )}

          <span className="mx-1 h-3.5 w-px bg-hairline" />
          <span className="px-1.5 font-mono text-[11px] font-semibold text-academy dark:text-academy">
            {scopeLabel}
          </span>
        </div>

        {/* Guided Tour Compact Single-Line Strip */}
        {tourActive && tourStop && (
          <div className="pointer-events-auto flex max-w-[440px] items-center gap-2 rounded-full border border-hairlineStrong bg-sheet/95 dark:bg-sheet/95 px-3 py-1 shadow-composer backdrop-blur-sm">
            <button
              type="button"
              disabled={tourIndex === 0}
              onClick={() => onTourStep(-1)}
              aria-label="上一天"
              className="flex h-6 w-6 items-center justify-center rounded-full text-graphite transition-colors hover:bg-parchment hover:text-ink disabled:opacity-30"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 truncate text-[12px] font-medium text-ink dark:text-ink">
                <span className="h-2 w-2 shrink-0 rounded-full bg-terracotta" />
                <span className="truncate">
                  {tourWeekId} 每日命题巡游 · Day {tourStop.day}/{tourTotal}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onTourStep(1)}
              aria-label="下一天"
              className="flex h-6 w-6 items-center justify-center rounded-full text-graphite transition-colors hover:bg-parchment hover:text-ink"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <span className="h-3.5 w-px bg-hairline" />

            <button
              type="button"
              onClick={onTourJumpArena}
              className="shrink-0 text-[12px] font-semibold text-academy hover:underline"
            >
              进入广场
            </button>

            <button
              type="button"
              onClick={onTourStop}
              aria-label="退出巡游"
              className="flex h-5 w-5 items-center justify-center rounded-full text-graphite hover:text-ink"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CanvasBottomHud;
