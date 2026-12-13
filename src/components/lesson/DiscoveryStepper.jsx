import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';
import { sgkLessonPath } from '../../data/sgk.js';

/** Khối đang nằm trong vùng nhìn (mép trên đã qua 70% chiều cao màn hình). Không có IntersectionObserver → coi như đang nhìn thấy. */
function useInView(ref) {
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Khám phá kiến thức: mỗi lần chỉ hiện một ý, chuyển bằng nút Tiếp/Trước (hoặc bấm số để xem lại).
 * GĐ 3: một ý chỉ được tính "đã xem" khi nó thực sự hiện trên màn hình – nhảy thẳng tới ý cuối không tính các ý trước.
 * Hoàn thành phần Khám phá: nút "Tiếp tục" của bài (chỉ bấm được khi đã xem đủ mọi ý) – xem LessonPage.
 * Nút chuyển ý ghi "Ý trước / Ý tiếp" để không nhầm với "Quay lại / Tiếp tục" chuyển phần của bài.
 */
export default function DiscoveryStepper({ steps, lessonId, seen, onStepSeen, onSgkOpen }) {
  const [i, setI] = useState(0);
  const rootRef = useRef(null);
  const inView = useInView(rootRef);
  const s = steps[i];
  const tracking = typeof onStepSeen === 'function';
  useEffect(() => {
    if (tracking && inView) onStepSeen(i);
  }, [tracking, inView, i, onStepSeen]);

  const seenSet = seen || new Set();
  const last = i === steps.length - 1;

  return (
    <div className="stepper" ref={rootRef}>
      <div className="stepper__dots" role="tablist" aria-label="Các bước khám phá">
        {steps.map((st, k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={`stepper__dot ${k === i ? 'is-on' : ''} ${k < i ? 'is-past' : ''} ${tracking && seenSet.has(k) ? 'is-seen' : ''}`}
            onClick={() => setI(k)}
            title={tracking && seenSet.has(k) ? `${st.title} (đã xem)` : st.title}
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
          <Link to={sgkLessonPath(lessonId, s.sgkPage)} className="stepper__sgk" onClick={onSgkOpen ? onSgkOpen(s.sgkPage) : undefined}>📖 Xem trong SGK trang {s.sgkPage}</Link>
        )}
      </div>

      <div className="stepper__nav">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setI(i - 1)} disabled={i === 0}>← Ý trước</button>
        <span className="small muted">Ý {i + 1}/{steps.length}</span>
        <button type="button" className="btn btn--sm stepper__next" onClick={() => setI(i + 1)} disabled={last}>Ý tiếp →</button>
      </div>
    </div>
  );
}
