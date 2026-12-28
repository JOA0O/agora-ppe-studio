import React from 'react';
import { Route as RouteIcon, X } from 'lucide-react';

export interface PathFinderBannerProps {
  readonly open: boolean;
  readonly inspectorVisible: boolean;
  readonly statusText: string;
  readonly onExit: () => void;
}

export const PathFinderBanner: React.FC<PathFinderBannerProps> = ({
  open,
  inspectorVisible,
  statusText,
  onExit,
}) => {
  if (!open) return null;
  const rightMarginClass = inspectorVisible ? 'right-[352px]' : 'right-5';

  return (
    <div className={`pointer-events-none fixed left-5 top-[110px] z-30 flex justify-center ${rightMarginClass}`}>
      <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full border border-ochre/60 bg-sheet/95 dark:bg-sheet/95 px-4 py-1.5 text-xs text-ink dark:text-ink shadow-composer backdrop-blur-sm">
        <RouteIcon className="h-3.5 w-3.5 shrink-0 text-ochre" />
        <span className="truncate font-medium">{statusText}</span>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-0.5 text-[11px] text-softInk dark:text-softInk transition-colors hover:border-ochre hover:text-ochre"
        >
          <X className="h-3 w-3" />
          <span>退出</span>
        </button>
      </div>
    </div>
  );
};

export default PathFinderBanner;
