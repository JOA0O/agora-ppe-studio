import React from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Copy,
  Orbit,
  X,
} from 'lucide-react';
import { getConceptEntry } from '../data/conceptGlossary';
import type { ConceptGlossaryEntry } from '../types/atlas';

export interface ConceptCardSidebarProps {
  readonly open: boolean;
  readonly term: string | null;
  readonly onClose: () => void;
  readonly onSelectRelatedTerm: (term: string) => void;
  readonly onSaveToMyCards: (entry: ConceptGlossaryEntry) => void;
  readonly onCopyConceptPrompt: (entry: ConceptGlossaryEntry) => void;
  readonly onFlyToPhilosopher: (weekId: string, thinkerId: string) => void;
}

export const ConceptCardSidebar: React.FC<ConceptCardSidebarProps> = ({
  open,
  term,
  onClose,
  onSelectRelatedTerm,
  onSaveToMyCards,
  onCopyConceptPrompt,
  onFlyToPhilosopher,
}) => {
  const entry = term ? getConceptEntry(term) : null;
  const isVisible = open && Boolean(entry);

  return (
    <aside
      aria-label="哲学术语概念卡片"
      aria-hidden={!isVisible}
      className={
        isVisible
          ? 'flex h-full w-[320px] shrink-0 flex-col border-l border-hairline bg-sheet dark:bg-sheet opacity-100 transition-all duration-300'
          : 'pointer-events-none flex h-full w-0 shrink-0 flex-col overflow-hidden border-l-0 bg-sheet dark:bg-sheet opacity-0 transition-all duration-300'
      }
    >
      {entry && (
        <>
          <div className="custom-scroll flex-1 space-y-5 overflow-y-auto p-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 border-b border-hairline pb-4">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-wider text-academy dark:text-academy">
                  核心概念卡 · {entry.category}
                </div>
                <h2 className="mt-1 font-serif text-[22px] font-semibold leading-tight text-ink dark:text-ink">
                  {entry.term}
                </h2>
                <p className="mt-0.5 font-serif text-[13px] italic text-graphite dark:text-graphite">
                  {entry.en}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="收起概念卡片"
                title="收起概念卡片"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Concise Definition */}
            <div className="space-y-1.5">
              <h3 className="text-[11.5px] font-semibold tracking-wider text-graphite dark:text-graphite">
                简明定义
              </h3>
              <p className="font-serif text-[15px] leading-[1.75] text-ink dark:text-ink">
                {entry.definition}
              </p>
            </div>

            {/* Core Philosophers */}
            {entry.philosophers.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[11.5px] font-semibold tracking-wider text-graphite dark:text-graphite">
                  核心哲学家
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {entry.philosophers.map((ph) =>
                    ph.thinkerId && ph.weekId ? (
                      <button
                        key={ph.name}
                        type="button"
                        onClick={() => onFlyToPhilosopher(ph.weekId!, ph.thinkerId!)}
                        title="点击飞往思想星图定位此思想家"
                        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[12px] font-medium text-ink dark:text-ink transition-colors hover:border-academy hover:text-academy"
                      >
                        <Orbit className="h-3 w-3 text-academy" />
                        <span>{ph.name}</span>
                      </button>
                    ) : (
                      <span
                        key={ph.name}
                        className="rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[12px] font-medium text-softInk dark:text-softInk"
                      >
                        {ph.name}
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* Premise & Failure Boundary Alert Box */}
            <div className="space-y-1.5 rounded-lg border border-hairline bg-parchment/70 dark:bg-parchment/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-terracotta">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>隐含前提与边界</span>
              </div>
              <p className="text-[13px] leading-[1.68] text-softInk dark:text-softInk">
                {entry.premiseAndBoundary}
              </p>
            </div>

            {/* Clickable Related Concept Tags */}
            <div className="space-y-2">
              <h3 className="text-[11.5px] font-semibold tracking-wider text-graphite dark:text-graphite">
                关联概念标签
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {entry.relatedTerms.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => onSelectRelatedTerm(rel)}
                    className="rounded-control border border-hairline bg-parchment/60 dark:bg-parchment/60 px-2.5 py-1 text-[12px] font-medium text-academy dark:text-academy transition-colors hover:border-academy hover:bg-academy/10"
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="space-y-2 border-t border-hairline bg-sheet dark:bg-sheet p-4">
            <button
              type="button"
              onClick={() => onSaveToMyCards(entry)}
              className="flex w-full items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[13px] font-medium text-onAcademy transition-opacity hover:opacity-90 active:scale-[0.99]"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span>收入我的概念卡</span>
            </button>
            <button
              type="button"
              onClick={() => onCopyConceptPrompt(entry)}
              className="flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-2 text-[12.5px] font-medium text-ink dark:text-ink transition-colors hover:border-hairlineStrong hover:bg-linen dark:hover:bg-linen"
            >
              <Copy className="h-3.5 w-3.5 text-graphite" />
              <span>复制对抗 Prompt</span>
            </button>
          </div>
        </>
      )}
    </aside>
  );
};

export default ConceptCardSidebar;
