import { useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getLesson, getTopic, getAdjacentLessons } from '../data/curriculum.js';
import { sgkLessonPath } from '../data/sgk.js';
import SgkReader, { useSgkPage } from '../components/sgk/SgkReader.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/* Trang SGK độc lập: trình đọc dùng chung (SgkReader), trang đang xem nằm trên URL (?trang=). */
export default function SgkViewerPage() {
  const { lessonId } = useParams();
  const [params, setParams] = useSearchParams();
  const lesson = getLesson(lessonId);
  const rawPage = params.get('trang');
  const requested = rawPage == null || rawPage === '' ? NaN : Number(rawPage);
  const { book, page, minPrinted, maxPrinted, setNumPages } = useSgkPage(lesson, requested);

  const goTo = useCallback(
    (p) => {
      const next = new URLSearchParams(params);
      next.set('trang', String(p));
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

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

      <SgkReader lesson={lesson} page={page} minPrinted={minPrinted} maxPrinted={maxPrinted} goTo={goTo} onNumPages={setNumPages} />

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
