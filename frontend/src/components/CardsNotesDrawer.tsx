import React, { useState } from 'react';
import { Copy, Edit3, Plus, Trash2, X } from 'lucide-react';
import { MARGIN_TAG_META } from '../data/uiConfig';
import type { ConceptCard, MarginNote, MarginNoteTag } from '../types/atlas';

export interface CardsNotesDrawerProps {
  readonly open: boolean;
  readonly activeWeekId: string;
  readonly cards: readonly ConceptCard[];
  readonly marginNotes: readonly MarginNote[];
  readonly onClose: () => void;
  readonly onNewCard: () => void;
  readonly onEditCard: (card: ConceptCard) => void;
  readonly onDeleteCard: (id: string) => void;
  readonly onCopyCardPrompt: (card: ConceptCard) => void;
  readonly onAddMarginNote: (tag: MarginNoteTag, book: string, content: string) => void;
  readonly onDeleteMarginNote: (id: string) => void;
}

export const CardsNotesDrawer: React.FC<CardsNotesDrawerProps> = ({
  open,
  activeWeekId,
  cards,
  marginNotes,
  onClose,
  onNewCard,
  onEditCard,
  onDeleteCard,
  onCopyCardPrompt,
  onAddMarginNote,
  onDeleteMarginNote,
}) => {
  const [subtab, setSubtab] = useState<'cards' | 'notes'>('cards');
  const [tagFilter, setTagFilter] = useState<'全部' | MarginNoteTag>('全部');
  const [noteTag, setNoteTag] = useState<MarginNoteTag>('命');
  const [noteBook, setNoteBook] = useState('');
  const [noteContent, setNoteContent] = useState('');

  if (!open) return null;

  const filteredNotes = [...marginNotes]
    .reverse()
    .filter((n) => tagFilter === '全部' || n.tag === tagFilter);

  const handleSubmitNote = () => {
    if (!noteContent.trim()) return;
    onAddMarginNote(noteTag, noteBook.trim() || `${activeWeekId} 精读`, noteContent.trim());
    setNoteContent('');
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35 backdrop-blur-[2px]" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="概念边界卡库与三色边注本"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-[560px] max-w-[100vw] flex-col border-l border-hairline bg-sheet dark:bg-sheet shadow-observatory"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <h2 className="font-serif text-[17px] font-semibold text-ink dark:text-ink">
            概念边界卡库 & 三色边注本
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-xs text-softInk dark:text-softInk hover:border-hairlineStrong hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            <span>关闭</span>
          </button>
        </div>

        {/* Subtab Switcher */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSubtab('cards')}
              className={
                subtab === 'cards'
                  ? 'rounded-full bg-academy px-3 py-1 text-xs font-medium text-onAcademy'
                  : 'rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-1 text-xs text-softInk dark:text-softInk hover:text-ink'
              }
            >
              概念边界卡 ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => setSubtab('notes')}
              className={
                subtab === 'notes'
                  ? 'rounded-full bg-academy px-3 py-1 text-xs font-medium text-onAcademy'
                  : 'rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-1 text-xs text-softInk dark:text-softInk hover:text-ink'
              }
            >
              三色边注【命/前/漏】({marginNotes.length})
            </button>
          </div>
          {subtab === 'cards' && (
            <button
              type="button"
              onClick={onNewCard}
              className="inline-flex items-center gap-1 rounded-control bg-academy px-3 py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>新建概念卡</span>
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="custom-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {subtab === 'cards' ? (
            cards.length > 0 ? (
              cards.map((c) => (
                <article
                  key={c.id}
                  className="rounded-card border border-hairline bg-parchment/50 dark:bg-parchment/50 p-4"
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-academy dark:text-academy">
                        {c.id} · {c.thinker} {c.work}
                      </div>
                      <h3 className="mt-0.5 font-serif text-[16px] font-semibold text-ink dark:text-ink">
                        {c.concept}
                      </h3>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-ochre/35 bg-ochre/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-ochre">
                      {c.mastery}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-softInk dark:text-softInk">
                    <strong className="text-ink dark:text-ink">核心命题：</strong>
                    {c.proposition}
                  </p>
                  <div className="my-2.5 whitespace-pre-line rounded-r-lg border-l-[3px] border-terracotta bg-sheet dark:bg-sheet px-3 py-2 text-[12px] leading-relaxed text-softInk dark:text-softInk">
                    <strong className="text-terracotta">隐含前提与失效边界：</strong>
                    {'\n'}
                    {c.boundary}
                  </div>
                  <div className="flex items-center justify-between border-t border-hairline pt-2.5">
                    <button
                      type="button"
                      onClick={() => onCopyCardPrompt(c)}
                      className="inline-flex items-center gap-1.5 rounded-control bg-academy px-2.5 py-1 text-xs font-medium text-onAcademy hover:opacity-90"
                    >
                      <Copy className="h-3 w-3" />
                      <span>开辩 Prompt</span>
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditCard(c)}
                        className="inline-flex items-center gap-1 rounded-control border border-hairline bg-sheet dark:bg-sheet px-2.5 py-1 text-xs text-softInk dark:text-softInk hover:border-hairlineStrong hover:text-ink"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(c.id)}
                        className="inline-flex items-center gap-1 rounded-control border border-terracotta/35 px-2.5 py-1 text-xs text-terracotta hover:bg-terracotta/10"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-card border border-dashed border-hairlineStrong p-8 text-center text-xs text-graphite">
                尚无概念边界卡，读完一章原典或点击正文术语后即可收入沉淀。
              </div>
            )
          ) : (
            <>
              <div className="grid grid-cols-1 gap-2 rounded-card border border-hairline bg-parchment/60 dark:bg-parchment/60 p-3.5 sm:grid-cols-[120px_1fr]">
                <select
                  value={noteTag}
                  onChange={(e) => setNoteTag(e.target.value as MarginNoteTag)}
                  className="rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-2.5 py-1.5 text-xs text-ink dark:text-ink outline-none"
                >
                  <option value="命">【命】命题</option>
                  <option value="前">【前】前提</option>
                  <option value="漏">【漏】漏洞</option>
                </select>
                <input
                  value={noteBook}
                  onChange={(e) => setNoteBook(e.target.value)}
                  placeholder="书目与章节（如：休谟《人类理解研究》）"
                  className="rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-3 py-1.5 text-xs text-ink dark:text-ink placeholder:text-graphite/70 outline-none focus:border-academy"
                />
                <input
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="记下抓到的核心命题、隐含前提或可攻击漏洞..."
                  className="sm:col-span-2 rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-3 py-1.5 text-xs text-ink dark:text-ink placeholder:text-graphite/70 outline-none focus:border-academy"
                />
                <button
                  type="button"
                  onClick={handleSubmitNote}
                  className="sm:col-span-2 rounded-control bg-academy py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
                >
                  + 记入三色边注
                </button>
              </div>

              <div className="flex gap-1.5">
                {(['全部', '命', '前', '漏'] as const).map((tg) => (
                  <button
                    key={tg}
                    type="button"
                    onClick={() => setTagFilter(tg)}
                    className={
                      tagFilter === tg
                        ? 'rounded-full bg-academy px-3 py-0.5 text-xs font-medium text-onAcademy'
                        : 'rounded-full border border-hairline bg-parchment dark:bg-parchment px-3 py-0.5 text-xs text-softInk dark:text-softInk hover:text-ink'
                    }
                  >
                    {tg === '全部' ? '全部' : `【${tg}】`}
                  </button>
                ))}
              </div>

              {filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className="flex items-start gap-3 rounded-card border border-hairline bg-parchment/45 dark:bg-parchment/45 p-3.5"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-control border text-xs font-bold ${
                      MARGIN_TAG_META[n.tag].chipClass
                    }`}
                  >
                    {n.tag}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-ink dark:text-ink">
                      {n.book}{' '}
                      <span className="font-mono text-[10.5px] font-normal text-graphite">
                        · {n.createdAt}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-softInk dark:text-softInk">{n.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMarginNote(n.id)}
                    aria-label="删除边注"
                    className="rounded-md p-1 text-graphite hover:text-terracotta"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default CardsNotesDrawer;
