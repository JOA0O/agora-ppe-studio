import React from 'react';
import { ArrowRight, Copy, Plus, X } from 'lucide-react';
import { EDGE_STYLE_META, ROMAN_NUMERALS, THINKER_STATUS_META } from '../data/uiConfig';
import type {
  ConceptCard,
  GraphEdge,
  ScopedThinker,
  ThinkerStudyStatus,
} from '../types/atlas';
import { formatYear } from '../utils/graphLayouts';

export interface ThinkerInspectorProps {
  readonly thinker: ScopedThinker | null;
  readonly open: boolean;
  readonly status: ThinkerStudyStatus;
  readonly allThinkers: readonly ScopedThinker[];
  readonly edges: readonly GraphEdge[];
  readonly cards: readonly ConceptCard[];
  readonly onClose: () => void;
  readonly onCycleStatus: (thinkerId: string) => void;
  readonly onJumpThinker: (thinkerId: string) => void;
  readonly onCopyPrompt: (thinker: ScopedThinker) => void;
  readonly onCreateCard: (thinker: ScopedThinker) => void;
  readonly onOpenCardsDrawer: () => void;
}

export const ThinkerInspector: React.FC<ThinkerInspectorProps> = ({
  thinker,
  open,
  status,
  allThinkers,
  edges,
  cards,
  onClose,
  onCycleStatus,
  onJumpThinker,
  onCopyPrompt,
  onCreateCard,
  onOpenCardsDrawer,
}) => {
  if (!open || !thinker) return null;

  const stMeta = THINKER_STATUS_META[status];
  const thinkerMap: Record<string, ScopedThinker> = {};
  allThinkers.forEach((t) => {
    thinkerMap[t.id] = t;
  });
  const relations = edges.filter((e) => e.source === thinker.id || e.target === thinker.id);
  const linkedCards = cards.filter((c) => c.thinkerId === thinker.id);

  return (
    <aside className="fixed bottom-0 right-0 top-[52px] z-20 flex w-[336px] flex-col border-l border-hairline bg-sheet dark:bg-sheet transition-colors duration-200">
      {/* Scrollable Folio Content */}
      <div className="custom-scroll flex-1 space-y-5 overflow-y-auto p-5">
        {/* Folio Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-hairline bg-parchment dark:bg-parchment px-2 py-0.5 text-[10.5px] font-semibold text-terracotta">
                {thinker.domain}
              </span>
              <button
                type="button"
                onClick={() => onCycleStatus(thinker.id)}
                title="点击切换研读解锁状态"
                className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold transition-all hover:opacity-85 ${stMeta.badgeClass}`}
              >
                {stMeta.label}
              </button>
            </div>
            <h2 className="mt-2 font-serif text-[23px] font-semibold leading-tight text-ink dark:text-ink">
              {thinker.name} · {formatYear(thinker.year)}
            </h2>
            <p className="mt-0.5 text-[12px] text-graphite dark:text-graphite">
              {thinker.en} · {thinker.work}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="收起思想家卡片"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Italicized Primary Quote in Soft Parchment Box */}
        <blockquote className="rounded-card border border-hairline bg-parchment/70 dark:bg-parchment/70 p-4">
          <p className="font-serif text-[15.5px] italic leading-[1.7] text-ink dark:text-ink">
            “{thinker.quote}”
          </p>
          <footer className="mt-2 text-[11px] font-medium text-graphite dark:text-graphite">
            — {thinker.work} ({formatYear(thinker.year)})
          </footer>
        </blockquote>

        <p className="text-[13px] leading-[1.68] text-softInk dark:text-softInk">
          {thinker.summary}
        </p>

        {/* Core Propositions with Roman Numerals */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
            核心命题 · CORE PROPOSITIONS
          </h3>
          <ul className="space-y-2 text-[13px] leading-relaxed text-ink dark:text-ink">
            {thinker.propositions.map((prop, idx) => (
              <li key={`${thinker.id}-p-${idx}`} className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 font-serif text-[13px] font-semibold text-academy dark:text-academy">
                  {ROMAN_NUMERALS[idx] ?? '•'}
                </span>
                <span>{prop}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Relations Rows */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
            思想脉络 · RELATIONS ({relations.length})
          </h3>
          <div className="space-y-1.5">
            {relations.map((rel) => {
              const otherId = rel.source === thinker.id ? rel.target : rel.source;
              const other = thinkerMap[otherId];
              const meta = EDGE_STYLE_META[rel.type];
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onJumpThinker(otherId)}
                  className="group flex w-full items-center justify-between gap-2 rounded-control border border-hairline bg-parchment/60 dark:bg-parchment/60 px-3 py-2 text-left transition-colors hover:border-academy/60 hover:bg-parchment"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`} />
                      <span className="truncate text-[12.5px] font-medium text-ink dark:text-ink">
                        {other ? `${other.name} · ${formatYear(other.year)}` : otherId}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate pl-4 text-[11px] text-graphite dark:text-graphite">
                      {rel.label}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-graphite transition-transform group-hover:translate-x-0.5 group-hover:text-academy" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Linked Concept Boundary Cards */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-graphite dark:text-graphite">
            关联概念 · CONCEPTS
          </h3>
          {linkedCards.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {linkedCards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={onOpenCardsDrawer}
                  className="rounded-full border border-hairline bg-parchment/70 dark:bg-parchment/70 px-2.5 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk transition-colors hover:border-academy hover:text-academy"
                >
                  #{c.concept}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-graphite dark:text-graphite">
              尚无专属卡片，点击下方「+ 概念卡」沉淀概念边界。
            </p>
          )}
        </div>
      </div>

      {/* Pinned Action Footer */}
      <div className="flex items-center gap-2 border-t border-hairline bg-sheet dark:bg-sheet p-4">
        <button
          type="button"
          onClick={() => onCopyPrompt(thinker)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[12.5px] font-medium text-onAcademy transition-opacity hover:opacity-90 active:scale-[0.99]"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>复制对抗 Prompt</span>
        </button>
        <button
          type="button"
          onClick={() => onCreateCard(thinker)}
          className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-2 text-[12.5px] font-medium text-ink dark:text-ink transition-colors hover:border-hairlineStrong hover:bg-linen dark:hover:bg-linen"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>概念卡</span>
        </button>
      </div>
    </aside>
  );
};

export default ThinkerInspector;
