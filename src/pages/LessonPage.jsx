import { useCallback, useEffect, useRef, useState } from 'react';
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
import SgkModal from '../components/sgk/SgkModal.jsx';
import { aiConfigured } from '../services/aiTutor.js';
import { useEnterKey, focusFirstAnswer } from '../hooks/useEnterKey.js';
import NotFoundPage from './NotFoundPage.jsx';

/*
 * HỌC TỪNG PHẦN (điều chỉnh sau GĐ 4 theo yêu cầu)
 * – Cả 75 bài học tự do. Vào bài: bài mới → phần 1 (Mục tiêu); bài học dở → phần chưa hoàn thành đầu tiên;
 *   bài đã hoàn thành → phần 1 để xem lại.
 * – Mỗi lúc chỉ có nội dung của MỘT phần trong trang. "Tiếp tục" sang phần sau (chỉ khi phần hiện tại đã đạt điều kiện
 *   hoàn thành của GĐ 3), "Quay lại" xem phần trước. Không có mục lục, không có giao diện khóa, không ghi phần trên URL.
 * – Không lưu "phần hiện tại": phần đang học suy ra từ dữ liệu (lessonCursor). Xem lại phần cũ không đổi tiến độ.
 * – Nút xác nhận gộp vào "Tiếp tục": Mục tiêu và Khám phá (khi đã xem đủ các ý) – "Tiếp tục" hoàn thành luôn phần;
 *   Ghi nhớ – "Em đã hiểu, tiếp tục"; SGK – "Hoàn thành bài" (KHÔNG bắt buộc mở SGK).
 * – Ví dụ (GĐ 1.1): xem lời giải KHÔNG bắt buộc. "Tiếp tục" luôn bấm được và hoàn thành phần; ví dụ chỉ được ghi
 *   "Đã xem lời giải" khi em thật sự mở hết lời giải (bỏ qua thì không ghi).
 * – Phím Enter (GĐ 1.1) = nút chính đang hiển thị: Kiểm tra câu đã trả lời → Ý tiếp (Khám phá) → Tiếp tục /
 *   Hoàn thành bài → Học bài tiếp; còn câu chưa làm thì đưa con trỏ tới câu đó. Quy tắc chung: hooks/useEnterKey.js.
 * – Mọi chỗ mở SGK trong bài (nút đầu bài, Khám phá, phần 8) mở CÙNG MỘT CỬA SỔ NỔI (SgkModal) ngay trên trang bài –
 *   không chuyển trang; liên kết vẫn giữ địa chỉ trang SGK độc lập (mở tab mới bằng chuột giữa vẫn được).
 *   Mở/đóng SGK không hoàn thành gì.
 */

const SECTION_META = Object.fromEntries(LESSON_SECTIONS.map((s, i) => [s.key, { ...s, index: i }]));
const TOTAL = LESSON_SECTIONS.length;
/** Phần hoàn thành bằng nút "Tiếp tục" (xác nhận); các phần còn lại hoàn thành tự động theo điều kiện GĐ 3.
 *  Ví dụ: tự hoàn thành khi đã mở hết lời giải, hoặc bấm "Tiếp tục" để bỏ qua phần xem lời giải (GĐ 1.1). */
const CONFIRM_ON_CONTINUE = new Set(['objectives', 'discovery', 'theory', 'examples']);
/** Phần có lời khen "Em đã hoàn thành phần …" khi điều kiện tự động vừa đạt. */
const AUTO_DONE_NOTE = new Set(['warmUp', 'examples', 'practice', 'application']);

