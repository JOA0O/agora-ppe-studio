import React, { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  Copy,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Orbit,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { tokenizeHighlightedTerms } from '../data/conceptGlossary';
import { FOLLOW_UP_ACTIONS, STANCE_OPTIONS } from '../data/uiConfig';
import type {
  PropProgressRecord,
  SocraticFollowUpKind,
  SocraticTurn,
  StanceChoice,
} from '../types/atlas';

export interface SocraticResponseCardProps {
  readonly turn: SocraticTurn;
  readonly activeTerm: string | null;
  readonly propRecord?: PropProgressRecord;
  readonly blindFirst?: boolean;
  readonly onTermClick: (term: string) => void;
  readonly onFollowUp: (kind: SocraticFollowUpKind, turn: SocraticTurn) => void;
  readonly onCopyPrompt: (turn: SocraticTurn) => void;
  readonly onPickStance?: (propId: string, stance: StanceChoice) => void;
  readonly onToggleDone?: (propId: string, thinkerId: string) => void;
  readonly onFlyToThinker?: (thinkerId: string) => void;
}

export const SocraticResponseCard: React.FC<SocraticResponseCardProps> = ({
  turn,
  activeTerm,
  propRecord,
  blindFirst = false,
  onTermClick,
  onFollowUp,
  onCopyPrompt,
  onPickStance,
  onToggleDone,
  onFlyToThinker,
}) => {
  const [counterOpen, setCounterOpen] = useState(Boolean(turn.defaultCounterExpanded));
  const needsBlindHint = Boolean(blindFirst && turn.propId && !propRecord?.stance);

  const renderFollowUpIcon = (kind: SocraticFollowUpKind) => {
    if (kind === 'challenge') return <HelpCircle className="h-3.5 w-3.5 text-academy" />;
    if (kind === 'compare') return <ArrowLeftRight className="h-3.5 w-3.5 text-academy" />;
    return <Scale className="h-3.5 w-3.5 text-academy" />;
  };

  return (
    <section id={turn.id} className="space-y-4 scroll-mt-6">
      {/* Inquiry Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-medium text-graphite dark:text-graphite">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 text-academy" />
            <span>{turn.modeLabel}</span>
          </span>
          {turn.thinkerId && onFlyToThinker && (
            <button
              type="button"
              onClick={() => onFlyToThinker(turn.thinkerId!)}
              className="inline-flex items-center gap-1 rounded-full border border-hairline bg-parchment/80 dark:bg-parchment/80 px-2.5 py-0.5 text-[11px] font-medium text-softInk dark:text-softInk transition-colors hover:border-academy hover:text-academy"
            >
              <Orbit className="h-3 w-3 text-academy" />
              <span>星图定位原典思想家</span>
            </button>
          )}
        </div>
        <h2 className="font-serif text-[23px] font-medium leading-[1.45] tracking-[-0.012em] text-ink dark:text-ink sm:text-[25px]">
          {turn.userQuestion}
        </h2>
      </div>

      {/* Main Answer Card (Pure Cream Sheet / Dark Slate Sheet, 1px hairline) */}
      <article className="space-y-6 rounded-card border border-hairline bg-sheet dark:bg-sheet p-6 transition-colors duration-200 sm:p-7">
        {/* 1. Core Intuition Callout */}
        <div className="space-y-1.5 rounded-r-lg border-l-[3.5px] border-academy bg-parchment/75 dark:bg-parchment/75 px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-academy dark:text-academy">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>核心直觉</span>
          </div>
          <p className="text-[14.5px] leading-[1.7] text-ink dark:text-ink">
            {turn.coreIntuition}
          </p>
        </div>

        {/* 2. Serif Reading Prose with Highlighted Clickable Philosophical Terms (line-height 1.8) */}
        <div className="space-y-4 font-serif text-[17px] leading-[1.8] text-ink dark:text-ink">
          {turn.paragraphs.map((para, pIdx) => (
            <p key={`${turn.id}-p-${pIdx}`}>
              {tokenizeHighlightedTerms(para).map((tok, tIdx) => {
                if (!tok.termKey) {
                  return <React.Fragment key={`${turn.id}-${pIdx}-${tIdx}`}>{tok.text}</React.Fragment>;
                }
                const isSelectedTerm = activeTerm === tok.termKey;
                return (
                  <button
                    key={`${turn.id}-${pIdx}-${tIdx}`}
                    type="button"
                    onClick={() => onTermClick(tok.termKey!)}
                    title={`点击查看「${tok.termKey}」概念卡片`}
                    className={
                      isSelectedTerm
                        ? 'mx-0.5 inline rounded px-1.5 py-0.5 font-serif font-medium bg-academy text-onAcademy transition-all duration-150'
                        : 'mx-0.5 inline rounded border-b border-academy/65 bg-academy/10 dark:bg-academy/15 px-1 py-0.5 font-serif font-medium text-academy dark:text-academy transition-all duration-150 hover:bg-academy/20'
                    }
                  >
                    {tok.text}
                  </button>
                );
              })}
            </p>
          ))}
        </div>

        {/* 3. Primary Source Cited Blockquote */}
        <blockquote className="rounded-r-lg border-l-2 border-hairlineStrong bg-parchment/45 dark:bg-parchment/45 py-3.5 pl-5 pr-4">
          <p className="font-serif text-[16.5px] italic leading-[1.78] text-softInk dark:text-softInk">
            “{turn.quote.text}”
          </p>
          <footer className="mt-2 text-right font-sans text-[12px] font-medium text-graphite dark:text-graphite">
            —— {turn.quote.source}
          </footer>
        </blockquote>

        {/* Optional PPE Daily Proposition Stance Commitment & Completion Strip */}
        {turn.propId && onPickStance && onToggleDone && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-hairline bg-parchment/55 dark:bg-parchment/55 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-medium text-graphite dark:text-graphite">
                你的初始立场：
              </span>
              {STANCE_OPTIONS.map((opt) => {
                const picked = propRecord?.stance === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onPickStance(turn.propId!, opt.value)}
                    className={
                      picked
                        ? `rounded-full border px-3 py-1 text-[12px] transition-all ${opt.activeClass}`
                        : 'rounded-full border border-hairline bg-sheet dark:bg-sheet px-3 py-1 text-[12px] text-softInk dark:text-softInk transition-all hover:border-hairlineStrong hover:text-ink'
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onToggleDone(turn.propId!, turn.thinkerId ?? '')}
              className={
                propRecord?.done
                  ? 'inline-flex items-center gap-1.5 rounded-full border border-sage/45 bg-sage/12 px-3 py-1 text-[12px] font-semibold text-sage transition-colors'
                  : 'inline-flex items-center gap-1.5 rounded-full border border-hairline bg-sheet dark:bg-sheet px-3 py-1 text-[12px] font-medium text-graphite dark:text-graphite transition-colors hover:border-sage hover:text-sage'
              }
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{propRecord?.done ? '已完成打卡' : '标记完成'}</span>
            </button>
          </div>
        )}

        {/* 4. Smoothly Expandable Counter-Perspective / Historical Critique Accordion */}
        <div className="overflow-hidden rounded-lg border border-hairline border-l-[3.5px] border-l-terracotta bg-parchment/40 dark:bg-parchment/40">
          <button
            type="button"
            aria-expanded={counterOpen}
            onClick={() => setCounterOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-parchment/85 dark:hover:bg-parchment/85"
          >
            <div className="flex min-w-0 items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-terracotta" />
              <span className="text-[14px] font-semibold text-terracotta">
                反方视角 / 历史批评
              </span>
              <span className="hidden text-[11.5px] text-graphite dark:text-graphite sm:inline">
                ({turn.counterPerspectives.length} 条反击)
              </span>
            </div>
            <ChevronDown
              className={
                counterOpen
                  ? 'h-4 w-4 shrink-0 rotate-180 text-graphite transition-transform duration-200'
                  : 'h-4 w-4 shrink-0 text-graphite transition-transform duration-200'
              }
            />
          </button>

          <div className="accordion-grid" data-open={counterOpen ? 'true' : 'false'}>
            <div className="accordion-inner">
              <div className="space-y-3 border-t border-hairline/80 px-4 py-3.5 text-[14px] leading-[1.72] text-softInk dark:text-softInk">
                {needsBlindHint && (
                  <div className="rounded-md border border-ochre/35 bg-ochre/10 px-3 py-1.5 text-[12px] text-ochre">
                    盲测提示：建议先在上方勾选你的初始立场，再细读反方批评以防锚定偏差。
                  </div>
                )}

                {turn.counterPerspectives.map((item, idx) => (
                  <p key={`${turn.id}-cp-${idx}`} className="font-serif text-[15.5px] leading-[1.75]">
                    <strong className="font-sans text-[13.5px] font-semibold text-ink dark:text-ink">
                      {item.title}：
                    </strong>
                    {tokenizeHighlightedTerms(item.body).map((tok, k) =>
                      tok.termKey ? (
                        <button
                          key={`${turn.id}-cp-${idx}-${k}`}
                          type="button"
                          onClick={() => onTermClick(tok.termKey!)}
                          className="mx-0.5 inline rounded border-b border-academy/60 bg-academy/10 px-1 font-serif text-academy hover:bg-academy/20"
                        >
                          {tok.text}
                        </button>
                      ) : (
                        <React.Fragment key={`${turn.id}-cp-${idx}-${k}`}>{tok.text}</React.Fragment>
                      ),
                    )}
                  </p>
                ))}

                {turn.nextBridge && (
                  <div className="border-t border-hairline/70 pt-2.5 text-[12.5px] text-academy dark:text-academy">
                    {turn.nextBridge}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Three Socratic Follow-up Buttons + Quiet Copy Adversarial Prompt */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {FOLLOW_UP_ACTIONS.map((act) => (
              <button
                key={act.kind}
                type="button"
                onClick={() => onFollowUp(act.kind, turn)}
                className="inline-flex items-center gap-1.5 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-1.5 text-[12.5px] font-medium text-ink dark:text-ink transition-all hover:border-academy/50 hover:bg-parchment dark:hover:bg-linen active:scale-[0.98]"
              >
                {renderFollowUpIcon(act.kind)}
                <span>{act.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onCopyPrompt(turn)}
            title="按当前陪练人格复制完整对抗 Prompt"
            className="inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[12px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-academy"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>复制对抗 Prompt</span>
          </button>
        </div>
      </article>
    </section>
  );
};

export default SocraticResponseCard;
