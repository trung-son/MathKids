import { useState } from 'react';
import { Link } from 'react-router-dom';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';
import { sgkLessonPath } from '../../data/sgk.js';

/** Khám phá kiến thức: mỗi lần chỉ hiện một ý, chuyển bằng nút Tiếp/Trước. */
export default function DiscoveryStepper({ steps, lessonId }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="stepper">
      <div className="stepper__dots" role="tablist" aria-label="Các bước khám phá">
        {steps.map((st, k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={`stepper__dot ${k === i ? 'is-on' : ''} ${k < i ? 'is-past' : ''}`}
            onClick={() => setI(k)}
            title={st.title}
          >
            {k + 1}
          </button>
        ))}
      </div>

      <div className="stepper__card" key={i} role="tabpanel">
        <h3>{s.title}</h3>
        {s.assumed && <AssumedBadge />}
        <div className="stepper__text">{s.text.map((t, k) => <p key={k}>{t}</p>)}</div>
        <LessonFigure figure={s.figure} />
        {s.sgkPage && (
          <Link to={sgkLessonPath(lessonId, s.sgkPage)} className="stepper__sgk">📖 Xem trong SGK trang {s.sgkPage}</Link>
        )}
      </div>

      <div className="stepper__nav">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setI(i - 1)} disabled={i === 0}>← Trước</button>
        <span className="small muted">Ý {i + 1}/{steps.length}</span>
        <button type="button" className="btn btn--sm" onClick={() => setI(i + 1)} disabled={i === steps.length - 1}>Tiếp →</button>
      </div>
    </div>
  );
}
