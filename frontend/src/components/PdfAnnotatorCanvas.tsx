import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  Highlighter,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  StickyNote,
  X,
} from 'lucide-react';
import { PDF_TAG_META } from '../data/uiConfig';
import type {
  LibraryBook,
  NormalizedRect,
  PdfAnnotation,
  PdfNoteTag,
} from '../types/atlas';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

export interface PdfAnnotatorCanvasProps {
  readonly book: LibraryBook | null;
  readonly page: number;
  readonly annotations: readonly PdfAnnotation[];
  readonly selectedAnnId: string | null;
  readonly isNightTheme: boolean;
  readonly notesSidebarOpen: boolean;
  readonly onPageChange: (page: number) => void;
  readonly onDocumentLoaded: (numPages: number) => void;
  readonly onCreateAnnotation: (payload: {
    readonly page: number;
    readonly kind: 'highlight' | 'pin';
    readonly tag: PdfNoteTag;
    readonly quote: string;
    readonly note: string;
    readonly rects: readonly NormalizedRect[];
    readonly pin?: { readonly x: number; readonly y: number };
    readonly syncMargin: boolean;
  }) => void;
  readonly onSelectAnnotation: (ann: PdfAnnotation) => void;
  readonly onToggleNotesSidebar: () => void;
}

interface PendingSelection {
  readonly quote: string;
  readonly rects: readonly NormalizedRect[];
  readonly anchorX: number;
  readonly anchorY: number;
}

interface PendingPin {
  readonly x: number;
  readonly y: number;
}

const TAG_ORDER: readonly PdfNoteTag[] = ['命', '前', '漏', '思'];

