import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LESSONS, getLesson, getTopic, getLessonsOfTopic } from '../data/curriculum.js';
import { EXERCISE_TYPE_MAP } from '../data/sample/exerciseTypes.js';
import { generateQuestions, checkAnswer, isAnswered, answerText } from '../services/exerciseGenerator.js';
import { useProgress } from '../context/ProgressContext.jsx';
import QuestionView from '../components/exercises/QuestionView.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import Mascot from '../components/illustrations/Mascot.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { SampleBadge } from '../components/ui/DataBadge.jsx';

const PRAISE = ['Giỏi quá! 🎉', 'Chính xác! ⭐', 'Tuyệt vời! 🌟', 'Đúng rồi! 👏'];
const ENCOURAGE = ['Chưa đúng rồi, cố lên nhé! 💪', 'Gần đúng rồi, xem lại nha! 🤔'];

function useScope(params) {
  const lesson = getLesson(params.get('bai'));
  const topic = getTopic(params.get('chuDe'));
  if (lesson) return { title: `Bài ${lesson.number}. ${lesson.title}`, lessonIds: [lesson.id] };
  if (topic) return { title: `Chủ đề ${topic.number}. ${topic.title}`, lessonIds: getLessonsOfTopic(topic.id).map((l) => l.id) };
  return { title: 'Tất cả chủ đề', lessonIds: LESSONS.map((l) => l.id) };
}

export default function PracticeSessionPage() {
  const [params] = useSearchParams();
  const { recordPractice } = useProgress();
  const scope = useScope(params);
  const types = (params.get('dang') || '').split(',').filter((t) => EXERCISE_TYPE_MAP[t]);
  const count = Math.min(20, Math.max(1, Number(params.get('so')) || 10));
  const [seed, setSeed] = useState(() => Date.now());

  const questions = useMemo(
    () => generateQuestions({ lessonIds: scope.lessonIds, types, count, seed }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params.toString(), seed],
  );

  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [checked, setChecked] = useState({});
  const [matchActive, setMatchActive] = useState(null);
  const [finished, setFinished] = useState(false);

  const restart = () => {
    setSeed(Date.now());
    setIndex(0);
    setResponses({});
    setChecked({});
    setFinished(false);
    setMatchActive(null);
  };

  if (!questions.length) {
    return (
      <EmptyState
        icon="🗂️"
        title="Chưa có bài tập cho lựa chọn này"
        text="Hãy chọn chủ đề, bài học hoặc dạng bài khác nhé."
        action={<Link to="/bai-tap" className="btn">Về trang Bài tập</Link>}
      />
    );
  }

  const q = questions[index];
  const isChecked = q && checked[q.id] != null;
  const correctCount = Object.values(checked).filter(Boolean).length;

  const onCheck = () => {
    const ok = checkAnswer(q, responses[q.id]);
    setChecked((c) => ({ ...c, [q.id]: ok }));
    setMatchActive(null);
  };

  const onNext = () => {
    if (index < questions.length - 1) {
      setIndex(index + 1);
    } else {
      recordPractice(questions.map((qq) => ({ lessonId: qq.lessonId, correct: !!checked[qq.id] })));
      setFinished(true);
    }
  };

  /* ---------- Màn hình tổng kết ---------- */
  if (finished) {
    const ratio = correctCount / questions.length;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
    return (
      <div className="result page-enter">
        <div className="card result__hero">
          <Mascot size={150} mood={ratio >= 0.5 ? 'happy' : 'wow'} />
          <div>
            <h1>{ratio >= 0.9 ? 'Xuất sắc!' : ratio >= 0.6 ? 'Làm tốt lắm!' : 'Cố gắng thêm nhé!'}</h1>
            <div className="stars" aria-label={`${stars} trên 3 sao`}>
              {[1, 2, 3].map((s) => <span key={s} className={s <= stars ? 'is-on' : ''}>★</span>)}
            </div>
            <p className="result__score">Đúng <strong>{correctCount}/{questions.length}</strong> câu</p>
            <p className="muted">{scope.title}</p>
            <div className="row">
              <button type="button" className="btn btn--secondary" onClick={restart}>Luyện lượt mới 🔁</button>
              <Link to="/bai-tap" className="btn btn--ghost">Về Bài tập</Link>
            </div>
          </div>
        </div>
        <h2 style={{ marginTop: 24 }}>Xem lại</h2>
        <ol className="review-list">
          {questions.map((qq) => (
            <li key={qq.id} className={checked[qq.id] ? 'is-correct' : 'is-wrong'}>
              <span className="review-list__mark" aria-hidden="true">{checked[qq.id] ? '✓' : '✗'}</span>
              <div>
                <div>{qq.prompt} {qq.tokens && <span className="muted">({qq.tokens.map((t) => (t.startsWith?.('__') ? '…' : t)).join(' ')})</span>}</div>
                {!checked[qq.id] && <div className="small">Đáp án đúng: <strong>{answerText(qq)}</strong></div>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  /* ---------- Làm bài ---------- */
  return (
    <div className="session page-enter">
      <div className="session__top">
        <Link to="/bai-tap" className="icon-btn" aria-label="Thoát luyện tập">✕</Link>
        <div style={{ flex: 1 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <strong className="small">{scope.title}</strong>
            <span className="small muted">Câu {index + 1}/{questions.length} · ✓ {correctCount}</span>
          </div>
          <ProgressBar value={((index + (isChecked ? 1 : 0)) / questions.length) * 100} label="Tiến độ lượt luyện tập" />
        </div>
        <SampleBadge text="Mẫu" />
      </div>

      <div className={`card session__card ${isChecked ? (checked[q.id] ? 'flash-ok' : 'flash-bad') : ''}`} key={q.id}>
        <QuestionView
          question={q}
          value={responses[q.id]}
          onChange={(v) => setResponses((r) => ({ ...r, [q.id]: v }))}
          locked={isChecked}
          matchActive={matchActive}
          setMatchActive={setMatchActive}
        />
      </div>

      <div className={`feedback ${isChecked ? (checked[q.id] ? 'is-ok' : 'is-bad') : ''}`} aria-live="polite">
        {isChecked ? (
          <>
            <div>
              <strong>{checked[q.id] ? PRAISE[index % PRAISE.length] : ENCOURAGE[index % ENCOURAGE.length]}</strong>
              {!checked[q.id] && <div className="small">Đáp án đúng: <strong>{answerText(q)}</strong></div>}
            </div>
            <button type="button" className="btn" onClick={onNext}>
              {index < questions.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả 🏁'}
            </button>
          </>
        ) : (
          <>
            <span className="muted small">Làm xong thì bấm “Kiểm tra” nhé.</span>
            <button type="button" className="btn btn--accent" onClick={onCheck} disabled={!isAnswered(q, responses[q.id])}>
              Kiểm tra
            </button>
          </>
        )}
      </div>
    </div>
  );
}
