import { useState } from 'react';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';

/** Ví dụ có lời giải: bấm để hiện lần lượt từng bước. */
export default function ExampleCard({ example, index }) {
  const [shown, setShown] = useState(0);
  const total = example.steps.length;
  const done = shown >= total;
  return (
    <div className="example-card">
      <div className="example-card__head">
        <span className="example-card__num">Ví dụ {index + 1}</span>
        <strong>{example.title}</strong>
        {example.assumed && <AssumedBadge />}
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
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShown(shown + 1)}>
            {shown === 0 ? 'Xem cách giải' : 'Bước tiếp theo'} ({shown}/{total})
          </button>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShown(0)}>↺ Xem lại từ đầu</button>
        )}
        {!done && shown > 0 && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShown(total)}>Xem hết</button>
        )}
      </div>
    </div>
  );
}
