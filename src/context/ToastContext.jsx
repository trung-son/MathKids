import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

/**
 * THÔNG BÁO NỔI (toast) + PHÁO GIẤY dùng chung (GĐ 3).
 *   const { notify, celebrate } = useToast();
 *   notify({ icon: '🏅', title: 'Huy hiệu mới!', text: 'Khởi đầu tốt', tone: 'reward' });
 *   celebrate();  // pháo giấy 2–3 giây (tự tắt khi bật "Giảm chuyển động")
 * Thông báo được đọc bằng trình đọc màn hình (role="status", aria-live="polite"); tự ẩn sau vài giây, có nút đóng.
 * Hàng chờ: cùng lúc chỉ hiện tối đa 3 thông báo (điện thoại: 2) để không che nội dung (vd. màn kết quả trò chơi);
 * thông báo sau chờ tới lượt, thời gian tự ẩn chỉ bắt đầu khi đã hiện → không mất thông báo nào.
 */
const ToastContext = createContext(null);
const COLORS = ['#ff8a1f', '#ffb547', '#4f80ff', '#52c99a', '#8b6cf6', '#f06ba8', '#22b5c9'];
const NARROW = '(max-width: 760px)';
const MAX_QUEUE = 8; // giữ tối đa 8 thông báo (kể cả đang chờ); quá thì bỏ cái cũ nhất
let seq = 0;

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() => !!globalThis.window?.matchMedia?.(NARROW).matches);
  useEffect(() => {
    const m = globalThis.window?.matchMedia?.(NARROW);
    if (!m) return undefined;
    const on = () => setNarrow(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return narrow;
}

function Confetti({ burst }) {
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.5}s`,
    dur: `${2 + Math.random() * 1.4}s`,
    dx: `${(Math.random() - 0.5) * 240}px`,
    rot: `${(Math.random() - 0.5) * 1080}deg`,
    color: COLORS[i % COLORS.length],
    w: 6 + Math.round(Math.random() * 6),
  })), [burst]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} style={{ left: p.left, width: p.w, background: p.color, '--delay': p.delay, '--dur-fall': p.dur, '--dx': p.dx, '--rot': p.rot }} />
      ))}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [burst, setBurst] = useState(0);
  const timers = useRef(new Map());
  const burstTimer = useRef(null);
  const maxVisible = useNarrowScreen() ? 2 : 3;

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const t = timers.current.get(id);
    if (t) { clearTimeout(t); timers.current.delete(id); }
  }, []);

  const notify = useCallback((toast) => {
    const id = ++seq;
    setToasts((list) => [...list, { id, tone: 'brand', ...toast }].slice(-MAX_QUEUE));
    return id;
  }, []);

  // Chỉ những thông báo đang HIỆN mới đếm giờ tự ẩn; thông báo đang chờ bắt đầu đếm khi tới lượt.
  const visible = toasts.slice(0, maxVisible);
  const visibleKey = visible.map((t) => t.id).join(',');
  useEffect(() => {
    for (const t of visible) {
      if (!timers.current.has(t.id)) timers.current.set(t.id, setTimeout(() => dismiss(t.id), t.timeout ?? 5000));
    }
  }, [visibleKey, dismiss]); // eslint-disable-line react-hooks/exhaustive-deps

  const celebrate = useCallback(() => {
    setBurst((b) => b + 1);
    clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => setBurst(0), 3600);
  }, []);

  const value = useMemo(() => ({ notify, dismiss, celebrate }), [notify, dismiss, celebrate]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {visible.map((t) => (
          <div key={t.id} className={`toast-item toast-item--${t.tone}`}>
            {t.icon && <span className="toast-item__icon" aria-hidden="true">{t.icon}</span>}
            <div className="toast-item__body">
              <strong>{t.title}</strong>
              {t.text && <p>{t.text}</p>}
            </div>
            <button type="button" className="toast-item__close" onClick={() => dismiss(t.id)} aria-label="Đóng thông báo">×</button>
          </div>
        ))}
      </div>
      {burst > 0 && <Confetti burst={burst} />}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext) || { notify: () => 0, dismiss: () => {}, celebrate: () => {} };
}
