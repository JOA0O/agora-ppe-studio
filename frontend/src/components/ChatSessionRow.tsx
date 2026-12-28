import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Check,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { ChatSession } from '../types/atlas';

export interface ChatSessionRowProps {
  readonly session: ChatSession;
  readonly isActive: boolean;
  readonly isArchived?: boolean;
  readonly onSelect: (sessionId: string) => void;
  readonly onRename: (sessionId: string, newTitle: string) => void;
  readonly onArchive: (sessionId: string) => void;
  readonly onUnarchive: (sessionId: string) => void;
  readonly onDelete: (sessionId: string) => void;
}

export const ChatSessionRow: React.FC<ChatSessionRowProps> = ({
  session,
  isActive,
  isArchived = false,
  onSelect,
  onRename,
  onArchive,
  onUnarchive,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(session.title);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftTitle(session.title);
  }, [session.title]);

  useEffect(() => {
    if (!editing) return;
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 10);
  }, [editing]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const startEditing = () => {
    setMenuOpen(false);
    setDraftTitle(session.title);
    setEditing(true);
  };

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== session.title) {
      onRename(session.id, trimmed);
    }
    setEditing(false);
  };

  const cancelRename = () => {
    setDraftTitle(session.title);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1 rounded-control border border-academy bg-sheet dark:bg-sheet px-2 py-1.5">
        <input
          ref={inputRef}
          type="text"
          value={draftTitle}
          maxLength={48}
          aria-label="重命名对话标题"
          onChange={(e) => setDraftTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitRename();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              cancelRename();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-[12.5px] font-medium text-ink dark:text-ink outline-none"
        />
        <button
          type="button"
          onClick={commitRename}
          aria-label="保存新标题"
          className="shrink-0 rounded p-0.5 text-sage hover:bg-linen dark:hover:bg-linen"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={cancelRename}
          aria-label="取消重命名"
          className="shrink-0 rounded p-0.5 text-graphite hover:bg-linen hover:text-ink dark:hover:bg-linen"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      className={
        isActive
          ? 'group relative flex items-center justify-between gap-1 rounded-control border-l-2 border-academy bg-sheet dark:bg-sheet px-2.5 py-2 transition-colors'
          : 'group relative flex items-center justify-between gap-1 rounded-control border-l-2 border-transparent px-2.5 py-2 transition-colors hover:bg-linen/70 dark:hover:bg-linen/70'
      }
    >
      <button
        type="button"
        onClick={() => onSelect(session.id)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          startEditing();
        }}
        title={`${session.title}（双击可快速重命名）`}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        {isArchived ? (
          <Archive
            className={
              isActive
                ? 'h-3.5 w-3.5 shrink-0 text-academy'
                : 'h-3.5 w-3.5 shrink-0 text-graphite/80'
            }
          />
        ) : (
          <MessageSquare
            className={
              isActive
                ? 'h-3.5 w-3.5 shrink-0 text-academy'
                : 'h-3.5 w-3.5 shrink-0 text-graphite'
            }
          />
        )}
        <div className="min-w-0 flex-1">
          <div
            className={
              isActive
                ? 'truncate text-[12.5px] font-semibold text-academy dark:text-academy'
                : isArchived
                  ? 'truncate text-[12.5px] font-medium text-softInk dark:text-softInk'
                  : 'truncate text-[12.5px] font-medium text-ink dark:text-ink'
            }
          >
            {session.title}
          </div>
          <div className="mt-0.5 truncate text-[10.5px] text-graphite dark:text-graphite">
            {session.turns.length} 轮 · {isArchived && session.archivedAt ? `归档于 ${session.archivedAt}` : session.updatedAt}
          </div>
        </div>
      </button>

      {/* Calm overflow menu button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setMenuOpen((p) => !p);
        }}
        aria-label={`更多操作：${session.title}`}
        aria-expanded={menuOpen}
        className={
          menuOpen || isActive
            ? 'shrink-0 rounded p-1 text-graphite transition-opacity hover:bg-linen hover:text-ink dark:hover:bg-linen opacity-100'
            : 'shrink-0 rounded p-1 text-graphite opacity-0 transition-opacity hover:bg-linen hover:text-ink dark:hover:bg-linen group-hover:opacity-100'
        }
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      {/* Floating Popover Menu */}
      {menuOpen && (
        <div
          role="menu"
          className="absolute right-1 top-9 z-30 w-32 rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet p-1 shadow-composer"
        >
          <button
            type="button"
            role="menuitem"
            onClick={startEditing}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-ink dark:text-ink transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-academy"
          >
            <Pencil className="h-3.5 w-3.5 text-graphite" />
            <span>重命名</span>
          </button>

          {isArchived ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onUnarchive(session.id);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-ink dark:text-ink transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-academy"
            >
              <ArchiveRestore className="h-3.5 w-3.5 text-academy" />
              <span>取消归档</span>
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onArchive(session.id);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-ink dark:text-ink transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-academy"
            >
              <Archive className="h-3.5 w-3.5 text-graphite" />
              <span>归档对话</span>
            </button>
          )}

          <div className="my-1 border-t border-hairline" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onDelete(session.id);
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] text-terracotta transition-colors hover:bg-terracotta/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>删除对话</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatSessionRow;
