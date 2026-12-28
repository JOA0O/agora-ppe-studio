import React, { useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  FileDown,
  MessageSquarePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { PDF_TAG_META } from '../data/uiConfig';
import type { LibraryBook, PdfAnnotation, PdfNoteTag } from '../types/atlas';

export interface PdfNotesSidebarProps {
  readonly open: boolean;
  readonly book: LibraryBook | null;
  readonly currentPage: number;
  readonly annotations: readonly PdfAnnotation[];
  readonly selectedAnnId: string | null;
  readonly onSelectAnn: (ann: PdfAnnotation) => void;
  readonly onAddPageNote: (tag: PdfNoteTag, quote: string, note: string, syncMargin: boolean) => void;
  readonly onUpdateNote: (annId: string, note: string, tag: PdfNoteTag) => void;
  readonly onDeleteNote: (annId: string) => void;
  readonly onSendToAgora: (ann: PdfAnnotation) => void;
  readonly onExportAnnotatedPdf: () => void;
  readonly onExportMarkdownNotes: () => void;
  readonly onClose: () => void;
}

const ALL_TAGS: readonly PdfNoteTag[] = ['命', '前', '漏', '思'];

export const PdfNotesSidebar: React.FC<PdfNotesSidebarProps> = ({
  open,
  book,
  currentPage,
  annotations,
  selectedAnnId,
  onSelectAnn,
  onAddPageNote,
  onUpdateNote,
  onDeleteNote,
  onSendToAgora,
  onExportAnnotatedPdf,
  onExportMarkdownNotes,
  onClose,
}) => {
  const [tagFilter, setTagFilter] = useState<'全部' | PdfNoteTag>('全部');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTag, setNewTag] = useState<PdfNoteTag>('命');
  const [newQuote, setNewQuote] = useState('');
  const [newNote, setNewNote] = useState('');
  const [syncMargin, setSyncMargin] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editTag, setEditTag] = useState<PdfNoteTag>('思');

  const sortedAnnotations = [...annotations]
    .filter((a) => tagFilter === '全部' || a.tag === tagFilter)
    .sort((a, b) => a.page - b.page || a.id.localeCompare(b.id));

  const handleCreatePageNote = () => {
    if (!newNote.trim() && !newQuote.trim()) return;
    onAddPageNote(newTag, newQuote.trim(), newNote.trim(), syncMargin);
    setNewQuote('');
    setNewNote('');
    setComposerOpen(false);
  };

  const startEdit = (ann: PdfAnnotation) => {
    setEditingId(ann.id);
    setEditDraft(ann.note);
    setEditTag(ann.tag);
  };

  const commitEdit = (annId: string) => {
    onUpdateNote(annId, editDraft.trim(), editTag);
    setEditingId(null);
  };

  return (
    <aside
      aria-label="原典精读批注本"
      className={
        open
          ? 'flex h-full w-[328px] shrink-0 flex-col border-l border-hairline bg-sheet dark:bg-sheet transition-all duration-300'
          : 'pointer-events-none flex h-full w-0 shrink-0 flex-col overflow-hidden border-l-0 bg-sheet dark:bg-sheet opacity-0 transition-all duration-300'
      }
    >
      {/* Header */}
      <div className="border-b border-hairline p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-academy dark:text-academy">
              三色边注 · PDF 精读笔记
            </div>
            <div className="mt-0.5 text-[12px] text-graphite dark:text-graphite">
              本书共 {annotations.length} 条批注 · 当前第 {currentPage} 页
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setComposerOpen((p) => !p)}
              title="新增当前页笔记"
              className="inline-flex items-center gap-1 rounded-control bg-academy px-2.5 py-1 text-[11.5px] font-medium text-onAcademy hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>记笔记</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="收起笔记栏"
              className="flex h-7 w-7 items-center justify-center rounded-control text-graphite hover:bg-parchment hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tag Filter Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTagFilter('全部')}
            className={
              tagFilter === '全部'
                ? 'rounded-full bg-academy px-2.5 py-0.5 text-[11px] font-medium text-onAcademy'
                : 'rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-0.5 text-[11px] text-softInk dark:text-softInk hover:text-ink'
            }
          >
            全部 ({annotations.length})
          </button>
          {ALL_TAGS.map((tg) => {
            const cnt = annotations.filter((a) => a.tag === tg).length;
            return (
              <button
                key={tg}
                type="button"
                onClick={() => setTagFilter(tg)}
                className={
                  tagFilter === tg
                    ? 'rounded-full bg-academy px-2.5 py-0.5 text-[11px] font-medium text-onAcademy'
                    : `rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90 ${PDF_TAG_META[tg].chipClass}`
                }
              >
                【{tg}】{cnt > 0 ? ` ${cnt}` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Notes Feed */}
      <div className="custom-scroll flex-1 space-y-3 overflow-y-auto p-4">
        {/* Inline Quick Page-Note Composer */}
        {composerOpen && (
          <div className="space-y-2.5 rounded-card border border-academy/40 bg-parchment/75 dark:bg-parchment/75 p-3.5">
            <div className="flex items-center justify-between text-[11.5px] font-semibold text-academy">
              <span>新增第 {currentPage} 页精读笔记</span>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="text-graphite hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {ALL_TAGS.map((tg) => (
                <button
                  key={tg}
                  type="button"
                  onClick={() => setNewTag(tg)}
                  className={
                    newTag === tg
                      ? 'rounded-full bg-academy px-2.5 py-0.5 text-[11px] font-medium text-onAcademy'
                      : `rounded-full border px-2.5 py-0.5 text-[11px] ${PDF_TAG_META[tg].chipClass}`
                  }
                >
                  {PDF_TAG_META[tg].fullLabel}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="可选：摘录该页原句..."
              className="w-full rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-2.5 py-1.5 text-[12px] text-ink dark:text-ink placeholder:text-graphite/70 outline-none focus:border-academy"
            />
            <textarea
              rows={3}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="写下你的批注、质疑或隐含前提拆解..."
              className="w-full resize-none rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-2.5 py-1.5 text-[12.5px] leading-relaxed text-ink dark:text-ink placeholder:text-graphite/70 outline-none focus:border-academy"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-graphite dark:text-graphite">
                <input
                  type="checkbox"
                  checked={syncMargin}
                  onChange={(e) => setSyncMargin(e.target.checked)}
                  className="h-3.5 w-3.5 accent-academy"
                />
                <span>同步三色边注本</span>
              </label>
              <button
                type="button"
                onClick={handleCreatePageNote}
                className="rounded-control bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy hover:opacity-90"
              >
                保存笔记
              </button>
            </div>
          </div>
        )}

        {sortedAnnotations.length === 0 ? (
          <div className="space-y-2 rounded-card border border-dashed border-hairlineStrong bg-parchment/35 dark:bg-parchment/35 p-5 text-center">
            <div className="font-serif text-[14px] font-medium text-ink dark:text-ink">
              在左侧 PDF 直接划词即可高亮批注
            </div>
            <p className="text-[12px] leading-relaxed text-graphite dark:text-graphite">
              用鼠标选中 PDF 正文任意中英文句子，或切换顶部「页边钉注」点击页面任意位置，即可按【命 / 前 / 漏 / 思】打标并记录思考。
            </p>
          </div>
        ) : (
          sortedAnnotations.map((ann) => {
            const meta = PDF_TAG_META[ann.tag];
            const isSelected = ann.id === selectedAnnId;
            const isEditing = editingId === ann.id;
            return (
              <article
                key={ann.id}
                onClick={() => onSelectAnn(ann)}
                className={
                  isSelected
                    ? `cursor-pointer rounded-card border border-academy/60 border-l-[3.5px] ${meta.activeBorderClass} bg-parchment/75 dark:bg-parchment/75 p-3.5 transition-all`
                    : `cursor-pointer rounded-card border border-hairline border-l-[3.5px] ${meta.activeBorderClass} bg-parchment/40 dark:bg-parchment/40 p-3.5 transition-all hover:border-hairlineStrong`
                }
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${meta.chipClass}`}>
                      {meta.fullLabel}
                    </span>
                    <span className="rounded bg-sheet dark:bg-sheet px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-graphite">
                      第 {ann.page} 页
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-graphite">{ann.updatedAt}</span>
                </div>

                {ann.quote && (
                  <blockquote className="mb-2 border-l-2 border-hairlineStrong pl-2.5 font-serif text-[13px] italic leading-relaxed text-softInk dark:text-softInk">
                    “{ann.quote}”
                  </blockquote>
                )}

                {isEditing ? (
                  <div
                    className="space-y-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-wrap gap-1">
                      {ALL_TAGS.map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => setEditTag(tg)}
                          className={
                            editTag === tg
                              ? 'rounded-full bg-academy px-2 py-0.5 text-[10.5px] text-onAcademy'
                              : `rounded-full border px-2 py-0.5 text-[10.5px] ${PDF_TAG_META[tg].chipClass}`
                          }
                        >
                          【{tg}】
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="w-full resize-none rounded-control border border-academy bg-sheet dark:bg-sheet px-2.5 py-1.5 text-[12px] leading-relaxed text-ink dark:text-ink outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-control border border-hairline bg-sheet px-2.5 py-1 text-[11px] text-graphite"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={() => commitEdit(ann.id)}
                        className="inline-flex items-center gap-1 rounded-control bg-academy px-2.5 py-1 text-[11px] font-medium text-onAcademy"
                      >
                        <Check className="h-3 w-3" />
                        <span>保存</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  ann.note && (
                    <p className="text-[12.5px] leading-[1.68] text-ink dark:text-ink whitespace-pre-wrap">
                      {ann.note}
                    </p>
                  )
                )}

                {/* Action Row */}
                {!isEditing && (
                  <div
                    className="mt-2.5 flex items-center justify-between border-t border-hairline/70 pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onSendToAgora(ann)}
                      title="把这段原文与笔记送往雅典广场展开苏格拉底思辨"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-academy hover:underline"
                    >
                      <MessageSquarePlus className="h-3 w-3" />
                      <span>送往广场思辨</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(ann)}
                        className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] text-graphite hover:bg-sheet hover:text-ink"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(ann.id)}
                        className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] text-graphite hover:bg-terracotta/10 hover:text-terracotta"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* Sticky Export Footer */}
      {book && (
        <div className="space-y-2 border-t border-hairline bg-sheet dark:bg-sheet p-4">
          <button
            type="button"
            onClick={onExportAnnotatedPdf}
            className="flex w-full items-center justify-center gap-1.5 rounded-control bg-academy px-3 py-2 text-[12.5px] font-medium text-onAcademy transition-opacity hover:opacity-90 active:scale-[0.99]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出含批注 PDF 副本</span>
          </button>
          <button
            type="button"
            onClick={onExportMarkdownNotes}
            className="flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-2 text-[12px] font-medium text-ink dark:text-ink transition-colors hover:border-hairlineStrong hover:bg-linen"
          >
            <FileDown className="h-3.5 w-3.5 text-graphite" />
            <span>导出本书笔记 (.md)</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default PdfNotesSidebar;
