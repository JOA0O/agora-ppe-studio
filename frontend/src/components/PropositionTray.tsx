import React from 'react';
import {
  ArrowRight,
  BookOpen,
  MessageCircle,
  PencilLine,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { PROPOSITION_SOURCE_TABS } from '../data/uiConfig';
import type { PropositionSourceMode, SuggestedProposition } from '../types/atlas';

export interface PropositionTrayProps {
  readonly variant: 'welcome' | 'composer';
  readonly mode: PropositionSourceMode;
  readonly propositions: readonly SuggestedProposition[];
  readonly contextHint: string;
  readonly generating: boolean;
  readonly llmReady: boolean;
  readonly generatedBy: 'local' | 'llm';
  readonly disabled?: boolean;
  readonly onChangeMode: (mode: PropositionSourceMode) => void;
  readonly onRefresh: () => void;
  readonly onSelectProposition: (prop: SuggestedProposition) => void;
  readonly onFillProposition?: (prop: SuggestedProposition) => void;
  readonly onClose?: () => void;
}

export const PropositionTray: React.FC<PropositionTrayProps> = ({
  variant,
  mode,
  propositions,
  contextHint,
  generating,
  llmReady,
  generatedBy,
  disabled = false,
  onChangeMode,
  onRefresh,
  onSelectProposition,
  onFillProposition,
  onClose,
}) => {
  if (variant === 'welcome') {
    return (
      <div className="mt-7 w-full text-left">
        {/* Quiet Source Switcher + Refresh Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="命题生成依据"
            className="inline-flex items-center gap-1 rounded-full border border-hairline bg-parchment/80 dark:bg-parchment/80 p-0.5"
          >
            {PROPOSITION_SOURCE_TABS.map((tab) => {
              const isSelected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  title={tab.desc}
                  onClick={() => onChangeMode(tab.id)}
                  className={
                    isSelected
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-sheet dark:bg-sheet px-3 py-1 text-[12px] font-medium text-academy dark:text-academy shadow-sm transition-colors'
                      : 'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium text-graphite dark:text-graphite transition-colors hover:text-ink dark:hover:text-ink'
                  }
                >
                  {tab.id === 'study' ? (
                    <BookOpen className="h-3.5 w-3.5" />
                  ) : (
                    <MessageCircle className="h-3.5 w-3.5" />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-sheet dark:bg-sheet px-3 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk transition-colors hover:border-academy hover:text-academy disabled:opacity-50"
          >
            {llmReady ? (
              <Sparkles className={generating ? 'h-3 w-3 animate-pulse text-academy' : 'h-3 w-3 text-academy'} />
            ) : (
              <RefreshCw className={generating ? 'h-3 w-3 animate-spin text-academy' : 'h-3 w-3'} />
            )}
            <span>{generating ? '正在拟定命题…' : llmReady ? 'AI 生成新命题' : '换一批命题'}</span>
          </button>
        </div>

        <p className="mt-2 px-0.5 text-[11.5px] text-graphite dark:text-graphite">
          {contextHint}
          {generatedBy === 'llm' && (
            <span className="ml-1.5 font-mono text-[10.5px] text-sage">· AI 实时生成</span>
          )}
        </p>

        {/* 3 Clean Proposition Cards */}
        <div className="mt-3 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          {propositions.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectProposition(item)}
              className="group flex flex-col justify-between rounded-card border border-hairline bg-sheet dark:bg-sheet p-4 text-left transition-all hover:border-academy/55 hover:shadow-composer disabled:opacity-50"
            >
              <div>
                <span className="inline-block max-w-full truncate rounded-full bg-parchment dark:bg-parchment px-2 py-0.5 text-[10.5px] font-medium text-academy dark:text-academy">
                  {item.sourceBadge}
                </span>
                <div className="mt-2 font-serif text-[15px] font-semibold leading-snug text-ink dark:text-ink group-hover:text-academy">
                  {item.title}
                </div>
                <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-graphite dark:text-graphite">
                  {item.question}
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-academy dark:text-academy">
                <span>以此命题开聊</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Composer inline proposition drawer (compact, calm, zero-clutter)
  return (
    <div className="rounded-panel border border-hairline bg-sheet dark:bg-sheet p-3 shadow-composer">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
        <div className="flex items-center gap-1">
          {PROPOSITION_SOURCE_TABS.map((tab) => {
            const isSelected = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeMode(tab.id)}
                className={
                  isSelected
                    ? 'inline-flex items-center gap-1 rounded-full bg-academy/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-academy dark:text-academy'
                    : 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-graphite dark:text-graphite hover:text-ink dark:hover:text-ink'
                }
              >
                {tab.id === 'study' ? (
                  <BookOpen className="h-3 w-3" />
                ) : (
                  <MessageCircle className="h-3 w-3" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={generating}
            onClick={onRefresh}
            className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-0.5 text-[11px] text-softInk dark:text-softInk transition-colors hover:border-academy hover:text-academy disabled:opacity-50"
          >
            {llmReady ? (
              <Sparkles className={generating ? 'h-3 w-3 animate-pulse text-academy' : 'h-3 w-3 text-academy'} />
            ) : (
              <RefreshCw className={generating ? 'h-3 w-3 animate-spin text-academy' : 'h-3 w-3'} />
            )}
            <span>{generating ? '拟题中…' : llmReady ? 'AI 换一批' : '换一批'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="收起推荐命题"
              className="rounded p-0.5 text-graphite hover:text-ink dark:text-graphite dark:hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <p className="mt-1.5 text-[11px] text-graphite dark:text-graphite">{contextHint}</p>

      <div className="mt-2 space-y-1.5">
        {propositions.map((item) => (
          <div
            key={item.id}
            className="group flex items-center justify-between gap-2 rounded-control border border-hairline/80 bg-parchment/55 dark:bg-parchment/55 px-3 py-2 transition-colors hover:border-academy/50 hover:bg-paper dark:hover:bg-paper"
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectProposition(item)}
              className="min-w-0 flex-1 text-left disabled:opacity-50"
            >
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded bg-sheet dark:bg-sheet px-1.5 py-0.5 text-[10px] font-medium text-academy dark:text-academy">
                  {item.sourceBadge}
                </span>
                <span className="truncate font-serif text-[13px] font-semibold text-ink dark:text-ink group-hover:text-academy">
                  {item.title}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-graphite dark:text-graphite">
                {item.reason || item.question}
              </p>
            </button>

            <div className="flex shrink-0 items-center gap-1">
              {onFillProposition && (
                <button
                  type="button"
                  title="填入输入框再修改"
                  aria-label={`将命题「${item.title}」填入输入框`}
                  onClick={() => onFillProposition(item)}
                  className="rounded p-1.5 text-graphite transition-colors hover:bg-sheet hover:text-academy dark:text-graphite dark:hover:bg-sheet"
                >
                  <PencilLine className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                disabled={disabled}
                title="直接发往当前对话"
                aria-label={`直接提问「${item.title}」`}
                onClick={() => onSelectProposition(item)}
                className="rounded p-1.5 text-academy transition-transform hover:translate-x-0.5 disabled:opacity-40"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropositionTray;
