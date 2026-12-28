import React from 'react';
import { Copy, GitBranchPlus, Orbit, Trash2, X } from 'lucide-react';
import { DEBATE_KIND_META } from '../data/uiConfig';
import type { DebateNode, ScopedThinker } from '../types/atlas';
import { formatYear } from '../utils/graphLayouts';

export interface DebateInspectorProps {
  readonly node: DebateNode | null;
  readonly open: boolean;
  readonly isCustom: boolean;
  readonly allThinkers: readonly ScopedThinker[];
  readonly onClose: () => void;
  readonly onAddChildBranch: (parentId: string) => void;
  readonly onCopyPrompt: (node: DebateNode) => void;
  readonly onJumpToThinker: (thinkerId: string) => void;
  readonly onDeleteCustom: (nodeId: string) => void;
}

export const DebateInspector: React.FC<DebateInspectorProps> = ({
  node,
  open,
  isCustom,
  allThinkers,
  onClose,
  onAddChildBranch,
  onCopyPrompt,
  onJumpToThinker,
  onDeleteCustom,
}) => {
  if (!open || !node) return null;
  const kindMeta = DEBATE_KIND_META[node.kind];
  const thinkerMap: Record<string, ScopedThinker> = {};
  allThinkers.forEach((t) => {
    thinkerMap[t.id] = t;
  });

  return (
    <aside className="fixed bottom-0 right-0 top-[52px] z-20 flex w-[336px] flex-col border-l border-hairline bg-sheet dark:bg-sheet transition-colors duration-200">
      <div className="border-b border-hairline p-5 pb-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${kindMeta.badgeClass}`}>
              {kindMeta.label}
            </span>
            <span className="font-mono text-[11px] text-graphite dark:text-graphite">
              {node.speaker} · {node.turn}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="收起详情"
            className="flex h-7 w-7 items-center justify-center rounded-control text-graphite hover:bg-parchment hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 className="font-serif text-[20px] font-semibold leading-snug text-ink dark:text-ink">
          {node.title}
        </h2>
      </div>

      <div className="custom-scroll flex-1 space-y-5 overflow-y-auto p-5">
        <p className="font-serif text-[15px] leading-[1.75] text-softInk dark:text-softInk">
          {node.summary}
        </p>

        <div>
          <div className="mb-2 text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
            关联本周星图思想家
          </div>
          {node.thinkers.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {node.thinkers.map((tid) => {
                const t = thinkerMap[tid];
                if (!t) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => onJumpToThinker(tid)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-1 text-[12px] font-medium text-ink dark:text-ink transition-colors hover:border-academy hover:text-academy"
                  >
                    <Orbit className="h-3 w-3 text-academy" />
                    <span>
                      {t.name} ({formatYear(t.year)})
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-[12px] text-graphite dark:text-graphite">暂无直接关联节点</span>
          )}
        </div>

        {isCustom && (
          <button
            type="button"
            onClick={() => onDeleteCustom(node.id)}
            className="inline-flex items-center gap-1.5 rounded-control border border-terracotta/35 bg-terracotta/10 px-3 py-1.5 text-[12px] font-medium text-terracotta transition-colors hover:bg-terracotta/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>删除此自定义分支</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-hairline bg-sheet dark:bg-sheet p-4">
        <button
          type="button"
          onClick={() => onAddChildBranch(node.id)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[12.5px] font-medium text-onAcademy transition-opacity hover:opacity-90"
        >
          <GitBranchPlus className="h-3.5 w-3.5" />
          <span>长出新反驳枝</span>
        </button>
        <button
          type="button"
          onClick={() => onCopyPrompt(node)}
          className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-2 text-[12.5px] font-medium text-ink dark:text-ink transition-colors hover:border-hairlineStrong hover:bg-linen"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>开辩</span>
        </button>
      </div>
    </aside>
  );
};

export default DebateInspector;
