/** Các trạng thái dùng chung: đang tải, trống, lỗi. */
export function LoadingState({ text = 'Đang tải…' }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}

export function EmptyState({ icon = '🔎', title, text, action }) {
  return (
    <div className="state">
      <div className="state__icon" aria-hidden="true">{icon}</div>
      {title && <h3>{title}</h3>}
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'Ôi, có lỗi xảy ra!', text, onRetry, action }) {
  return (
    <div className="state state--error" role="alert">
      <div className="state__icon" aria-hidden="true">😵</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      <div className="row" style={{ justifyContent: 'center' }}>
        {onRetry && <button type="button" className="btn" onClick={onRetry}>Thử lại</button>}
        {action}
      </div>
    </div>
  );
}
