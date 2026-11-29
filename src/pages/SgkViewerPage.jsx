import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getLesson, getTopic, getAdjacentLessons } from '../data/curriculum.js';
import { SGK_BOOKS, toPdfPage, toPrintedPage, sgkLessonPath } from '../data/sgk.js';
import PdfPageViewer from '../components/sgk/PdfPageViewer.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/* ---------------- Zoom: một hệ thống duy nhất ---------------- */
const ZOOM_DEFAULT = 80;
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

export default function SgkViewerPage() {
  const { lessonId } = useParams();
  const [params, setParams] = useSearchParams();
  const lesson = getLesson(lessonId);
  const book = lesson ? SGK_BOOKS[lesson.book] : null;
  const [numPages, setNumPages] = useState(book?.totalPdfPages || 0);
  const { zoom, zoomIn, zoomOut, reset } = useZoom();
  const readerRef = useRef(null);
  const { isFullscreen, fallback, toggle } = useFullscreen(readerRef);
  const [pageInput, setPageInput] = useState('');
  const [inputError, setInputError] = useState('');

  const maxPrinted = book ? toPrintedPage(lesson.book, numPages || book.totalPdfPages) : 0;
  const minPrinted = book ? toPrintedPage(lesson.book, 1) : 1; // = trang PDF 1 (bìa)
  const rawPage = params.get('trang');
  const requested = rawPage == null || rawPage === '' ? NaN : Number(rawPage);
  const page = lesson
    ? Number.isInteger(requested) && requested >= minPrinted && requested <= maxPrinted
      ? requested
      : lesson.page
    : 0;

  // Ô nhập luôn hiển thị trang hiện tại
  useEffect(() => {
    setPageInput(String(page));
    setInputError('');
  }, [page]);

  const goTo = useCallback(
    (p) => {
      const next = new URLSearchParams(params);
      next.set('trang', String(p));
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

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
    if (!lesson) return undefined;
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      if (e.key === 'ArrowLeft' && page > minPrinted) goTo(page - 1);
      if (e.key === 'ArrowRight' && page < maxPrinted) goTo(page + 1);
      if (e.key === '+' || e.key === '=') zoomIn();
      if (e.key === '-') zoomOut();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lesson, page, minPrinted, maxPrinted, goTo, zoomIn, zoomOut]);

  if (!lesson) return <NotFoundPage message="Không tìm thấy bài học trong SGK." />;

  const topic = getTopic(lesson.topicId);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const inLesson = page >= lesson.page && page <= lesson.endPage;
  const lessonPages = Array.from({ length: lesson.endPage - lesson.page + 1 }, (_, i) => lesson.page + i);

  return (
    <div className="sgk-viewer page-enter">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to="/sgk">SGK</Link> › <span>Chủ đề {topic.number}</span> › <span aria-current="page">Bài {lesson.number}</span>
      </nav>

      <header className="sgk-viewer__head">
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="small muted">Toán 2 – {book.label} · Chủ đề {topic.number}: {topic.title}</div>
          <h1>Bài {lesson.number}. {lesson.title}</h1>
          <div className="row">
            <span className="badge">SGK trang {lesson.page}–{lesson.endPage}</span>
            <Link to={`/kien-thuc/${lesson.id}`} className="section__link">📚 Về trang bài học</Link>
          </div>
        </div>
      </header>

      <div className="sgk-pages" role="group" aria-label="Các trang của bài">
        <span className="small muted">Trang của bài:</span>
        {lessonPages.map((p) => (
          <button key={p} type="button" className="chip" aria-pressed={p === page} onClick={() => goTo(p)}>{p}</button>
        ))}
        {!inLesson && <button type="button" className="chip" onClick={() => goTo(lesson.page)}>↩ Về đầu bài</button>}
      </div>

      <section
        ref={readerRef}
        className={`sgk-reader ${isFullscreen ? 'is-fullscreen' : ''} ${fallback ? 'is-fallback' : ''}`}
        aria-label="Trình xem sách giáo khoa"
      >
        <div className="sgk-toolbar card">
          {/* Điều hướng trang */}
          <div className="sgk-toolbar__group">
            <button type="button" className="icon-btn" onClick={() => goTo(page - 1)} disabled={page <= minPrinted} aria-label="Trang trước" title="Trang trước (←)">←</button>
            <form className="sgk-goto" onSubmit={submitPage}>
              <label htmlFor="sgk-page" className="sr-only">Nhập số trang</label>
              <input
                id="sgk-page"
                className="sgk-goto__input"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value.replace(/\D/g, '').slice(0, 3))}
                aria-invalid={!!inputError}
                aria-describedby={inputError ? 'sgk-page-err' : undefined}
              />
              <span className="sgk-goto__total" aria-label={`trên tổng số ${maxPrinted} trang`}>/ {maxPrinted}</span>
              <button type="submit" className="btn btn--sm">Đi</button>
            </form>
            <button type="button" className="icon-btn" onClick={() => goTo(page + 1)} disabled={page >= maxPrinted} aria-label="Trang sau" title="Trang sau (→)">→</button>
          </div>

          <span className={`badge ${inLesson ? 'badge--done' : 'badge--muted'} sgk-toolbar__status`}>
            {page < 1 ? 'Bìa sách' : inLesson ? `Thuộc Bài ${lesson.number}` : 'Ngoài bài này'}
          </span>

          {/* Zoom + toàn màn hình */}
          <div className="sgk-toolbar__group">
            <button type="button" className="icon-btn" onClick={zoomOut} disabled={zoom <= ZOOM_MIN} aria-label="Thu nhỏ" title="Thu nhỏ (−)">−</button>
            <output className="sgk-zoom" aria-live="polite" aria-label={`Mức phóng ${zoom}%`}>{zoom}%</output>
            <button type="button" className="icon-btn" onClick={zoomIn} disabled={zoom >= ZOOM_MAX} aria-label="Phóng to" title="Phóng to (+)">+</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={zoom === ZOOM_DEFAULT} title="Đặt lại 80%">↺ 80%</button>
            <button type="button" className="icon-btn" onClick={toggle} aria-pressed={isFullscreen} aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'} title={isFullscreen ? 'Thoát toàn màn hình (Esc)' : 'Toàn màn hình'}>
              {isFullscreen ? '🗗' : '⛶'}
            </button>
          </div>
          {inputError && <p id="sgk-page-err" className="sgk-toolbar__error" role="alert">{inputError}</p>}
        </div>

        <div className="card sgk-paper">
          <PdfPageViewer
            file={book.file}
            pdfPage={toPdfPage(lesson.book, page)}
            zoom={zoom / 100}
            fitMax={isFullscreen ? 1400 : 900}
            onNumPages={setNumPages}
          />
        </div>
      </section>

      <nav className="lesson-pager" aria-label="Chuyển bài trong SGK">
        {prev ? (
          <Link to={sgkLessonPath(prev.id)} className="card card--hover card-link">
            <small className="muted">← Bài trước</small>
            <strong>Bài {prev.number}. {prev.title}</strong>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={sgkLessonPath(next.id)} className="card card--hover card-link" style={{ textAlign: 'right' }}>
            <small className="muted">Bài sau →</small>
            <strong>Bài {next.number}. {next.title}</strong>
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
