import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  Lightbulb,
  Loader2,
  PlugZap,
  ShieldAlert,
} from 'lucide-react';
import { tokenizeHighlightedTerms } from '../data/conceptGlossary';
import type { SocraticTurn } from '../types/atlas';

export interface SocraticResponseCardProps {
  readonly turn: SocraticTurn;
  readonly activeTerm: string | null;
  readonly disabledFollowUps?: boolean;
  readonly onTermClick: (term: string) => void;
  readonly onFollowUpQuestion: (question: string) => void;
  readonly onOpenApiConfig: () => void;
}

export const SocraticResponseCard: React.FC<SocraticResponseCardProps> = ({
  turn,
  activeTerm,
  disabledFollowUps = false,
  onTermClick,
  onFollowUpQuestion,
  onOpenApiConfig,
}) => {
  const [counterOpen, setCounterOpen] = useState(Boolean(turn.defaultCounterExpanded));

  const renderProseTokens = (text: string, prefixKey: string) =>
    tokenizeHighlightedTerms(text).map((tok, idx) => {
      if (!tok.termKey) {
        return <React.Fragment key={`${prefixKey}-${idx}`}>{tok.text}</React.Fragment>;
      }
      const isSelected = activeTerm === tok.termKey;
      return (
        <button
          key={`${prefixKey}-${idx}`}
          type="button"
          onClick={() => onTermClick(tok.termKey!)}
          title={`点击查看「${tok.termKey}」概念卡`}
          className={
            isSelected
              ? 'mx-0.5 inline rounded px-1.5 py-0.5 font-serif font-medium bg-academy text-onAcademy transition-all duration-150'
              : 'mx-0.5 inline rounded border-b border-academy/65 bg-academy/10 dark:bg-academy/15 px-1 py-0.5 font-serif font-medium text-academy dark:text-academy transition-all duration-150 hover:bg-academy/20'
          }
        >
          {tok.text}
        </button>
      );
    });

  const followUps =
    turn.followUps && turn.followUps.length > 0
      ? turn.followUps
      : [
          '用更贴近日常生活的例子再解释一下',
          '这个观点有哪些不同流派的看法？',
          '这和今天现实社会有什么关联？',
        ];

  return (
    <section id={turn.id} className="space-y-3.5 scroll-mt-6">
      {/* Clean Question Header */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-graphite dark:text-graphite">
          <span>{turn.modeLabel}</span>
          {turn.isOfflineDemo && (
            <button
              type="button"
              onClick={onOpenApiConfig}
              className="inline-flex items-center gap-1 rounded-full border border-academy/35 bg-academy/8 px-2.5 py-0.5 text-[11px] font-medium text-academy hover:bg-academy/15"
            >
              <PlugZap className="h-3 w-3" />
              <span>离线示例 · 接入 API 解锁实时 AI 回答</span>
            </button>
          )}
        </div>
        <h2 className="font-serif text-[22px] font-medium leading-[1.45] tracking-[-0.012em] text-ink dark:text-ink sm:text-[24px]">
          {turn.userQuestion}
        </h2>
      </div>

      {/* Main Answer Card (Pure Cream / Dark Slate Sheet, 1px hairline) */}
      <article className="space-y-5 rounded-card border border-hairline bg-sheet dark:bg-sheet p-6 transition-colors duration-200 sm:p-7">
        {/* Streaming Initial Waiting State */}
        {turn.isStreaming && !turn.coreIntuition && turn.paragraphs.length === 0 && (
          <div className="flex items-center gap-2.5 py-4 text-[13.5px] text-graphite dark:text-graphite">
            <Loader2 className="h-4 w-4 animate-spin text-academy" />
            <span className="font-serif">正在思考并组织回答...</span>
          </div>
        )}

        {/* 1. Core Intuition Callout */}
        {turn.coreIntuition && (
          <div className="space-y-1.5 rounded-r-lg border-l-[3.5px] border-academy bg-parchment/75 dark:bg-parchment/75 px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-academy dark:text-academy">
              <Lightbulb className="h-3.5 w-3.5" />
              <span>核心直觉</span>
            </div>
            <p className="text-[14.5px] leading-[1.7] text-ink dark:text-ink">
              {turn.coreIntuition}
            </p>
          </div>
        )}

        {/* 2. Serif Reading Prose with Highlighted Clickable Philosophical Terms */}
        {turn.paragraphs.length > 0 && (
          <div className="space-y-4 font-serif text-[17px] leading-[1.8] text-ink dark:text-ink">
            {turn.paragraphs.map((para, pIdx) => (
              <p key={`${turn.id}-p-${pIdx}`}>
                {renderProseTokens(para, `${turn.id}-p-${pIdx}`)}
                {turn.isStreaming && pIdx === turn.paragraphs.length - 1 && (
                  <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-academy align-middle" />
                )}
              </p>
            ))}
          </div>
        )}

        {/* 3. Primary Source Cited Blockquote */}
        {turn.quote && turn.quote.text && (
          <blockquote className="rounded-r-lg border-l-2 border-hairlineStrong bg-parchment/45 dark:bg-parchment/45 py-3.5 pl-5 pr-4">
            <p className="font-serif text-[16px] italic leading-[1.78] text-softInk dark:text-softInk">
              “{turn.quote.text}”
            </p>
            <footer className="mt-2 text-right font-sans text-[12px] font-medium text-graphite dark:text-graphite">
              —— {turn.quote.source}
            </footer>
          </blockquote>
        )}

        {/* 4. Optional Collapsible Counter-Perspective Accordion (Collapsed by default so beginners aren't overwhelmed) */}
        {turn.counterPerspectives.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-hairline border-l-[3.5px] border-l-terracotta bg-parchment/40 dark:bg-parchment/40">
            <button
              type="button"
              aria-expanded={counterOpen}
              onClick={() => setCounterOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-parchment/85 dark:hover:bg-parchment/85"
            >
              <div className="flex min-w-0 items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-terracotta" />
                <span className="text-[13.5px] font-semibold text-terracotta">
                  换个角度看 / 反方批评
                </span>
                <span className="text-[11.5px] text-graphite dark:text-graphite">
                  ({turn.counterPerspectives.length})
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
                <div className="space-y-3 border-t border-hairline/80 px-4 py-3.5 text-softInk dark:text-softInk">
                  {turn.counterPerspectives.map((item, idx) => (
                    <p key={`${turn.id}-cp-${idx}`} className="font-serif text-[15.5px] leading-[1.75]">
                      <strong className="font-sans text-[13.5px] font-semibold text-ink dark:text-ink">
                        {item.title}：
                      </strong>
                      {renderProseTokens(item.body, `${turn.id}-cp-${idx}`)}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Error Notice (if streaming failed) */}
        {turn.errorMsg && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-[12.5px] text-terracotta">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{turn.errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={onOpenApiConfig}
              className="rounded-control bg-terracotta px-3 py-1 text-[11.5px] font-medium text-onAcademy hover:opacity-90"
            >
              检查 API 配置
            </button>
          </div>
        )}

        {/* 5. Contextual Follow-up Prompts (Only shown after answer finishes streaming) */}
        {!turn.isStreaming && !turn.errorMsg && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {followUps.map((q, idx) => (
              <button
                key={`${turn.id}-fu-${idx}`}
                type="button"
                disabled={disabledFollowUps}
                onClick={() => onFollowUpQuestion(q)}
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-1.5 text-[12.5px] text-softInk dark:text-softInk transition-all hover:border-academy/55 hover:bg-parchment hover:text-ink disabled:opacity-45"
              >
                <span>{q}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-academy" />
              </button>
            ))}
          </div>
        )}
      </article>
    </section>
  );
};

export default SocraticResponseCard;