export const PdfAnnotatorCanvas: React.FC<PdfAnnotatorCanvasProps> = ({
  book,
  page,
  annotations,
  selectedAnnId,
  isNightTheme,
  notesSidebarOpen,
  onPageChange,
  onDocumentLoaded,
  onCreateAnnotation,
  onSelectAnnotation,
  onToggleNotesSidebar,
}) => {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const pageBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);

  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.22);
  const [pageInput, setPageInput] = useState(String(page));
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [renderingPage, setRenderingPage] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<{ readonly w: number; readonly h: number }>({ w: 0, h: 0 });

  const [toolMode, setToolMode] = useState<'highlight' | 'pin'>('highlight');
  const [invertNightPdf, setInvertNightPdf] = useState(false);

  const [pendingSel, setPendingSel] = useState<PendingSelection | null>(null);
  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [draftTag, setDraftTag] = useState<PdfNoteTag>('命');
  const [draftNote, setDraftNote] = useState('');
  const [syncMargin, setSyncMargin] = useState(true);

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  // Load PDF document whenever book changes
  useEffect(() => {
    if (!book) return;
    let cancelled = false;
    setLoadingDoc(true);
    setLoadError(null);
    setPendingSel(null);
    setPendingPin(null);

    if (loadingTaskRef.current) {
      void loadingTaskRef.current.destroy();
      loadingTaskRef.current = null;
      pdfDocRef.current = null;
    }

    const url = `/api/library/file?path=${encodeURIComponent(book.relPath)}`;
    const loadingTask = pdfjsLib.getDocument({
      url,
      cMapUrl: '/pdfjs/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/pdfjs/standard_fonts/',
    });
    loadingTaskRef.current = loadingTask;

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        onDocumentLoaded(doc.numPages);
        setLoadingDoc(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'PDF 加载失败');
        setLoadingDoc(false);
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
      if (loadingTaskRef.current === loadingTask) {
        loadingTaskRef.current = null;
      }
      pdfDocRef.current = null;
    };
  }, [book?.id, book?.relPath, onDocumentLoaded]);

  // Cleanup PDF task on unmount
  useEffect(() => {
    return () => {
      if (loadingTaskRef.current) {
        void loadingTaskRef.current.destroy();
        loadingTaskRef.current = null;
      }
      pdfDocRef.current = null;
    };
  }, []);

  // Render active page onto HiDPI canvas + synchronized pdf.js TextLayer
  useEffect(() => {
    const doc = pdfDocRef.current;
    if (!doc || loadingDoc || numPages === 0) return;

    const safePage = Math.max(1, Math.min(page, numPages));
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;
    let textLayerInstance: pdfjsLib.TextLayer | null = null;

    setRenderingPage(true);
    setPendingSel(null);
    setPendingPin(null);

    doc
      .getPage(safePage)
      .then(async (pdfPage) => {
        if (cancelled) return;
        const viewport = pdfPage.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        setPageSize({ w: viewport.width, h: viewport.height });

        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        const transform = dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined;
        renderTask = pdfPage.render({
          canvas,
          viewport,
          transform,
        });
        await renderTask.promise;
        if (cancelled) return;

        // Render selectable TextLayer aligned to viewport
        const tlContainer = textLayerRef.current;
        if (tlContainer) {
          tlContainer.innerHTML = '';
          tlContainer.style.width = `${viewport.width}px`;
          tlContainer.style.height = `${viewport.height}px`;
          tlContainer.style.setProperty('--total-scale-factor', String(viewport.scale));

          const textContent = await pdfPage.getTextContent();
          if (cancelled) return;
          textLayerInstance = new pdfjsLib.TextLayer({
            textContentSource: textContent,
            container: tlContainer,
            viewport,
          });
          await textLayerInstance.render();
        }
        if (!cancelled) {
          setRenderingPage(false);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err && typeof err === 'object' && 'name' in err && err.name === 'RenderingCancelledException') {
          return;
        }
        setRenderingPage(false);
      });

    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
      if (textLayerInstance) textLayerInstance.cancel();
    };
  }, [page, scale, numPages, loadingDoc, book?.id]);

  // Keyboard navigation (Left / Right arrows when not inside an input)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowRight' && page < numPages) {
        onPageChange(page + 1);
      } else if (e.key === 'ArrowLeft' && page > 1) {
        onPageChange(page - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [page, numPages, onPageChange]);

  const handleFitWidth = useCallback(async () => {
    const doc = pdfDocRef.current;
    const wrap = scrollWrapRef.current;
    if (!doc || !wrap || numPages === 0) return;
    const p = await doc.getPage(Math.max(1, Math.min(page, numPages)));
    const vp1 = p.getViewport({ scale: 1 });
    const avail = Math.max(320, wrap.clientWidth - 64);
    const nextScale = Math.max(0.65, Math.min(2.2, Number((avail / vp1.width).toFixed(2))));
    setScale(nextScale);
  }, [numPages, page]);

  // Capture text selection in Highlight mode
  const handleMouseUpPage = () => {
    if (toolMode !== 'highlight') return;
    const box = pageBoxRef.current;
    if (!box) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (!text) return;

    const range = sel.getRangeAt(0);
    if (!box.contains(range.commonAncestorContainer)) return;

    const boxRect = box.getBoundingClientRect();
    const rawRects = Array.from(range.getClientRects()).filter((r) => r.width > 2 && r.height > 2);
    if (rawRects.length === 0) return;

    const normalized: NormalizedRect[] = rawRects.map((r) => ({
      x: Math.max(0, Math.min(1, (r.left - boxRect.left) / boxRect.width)),
      y: Math.max(0, Math.min(1, (r.top - boxRect.top) / boxRect.height)),
      w: Math.max(0.005, Math.min(1, r.width / boxRect.width)),
      h: Math.max(0.005, Math.min(1, r.height / boxRect.height)),
    }));

    const firstRect = normalized[0];
    setPendingSel({
      quote: text,
      rects: normalized,
      anchorX: Math.min(0.85, Math.max(0.15, firstRect.x + firstRect.w / 2)),
      anchorY: Math.max(0.04, firstRect.y),
    });
    setPendingPin(null);
    setDraftNote('');
  };

  // Capture pin click in Pin mode
  const handleClickPage = (e: React.MouseEvent<HTMLDivElement>) => {
    if (toolMode !== 'pin') return;
    if ((e.target as HTMLElement).closest('[data-pdf-overlay-ui]')) return;
    const box = pageBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const x = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.04, Math.min(0.96, (e.clientY - rect.top) / rect.height));
    setPendingPin({ x, y });
    setPendingSel(null);
    setDraftNote('');
  };

  const commitHighlight = (tag: PdfNoteTag) => {
    if (!pendingSel) return;
    onCreateAnnotation({
      page,
      kind: 'highlight',
      tag,
      quote: pendingSel.quote,
      note: draftNote.trim(),
      rects: pendingSel.rects,
      syncMargin,
    });
    setPendingSel(null);
    setDraftNote('');
    window.getSelection()?.removeAllRanges();
  };

  const commitPin = () => {
    if (!pendingPin || !draftNote.trim()) return;
    onCreateAnnotation({
      page,
      kind: 'pin',
      tag: draftTag,
      quote: '',
      note: draftNote.trim(),
      rects: [],
      pin: pendingPin,
      syncMargin,
    });
    setPendingPin(null);
    setDraftNote('');
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed) && numPages > 0) {
      onPageChange(Math.max(1, Math.min(numPages, parsed)));
    } else {
      setPageInput(String(page));
    }
  };

  const pageAnns = annotations.filter((a) => a.page === page);

  if (!book) {
    return (
      <div className="flex flex-1 items-center justify-center bg-paper text-sm text-graphite">
        请从左侧书架选择一本原典 PDF 开始精读与批注。
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-paper dark:bg-paper">
      {/* Compact Editorial PDF Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-sheet/95 dark:bg-sheet/95 px-4 py-2">
        {/* Book title + page stepper */}
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="max-w-[230px] truncate font-serif text-[14px] font-semibold text-ink dark:text-ink">
            {book.title}
          </span>

          <span className="h-4 w-px bg-hairline" />

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="上一页"
              className="flex h-7 w-7 items-center justify-center rounded-control border border-hairline bg-parchment/70 dark:bg-parchment/70 text-ink dark:text-ink transition-colors hover:border-hairlineStrong disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1">
              <input
                type="text"
                aria-label="当前页码"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="h-7 w-11 rounded-control border border-hairline bg-paper dark:bg-paper text-center font-mono text-[12px] text-ink dark:text-ink outline-none focus:border-academy"
              />
              <span className="font-mono text-[11.5px] text-graphite dark:text-graphite">
                / {numPages || book.pages || '?'}
              </span>
            </form>
            <button
              type="button"
              disabled={numPages > 0 && page >= numPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="下一页"
              className="flex h-7 w-7 items-center justify-center rounded-control border border-hairline bg-parchment/70 dark:bg-parchment/70 text-ink dark:text-ink transition-colors hover:border-hairlineStrong disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Annotation Mode + Zoom + Night Filter + Notes Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Highlight vs Pin Mode */}
          <div className="flex items-center rounded-full border border-hairline bg-parchment dark:bg-parchment p-0.5">
            <button
              type="button"
              onClick={() => {
                setToolMode('highlight');
                setPendingPin(null);
              }}
              className={
                toolMode === 'highlight'
                  ? 'inline-flex items-center gap-1 rounded-full bg-academy px-2.5 py-0.5 text-[11.5px] font-medium text-onAcademy'
                  : 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-softInk dark:text-softInk hover:text-ink'
              }
            >
              <Highlighter className="h-3 w-3" />
              <span>划词高亮</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setToolMode('pin');
                setPendingSel(null);
              }}
              className={
                toolMode === 'pin'
                  ? 'inline-flex items-center gap-1 rounded-full bg-academy px-2.5 py-0.5 text-[11.5px] font-medium text-onAcademy'
                  : 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-softInk dark:text-softInk hover:text-ink'
              }
            >
              <MapPin className="h-3 w-3" />
              <span>页边钉注</span>
            </button>
          </div>

          {/* Zoom Pill */}
          <div className="flex items-center rounded-full border border-hairline bg-parchment/70 dark:bg-parchment/70 px-1 py-0.5">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.65, Number((s - 0.15).toFixed(2))))}
              aria-label="缩小页面"
              className="flex h-6 w-6 items-center justify-center rounded-full text-graphite hover:bg-sheet hover:text-ink"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[40px] text-center font-mono text-[11px] text-softInk dark:text-softInk">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.3, Number((s + 0.15).toFixed(2))))}
              aria-label="放大页面"
              className="flex h-6 w-6 items-center justify-center rounded-full text-graphite hover:bg-sheet hover:text-ink"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => void handleFitWidth()}
              title="适合阅读区宽度"
              className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-graphite hover:bg-sheet hover:text-ink"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>

          {isNightTheme && (
            <button
              type="button"
              onClick={() => setInvertNightPdf((p) => !p)}
              title="夜间纸张护眼反色"
              className={
                invertNightPdf
                  ? 'inline-flex items-center gap-1 rounded-control bg-academy px-2 py-1 text-[11.5px] font-medium text-onAcademy'
                  : 'inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment px-2 py-1 text-[11.5px] text-softInk hover:text-ink'
              }
            >
              <Contrast className="h-3.5 w-3.5" />
              <span>护眼</span>
            </button>
          )}

          {!notesSidebarOpen && (
            <button
              type="button"
              onClick={onToggleNotesSidebar}
              className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[11.5px] font-medium text-academy hover:border-academy"
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span>笔记 ({annotations.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Centered PDF Sheet Area */}
      <div
        ref={scrollWrapRef}
        className="custom-scroll relative flex-1 overflow-auto bg-paper dark:bg-paper px-6 py-6"
      >
        {loadError ? (
          <div className="mx-auto mt-12 max-w-md rounded-card border border-terracotta/40 bg-sheet p-6 text-center text-sm text-terracotta">
            PDF 渲染异常：{loadError}
          </div>
        ) : (
          <div className="mx-auto flex flex-col items-center">
            {toolMode === 'pin' && (
              <div className="mb-3 rounded-full border border-academy/35 bg-sheet dark:bg-sheet px-3.5 py-1 text-[12px] text-academy">
                页边钉注模式：点击下方 PDF 页面任意位置即可插钉记录笔记
              </div>
            )}

            {/* Page Box Container */}
            <div
              ref={pageBoxRef}
              onMouseUp={handleMouseUpPage}
              onClick={handleClickPage}
              style={{
                width: pageSize.w > 0 ? `${pageSize.w}px` : undefined,
                height: pageSize.h > 0 ? `${pageSize.h}px` : undefined,
              }}
              className={`relative border border-hairline bg-sheet shadow-composer ${
                toolMode === 'pin' ? 'cursor-crosshair' : ''
              }`}
            >
              {(loadingDoc || renderingPage) && pageSize.w === 0 && (
                <div className="flex h-[680px] w-[520px] items-center justify-center font-serif text-sm text-graphite">
                  正在加载原典页面...
                </div>
              )}

              {/* 1. HiDPI Rendered PDF Canvas */}
              <canvas
                ref={canvasRef}
                className={`block ${isNightTheme && invertNightPdf ? 'pdf-night-canvas' : ''}`}
              />

              {/* 2. Saved Highlights Overlay (Underneath TextLayer so text remains selectable, clickable via pointer events on highlight boxes when idle) */}
              <div className="pointer-events-none absolute inset-0 z-[1]">
                {pageAnns
                  .filter((a) => a.kind === 'highlight')
                  .map((ann) => {
                    const meta = PDF_TAG_META[ann.tag];
                    const isSel = ann.id === selectedAnnId;
                    return (
                      <React.Fragment key={ann.id}>
                        {ann.rects.map((r, idx) => (
                          <div
                            key={`${ann.id}-r-${idx}`}
                            style={{
                              left: `${r.x * 100}%`,
                              top: `${r.y * 100}%`,
                              width: `${r.w * 100}%`,
                              height: `${r.h * 100}%`,
                            }}
                            className={`absolute rounded-[2px] transition-opacity ${meta.highlightClass} ${
                              isSel ? 'ring-1 ring-academy' : ''
                            }`}
                          />
                        ))}
                      </React.Fragment>
                    );
                  })}
              </div>

              {/* 3. Selectable pdf.js TextLayer */}
              <div
                ref={textLayerRef}
                className={`pdf-text-layer ${toolMode === 'pin' ? 'pointer-events-none' : ''}`}
              />

              {/* 4. Interactive Pin Markers + Highlight Jump Badges (Top Z-Layer) */}
              <div className="pointer-events-none absolute inset-0 z-[3]">
                {pageAnns.map((ann, idx) => {
                  const meta = PDF_TAG_META[ann.tag];
                  const isSel = ann.id === selectedAnnId;
                  if (ann.kind === 'pin' && ann.pin) {
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        data-pdf-overlay-ui="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAnnotation(ann);
                        }}
                        title={`【${ann.tag}】${ann.note}`}
                        style={{
                          left: `${ann.pin.x * 100}%`,
                          top: `${ann.pin.y * 100}%`,
                        }}
                        className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold shadow-observatory transition-transform hover:scale-110 ${
                          meta.pinBgClass
                        } ${isSel ? 'ring-2 ring-ink ring-offset-1' : ''}`}
                      >
                        {ann.tag}
                      </button>
                    );
                  }
                  if (ann.kind === 'highlight' && ann.rects.length > 0) {
                    const r0 = ann.rects[0];
                    return (
                      <button
                        key={`badge-${ann.id}`}
                        type="button"
                        data-pdf-overlay-ui="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAnnotation(ann);
                        }}
                        title={`查看第 ${idx + 1} 条【${ann.tag}】批注`}
                        style={{
                          left: `${Math.max(0.025, r0.x - 0.036) * 100}%`,
                          top: `${r0.y * 100}%`,
                        }}
                        className={`pointer-events-auto absolute -translate-x-1/2 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold shadow-sm transition-transform hover:scale-110 ${
                          meta.pinBgClass
                        } ${isSel ? 'scale-110 ring-2 ring-ink' : 'opacity-90'}`}
                      >
                        {ann.tag}
                      </button>
                    );
                  }
                  return null;
                })}

                {/* Floating Selection Popover for Highlighting & Note Input (auto-flips downward near top edge) */}
                {pendingSel && (
                  <div
                    data-pdf-overlay-ui="true"
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                      left: `${Math.min(0.74, Math.max(0.26, pendingSel.anchorX)) * 100}%`,
                      top: `${pendingSel.anchorY * 100}%`,
                    }}
                    className={`pointer-events-auto absolute z-30 w-[300px] -translate-x-1/2 space-y-2 rounded-card border border-hairlineStrong bg-sheet dark:bg-sheet p-3 shadow-observatory ${
                      pendingSel.anchorY < 0.28
                        ? 'translate-y-6'
                        : '-translate-y-[calc(100%+10px)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-academy">
                        划词高亮与批注（第 {page} 页）
                      </span>
                      <button
                        type="button"
                        onClick={() => setPendingSel(null)}
                        className="text-graphite hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="line-clamp-2 border-l-2 border-hairlineStrong pl-2 font-serif text-[12px] italic text-softInk dark:text-softInk">
                      “{pendingSel.quote}”
                    </div>

                    <input
                      type="text"
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="可选：随手写下批注或反驳..."
                      className="w-full rounded-control border border-hairlineStrong bg-paper dark:bg-paper px-2.5 py-1.5 text-[12px] text-ink dark:text-ink outline-none focus:border-academy"
                    />

                    <div className="grid grid-cols-4 gap-1">
                      {TAG_ORDER.map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => commitHighlight(tg)}
                          className={`rounded-control border py-1 text-[11.5px] font-semibold transition-all hover:opacity-90 ${PDF_TAG_META[tg].chipClass}`}
                        >
                          【{tg}】
                        </button>
                      ))}
                    </div>

                    <label className="flex cursor-pointer items-center gap-1.5 text-[10.5px] text-graphite dark:text-graphite">
                      <input
                        type="checkbox"
                        checked={syncMargin}
                        onChange={(e) => setSyncMargin(e.target.checked)}
                        className="h-3 w-3 accent-academy"
                      />
                      <span>【命/前/漏】同步到全局三色边注本</span>
                    </label>
                  </div>
                )}

                {/* Floating Pin-Drop Composer */}
                {pendingPin && (
                  <div
                    data-pdf-overlay-ui="true"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      left: `${Math.min(0.75, Math.max(0.25, pendingPin.x)) * 100}%`,
                      top: `${Math.min(0.8, Math.max(0.15, pendingPin.y)) * 100}%`,
                    }}
                    className="pointer-events-auto absolute z-30 w-[290px] -translate-x-1/2 translate-y-3 space-y-2 rounded-card border border-hairlineStrong bg-sheet dark:bg-sheet p-3 shadow-observatory"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-academy">
                        在第 {page} 页插钉批注
                      </span>
                      <button
                        type="button"
                        onClick={() => setPendingPin(null)}
                        className="text-graphite hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      {TAG_ORDER.map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => setDraftTag(tg)}
                          className={
                            draftTag === tg
                              ? 'flex-1 rounded-control bg-academy py-1 text-[11px] font-semibold text-onAcademy'
                              : `flex-1 rounded-control border py-1 text-[11px] font-medium ${PDF_TAG_META[tg].chipClass}`
                          }
                        >
                          【{tg}】
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="写下此处段落/图表的精读笔记..."
                      className="w-full resize-none rounded-control border border-hairlineStrong bg-paper dark:bg-paper px-2.5 py-1.5 text-[12px] text-ink dark:text-ink outline-none focus:border-academy"
                    />
                    <div className="flex items-center justify-between">
                      <label className="flex cursor-pointer items-center gap-1.5 text-[10.5px] text-graphite">
                        <input
                          type="checkbox"
                          checked={syncMargin}
                          onChange={(e) => setSyncMargin(e.target.checked)}
                          className="h-3 w-3 accent-academy"
                        />
                        <span>同步三色边注本</span>
                      </label>
                      <button
                        type="button"
                        disabled={!draftNote.trim()}
                        onClick={commitPin}
                        className="rounded-control bg-academy px-3 py-1 text-[11.5px] font-medium text-onAcademy disabled:opacity-40"
                      >
                        保存钉注
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Quiet Page-Turn Footer */}
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-sheet dark:bg-sheet px-4 py-1.5 text-[12px] font-medium text-ink dark:text-ink hover:border-academy disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>上一页</span>
              </button>
              <span className="font-mono text-[11.5px] text-graphite dark:text-graphite">
                第 {page} / {numPages || book.pages || '?'} 页
              </span>
              <button
                type="button"
                disabled={numPages > 0 && page >= numPages}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-sheet dark:bg-sheet px-4 py-1.5 text-[12px] font-medium text-ink dark:text-ink hover:border-academy disabled:opacity-35"
              >
                <span>下一页</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfAnnotatorCanvas;
