import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TEST_KINDS } from '../data/sample/tests.js';
import { TOPICS, LESSONS } from '../data/curriculum.js';
import { lessonHasExercises } from '../services/exerciseGenerator.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { formatDate, formatDuration } from '../utils/text.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import { SampleNotice } from '../components/ui/DataBadge.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';

function KindCard({ kind }) {
  const navigate = useNavigate();
  const [lessonId, setLessonId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [count, setCount] = useState(kind.count);
  const minutes = Math.max(5, Math.round((kind.minutes * count) / kind.count));
  const needsChoice = kind.needs === 'lesson' ? !lessonId : kind.needs === 'topic' ? !topicId : false;

  const start = () => {
    const q = new URLSearchParams({ loai: kind.id });
    if (kind.needs === 'lesson') q.set('bai', lessonId);
    if (kind.needs === 'topic') q.set('chuDe', topicId);
    if (count !== kind.count) q.set('so', String(count));
    navigate(`/kiem-tra/lam-bai?${q}`);
  };

  return (
    <div className="card test-card" data-color={kind.color}>
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <span className="emoji-tile" aria-hidden="true">{kind.icon}</span>
        <div>
          <h3 style={{ margin: 0 }}>{kind.label}</h3>
          <div className="small muted">{count} câu · {minutes} phút</div>
        </div>
      </div>
      <p className="small muted" style={{ margin: 0 }}>{kind.desc}</p>
      {kind.needs === 'lesson' && (
        <select className="select" value={lessonId} onChange={(e) => setLessonId(e.target.value)} aria-label="Chọn bài học">
          <option value="">— Chọn bài học —</option>
          {LESSONS.filter((l) => lessonHasExercises(l.id)).map((l) => (
            <option key={l.id} value={l.id}>Bài {l.number}. {l.title}</option>
          ))}
        </select>
      )}
      {kind.needs === 'topic' && (
        <select className="select" value={topicId} onChange={(e) => setTopicId(e.target.value)} aria-label="Chọn chủ đề">
          <option value="">— Chọn chủ đề —</option>
          {TOPICS.map((t) => <option key={t.id} value={t.id}>Chủ đề {t.number}. {t.title}</option>)}
        </select>
      )}
      <div className="chips" role="group" aria-label={`Số câu của ${kind.label}`}>
        {[...new Set([10, 15, 20, kind.count])].sort((a, b) => a - b).map((n) => (
          <button key={n} type="button" className="chip" aria-pressed={count === n} onClick={() => setCount(n)}>{n} câu</button>
        ))}
      </div>
      <button type="button" className="btn btn--block" onClick={start} disabled={needsChoice}>
        {needsChoice ? (kind.needs === 'lesson' ? 'Chọn bài để bắt đầu' : 'Chọn chủ đề để bắt đầu') : 'Bắt đầu'}
      </button>
    </div>
  );
}

export default function TestsPage() {
  const { state } = useProgress();
  return (
    <div>
      <PageHeader icon="📝" color="purple" title="Kiểm tra" subtitle="Làm bài có tính giờ, chấm điểm ngay sau khi nộp." />
      <SampleNotice>
        Đề kiểm tra hiện được <strong>sinh tự động từ câu hỏi mẫu</strong>. Phạm vi các bài kiểm tra định kì là
        ước lượng theo thứ tự chủ đề trong SGK, chưa theo kế hoạch dạy học chính thức.
      </SampleNotice>

      <div className="grid grid--3" style={{ marginTop: 20 }}>
        {TEST_KINDS.map((k) => <KindCard key={k.id} kind={k} />)}
      </div>

      <section className="section" style={{ marginTop: 32 }} aria-labelledby="h-history">
        <div className="section__head"><h2 id="h-history">Lịch sử kiểm tra</h2></div>
        {state.tests.length === 0 ? (
          <EmptyState icon="🗒️" title="Chưa có bài kiểm tra nào" text="Kết quả các bài kiểm tra em đã làm sẽ hiện ở đây." />
        ) : (
          <ul className="history-list">
            {state.tests.map((t) => (
              <li key={t.id}>
                <Link to={`/kiem-tra/ket-qua/${t.id}`} className="card card--hover card-link history-item">
                  <span className={`score-pill ${t.score >= 8 ? 'is-good' : t.score >= 5 ? 'is-ok' : 'is-low'}`}>{t.score}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong>{t.title}</strong>
                    <span className="small muted" style={{ display: 'block' }}>
                      {t.scopeTitle} · {formatDate(t.finishedAt)} · {formatDuration(t.durationSec)}
                    </span>
                  </span>
                  <span className="small muted">{t.correct}/{t.total} câu</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