function reduceMotionOn(flag) {
  return flag || (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/** Một phần của bài (chỉ phần đang xem được đưa vào trang). */
function Section({ k, st, children, note }) {
  const meta = SECTION_META[k];
  return (
    <section id={`sec-${k}`} data-key={k} data-state={st.done ? 'done' : 'open'} className="card lesson-section" aria-labelledby={`sec-${k}-title`}>
      <h2 id={`sec-${k}-title`}>
        <span className="lesson-section__icon" aria-hidden="true">{meta.icon}</span>
        {meta.index + 1}. {meta.title}
        {st.done && <span className="badge badge--done lesson-section__done">⭐ Hoàn thành</span>}
      </h2>
      {children}
      {note}
    </section>
  );
}

/* ================= Bài chưa có nội dung xác minh ================= */
function PendingLesson({ lesson, openSgk }) {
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
            <Link to={sgkLessonPath(lesson.id)} className="btn" onClick={openSgk(lesson.page)}>📖 Mở SGK trang {lesson.page}</Link>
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

/* ================= Bài có nội dung đã xác minh: học từng phần ================= */
function VerifiedLesson({ lesson, content, openSgk }) {
  const {
    state, recordLessonAnswer, lessonCursor, lessonSections,
    confirmSection, markDiscoveryStepSeen, markExampleDone, markTextbookOpened,
  } = useProgress();
  const cur = lessonCursor(lesson.id);
  const [step, setStep] = useState(() => cur.start);
  // Không nhảy cóc: chỉ xem tới phần xa nhất đã được mở theo luật (phần trước đã hoàn thành)
  const shown = Math.min(step, cur.maxIndex);
  const key = LESSON_SECTIONS[shown].key;
  const st = cur.states[shown];
  const done = cur.done;
  const sv = lessonSections(lesson.id);
  const reduceMotion = state.settings.reduceMotion;
  const act = state.lessonActivity[lesson.id] || { seen: {}, answers: {} };

  // Đổi phần → đưa đầu phần lên màn hình (không làm khi vừa vào bài)
  const topRef = useRef(null);
  const firstShow = useRef(true);
  useEffect(() => {
    if (firstShow.current) { firstShow.current = false; return; }
    topRef.current?.scrollIntoView({ behavior: reduceMotionOn(reduceMotion) ? 'auto' : 'smooth', block: 'start' });
  }, [shown, reduceMotion]);

  const onStepSeen = useCallback((i) => markDiscoveryStepSeen(lesson.id, i), [lesson.id, markDiscoveryStepSeen]);
  // SGK mở trong cửa sổ nổi chung của trang bài (LessonPage); ghi nhận "đã mở" như trước – không phải điều kiện hoàn thành
  const openSgkModal = (pg) => openSgk(pg, () => markTextbookOpened(lesson.id));
  const record = (qid) => (ok) => recordLessonAnswer(lesson.id, qid, ok);
  const aiInfo = { source: 'lesson', lessonTitle: `Bài ${lesson.number}. ${lesson.title}` }; // nút "Hỏi AI vì sao sai" (chỉ giải thích)
  const attemptedIn = (list) => list.filter((q) => act.answers[q.id] != null).length;
  const questions = lessonQuestions(content);
  const correct = questions.filter((q) => act.answers[q.id] === true).length;
  const practiceCorrect = content.practice.filter((q) => act.answers[q.id] === true).length;
  const percent = Math.round((cur.doneCount / TOTAL) * 100);
  const hasPractice = lessonHasExercises(lesson.id);
  const book = SGK_BOOKS[lesson.book];
  const { next } = getAdjacentLessons(lesson.id);
  const examplesSeen = content.examples.filter((_, i) => sv.examplesDone.has(i)).length;
  const missingIdeas = content.discovery.map((_, i) => i).filter((i) => !sv.discoverySeen.has(i));

  // Câu hỏi bổ sung sau (data/questionUpdates.js) mà bài đã hoàn thành chưa làm → nhắc, không mở lại bài
  const newUnanswered = questions.filter((q) => act.answers[q.id] == null && ADDED_QUESTION_IDS.has(q.id));
  const showNewNotice = done && newUnanswered.length > 0;
  const newSection = newUnanswered.length && content.practice.some((q) => q.id === newUnanswered[0].id) ? 'practice' : 'application';
  const newLabel = (q) => (showNewNotice && newUnanswered.some((x) => x.id === q.id) ? ' · Câu hỏi mới' : '');
  const newNotice = showNewNotice && (
    <button type="button" className="badge badge--sample lesson-new-q" onClick={() => setStep(SECTION_META[newSection].index)}>
      🆕 Có {newUnanswered.length} câu hỏi mới chưa làm
    </button>
  );

  /* ----- Nút "Tiếp tục" của phần đang xem ----- */
  const last = shown === TOTAL - 1;
  let canContinue;
  let hint = null;
  switch (key) {
    case 'objectives':
    case 'theory':
      canContinue = true;
      break;
    case 'discovery':
      canContinue = st.done || missingIdeas.length === 0;
      if (!canContinue) hint = `Em hãy xem đủ ${content.discovery.length} ý (còn ${missingIdeas.length === 1 ? 'ý' : 'các ý'} ${missingIdeas.map((i) => i + 1).join(', ')}) để tiếp tục nhé!`;
      break;
    case 'warmUp':
      canContinue = st.done;
      if (!canContinue) hint = 'Em hãy trả lời câu Thử sức rồi bấm “Kiểm tra” để tiếp tục nhé! Làm sai vẫn được tính.';
      break;
    case 'examples':
      canContinue = true; // xem lời giải không bắt buộc (GĐ 1.1)
      break;
    case 'practice':
      canContinue = st.done;
      if (!canContinue) hint = `Em hãy làm hết ${content.practice.length} câu (đã làm ${attemptedIn(content.practice)}/${content.practice.length}) để tiếp tục nhé! Làm sai vẫn được tính.`;
      break;
    case 'application':
      canContinue = st.done;
      if (!canContinue) hint = `Em hãy làm hết ${content.application.length} bài (đã làm ${attemptedIn(content.application)}/${content.application.length}) để tiếp tục nhé! Làm sai vẫn được tính.`;
      break;
    case 'textbook':
      canContinue = true; // SGK chỉ để tham khảo – không bắt buộc mở
      if (!st.done) hint = 'Em có thể mở sách giáo khoa để xem lại bài, rồi bấm “Hoàn thành bài” nhé!';
      break;
    default:
      canContinue = false;
  }
  const goBack = () => setStep(Math.max(0, shown - 1));
  const goOn = () => {
    if (!canContinue) return;
    if (key === 'textbook') {
      if (!st.done) confirmSection(lesson.id, 'textbook'); // đủ 8 phần → bài tự hoàn thành
      return;
    }
    if (!st.done && CONFIRM_ON_CONTINUE.has(key)) confirmSection(lesson.id, key);
    setStep(shown + 1);
  };
  const continueLabel = key === 'theory' && !st.done ? 'Em đã hiểu, tiếp tục →' : 'Tiếp tục →';
  // Lời khen khi phần tự động vừa đạt điều kiện (lúc đang học, chưa hoàn thành bài)
  const autoDoneNote = st.done && !done && AUTO_DONE_NOTE.has(key) && (
    <p className="section-done" role="status">🌟 Em đã hoàn thành phần {SECTION_META[key].title}! Bấm “Tiếp tục” để sang phần sau.</p>
  );

  /* ----- Phím Enter: làm đúng việc của nút chính đang hiển thị (quy tắc chung: hooks/useEnterKey.js) ----- */
  const stackRef = useRef(null);
  useEnterKey(() => {
    const rootEl = stackRef.current;
    if (!rootEl) return false;
    // 1) Câu đã trả lời nhưng chưa kiểm tra → bấm đúng nút "Kiểm tra" của câu đó (cùng hàm check(), không chấm hai lần)
    const pendingCheck = rootEl.querySelector('.quiz .quiz__check:not([disabled])');
    if (pendingCheck) { pendingCheck.click(); return true; }
    // 2) Khám phá: còn ý chưa xem → "Ý tiếp" (hoặc ý chưa xem đầu tiên nếu đang ở ý cuối)
    if (key === 'discovery' && !canContinue) {
      const nextIdea = rootEl.querySelector('.stepper__next:not([disabled])') || rootEl.querySelectorAll('.stepper__dot')[missingIdeas[0]];
      if (nextIdea) { nextIdea.click(); return true; }
    }
    // 3) "Tiếp tục" / "Em đã hiểu, tiếp tục" / "✓ Hoàn thành bài" đang bấm được
    if (canContinue && !(last && st.done)) { goOn(); return true; }
    // 4) Đã hoàn thành bài ở phần cuối → "Học bài tiếp"
    if (last && st.done) {
      const nextLesson = rootEl.querySelector('.finish-card .btn--accent');
      if (nextLesson) { nextLesson.click(); return true; }
      return false;
    }
    // 5) Còn câu chưa làm → đưa con trỏ tới câu đó để em trả lời
    return focusFirstAnswer([...rootEl.querySelectorAll('.quiz')].find((qz) => !qz.matches('.is-ok, .is-bad')));
  });

  /* ----- Nội dung từng phần (giữ nguyên nội dung và chức năng) ----- */
  const body = {
    objectives: (
      <>
        <p className="muted small">Học xong bài này, em sẽ:</p>
        <ul className="objective-list">
          {content.objectives.map((o, i) => <li key={i}>{o}</li>)}
        </ul>
      </>
    ),
    warmUp: (
      <>
        <p className="lead">{content.warmUp.text}</p>
        <LessonFigure figure={content.warmUp.figure} />
        {content.warmUp.question && (
          <QuizItem question={content.warmUp.question} label="Thử sức" previous={act.answers[content.warmUp.question.id]} onResult={record(content.warmUp.question.id)} ai={aiInfo} />
        )}
      </>
    ),
    discovery: (
      <DiscoveryStepper steps={content.discovery} lessonId={lesson.id} seen={sv.discoverySeen} onStepSeen={onStepSeen} onSgkOpen={openSgkModal} />
    ),
    theory: (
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
    ),
    examples: (
      <>
        <p className="muted small">Em có thể bấm “Xem cách giải” để xem lời giải của từng ví dụ, hoặc bấm “Tiếp tục” để sang phần sau. Đã xem lời giải {examplesSeen}/{content.examples.length} ví dụ.</p>
        <div className="stack">
          {content.examples.map((ex, i) => (
            <ExampleCard key={i} example={ex} index={i} solved={sv.examplesDone.has(i)} onSolved={() => markExampleDone(lesson.id, i)} />
          ))}
        </div>
      </>
    ),
    practice: (
      <>
        <p className="muted small">Em làm từng câu rồi bấm “Kiểm tra”. Đã làm {attemptedIn(content.practice)}/{content.practice.length} câu · Đã đúng {practiceCorrect}/{content.practice.length} câu.</p>
        <div className="quiz-grid">
          {content.practice.map((q, i) => (
            <QuizItem key={q.id} question={q} label={`Câu ${i + 1}${newLabel(q)}`} previous={act.answers[q.id]} onResult={record(q.id)} ai={aiInfo} />
          ))}
        </div>
        {hasPractice && (
          <div className="row" style={{ marginTop: 16 }}>
            <Link to={`/bai-tap/luyen-tap?bai=${lesson.id}`} className="btn btn--ghost btn--sm">Luyện thêm 10 câu ✏️</Link>
            <SampleBadge text="Câu hỏi mẫu tự sinh" />
          </div>
        )}
      </>
    ),
    application: (
      <>
        <p className="muted small">Dùng điều đã học để giải bài toán trong cuộc sống. Đã làm {attemptedIn(content.application)}/{content.application.length} bài.</p>
        <div className="stack">
          {content.application.map((q, i) => (
            <QuizItem key={q.id} question={q} label={`Bài toán ${i + 1}${newLabel(q)}`} previous={act.answers[q.id]} onResult={record(q.id)} ai={aiInfo} />
          ))}
        </div>
      </>
    ),
    textbook: (
      <>
        <p className="muted small">Toán 2 – {book.label} · Bài {lesson.number} · trang {lesson.page}–{lesson.endPage}</p>
        <ul className="sgk-focus">
          {content.textbook.focus.map((f) => (
            <li key={f.page}>
              <Link to={sgkLessonPath(lesson.id, f.page)} className="sgk-focus__link" onClick={openSgkModal(f.page)}>
                <span className="sgk-focus__page">Trang {f.page}</span>
                <span>{f.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to={sgkLessonPath(lesson.id)} className="btn sgk-open-btn" style={{ marginTop: 12 }} onClick={openSgkModal(lesson.page)}>📖 Mở sách giáo khoa</Link>
      </>
    ),
  };

  return (
    <>
      <div className="lesson-progress" ref={topRef}>
        <div className="lesson-progress__bar">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
            <strong className="small lesson-progress__step">Bước {shown + 1}/{TOTAL} · {SECTION_META[key].title}</strong>
            {newNotice}
            <span className="small lesson-progress__right">
              <span className="muted lesson-progress__detail">{done ? 'Đã hoàn thành bài học · ' : `Hoàn thành ${cur.doneCount}/${TOTAL} phần · `}</span>
              <strong className="lesson-progress__pct">{done ? '✓ 100%' : `${percent}%`}</strong>
            </span>
          </div>
          <ProgressBar value={done ? 100 : percent} size="sm" label="Tiến độ trong bài học" />
        </div>
      </div>

      <div className="stack" ref={stackRef}>
        <Section k={key} st={st} note={autoDoneNote}>{body[key]}</Section>

        <div className="lesson-stepnav">
          <div className="lesson-stepnav__row">
            <button type="button" className="btn btn--ghost" onClick={goBack} disabled={shown === 0}>← Quay lại</button>
            {!(last && st.done) && (
              <button type="button" className="btn btn--accent" onClick={goOn} disabled={!canContinue}>
                {last ? '✓ Hoàn thành bài' : continueLabel}
              </button>
            )}
          </div>
          {hint && <p className="section-hint lesson-stepnav__hint" role="status">{hint}</p>}
        </div>

        {done && last && (
          <div className="card finish-card is-done">
            <span className="finish-card__icon" aria-hidden="true">🏆</span>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2>Em đã hoàn thành bài học!</h2>
              <p className="muted" style={{ margin: 0 }}>Trả lời đúng {correct}/{questions.length} câu.</p>
              {newNotice && <p style={{ margin: '6px 0 0' }}>{newNotice}</p>}
            </div>
            <div className="row">
              <button type="button" className="btn btn--ghost" onClick={() => setStep(0)}>↺ Xem lại bài</button>
              {next && <Link to={`/kien-thuc/${next.id}`} className="btn btn--accent">Học bài tiếp: Bài {next.number} →</Link>}
            </div>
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
  const { lessonStatus, lessonCursor, visitLesson, reconcileLesson, markTextbookOpened } = useProgress();
  // Cửa sổ nổi SGK: null = đóng; { lessonId, page } = đang mở ở trang in đó (chỉ hiện cho đúng bài đang xem)
  const [sgkModal, setSgkModal] = useState(null);
  const closeSgkModal = useCallback(() => setSgkModal(null), []);

  // Mở bài: ghi "bài vừa học" và đối chiếu dữ liệu cũ (vd. câu trả lời v1) theo thứ tự phần
  useEffect(() => {
    if (lesson) {
      visitLesson(lesson.id);
      reconcileLesson(lesson.id);
    }
  }, [lesson, visitLesson, reconcileLesson]);

  if (!lesson) return <NotFoundPage message="Không tìm thấy bài học này." />;

  const topic = getTopic(lesson.topicId);
  const content = getLessonContent(lesson.id);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const status = lessonStatus(lesson.id);
  // Mọi thao tác mở SGK TRONG bài (đầu bài, Khám phá, phần 8, bài đang biên soạn) dùng chung MỘT cửa sổ nổi:
  // không chuyển trang, không đổi URL. Liên kết vẫn giữ địa chỉ trang SGK độc lập (chuột giữa / Ctrl+bấm → tab mới).
  const openSgk = (pg, onOpen) => (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // mở tab mới: để trình duyệt xử lý
    e.preventDefault();
    onOpen?.();
    setSgkModal({ lessonId: lesson.id, page: pg });
  };
  const recordSgk = content ? () => markTextbookOpened(lesson.id) : undefined; // như trước: chỉ ghi nhận, không hoàn thành gì

  return (
    <article className="lesson-page page-enter" data-color={topic.color} data-status={status} key={lesson.id}>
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
            {status === 'done' && <span className="badge badge--done lesson-hero__status">✓ Đã hoàn thành</span>}
            {status === 'in-progress' && <span className="badge badge--info lesson-hero__status">▶ Đang học · phần {lessonCursor(lesson.id).start + 1}/{TOTAL}</span>}
          </div>
        </div>
        <div className={`lesson-hero__actions ${aiConfigured ? 'lesson-hero__actions--ai' : ''}`}>
          {/* SGK luôn xem tự do; chỉ tính "đã mở SGK" khi phần Sách giáo khoa của bài đã mở (luật trong sequence.js) */}
          <Link to={sgkLessonPath(lesson.id)} className="btn btn--ghost sgk-hero-btn" onClick={openSgk(lesson.page, recordSgk)}>📖 Xem SGK</Link>
          {aiConfigured && (
            <Link to={`/tro-ly-ai?tab=bai-hoc&bai=${lesson.id}`} className="btn btn--ghost ai-hero-btn">🤖 Hỏi AI về bài này</Link>
          )}
        </div>
      </header>

      {content ? <VerifiedLesson lesson={lesson} content={content} openSgk={openSgk} /> : <PendingLesson lesson={lesson} openSgk={openSgk} />}
      {sgkModal && sgkModal.lessonId === lesson.id && <SgkModal lesson={lesson} initialPage={sgkModal.page} onClose={closeSgkModal} />}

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
