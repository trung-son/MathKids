import { useCallback, useEffect, useRef, useState } from 'react';
import { SGK_BOOKS, toPdfPage, toPrintedPage } from '../../data/sgk.js';
import PdfPageViewer from './PdfPageViewer.jsx';

/*
 * TRÌNH ĐỌC SGK DÙNG CHUNG – trang SGK độc lập (/sgk/:bai) và cửa sổ nổi SGK trong trang bài học.
 * Gồm: thanh công cụ (trang trước/sau, nhập số trang, trạng thái, thu nhỏ/phóng to, toàn màn hình) + trang PDF.
 * Trang đang xem do nơi dùng quản lý (trang độc lập: tham số ?trang= trên URL; cửa sổ nổi: trạng thái riêng).
 */

/* ---------------- Zoom: một hệ thống duy nhất (dùng chung khoá mathkids:sgk-zoom) ---------------- */
export const ZOOM_DEFAULT = 80;
const ZOOM_MIN = 50;
const ZOOM_MAX = 200;
const ZOOM_STEP = 10;
const ZOOM_KEY = 'mathkids:sgk-zoom';

function readZoom() {
  try {
    const v = Number(window.localStorage.getItem(ZOOM_KEY));
    return v >= ZOOM_MIN && v <= ZOOM_MAX ? v : ZOOM_DEFAULT;
  } catch {
    return ZOOM_DEFAULT;
  }
}

/** Mức zoom (phần trăm) – giữ nguyên khi chuyển trang/chuyển bài, nhớ trên máy này. */
function useZoom() {
  const [zoom, setZoomState] = useState(readZoom);
  const setZoom = useCallback((v) => {
    const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(v / ZOOM_STEP) * ZOOM_STEP));
    setZoomState(next);
    try { window.localStorage.setItem(ZOOM_KEY, String(next)); } catch { /* bỏ qua */ }
  }, []);
  return {
    zoom,
    zoomIn: () => setZoom(zoom + ZOOM_STEP),
    zoomOut: () => setZoom(zoom - ZOOM_STEP),
    reset: () => setZoom(ZOOM_DEFAULT),
  };
}

