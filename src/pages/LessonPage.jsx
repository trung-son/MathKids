import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getLesson, getTopic, getAdjacentLessons } from '../data/curriculum.js';
import { getLessonContent, LESSON_SECTIONS, lessonQuestions } from '../data/lessonContent.js';
import { ADDED_QUESTION_IDS } from '../data/questionUpdates.js';
import { SGK_BOOKS, sgkLessonPath } from '../data/sgk.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { lessonHasExercises } from '../services/exerciseGenerator.js';
import { OfficialBadge, SampleBadge } from '../components/ui/DataBadge.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import LessonFigure from '../components/lesson/LessonFigure.jsx';
import QuizItem from '../components/lesson/QuizItem.jsx';
import DiscoveryStepper from '../components/lesson/DiscoveryStepper.jsx';
import ExampleCard from '../components/lesson/ExampleCard.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/** Đánh dấu "đã xem" khi một phần của bài đi vào vùng nhìn. */
function useSeenSections(lessonId, enabled, markSectionSeen) {
  const refs = useRef({});
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && markSectionSeen(lessonId, e.target.dataset.key)),
      { rootMargin: '0px 0px -45% 0px' },
    );
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [lessonId, enabled, markSectionSeen]);
  return (key) => (el) => { refs.current[key] = el; };
}

function Section({ k, index, setRef, children, seen }) {
  const meta = LESSON_SECTIONS.find((s) => s.key === k);
  return (
    <section id={`sec-${k}`} data-key={k} ref={setRef(k)} className="card lesson-section">
      <h2>
        <span className="lesson-section__icon" aria-hidden="true">{meta.icon}</span>
        {index + 1}. {meta.title}
        {seen && <span className="lesson-section__seen" title="Đã xem">✓</span>}
      </h2>
      {children}
    </section>
  );
}

