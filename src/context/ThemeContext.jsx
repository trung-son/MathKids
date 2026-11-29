import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Giao diện sáng / tối.
 * – Lựa chọn của người dùng lưu ở khoá riêng `mathkids:theme` ('light' | 'dark'), KHÔNG dùng chung khoá tiến độ học
 *   (`mathkids:progress:v1`) nên không ảnh hưởng tiến độ, huy hiệu, lịch sử kiểm tra.
 * – Chưa từng chọn: theo chế độ của hệ điều hành (prefers-color-scheme); không nhận diện được → sáng.
 * – Thuộc tính `data-theme` trên <html> được đặt sẵn bởi đoạn script trong index.html trước khi React chạy
 *   (tránh nháy giao diện sáng khi tải trang ở chế độ tối); context chỉ đọc lại và cập nhật khi người dùng đổi.
 */
export const THEME_KEY = 'mathkids:theme';
const ThemeContext = createContext(null);

function storedTheme() {
  try {
    const t = window.localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}
function systemTheme() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}
/** Gắn giao diện lên <html>: data-theme, màu nền tức thời, màu thanh trình duyệt. */
export function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  root.style.backgroundColor = theme === 'dark' ? '#141a29' : '#f5f8ff';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#141a29' : '#4F80FF');
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const t = document.documentElement.getAttribute('data-theme');
    return t === 'dark' || t === 'light' ? t : storedTheme() || systemTheme();
  });

  useEffect(() => { applyTheme(theme); }, [theme]);

  // Chưa từng chọn: đi theo hệ điều hành khi hệ điều hành đổi chế độ
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => { if (!storedTheme()) setThemeState(e.matches ? 'dark' : 'light'); };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Đồng bộ giữa các tab đang mở
  useEffect(() => {
    const onStorage = (e) => { if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) setThemeState(e.newValue); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = useCallback((t) => {
    if (t !== 'light' && t !== 'dark') return;
    const root = document.documentElement;
    root.classList.add('theme-switching'); // chuyển màu nhẹ trong 300 ms
    window.setTimeout(() => root.classList.remove('theme-switching'), 300);
    try { window.localStorage.setItem(THEME_KEY, t); } catch { /* bộ nhớ bị chặn: vẫn đổi trong phiên này */ }
    setThemeState(t);
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme phải dùng bên trong ThemeProvider');
  return ctx;
}
