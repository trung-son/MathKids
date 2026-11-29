export default function ProgressBar({ value = 0, size, label = 'Tiến độ' }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`progress ${size === 'sm' ? 'progress--sm' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
    >
      <div className="progress__bar" style={{ width: `${v}%` }} />
    </div>
  );
}
