import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Compass, Route as RouteIcon } from 'lucide-react';
import { APP_BRAND, ATLAS_SUB_ROUTES } from '../data/uiConfig';
import type { CurriculumPack } from '../types/atlas';

export interface GraphStudioBarProps {
  readonly pack: CurriculumPack;
  readonly scope: string;
  readonly inspectorVisible: boolean;
  readonly showPathAndTour: boolean;
  readonly pathModeActive: boolean;
  readonly tourActive: boolean;
  readonly onScopeChange: (scope: string) => void;
  readonly onTogglePathMode?: () => void;
  readonly onStartTour?: () => void;
}

/**
 * Scene-scoped floating toolbar for Scene 3 ("知识图谱": Constellation / Timeline / Debate Tree).
 * Keeps spatial controls neatly inside the Atlas workspace without cluttering the global TopNavBar.
 */
export const GraphStudioBar: React.FC<GraphStudioBarProps> = ({
  pack,
  scope,
  inspectorVisible,
  showPathAndTour,
  pathModeActive,
  tourActive,
  onScopeChange,
  onTogglePathMode,
  onStartTour,
}) => {
  const location = useLocation();
  const rightClass = inspectorVisible ? 'right-[352px]' : 'right-5';

  return (
    <div
      className={`pointer-events-none fixed left-5 top-[64px] z-20 flex flex-wrap items-center justify-between gap-2 ${rightClass}`}
    >
      {/* Left: 3 Spatial Sub-Views (Constellation | Timeline | Debate Tree) + Scope Picker */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 p-0.5 shadow-composer backdrop-blur-sm">
          {ATLAS_SUB_ROUTES.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={
                  active
                    ? 'rounded-full bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy transition-colors whitespace-nowrap'
                    : 'rounded-full px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk transition-colors hover:text-ink whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="relative">
          <select
            aria-label="切换知识图谱范围"
            value={scope}
            onChange={(e) => onScopeChange(e.target.value)}
            className="h-8 w-[166px] appearance-none truncate rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 pl-3 pr-7 text-[12px] font-medium text-ink dark:text-ink shadow-composer outline-none focus:border-academy"
          >
            {location.pathname !== '/debate' && (
              <option value={APP_BRAND.globalScopeId}>
                全景总图（全 {pack.weeks.length} 周）
              </option>
            )}
            {pack.weeks.map((w) => (
              <option key={w.id} value={w.id}>
                {w.id} · {w.theme}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-graphite" />
        </div>
      </div>

      {/* Right: Optional Tour & Path Finder (only on Constellation & Timeline) */}
      {showPathAndTour && (
        <div className="pointer-events-auto flex items-center gap-1.5">
          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className={
                tourActive
                  ? 'inline-flex items-center gap-1 rounded-full border border-academy bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy shadow-composer'
                  : 'inline-flex items-center gap-1 rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk shadow-composer hover:border-academy hover:text-academy'
              }
            >
              <Compass className="h-3.5 w-3.5" />
              <span>7天巡游</span>
            </button>
          )}
          {onTogglePathMode && (
            <button
              type="button"
              onClick={onTogglePathMode}
              className={
                pathModeActive
                  ? 'inline-flex items-center gap-1 rounded-full border border-ochre bg-ochre px-3 py-1 text-[12px] font-medium text-onAcademy shadow-composer'
                  : 'inline-flex items-center gap-1 rounded-full border border-hairline bg-sheet/95 dark:bg-sheet/95 px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk shadow-composer hover:border-ochre hover:text-ochre'
              }
            >
              <RouteIcon className="h-3.5 w-3.5" />
              <span>最短寻路</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default GraphStudioBar;
