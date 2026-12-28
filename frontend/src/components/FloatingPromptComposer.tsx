import React, { useRef, useState } from 'react';
import {
  ArrowUp,
  Lightbulb,
  PlugZap,
  Sparkles,
  Square,
  Sprout,
  Swords,
} from 'lucide-react';
import { CHAT_DEPTH_OPTIONS } from '../data/uiConfig';
import type {
  ChatDepthId,
  PropositionSourceMode,
  SuggestedProposition,
} from '../types/atlas';
import { PropositionTray } from './PropositionTray';

export interface FloatingPromptComposerProps {
  readonly depth: ChatDepthId;
  readonly isStreaming: boolean;
  readonly llmReady: boolean;
  readonly llmModelLabel: string;
  readonly showPropositionTrigger?: boolean;
  readonly propositionMode?: PropositionSourceMode;
  readonly propositions?: readonly SuggestedProposition[];
  readonly propositionHint?: string;
  readonly propositionGenerating?: boolean;
  readonly propositionGeneratedBy?: 'local' | 'llm';
  readonly onChangePropositionMode?: (mode: PropositionSourceMode) => void;
  readonly onRefreshPropositions?: () => void;
  readonly onChangeDepth: (depth: ChatDepthId) => void;
  readonly onSubmit: (text: string) => void;
  readonly onStop: () => void;
  readonly onOpenApiConfig: () => void;
  readonly inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export const FloatingPromptComposer: React.FC<FloatingPromptComposerProps> = ({
  depth,
  isStreaming,
  llmReady,
  llmModelLabel,
  showPropositionTrigger = false,
  propositionMode = 'chat',
  propositions = [],
  propositionHint = '',
  propositionGenerating = false,
  propositionGeneratedBy = 'local',
  onChangePropositionMode,
  onRefreshPropositions,
  onChangeDepth,
  onSubmit,
  onStop,
  onOpenApiConfig,
  inputRef,
}) => {
  const [draft, setDraft] = useState('');
  const [trayOpen, setTrayOpen] = useState(false);
  const fallbackRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = inputRef ?? fallbackRef;

  const activeMeta =
    CHAT_DEPTH_OPTIONS.find((d) => d.id === depth) ?? CHAT_DEPTH_OPTIONS[0];

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || isStreaming) return;
    onSubmit(trimmed);
    setDraft('');
    setTrayOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectProp = (prop: SuggestedProposition) => {
    if (isStreaming) return;
    setTrayOpen(false);
    onSubmit(prop.question);
  };

  const handleFillProp = (prop: SuggestedProposition) => {
    setDraft(prop.question);
    setTrayOpen(false);
    window.setTimeout(() => textareaRef.current?.focus(), 40);
  };

  return (
    <div className="sticky bottom-0 z-20 w-full border-t border-hairline/80 bg-paper/95 dark:bg-paper/95 pb-4 pt-3 backdrop-blur-md">
      <div className="mx-auto w-full max-w-[720px] space-y-2 px-5 sm:px-6">
        {/* Inline Contextual Proposition Drawer (only when toggled inside an active dialog) */}
        {showPropositionTrigger && trayOpen && onChangePropositionMode && onRefreshPropositions && (
          <PropositionTray
            variant="composer"
            mode={propositionMode}
            propositions={propositions}
            contextHint={propositionHint}
            generating={propositionGenerating}
            llmReady={llmReady}
            generatedBy={propositionGeneratedBy}
            disabled={isStreaming}
            onChangeMode={onChangePropositionMode}
            onRefresh={onRefreshPropositions}
            onSelectProposition={handleSelectProp}
            onFillProposition={handleFillProp}
            onClose={() => setTrayOpen(false)}
          />
        )}

        {/* Quiet Control Row: 2-Depth Switcher + Optional Proposition Trigger + API Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHAT_DEPTH_OPTIONS.map((opt) => {
              const isSelected = depth === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.desc}
                  onClick={() => onChangeDepth(opt.id)}
                  className={
                    isSelected
                      ? 'inline-flex items-center gap-1.5 rounded-full border border-academy bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy transition-all whitespace-nowrap'
                      : 'inline-flex items-center gap-1.5 rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk transition-all hover:border-hairlineStrong hover:text-ink dark:hover:text-ink whitespace-nowrap'
                  }
                >
                  {opt.id === 'beginner' ? (
                    <Sprout className="h-3.5 w-3.5" />
                  ) : (
                    <Swords className="h-3.5 w-3.5" />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}

            {showPropositionTrigger && (
              <button
                type="button"
                data-testid="composer-proposition-btn"
                onClick={() => setTrayOpen((p) => !p)}
                title="根据最近学习内容或最近所聊生成推荐命题"
                className={
                  trayOpen
                    ? 'inline-flex items-center gap-1.5 rounded-full border border-academy bg-academy/10 px-3 py-1 text-[12px] font-medium text-academy dark:text-academy transition-all whitespace-nowrap'
                    : 'inline-flex items-center gap-1.5 rounded-full border border-hairline bg-sheet dark:bg-sheet px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk transition-all hover:border-academy hover:text-academy whitespace-nowrap'
                }
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>出个命题</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenApiConfig}
            className="inline-flex items-center gap-1 text-[11.5px] text-graphite dark:text-graphite transition-colors hover:text-academy"
          >
            {llmReady ? (
              <>
                <Sparkles className="h-3 w-3 text-sage" />
                <span className="font-mono">{llmModelLabel}</span>
              </>
            ) : (
              <>
                <PlugZap className="h-3 w-3 text-academy" />
                <span>接入 API 开启实时 AI 对话</span>
              </>
            )}
          </button>
        </div>

        {/* Clean Floating Rounded Input Box */}
        <div className="flex items-center gap-2 rounded-panel border border-hairline bg-sheet dark:bg-sheet px-2.5 py-2 shadow-composer transition-colors focus-within:border-academy">
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={activeMeta.placeholder}
            className="max-h-28 min-h-[28px] flex-1 resize-none overflow-y-auto border-0 bg-transparent px-1.5 py-1 font-sans text-[14px] leading-[22px] text-ink dark:text-ink placeholder:text-graphite/75 outline-none"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="停止生成"
              title="停止生成"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-terracotta text-onAcademy transition-opacity hover:opacity-90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              disabled={!draft.trim()}
              aria-label="发送问题"
              title="发送（Enter）"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-academy text-onAcademy transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FloatingPromptComposer;
