import { Link, useParams } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { answerText, responseText } from '../services/exerciseGenerator.js';
import { EXERCISE_TYPE_MAP } from '../data/sample/exerciseTypes.js';
import { formatDate, formatDuration } from '../utils/text.js';
import Mascot from '../components/illustrations/Mascot.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { SampleBadge } from '../components/ui/DataBadge.jsx';
import { explainQuestion } from '../services/explanations.js';
import { getLesson } from '../data/curriculum.js';
import { AskAiWrongButton } from '../components/ai/AiExplain.jsx';

function verdict(score) {
  if (score >= 9) return 'Xuất sắc! Em thật giỏi! 🏆';
  if (score >= 7) return 'Rất tốt! Tiếp tục phát huy nhé! 🌟';
  if (score >= 5) return 'Khá rồi! Ôn thêm một chút nữa nhé! 💪';
  return 'Đừng buồn, mình cùng ôn lại nhé! 📚';
}

export default function TestResultPage() {
  const { resultId } = useParams();
  const { state } = useProgress();
  const r = state.tests.find((t) => t.id === resultId);

  if (!r) {
    return (
      <>
        <h1 className="sr-only">Kết quả kiểm tra</h1>
        <EmptyState
          icon="🗒️"
          title="Không tìm thấy kết quả"
          text="Kết quả này không còn được lưu trên trình duyệt (có thể đã bị xoá)."
          action={<Link to="/kiem-tra" className="btn">Về trang Kiểm tra</Link>}
        />
      </>
    );
  }

  const wrongLessons = [...new Set(r.details.filter((d) => !d.correct).map((d) => d.q.lessonId))];
  const wrongCount = r.details.filter((d) => !d.correct).length;
  const accuracy = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  const suggest = wrongLessons.map((id) => getLesson(id)).filter(Boolean).slice(0, 4);

  return (
    <div className="result page-enter">
      <div className="card result__hero">
        <Mascot size={150} mood={r.score >= 5 ? 'happy' : 'wow'} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="small muted">{r.title} · {r.scopeTitle}</div>
          <div className="result__big">
            <span>{r.score}</span><small>/10 điểm</small>
          </div>
          <h2 style={{ margin: '4px 0 12px' }}>{verdict(r.score)}</h2>
          <ul className="test-intro__facts" style={{ justifyContent: 'flex-start' }}>
            <li>✓ Đúng <strong>{r.correct}/{r.total}</strong></li>
            <li>✗ Sai <strong>{wrongCount}</strong></li>
            <li>🎯 Tỉ lệ đúng <strong>{accuracy}%</strong></li>
            <li>⏱️ <strong>{formatDuration(r.durationSec)}</strong> / {formatDuration(r.timeLimitSec)}</li>
            <li>📅 {formatDate(r.finishedAt)}</li>
          </ul>
          <div className="row" style={{ marginTop: 12 }}>
            <Link to="/kiem-tra" className="btn btn--ghost">Về trang Kiểm tra</Link>
            {r.query && <Link to={`/kiem-tra/lam-bai?${r.query}`} className="btn">Làm đề mới 🔁</Link>}
            {wrongLessons.length > 0 && (
              <Link to={`/bai-tap/luyen-tap?bai=${wrongLessons[0]}`} className="btn btn--secondary">Ôn lại phần làm sai ✏️</Link>
            )}
            <SampleBadge text="Đề mẫu" />
          </div>
        </div>
      </div>

      {suggest.length > 0 && (
        <section className="card" style={{ marginTop: 20 }} aria-labelledby="h-suggest">
          <h2 id="h-suggest">Gợi ý ôn tập</h2>
          <p className="small muted">Em làm sai {wrongCount} câu thuộc các bài dưới đây. Ôn lại kiến thức rồi luyện thêm nhé!</p>
          <ul className="lesson-list">
            {suggest.map((l) => (
              <li key={l.id} className="row" style={{ justifyContent: 'space-between', padding: '6px 0' }}>
                <span>📘 Bài {l.number}. {l.title}</span>
                <span className="row">
                  <Link to={`/kien-thuc/${l.id}`} className="btn btn--ghost btn--sm">Xem bài học</Link>
                  <Link to={`/bai-tap/luyen-tap?bai=${l.id}`} className="btn btn--sm">Luyện 10 câu</Link>
                </span>
              </li>
            ))}
          </ul>
          <Link to={`/bai-tap/luyen-tap?onSai=1&so=${Math.max(1, wrongCount)}`} className="btn btn--brand btn--sm" style={{ marginTop: 8 }}>🔁 Làm lại các câu sai</Link>
        </section>
      )}

      <h2 style={{ marginTop: 24 }}>Chi tiết bài làm</h2>
      <ol className="review-list">
        {r.details.map(({ q, response, correct }, i) => (
          <li key={i} className={correct ? 'is-correct' : 'is-wrong'}>
            <span className="review-list__mark" aria-hidden="true">{correct ? '✓' : '✗'}</span>
            <div style={{ minWidth: 0 }}>
              <div className="small muted">Câu {i + 1} · {EXERCISE_TYPE_MAP[q.type]?.label}</div>
              <div>
                {q.prompt}{' '}
                {q.tokens && <span className="muted">({q.tokens.map((t) => (t.startsWith('__') ? '…' : t)).join(' ')})</span>}
                {q.type === 'column' && <span className="muted">({q.a} {q.op} {q.b})</span>}
              </div>
              <div className="small">Em trả lời: <strong>{responseText(q, response)}</strong></div>
              {!correct && <div className="small">Đáp án đúng: <strong>{answerText(q)}</strong></div>}
              {!correct && explainQuestion(q) && <div className="small explain">💡 <span className="explain__label">Cách làm:</span> {explainQuestion(q)}</div>}
              {!correct && <AskAiWrongButton question={q} response={response} source="test" lessonTitle={q.lessonId && getLesson(q.lessonId) ? `Bài ${getLesson(q.lessonId).number}. ${getLesson(q.lessonId).title}` : undefined} className="review-list__ai" />}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
