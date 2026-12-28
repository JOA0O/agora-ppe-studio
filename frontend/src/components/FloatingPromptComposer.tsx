import React, { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { QUICK_MODE_OPTIONS } from '../data/uiConfig';
import type { QuickModeId } from '../types/atlas';

export interface FloatingPromptComposerProps {
  readonly activeMode: QuickModeId;
  readonly onChangeMode: (mode: QuickModeId) => void;
  readonly onSubmit: (text: string) => void;
  readonly inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export const FloatingPromptComposer: React.FC<FloatingPromptComposerProps> = ({
  activeMode,
  onChangeMode,
  onSubmit,
  inputRef,
}) => {
  const [draft, setDraft] = useState('');
  const fallbackRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = inputRef ?? fallbackRef;

  const activeMeta =
    QUICK_MODE_OPTIONS.find((m) => m.id === activeMode) ?? QUICK_MODE_OPTIONS[2];

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setDraft('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 z-20 w-full border-t border-hairline/80 bg-paper/95 dark:bg-paper/95 pb-4 pt-3 backdrop-blur-md">
      <div className="mx-auto w-full max-w-[720px] space-y-2 px-5 sm:px-6">
        {/* 4 Quick-Mode Pills above the floating rounded input */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {QUICK_MODE_OPTIONS.map((opt) => {
            const isSelected = activeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMode(opt.id)}
                className={
                  isSelected
                    ? 'shrink-0 rounded-full border border-academy bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy transition-all whitespace-nowrap'
                    : 'shrink-0 rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-1 text-[12px] font-medium text-softInk dark:text-softInk transition-all hover:border-hairlineStrong hover:text-ink dark:hover:text-ink whitespace-nowrap'
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Floating Rounded Input Box */}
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
          <button
            type="button"
            onClick={handleSend}
            disabled={!draft.trim()}
            aria-label="发送思辨问题"
            title="发送（Enter）"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-academy text-onAcademy transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FloatingPromptComposer;