/* ================= Bài chưa có nội dung xác minh ================= */
function PendingLesson({ lesson }) {
  const hasPractice = lessonHasExercises(lesson.id);
  return (
    <div className="stack">
      <div className="card pending-lesson">
        <div className="pending-lesson__icon" aria-hidden="true">🛠️</div>
        <div>
          <h2>Bài giảng đang được biên soạn</h2>
          <p className="muted">
            Nội dung bài giảng của bài này <strong>chưa được đối chiếu với SGK</strong> nên chưa hiển thị.
            Trong lúc chờ, em hãy học trực tiếp theo sách nhé!
          </p>
          <div className="row">
            <Link to={sgkLessonPath(lesson.id)} className="btn">📖 Mở SGK trang {lesson.page}</Link>
            {hasPractice && (
              <>
                <Link to={`/bai-tap/luyen-tap?bai=${lesson.id}`} className="btn btn--secondary">✏️ Luyện tập</Link>
                <SampleBadge text="Câu hỏi mẫu" />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= Bài có nội dung đã xác minh ================= */
function VerifiedLesson({ lesson, content }) {
  const { state, markSectionSeen, recordLessonAnswer, isCompleted, toggleLessonComplete } = useProgress();
  const setRef = useSeenSections(lesson.id, true, markSectionSeen);
  const act = state.lessonActivity[lesson.id] || { seen: {}, answers: {} };
  const questions = lessonQuestions(content);
  const seenCount = LESSON_SECTIONS.filter((s) => act.seen[s.key]).length;
  const answered = questions.filter((q) => act.answers[q.id] != null).length;
  const correct = questions.filter((q) => act.answers[q.id] === true).length;
  const percent = Math.round(((seenCount + answered) / (LESSON_SECTIONS.length + questions.length)) * 100);
  const done = isCompleted(lesson.id);
  // Tương thích tiến độ cũ khi bài được bổ sung câu hỏi (danh sách ở data/questionUpdates.js):
  // "phần cũ đã học xong" = đã xem đủ mọi phần VÀ mọi câu chưa làm đều là câu được bổ sung sau.
  // Chỉ dựa trên dữ liệu đã lưu (seen, answers, completedLessons) – không tự đánh dấu hoàn thành, không ghi gì thêm.
  const unanswered = questions.filter((q) => act.answers[q.id] == null);
  const newUnanswered = unanswered.filter((q) => ADDED_QUESTION_IDS.has(q.id));
  const olderAllDone = seenCount === LESSON_SECTIONS.length && unanswered.length > 0 && unanswered.length === newUnanswered.length;
  const showNewNotice = newUnanswered.length > 0 && (done || olderAllDone);
  const showFinish = percent >= 100 || olderAllDone;
  const newSection = newUnanswered.length && content.practice.some((q) => q.id === newUnanswered[0].id) ? 'practice' : 'application';
  const newLabel = (q) => (showNewNotice && newUnanswered.some((x) => x.id === q.id) ? ' · Câu hỏi mới' : '');
  const newNotice = showNewNotice && (
    <a href={`#sec-${newSection}`} className="badge badge--sample lesson-new-q">🆕 Có {newUnanswered.length} câu hỏi mới chưa làm</a>
  );
  const record = (qid) => (ok) => recordLessonAnswer(lesson.id, qid, ok);
  const hasPractice = lessonHasExercises(lesson.id);
  const book = SGK_BOOKS[lesson.book];

  const practiceCorrect = content.practice.filter((q) => act.answers[q.id] === true).length;

  return (
    <>
      <div className="lesson-progress">
        <div className="lesson-progress__bar">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
            <strong className="small">Tiến độ bài học: {percent}%</strong>
            {newNotice}
            <span className="small muted lesson-progress__detail">Đã xem {seenCount}/{LESSON_SECTIONS.length} phần · Đúng {correct}/{questions.length} câu</span>
          </div>
          <ProgressBar value={percent} size="sm" label="Tiến độ trong bài học" />
        </div>
        <nav className="section-nav" aria-label="Các phần của bài học">
          {LESSON_SECTIONS.map((s, i) => (
            <a key={s.key} href={`#sec-${s.key}`} className={act.seen[s.key] ? 'is-seen' : ''}>
              <span aria-hidden="true">{act.seen[s.key] ? '✓' : s.icon}</span> {i + 1}. {s.title}
            </a>
          ))}
        </nav>
      </div>

      <div className="stack">
        <Section k="objectives" index={0} setRef={setRef} seen={act.seen.objectives}>
          <p className="muted small">Học xong bài này, em sẽ:</p>
          <ul className="objective-list">
            {content.objectives.map((o, i) => <li key={i}>{o}</li>)}
          </ul>
        </Section>

        <Section k="warmUp" index={1} setRef={setRef} seen={act.seen.warmUp}>
          <p className="lead">{content.warmUp.text}</p>
          <LessonFigure figure={content.warmUp.figure} />
          {content.warmUp.question && (
            <QuizItem question={content.warmUp.question} label="Thử sức" previous={act.answers[content.warmUp.question.id]} onResult={record(content.warmUp.question.id)} />
          )}
        </Section>

        <Section k="discovery" index={2} setRef={setRef} seen={act.seen.discovery}>
          <DiscoveryStepper steps={content.discovery} lessonId={lesson.id} />
        </Section>

        <Section k="theory" index={3} setRef={setRef} seen={act.seen.theory}>
          <ul className="theory-list">
            {content.theory.map((t, i) =>
              typeof t === 'string' ? (
                <li key={i}><span aria-hidden="true">⭐</span>{t}</li>
              ) : (
                <li key={i} className="theory-note">
                  <span aria-hidden="true">🔎</span>
                  <div>
                    <strong className="theory-note__title">{t.title}</strong>
                    <div>{t.text}</div>
                  </div>
                </li>
              ),
            )}
          </ul>
        </Section>

        <Section k="examples" index={4} setRef={setRef} seen={act.seen.examples}>
          <div className="stack">
            {content.examples.map((ex, i) => <ExampleCard key={i} example={ex} index={i} />)}
          </div>
        </Section>

        <Section k="practice" index={5} setRef={setRef} seen={act.seen.practice}>
          <p className="muted small">Em làm từng câu rồi bấm “Kiểm tra”. Đã đúng {practiceCorrect}/{content.practice.length} câu.</p>
          <div className="quiz-grid">
            {content.practice.map((q, i) => (
              <QuizItem key={q.id} question={q} label={`Câu ${i + 1}${newLabel(q)}`} previous={act.answers[q.id]} onResult={record(q.id)} />
            ))}
          </div>
          {hasPractice && (
            <div className="row" style={{ marginTop: 16 }}>
              <Link to={`/bai-tap/luyen-tap?bai=${lesson.id}`} className="btn btn--ghost btn--sm">Luyện thêm 10 câu ✏️</Link>
              <SampleBadge text="Câu hỏi mẫu tự sinh" />
            </div>
          )}
        </Section>

        <Section k="application" index={6} setRef={setRef} seen={act.seen.application}>
          <p className="muted small">Dùng điều đã học để giải bài toán trong cuộc sống.</p>
          <div className="stack">
            {content.application.map((q, i) => (
              <QuizItem key={q.id} question={q} label={`Bài toán ${i + 1}${newLabel(q)}`} previous={act.answers[q.id]} onResult={record(q.id)} />
            ))}
          </div>
        </Section>

        <Section k="textbook" index={7} setRef={setRef} seen={act.seen.textbook}>
          <p className="muted small">Toán 2 – {book.label} · Bài {lesson.number} · trang {lesson.page}–{lesson.endPage}</p>
          <ul className="sgk-focus">
            {content.textbook.focus.map((f) => (
              <li key={f.page}>
                <Link to={sgkLessonPath(lesson.id, f.page)} className="sgk-focus__link">
                  <span className="sgk-focus__page">Trang {f.page}</span>
                  <span>{f.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to={sgkLessonPath(lesson.id)} className="btn" style={{ marginTop: 12 }}>📖 Mở SGK đúng bài</Link>
        </Section>

        {showFinish && (
          <div className={`card finish-card ${done ? 'is-done' : ''}`}>
            <span className="finish-card__icon" aria-hidden="true">{done ? '🏆' : '🎉'}</span>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2>{done ? 'Em đã hoàn thành bài học!' : percent >= 100 ? 'Em đã học hết các phần của bài!' : 'Em đã học hết các phần và các câu hỏi trước đây của bài!'}</h2>
              <p className="muted" style={{ margin: 0 }}>Trả lời đúng {correct}/{questions.length} câu.</p>
              {newNotice && <p style={{ margin: '6px 0 0' }}>{newNotice}</p>}
            </div>
            {!done && <button type="button" className="btn btn--accent" onClick={() => toggleLessonComplete(lesson.id)}>✓ Đánh dấu đã học</button>}
          </div>
        )}

        <p className="small muted verify-note">✅ {content.verifiedNote} Nội dung được viết lại cho học sinh lớp 2; ví dụ và bài tập là bài mới, không chép từ SGK.</p>
      </div>
    </>
  );
}

export default function LessonPage() {
  const { lessonId } = useParams();
  const lesson = getLesson(lessonId);
  const { isCompleted, toggleLessonComplete, visitLesson } = useProgress();

  useEffect(() => {
    if (lesson) visitLesson(lesson.id);
  }, [lesson, visitLesson]);

  if (!lesson) return <NotFoundPage message="Không tìm thấy bài học này." />;

  const topic = getTopic(lesson.topicId);
  const content = getLessonContent(lesson.id);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const done = isCompleted(lesson.id);

  return (
    <article className="lesson-page page-enter" data-color={topic.color} key={lesson.id}>
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to="/kien-thuc">Kiến thức</Link> ›
        <Link to={`/kien-thuc#${topic.id}`}>Chủ đề {topic.number}</Link> ›
        <span aria-current="page">Bài {lesson.number}</span>
      </nav>

      <header className="lesson-hero">
        <div className="lesson-hero__num" aria-hidden="true">
          <small>Bài</small>
          {lesson.number}
        </div>
        <div className="lesson-hero__text">
          <div className="muted small">Chủ đề {topic.number}: {topic.title}</div>
          <h1>{lesson.title}</h1>
          <div className="row">
            <OfficialBadge text={`SGK trang ${lesson.page}–${lesson.endPage}`} />
            {content ? <span className="badge badge--done">📘 Có bài giảng</span> : <span className="badge badge--muted">Bài giảng đang biên soạn</span>}
            {done && <span className="badge badge--done">✓ Đã hoàn thành</span>}
          </div>
        </div>
        <div className="lesson-hero__actions">
          <Link to={sgkLessonPath(lesson.id)} className="btn btn--ghost">📖 Xem SGK</Link>
          <button
            type="button"
            className={`btn ${done ? 'btn--ghost' : 'btn--accent'}`}
            onClick={() => toggleLessonComplete(lesson.id)}
            aria-pressed={done}
          >
            {done ? '↺ Bỏ đánh dấu' : '✓ Đánh dấu đã học'}
          </button>
        </div>
      </header>

      {content ? <VerifiedLesson lesson={lesson} content={content} /> : <PendingLesson lesson={lesson} />}

      <nav className="lesson-pager" aria-label="Chuyển bài">
        {prev ? (
          <Link to={`/kien-thuc/${prev.id}`} className="card card--hover card-link">
            <small className="muted">← Bài trước</small>
            <strong>Bài {prev.number}. {prev.title}</strong>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/kien-thuc/${next.id}`} className="card card--hover card-link" style={{ textAlign: 'right' }}>
            <small className="muted">Bài tiếp theo →</small>
            <strong>Bài {next.number}. {next.title}</strong>
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
