import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useAiThread } from '../../context/AiContext.jsx';
import { computeInsights, insightsToFacts } from '../../domain/ai/insights.js';
import { aiErrorInfo } from '../../domain/ai/errors.js';
import ProgressBar from '../ui/ProgressBar.jsx';
import { AiReply } from './AiThread.jsx';
import AiGate from './AiGate.jsx';

const TREND = {
  up: { icon: '📈', text: 'Em đang tiến bộ!' },
  flat: { icon: '➡️', text: 'Em giữ vững phong độ.' },
  down: { icon: '📉', text: 'Tuần này hơi giảm một chút – mình cùng ôn lại nhé.' },
};
const THREAD = 'phan-tich';

function TopicList({ items, empty }) {
  if (!items.length) return <p className="small muted">{empty}</p>;
  return (
    <ul className="ai-topic-list">
      {items.map((t) => (
        <li key={t.topicId}>
          <div className="ai-topic-list__row">
            <span>Chủ đề {t.number}: {t.title}</span>
            <strong>{t.accuracy}%</strong>
          </div>
          <ProgressBar value={t.accuracy} size="sm" label={`Tỉ lệ đúng chủ đề ${t.number}`} />
          <span className="small muted">{t.correct}/{t.answered} câu đúng (lần làm đầu)</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * PHÂN TÍCH HỌC TẬP: các con số do MathKids TÍNH BẰNG CODE (khách cũng xem được, không dùng AI, không ghi gì vào tiến độ).
 * Nút "Nhờ AI nhận xét" (chỉ khi đã đăng nhập và đủ dữ liệu) gửi đúng các dòng số liệu này để AI diễn đạt lại.
 */
export default function AiInsightsPanel() {
  const { progress } = useProgress();
  const ins = useMemo(() => computeInsights(progress), [progress]);
  const ai = useAiThread(THREAD);
  const [note, setNote] = useState(null);
  const R = ins.rules;
  const reply = ai.messages.filter((m) => m.role === 'assistant').at(-1);

  const ask = () => {
    const r = ai.send(THREAD, { mode: 'analysis', context: { facts: insightsToFacts(ins) }, display: 'Nhờ Trợ lý nhận xét việc học của em' });
    setNote(r.ok ? null : aiErrorInfo(r.code, { retryAfter: r.retryAfter }));
  };

  return (
    <div className="stack">
      <section className="card ai-insights" aria-labelledby="ai-ins-title">
        <div className="section__head">
          <h2 id="ai-ins-title">📊 MathKids tính cho em</h2>
          <span className="badge badge--official">✅ Tính bằng MathKids – không dùng AI</span>
        </div>
        <div className="ai-stats">
          <div className="ai-stat"><strong>{ins.totals.answered}</strong><span>câu đã làm (lần đầu)</span></div>
          <div className="ai-stat"><strong>{ins.totals.answered ? `${ins.totals.accuracy}%` : '—'}</strong><span>trả lời đúng</span></div>
          <div className="ai-stat"><strong>{ins.activity.activeDaysLast7}/7</strong><span>ngày có học (7 ngày qua)</span></div>
          <div className="ai-stat"><strong>{ins.activity.lessonsCompleted}/{ins.activity.lessonsTotal}</strong><span>bài đã học xong</span></div>
        </div>

        {!ins.enough ? (
          <div className="notice notice--info" role="note">
            <span aria-hidden="true">🌱</span>
            <p>
              Em mới làm {ins.totals.answered} câu. Làm thêm ít nhất {R.minTotal - ins.totals.answered} câu nữa (luyện tập, bài học hoặc kiểm tra)
              để MathKids nhận xét được điểm mạnh và phần cần ôn nhé. Chưa đủ dữ liệu thì MathKids không đoán.
            </p>
          </div>
        ) : (
          <div className="grid grid--2">
            <div>
              <h3 className="ai-h3">🌟 Em làm tốt</h3>
              <TopicList items={ins.strengths} empty={`Chưa có chủ đề nào đạt từ ${R.strong}% (mỗi chủ đề cần ít nhất ${R.minTopic} câu).`} />
            </div>
            <div>
              <h3 className="ai-h3">🔁 Cần ôn thêm</h3>
              <TopicList items={ins.weaknesses} empty={`Không có chủ đề nào dưới ${R.weak}%. Giỏi lắm!`} />
            </div>
          </div>
        )}

        <p className="small ai-trend">
          {ins.trend.direction ? (
            <>
              <span aria-hidden="true">{TREND[ins.trend.direction].icon}</span> 7 ngày gần đây em đúng {ins.trend.recent.accuracy}% (7 ngày trước đó {ins.trend.previous.accuracy}%).{' '}
              {TREND[ins.trend.direction].text}
            </>
          ) : (
            <span className="muted">Chưa so sánh được hai tuần (mỗi tuần cần ít nhất {R.trendMin} câu).</span>
          )}
        </p>

        {ins.recommendations.length > 0 && (
          <>
            <h3 className="ai-h3">👉 Việc nên làm tiếp</h3>
            <ul className="ai-reco">
              {ins.recommendations.map((r) => (
                <li key={r.kind + r.to}><Link to={r.to}>{r.text} →</Link></li>
              ))}
            </ul>
          </>
        )}
        <p className="small muted">Chỉ tính lần làm đầu tiên của mỗi câu. Dữ liệu chỉ được đọc, không bị thay đổi.</p>
      </section>

      <section className="card ai-insights-ai" aria-labelledby="ai-ins-ai-title">
        <h2 id="ai-ins-ai-title">🤖 Nhờ Trợ lý AI nhận xét</h2>
        <p className="small muted">
          Trợ lý chỉ được đọc các con số ở trên (không có tên, email hay mã tài khoản) và nói lại cho dễ hiểu – không tự đoán thêm.
        </p>
        {!ai.available ? (
          <AiGate reason={ai.reason} compact />
        ) : (
          <div className="stack">
            {reply && <div className="ai-msg ai-msg--bot"><span className="ai-avatar" aria-hidden="true">🤖</span><AiReply message={reply} onRetry={(id) => { const r = ai.retry(THREAD, id); setNote(r.ok ? null : aiErrorInfo(r.code, { retryAfter: r.retryAfter })); }} onCancel={ai.cancel} /></div>}
            <div className="row">
              <button type="button" className="btn btn--explore btn--sm" onClick={ask} disabled={!ins.enough || ai.busy}>
                🤖 {reply?.status === 'done' ? 'Nhận xét lại' : 'Nhờ AI nhận xét'}
              </button>
              {!ins.enough && <span className="small muted">Cần ít nhất {R.minTotal} câu để AI có cái để nhận xét.</span>}
            </div>
            {note && <p className={`small ai-note--${note.tone}`} role="alert">{note.text}</p>}
          </div>
        )}
      </section>
    </div>
  );
}
