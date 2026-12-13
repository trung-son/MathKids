/**
 * Bộ phận dùng chung cho các trò chơi: nút đáp án lớn, bàn phím số, sao, vòng lặp khung hình có tạm dừng.
 */
import { useEffect, useRef, useState } from 'react';

/** Gọi cb(dtMs) mỗi khung hình khi `active` (tạm dừng / ẩn tab → ngừng). */
export function useRaf(cb, active) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return undefined;
    let id = 0;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      ref.current(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

/** Hẹn giờ có thể tạm dừng (dùng cho hiệu ứng ngắn: chờ 0.8 s rồi sang câu mới). */
export function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
}

export function Stars({ value = 0, size = 'md', label }) {
  return (
    <span className={`stars stars--${size}`} role="img" aria-label={label || `${value} trên 3 sao`}>
      {[1, 2, 3].map((i) => <span key={i} className={i <= value ? 'is-on' : ''} aria-hidden="true">{i <= value ? '★' : '☆'}</span>)}
    </span>
  );
}

/**
 * Nhóm nút đáp án lớn. state: { picked, correct } → tô màu đúng/sai. disabled khi đang chuyển câu.
 * Phím số 1–9 chọn nhanh phương án tương ứng (khi không gõ vào ô nhập).
 */
export function ChoiceGrid({ choices, onPick, picked = null, answer = null, disabled = false, label = 'Chọn đáp án', render = (c) => c, columns }) {
  useEffect(() => {
    const onKey = (e) => {
      if (disabled || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[aria-modal="true"]')) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= choices.length) { e.preventDefault(); onPick(choices[n - 1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, onPick, disabled]);
  return (
    <div className="choice-grid" role="group" aria-label={label} style={columns ? { '--cols': columns } : undefined}>
      {choices.map((c, i) => {
        const isPicked = picked != null && String(picked) === String(c);
        const isAnswer = answer != null && String(answer) === String(c);
        const cls = isPicked ? (isAnswer ? 'is-right' : 'is-wrong') : answer != null && picked != null && isAnswer ? 'is-answer' : '';
        return (
          <button key={`${c}-${i}`} type="button" className={`choice-btn ${cls}`} onClick={() => onPick(c)} disabled={disabled} aria-keyshortcuts={String(i + 1)}>
            <span className="choice-btn__key" aria-hidden="true">{i + 1}</span>
            <span className="choice-btn__text">{render(c)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Bàn phím số trên màn hình (kèm phím số thật trên bàn phím). */
export function NumberPad({ value, onChange, onSubmit, maxLength = 4, disabled = false, label = 'Nhập số' }) {
  const [flash, setFlash] = useState(null);
  const press = (k) => {
    if (disabled) return;
    setFlash(k);
    setTimeout(() => setFlash(null), 120);
    if (k === 'del') onChange(value.slice(0, -1));
    else if (k === 'ok') { if (value) onSubmit(value); }
    else if (value.length < maxLength) onChange((value === '0' ? '' : value) + k);
  };
  const pressRef = useRef(press);
  pressRef.current = press;
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[aria-modal="true"]')) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); pressRef.current(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); pressRef.current('del'); }
      else if (e.key === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); pressRef.current('ok'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="numpad" role="group" aria-label={label}>
      <output className="numpad__screen" aria-live="polite" aria-label="Số em đã nhập">{value || '?'}</output>
      <div className="numpad__keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((k) => (
          <button
            key={k}
            type="button"
            className={`numpad__key ${k === 'ok' ? 'numpad__key--ok' : ''} ${flash === k ? 'is-flash' : ''}`}
            onClick={() => press(k)}
            disabled={disabled || (k === 'ok' && !value)}
            aria-label={k === 'del' ? 'Xoá chữ số cuối' : k === 'ok' ? 'Trả lời' : k}
          >
            {k === 'del' ? '⌫' : k === 'ok' ? '✓' : k}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Dòng phản hồi đúng/sai dưới câu hỏi (đọc bằng trình đọc màn hình). */
export function Feedback({ state, right = 'Đúng rồi! Giỏi quá! 🎉', wrong = 'Chưa đúng rồi, em thử lại nhé! 💪', children }) {
  if (!state) return <p className="game-feedback" aria-live="polite" />;
  return (
    <p className={`game-feedback game-feedback--${state} ${state === 'right' ? 'feedback-pop' : 'feedback-shake'}`} aria-live="polite">
      {state === 'right' ? right : wrong} {children}
    </p>
  );
}
