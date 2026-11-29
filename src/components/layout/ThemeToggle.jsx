import { useTheme } from '../../context/ThemeContext.jsx';

/** Nút chuyển giao diện sáng / tối (biểu tượng mặt trời – mặt trăng). */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const label = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  return (
    <button type="button" className="icon-btn theme-toggle" onClick={toggle} aria-label={label} title={label} aria-pressed={dark}>
      {dark ? (
        // Đang tối → hiện mặt trời (bấm để sang sáng)
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="#FFC93C" stroke="#f29d1f" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.2" x2="12" y2="5" stroke="#FFC93C" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />
          ))}
        </svg>
      ) : (
        // Đang sáng → hiện mặt trăng (bấm để sang tối)
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" fill="#5b6bb5" stroke="#3a4a94" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="17.5" cy="5.5" r="1" fill="#f5b927" />
        </svg>
      )}
    </button>
  );
}