/* ---------------- Toàn màn hình (có phương án dự phòng) ---------------- */
function useFullscreen(ref) {
  const [native, setNative] = useState(false);
  const [fallback, setFallback] = useState(false); // dùng khi trình duyệt không hỗ trợ (vd. iPhone)

  useEffect(() => {
    const onChange = () => setNative(document.fullscreenElement === ref.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [ref]);

  useEffect(() => {
    if (!fallback) return undefined;
    const onKey = (e) => e.key === 'Escape' && setFallback(false);
    document.body.classList.add('no-scroll');
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [fallback]);

  const toggle = async () => {
    if (native) {
      await document.exitFullscreen?.().catch(() => {});
      return;
    }
    if (fallback) {
      setFallback(false);
      return;
    }
    const el = ref.current;
    if (el?.requestFullscreen && document.fullscreenEnabled) {
      try {
        await el.requestFullscreen();
        return;
      } catch { /* chuyển sang dự phòng */ }
    }
    setFallback(true);
  };

  return { isFullscreen: native || fallback, fallback, toggle };
}

/**
 * Giới hạn trang in của bài (trang in nhỏ nhất = trang PDF 1 – bìa) và trang sẽ hiển thị cho một yêu cầu bất kỳ:
 * yêu cầu không hợp lệ → trang đầu của bài.
 */
export function useSgkPage(lesson, requested) {
  const book = lesson ? SGK_BOOKS[lesson.book] : null;
  const [numPages, setNumPages] = useState(book?.totalPdfPages || 0);
  const maxPrinted = book ? toPrintedPage(lesson.book, numPages || book.totalPdfPages) : 0;
  const minPrinted = book ? toPrintedPage(lesson.book, 1) : 1;
  const page = lesson
    ? Number.isInteger(requested) && requested >= minPrinted && requested <= maxPrinted
      ? requested
      : lesson.page
    : 0;
  return { book, page, minPrinted, maxPrinted, setNumPages };
}

/**
 * @param {{ lesson: object, page: number, minPrinted: number, maxPrinted: number, goTo: (p:number)=>void,
 *           onNumPages: (n:number)=>void, allowFullscreen?: boolean, inputId?: string, className?: string }} props
 */
export default function SgkReader({ lesson, page, minPrinted, maxPrinted, goTo, onNumPages, allowFullscreen = true, inputId = 'sgk-page', className = '' }) {
  const book = SGK_BOOKS[lesson.book];
  const { zoom, zoomIn, zoomOut, reset } = useZoom();
  const readerRef = useRef(null);
  const { isFullscreen, fallback, toggle } = useFullscreen(readerRef);
  const [pageInput, setPageInput] = useState('');
  const [inputError, setInputError] = useState('');

  // Ô nhập luôn hiển thị trang hiện tại
  useEffect(() => {
    setPageInput(String(page));
    setInputError('');
  }, [page]);

  const submitPage = (e) => {
    e.preventDefault();
    const n = Number(pageInput);
    if (!Number.isInteger(n) || n < Math.max(1, minPrinted) || n > maxPrinted) {
      setInputError(`Hãy nhập số từ ${Math.max(1, minPrinted)} đến ${maxPrinted}.`);
      return;
    }
    setInputError('');
    goTo(n);
  };

  // Phím tắt: ← → lật trang, + − zoom
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      if (e.key === 'ArrowLeft' && page > minPrinted) goTo(page - 1);
      if (e.key === 'ArrowRight' && page < maxPrinted) goTo(page + 1);
      if (e.key === '+' || e.key === '=') zoomIn();
      if (e.key === '-') zoomOut();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [page, minPrinted, maxPrinted, goTo, zoomIn, zoomOut]);

  const inLesson = page >= lesson.page && page <= lesson.endPage;
  const full = allowFullscreen && isFullscreen;

  return (
    <section
      ref={readerRef}
      className={`sgk-reader ${full ? 'is-fullscreen' : ''} ${allowFullscreen && fallback ? 'is-fallback' : ''} ${className}`}
      aria-label="Trình xem sách giáo khoa"
    >
      <div className="sgk-toolbar card">
        {/* Điều hướng trang */}
        <div className="sgk-toolbar__group">
          <button type="button" className="icon-btn" onClick={() => goTo(page - 1)} disabled={page <= minPrinted} aria-label="Trang trước" title="Trang trước (←)">←</button>
          <form className="sgk-goto" onSubmit={submitPage}>
            <label htmlFor={inputId} className="sr-only">Nhập số trang</label>
            <input
              id={inputId}
              className="sgk-goto__input"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/\D/g, '').slice(0, 3))}
              aria-invalid={!!inputError}
              aria-describedby={inputError ? `${inputId}-err` : undefined}
            />
            <span className="sgk-goto__total" aria-label={`trên tổng số ${maxPrinted} trang`}>/ {maxPrinted}</span>
            <button type="submit" className="btn btn--sm">Đi</button>
          </form>
          <button type="button" className="icon-btn" onClick={() => goTo(page + 1)} disabled={page >= maxPrinted} aria-label="Trang sau" title="Trang sau (→)">→</button>
        </div>

        <span className={`badge ${inLesson ? 'badge--done' : 'badge--muted'} sgk-toolbar__status`}>
          {page < 1 ? 'Bìa sách' : inLesson ? `Thuộc Bài ${lesson.number}` : 'Ngoài bài này'}
        </span>

        {/* Zoom (+ toàn màn hình ở trang SGK độc lập) */}
        <div className="sgk-toolbar__group">
          <button type="button" className="icon-btn" onClick={zoomOut} disabled={zoom <= ZOOM_MIN} aria-label="Thu nhỏ" title="Thu nhỏ (−)">−</button>
          <output className="sgk-zoom" aria-live="polite" aria-label={`Mức phóng ${zoom}%`}>{zoom}%</output>
          <button type="button" className="icon-btn" onClick={zoomIn} disabled={zoom >= ZOOM_MAX} aria-label="Phóng to" title="Phóng to (+)">+</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={zoom === ZOOM_DEFAULT} title="Đặt lại 80%">↺ 80%</button>
          {allowFullscreen && (
            <button type="button" className="icon-btn" onClick={toggle} aria-pressed={isFullscreen} aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'} title={isFullscreen ? 'Thoát toàn màn hình (Esc)' : 'Toàn màn hình'}>
              {isFullscreen ? '🗗' : '⛶'}
            </button>
          )}
        </div>
        {inputError && <p id={`${inputId}-err`} className="sgk-toolbar__error" role="alert">{inputError}</p>}
      </div>

      <div className="card sgk-paper">
        <PdfPageViewer
          file={book.file}
          pdfPage={toPdfPage(lesson.book, page)}
          zoom={zoom / 100}
          fitMax={full ? 1400 : 900}
          onNumPages={onNumPages}
        />
      </div>
    </section>
  );
}
