import React, { useMemo, useState } from 'react';
import { BookOpen, FileText, Search, StickyNote } from 'lucide-react';
import type {
  LibraryBook,
  PdfAnnotation,
  PdfReadingProgress,
  WeekModule,
} from '../types/atlas';

export interface LibraryBookshelfSidebarProps {
  readonly open: boolean;
  readonly books: readonly LibraryBook[];
  readonly zhCount: number;
  readonly originalCount: number;
  readonly weeks: readonly WeekModule[];
  readonly selectedWeek: string;
  readonly activeBookId: string | null;
  readonly pdfAnnotations: Readonly<Record<string, readonly PdfAnnotation[]>>;
  readonly pdfProgress: Readonly<Record<string, PdfReadingProgress>>;
  readonly onSelectWeek: (weekId: string) => void;
  readonly onSelectBook: (book: LibraryBook) => void;
}

export const LibraryBookshelfSidebar: React.FC<LibraryBookshelfSidebarProps> = ({
  open,
  books,
  zhCount,
  originalCount,
  weeks,
  selectedWeek,
  activeBookId,
  pdfAnnotations,
  pdfProgress,
  onSelectWeek,
  onSelectBook,
}) => {
  const [categoryTab, setCategoryTab] = useState<'zh' | 'original'>('zh');
  const [query, setQuery] = useState('');

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      if (b.category !== categoryTab) return false;
      if (selectedWeek !== 'ALL' && b.weekId !== selectedWeek) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.weekId.toLowerCase().includes(q) ||
        b.theme.toLowerCase().includes(q)
      );
    });
  }, [books, categoryTab, selectedWeek, query]);

  return (
    <aside
      aria-label="原典书库书架"
      className={
        open
          ? 'flex h-full w-[280px] shrink-0 flex-col border-r border-hairline bg-parchment dark:bg-parchment transition-all duration-300'
          : 'pointer-events-none flex h-full w-0 shrink-0 flex-col overflow-hidden border-r-0 bg-parchment dark:bg-parchment opacity-0 transition-all duration-300'
      }
    >
      {/* Header & Edition Tabs */}
      <div className="space-y-2.5 border-b border-hairline p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-serif text-[15px] font-semibold text-ink dark:text-ink">
            <BookOpen className="h-4 w-4 text-academy" />
            <span>原典精读书架</span>
          </div>
          <span className="font-mono text-[10.5px] text-graphite dark:text-graphite">
            {filteredBooks.length} 册
          </span>
        </div>

        {/* Bilingual/ZH vs Original Edition Toggle */}
        <div className="grid grid-cols-2 gap-1 rounded-control border border-hairline bg-paper/70 dark:bg-paper/70 p-0.5">
          <button
            type="button"
            onClick={() => setCategoryTab('zh')}
            className={
              categoryTab === 'zh'
                ? 'rounded-md bg-academy px-2 py-1 text-[11.5px] font-medium text-onAcademy transition-colors'
                : 'rounded-md px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite hover:text-ink'
            }
          >
            中文精译 ({zhCount})
          </button>
          <button
            type="button"
            onClick={() => setCategoryTab('original')}
            className={
              categoryTab === 'original'
                ? 'rounded-md bg-academy px-2 py-1 text-[11.5px] font-medium text-onAcademy transition-colors'
                : 'rounded-md px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite hover:text-ink'
            }
          >
            外文原典 ({originalCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-graphite" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索书名、作者或周次..."
            className="w-full rounded-control border border-hairline bg-sheet dark:bg-sheet py-1.5 pl-8 pr-2.5 text-[12px] text-ink dark:text-ink placeholder:text-graphite/70 outline-none focus:border-academy"
          />
        </div>

        {/* Compact Week Filter Strip */}
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => onSelectWeek('ALL')}
            className={
              selectedWeek === 'ALL'
                ? 'rounded-full bg-academy px-2 py-0.5 font-mono text-[10.5px] font-semibold text-onAcademy'
                : 'rounded-full border border-hairline bg-sheet/80 dark:bg-sheet/80 px-2 py-0.5 font-mono text-[10.5px] text-graphite hover:text-ink'
            }
          >
            全部
          </button>
          {weeks.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onSelectWeek(w.id)}
              title={`${w.id} · ${w.theme}`}
              className={
                selectedWeek === w.id
                  ? 'rounded-full bg-academy px-2 py-0.5 font-mono text-[10.5px] font-semibold text-onAcademy'
                  : 'rounded-full border border-hairline bg-sheet/80 dark:bg-sheet/80 px-2 py-0.5 font-mono text-[10.5px] text-graphite hover:text-ink'
              }
            >
              {w.id}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Book List */}
      <div className="custom-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
        {filteredBooks.length === 0 ? (
          <div className="rounded-card border border-dashed border-hairlineStrong p-6 text-center text-[12px] text-graphite">
            当前筛选条件下暂无匹配 PDF 书目。
          </div>
        ) : (
          filteredBooks.map((book) => {
            const isActive = book.id === activeBookId;
            const noteCount = (pdfAnnotations[book.id] ?? []).length;
            const prog = pdfProgress[book.id];
            const readPct =
              prog && prog.totalPages > 0
                ? Math.min(100, Math.round((prog.page / prog.totalPages) * 100))
                : 0;

            return (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelectBook(book)}
                className={
                  isActive
                    ? 'w-full rounded-control border border-academy/40 border-l-[3px] border-l-academy bg-sheet dark:bg-sheet p-2.5 text-left transition-all'
                    : 'w-full rounded-control border border-transparent bg-sheet/55 dark:bg-sheet/55 p-2.5 text-left transition-all hover:border-hairline hover:bg-sheet dark:hover:bg-sheet'
                }
              >
                <div className="mb-1 flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-parchment dark:bg-parchment px-1.5 py-0.5 font-mono text-[10px] font-semibold text-academy">
                      {book.weekId}
                    </span>
                    <span className="truncate text-[10.5px] text-graphite dark:text-graphite">
                      {book.lang}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-graphite">
                    {noteCount > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-terracotta/12 px-1.5 py-0.5 font-semibold text-terracotta">
                        <StickyNote className="h-2.5 w-2.5" />
                        {noteCount}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5">
                      <FileText className="h-2.5 w-2.5" />
                      {book.pages || '?'}p
                    </span>
                  </div>
                </div>

                <div
                  className={
                    isActive
                      ? 'font-serif text-[13.5px] font-semibold leading-snug text-academy dark:text-academy'
                      : 'font-serif text-[13.5px] font-medium leading-snug text-ink dark:text-ink'
                  }
                >
                  {book.title}
                </div>

                <div className="mt-1 truncate text-[11px] text-graphite dark:text-graphite">
                  {book.author}
                </div>

                {prog && prog.totalPages > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-parchment dark:bg-parchment">
                      <div
                        style={{ width: `${readPct}%` }}
                        className="h-full rounded-full bg-academy/80"
                      />
                    </div>
                    <span className="font-mono text-[9.5px] text-graphite">
                      p.{prog.page}/{prog.totalPages}
                    </span>
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default LibraryBookshelfSidebar;
