import { useState } from 'react';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';

/**
 * Ví dụ có lời giải: bấm để hiện lần lượt từng bước.
 * GĐ 3: khi lời giải hiện đủ (bấm từng bước hoặc “Xem hết”) → báo onSolved() để ghi nhận ví dụ đã mở lời giải.
 * solved: ví dụ đã được ghi nhận trước đó (hiện nhãn “Đã xem lời giải”).
 */
export default function ExampleCard({ example, index, solved, onSolved }) {
  const [shown, setShown] = useState(0);
  const total = example.steps.length;
  const done = shown >= total;
  const reveal = (n) => {
    setShown(n);
    if (n >= total) onSolved?.();
  };
  return (
    <div className="example-card">
      <div className="example-card__head">
        <span className="example-card__num">Ví dụ {index + 1}</span>
        <strong>{example.title}</strong>
        {example.assumed && <AssumedBadge />}
        {solved && <span className="badge badge--done example-card__solved">✓ Đã xem lời giải</span>}
      </div>
      <p className="example-card__problem">{example.problem}</p>
      {example.figure && example.figure.type !== 'solution' && <LessonFigure figure={example.figure} />}

      {shown > 0 && (
        <ol className="example-card__steps">
          {example.steps.slice(0, shown).map((s, i) => (
            <li key={i}><span className="example-card__step">Bước {i + 1}</span>{s}</li>
          ))}
        </ol>
      )}
      {done && example.figure?.type === 'solution' && <LessonFigure figure={example.figure} />}
      {done && <div className="example-card__answer">✅ {example.answer}</div>}

      <div className="row">
        {!done ? (
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => reveal(shown + 1)}>
            {shown === 0 ? 'Xem cách giải' : 'Bước tiếp theo'} ({shown}/{total})
          </button>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShown(0)}>↺ Xem lại từ đầu</button>
        )}
        {!done && shown > 0 && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => reveal(total)}>Xem hết</button>
        )}
      </div>
    </div>
  );
}
