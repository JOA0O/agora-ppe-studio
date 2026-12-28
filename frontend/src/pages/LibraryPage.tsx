import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LibraryBookshelfSidebar } from '../components/LibraryBookshelfSidebar';
import { PdfAnnotatorCanvas } from '../components/PdfAnnotatorCanvas';
import { PdfNotesSidebar } from '../components/PdfNotesSidebar';
import { useLibraryCatalog } from '../hooks/useLibraryCatalog';
import type {
  CurriculumPack,
  LibraryBook,
  PdfAnnotation,
  PdfNoteTag,
  UserProfile,
} from '../types/atlas';

export interface LibraryPageProps {
  readonly pack: CurriculumPack;
  readonly user: UserProfile;
  readonly scope: string;
  readonly leftSidebarOpen: boolean;
  readonly focusMode: boolean;
  readonly isNightTheme: boolean;
  readonly initialWeekFilter?: string;
  readonly onAddPdfAnnotation: (
    bookId: string,
    bookTitle: string,
    ann: Omit<PdfAnnotation, 'id' | 'bookId' | 'createdAt' | 'updatedAt'>,
    syncMargin: boolean,
  ) => Promise<PdfAnnotation | null>;
  readonly onUpdatePdfAnnotation: (
    bookId: string,
    annId: string,
    patch: { readonly note?: string; readonly tag?: PdfNoteTag },
  ) => Promise<void>;
  readonly onDeletePdfAnnotation: (bookId: string, annId: string) => Promise<void>;
  readonly onSavePdfProgress: (bookId: string, page: number, totalPages: number) => Promise<void>;
  readonly onExportAnnotatedPdf: (bookId: string, relPath: string, bookTitle: string) => Promise<void>;
  readonly onSendExcerptToAgora: (book: LibraryBook, ann: PdfAnnotation) => void;
  readonly onShowToast: (msg: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  pack,
  user,
  scope,
  leftSidebarOpen,
  focusMode,
  isNightTheme,
  initialWeekFilter,
  onAddPdfAnnotation,
  onUpdatePdfAnnotation,
  onDeletePdfAnnotation,
  onSavePdfProgress,
  onExportAnnotatedPdf,
  onSendExcerptToAgora,
  onShowToast,
}) => {
  const { loading, error, catalog } = useLibraryCatalog();
  const [selectedWeek, setSelectedWeek] = useState<string>(initialWeekFilter || 'ALL');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);
  const [notesSidebarOpen, setNotesSidebarOpen] = useState(true);

  const pdfAnnotations = user.pdfAnnotations ?? {};
  const pdfProgress = user.pdfProgress ?? {};

  // Sync week filter when top-bar scope explicitly switches to a week
  useEffect(() => {
    if (initialWeekFilter) {
      setSelectedWeek(initialWeekFilter);
    }
  }, [initialWeekFilter]);

  useEffect(() => {
    if (scope && scope !== 'ALL') {
      setSelectedWeek(scope);
    }
  }, [scope]);

  // Select default book once catalog loads
  useEffect(() => {
    if (catalog.books.length === 0) return;
    if (activeBookId && catalog.books.some((b) => b.id === activeBookId)) return;
    const preferred =
      catalog.books.find((b) => b.category === 'zh' && (selectedWeek === 'ALL' || b.weekId === selectedWeek)) ??
      catalog.books.find((b) => b.category === 'zh') ??
      catalog.books[0];
    if (preferred) {
      setActiveBookId(preferred.id);
      const saved = pdfProgress[preferred.id];
      setCurrentPage(saved?.page ?? 1);
    }
  }, [catalog.books, activeBookId, selectedWeek, pdfProgress]);

  const activeBook = useMemo(
    () => catalog.books.find((b) => b.id === activeBookId) ?? null,
    [catalog.books, activeBookId],
  );

  const bookAnnotations = activeBook ? pdfAnnotations[activeBook.id] ?? [] : [];

  const handleSelectBook = (book: LibraryBook) => {
    setActiveBookId(book.id);
    setSelectedAnnId(null);
    const saved = pdfProgress[book.id];
    setCurrentPage(saved?.page ?? 1);
    setTotalPages(book.pages || 0);
  };

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setCurrentPage(nextPage);
      if (activeBook) {
        void onSavePdfProgress(activeBook.id, nextPage, totalPages || activeBook.pages || nextPage);
      }
    },
    [activeBook, totalPages, onSavePdfProgress],
  );

  const handleDocumentLoaded = useCallback(
    (pages: number) => {
      setTotalPages(pages);
      if (activeBook) {
        setCurrentPage((prev) => {
          const clamped = Math.max(1, Math.min(prev, pages));
          void onSavePdfProgress(activeBook.id, clamped, pages);
          return clamped;
        });
      }
    },
    [activeBook, onSavePdfProgress],
  );

  const handleExportMarkdownNotes = () => {
    if (!activeBook) return;
    const lines = [
      `# ${activeBook.title} — 精读批注笔记`,
      '',
      `- **作者**：${activeBook.author}`,
      `- **所属模块**：${activeBook.weekId} · ${activeBook.theme}`,
      `- **版本**：${activeBook.editionType}`,
      `- **来源**：${activeBook.source}`,
      '',
      '---',
      '',
    ];
    if (bookAnnotations.length === 0) {
      lines.push('（本书暂未记录批注）');
    } else {
      const sorted = [...bookAnnotations].sort((a, b) => a.page - b.page);
      sorted.forEach((ann, idx) => {
        lines.push(`### ${idx + 1}. 【${ann.tag}】第 ${ann.page} 页（${ann.updatedAt}）`);
        if (ann.quote) lines.push(`> ${ann.quote}`);
        if (ann.note) lines.push('', ann.note);
        lines.push('');
      });
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBook.title.replace(/[\\/:*?"<>|]/g, '_')}_精读笔记.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onShowToast(`已导出《${activeBook.title}》Markdown 笔记`);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-paper pt-[52px] font-serif text-sm text-graphite">
        正在整理原典书库（中文精译与公版 PDF）...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-paper pt-[52px] text-sm text-terracotta">
        无法读取书库目录：{error}
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-paper dark:bg-paper pt-[52px] transition-colors duration-200">
      <LibraryBookshelfSidebar
        open={leftSidebarOpen && !focusMode}
        books={catalog.books}
        zhCount={catalog.stats.zhCount}
        originalCount={catalog.stats.originalCount}
        weeks={pack.weeks}
        selectedWeek={selectedWeek}
        activeBookId={activeBook?.id ?? null}
        pdfAnnotations={pdfAnnotations}
        pdfProgress={pdfProgress}
        onSelectWeek={setSelectedWeek}
        onSelectBook={handleSelectBook}
      />

      <PdfAnnotatorCanvas
        book={activeBook}
        page={currentPage}
        annotations={bookAnnotations}
        selectedAnnId={selectedAnnId}
        isNightTheme={isNightTheme}
        notesSidebarOpen={notesSidebarOpen && !focusMode}
        onPageChange={handlePageChange}
        onDocumentLoaded={handleDocumentLoaded}
        onCreateAnnotation={(payload) => {
          if (!activeBook) return;
          void onAddPdfAnnotation(
            activeBook.id,
            activeBook.title,
            {
              page: payload.page,
              kind: payload.kind,
              tag: payload.tag,
              quote: payload.quote,
              note: payload.note,
              rects: payload.rects,
              pin: payload.pin,
            },
            payload.syncMargin,
          ).then((created) => {
            if (created) {
              setSelectedAnnId(created.id);
              setNotesSidebarOpen(true);
            }
          });
        }}
        onSelectAnnotation={(ann) => {
          setSelectedAnnId(ann.id);
          setNotesSidebarOpen(true);
        }}
        onToggleNotesSidebar={() => setNotesSidebarOpen((p) => !p)}
      />

      <PdfNotesSidebar
        open={notesSidebarOpen && !focusMode}
        book={activeBook}
        currentPage={currentPage}
        annotations={bookAnnotations}
        selectedAnnId={selectedAnnId}
        onSelectAnn={(ann) => {
          setSelectedAnnId(ann.id);
          if (ann.page !== currentPage) {
            handlePageChange(ann.page);
          }
        }}
        onAddPageNote={(tag, quote, note, syncMargin) => {
          if (!activeBook) return;
          void onAddPdfAnnotation(
            activeBook.id,
            activeBook.title,
            {
              page: currentPage,
              kind: 'page',
              tag,
              quote,
              note,
              rects: [],
            },
            syncMargin,
          ).then((created) => {
            if (created) setSelectedAnnId(created.id);
          });
        }}
        onUpdateNote={(annId, note, tag) => {
          if (!activeBook) return;
          void onUpdatePdfAnnotation(activeBook.id, annId, { note, tag });
        }}
        onDeleteNote={(annId) => {
          if (!activeBook) return;
          void onDeletePdfAnnotation(activeBook.id, annId);
        }}
        onSendToAgora={(ann) => {
          if (!activeBook) return;
          onSendExcerptToAgora(activeBook, ann);
        }}
        onExportAnnotatedPdf={() => {
          if (!activeBook) return;
          void onExportAnnotatedPdf(activeBook.id, activeBook.relPath, activeBook.title);
        }}
        onExportMarkdownNotes={handleExportMarkdownNotes}
        onClose={() => setNotesSidebarOpen(false)}
      />
    </div>
  );
};

export default LibraryPage;
