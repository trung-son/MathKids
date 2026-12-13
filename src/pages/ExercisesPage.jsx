import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { TOPICS, LESSONS, getLesson, getLessonsOfTopic } from '../data/curriculum.js';
import { EXERCISE_TYPES } from '../data/sample/exerciseTypes.js';
import { availableTypes, lessonHasExercises } from '../services/exerciseGenerator.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import { SampleNotice } from '../components/ui/DataBadge.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { useEnterKey } from '../hooks/useEnterKey.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { wrongTestQuestions } from '../services/review.js';

const COUNTS = [5, 10, 15];

export default function ExercisesPage() {
  const navigate = useNavigate();
  const { state } = useProgress();
  const wrongCount = useMemo(() => wrongTestQuestions(state.tests, 20).length, [state.tests]);
  const [params, setParams] = useSearchParams();
  const lessonId = getLesson(params.get('bai'))?.id || '';
  const topicId = params.get('chuDe') || getLesson(lessonId)?.topicId || '';
  const [types, setTypes] = useState([]);
  const [count, setCount] = useState(10);

  const setFilter = (key, val) => {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key === 'chuDe') next.delete('bai');
    if (key === 'bai' && topicId) next.set('chuDe', topicId);
    setParams(next, { replace: true });
  };

  const lessonsInScope = useMemo(() => {
    if (lessonId) return LESSONS.filter((l) => l.id === lessonId);
    if (topicId) return getLessonsOfTopic(topicId);
    return LESSONS;
  }, [topicId, lessonId]);

  const scopeIds = lessonsInScope.map((l) => l.id);
  const avail = useMemo(() => availableTypes(scopeIds), [scopeIds.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const chosenTypes = types.filter((t) => avail.has(t));
  const canStart = avail.size > 0;

  const toggleType = (id) => setTypes((ts) => (ts.includes(id) ? ts.filter((t) => t !== id) : [...ts, id]));

  const start = () => {
    const q = new URLSearchParams();
    if (lessonId) q.set('bai', lessonId);
    else if (topicId) q.set('chuDe', topicId);
    if (chosenTypes.length) q.set('dang', chosenTypes.join(','));
    q.set('so', String(count));
    navigate(`/bai-tap/luyen-tap?${q}`);
  };
  // Phím Enter (khi con trỏ không ở trên nút / ô chọn nào) = nút chính "Bắt đầu luyện tập" (chỉ khi đang bấm được)
  useEnterKey(() => {
    if (!canStart) return false;
    start();
    return true;
  });

  const topicLessons = topicId ? getLessonsOfTopic(topicId) : [];
  const listLessons = lessonsInScope.filter((l) => lessonHasExercises(l.id));

  return (
    <div>
      <PageHeader icon="✏️" color="orange" title="Bài tập" subtitle="Chọn chủ đề, bài học và dạng bài em muốn luyện." />

      <SampleNotice>
        Câu hỏi trong khu Bài tập là <strong>dữ liệu mẫu được sinh tự động</strong> theo tên bài học trong SGK,
        chưa phải bài tập chính thức trong sách và chưa được giáo viên kiểm duyệt.
      </SampleNotice>

      <section className="quick-modes stagger" aria-label="Luyện tập nhanh">
        <Link to="/bai-tap/luyen-tap?so=10" className="card card--hover card-link quick-mode" data-color="orange">
          <span className="quick-mode__icon" aria-hidden="true">🎲</span>
          <strong>Luyện ngẫu nhiên</strong>
          <small>10 câu trộn từ mọi chủ đề</small>
        </Link>
        <Link to={`/bai-tap/luyen-tap?onSai=1&so=${Math.max(1, wrongCount)}`} className="card card--hover card-link quick-mode" data-color="pink">
          <span className="quick-mode__icon" aria-hidden="true">🔁</span>
          <strong>Ôn câu sai</strong>
          <small>{wrongCount ? `${wrongCount} câu em đã làm sai trong bài kiểm tra` : 'Chưa có câu sai nào – tuyệt!'}</small>
        </Link>
        <Link to="/tro-choi" className="card card--hover card-link quick-mode" data-color="purple">
          <span className="quick-mode__icon" aria-hidden="true">🎮</span>
          <strong>Luyện qua trò chơi</strong>
          <small>8 trò chơi Toán có màn và sao</small>
        </Link>
      </section>

      <section className="card practice-builder" aria-labelledby="h-builder">
        <h2 id="h-builder">Tạo lượt luyện tập</h2>
        <div className="builder-grid">
          <div className="field">
            <label htmlFor="f-topic">Chủ đề</label>
            <select id="f-topic" className="select" value={topicId} onChange={(e) => setFilter('chuDe', e.target.value)}>
              <option value="">Tất cả chủ đề</option>
              {TOPICS.map((t) => <option key={t.id} value={t.id}>Chủ đề {t.number}. {t.title}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-lesson">Bài học</label>
            <select id="f-lesson" className="select" value={lessonId} onChange={(e) => setFilter('bai', e.target.value)} disabled={!topicId}>
              <option value="">{topicId ? 'Tất cả bài trong chủ đề' : 'Chọn chủ đề trước'}</option>
              {topicLessons.map((l) => (
                <option key={l.id} value={l.id} disabled={!lessonHasExercises(l.id)}>Bài {l.number}. {l.title}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <span className="field-label" id="f-count">Số câu</span>
            <div className="chips" role="group" aria-labelledby="f-count">
              {COUNTS.map((n) => (
                <button key={n} type="button" className="chip" aria-pressed={count === n} onClick={() => setCount(n)}>{n} câu</button>
              ))}
            </div>
          </div>
        </div>

        <h3 style={{ marginTop: 20 }}>Dạng bài <span className="muted small">(không chọn = trộn tất cả)</span></h3>
        <div className="type-grid">
          {EXERCISE_TYPES.map((t) => {
            const enabled = avail.has(t.id);
            const on = chosenTypes.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className={`type-card ${on ? 'is-on' : ''}`}
                aria-pressed={on}
                onClick={() => toggleType(t.id)}
                disabled={!enabled}
                title={enabled ? t.desc : 'Phạm vi đã chọn chưa có dạng bài này'}
              >
                <span className="type-card__icon" aria-hidden="true">{t.icon}</span>
                <strong>{t.label}</strong>
                <small>{enabled ? t.desc : 'Chưa có trong phạm vi này'}</small>
              </button>
            );
          })}
        </div>

        <div className="row" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn--secondary btn--lg" onClick={start} disabled={!canStart}>
            Bắt đầu luyện tập 🚀
          </button>
          {!canStart && <span className="muted small">Phạm vi này chưa có bài tập.</span>}
        </div>
      </section>

      <section className="section" aria-labelledby="h-bylesson" style={{ marginTop: 32 }}>
        <div className="section__head">
          <h2 id="h-bylesson">Luyện tập theo bài</h2>
          <span className="muted small">{listLessons.length} bài</span>
        </div>
        {listLessons.length === 0 ? (
          <EmptyState icon="🗂️" title="Chưa có bài tập" text="Phạm vi đã chọn chưa có bài tập mẫu." />
        ) : (
          <ul className="lesson-list lesson-list--cards">
            {listLessons.map((l) => (
              <li key={l.id} className="lesson-item">
                <Link to={`/bai-tap/luyen-tap?bai=${l.id}`} className="lesson-item__link">
                  <span className="lesson-item__num" aria-hidden="true">{l.number}</span>
                  <span className="lesson-item__body">
                    <span className="lesson-item__title">Bài {l.number}. {l.title}</span>
                    <span className="lesson-item__meta">Chủ đề {l.topicNumber}</span>
                  </span>
                  <span className="badge">Luyện tập →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
