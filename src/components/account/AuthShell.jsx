import { useState } from 'react';
import PageHeader from '../ui/PageHeader.jsx';

/** Khung chung của trang Đăng nhập / Đăng ký / Quên mật khẩu (cùng phong cách thẻ của MathKids). */
export default function AuthShell({ icon, color = 'purple', title, subtitle, children, foot }) {
  return (
    <div className="auth">
      <PageHeader icon={icon} color={color} title={title} subtitle={subtitle} />
      <div className="auth__body stack">
        {children}
        {foot && <div className="auth__foot">{foot}</div>}
      </div>
    </div>
  );
}

/** Ô mật khẩu có nút Hiện / Ẩn (trẻ nhỏ hay gõ nhầm – cho xem lại mật khẩu vừa gõ). */
export function PasswordField({ id, label, value, onChange, autoComplete, hint, invalid }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="auth__pw">
        <input
          id={id}
          className="input"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          maxLength={128}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
          required
        />
        <button type="button" className="btn btn--ghost btn--sm auth__pw-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-controls={id}>
          {show ? 'Ẩn' : 'Hiện'}
        </button>
      </div>
      {hint && <span id={`${id}-hint`} className="small muted">{hint}</span>}
    </div>
  );
}

/** Thông báo lỗi / thành công của form (đọc to bằng trình đọc màn hình). */
export function FormMessage({ error, success }) {
  if (error) {
    return (
      <div className="notice notice--error" role="alert">
        <span aria-hidden="true">⚠️</span>
        <p>{error}</p>
      </div>
    );
  }
  if (success) {
    return (
      <div className="notice notice--ok" role="status">
        <span aria-hidden="true">✅</span>
        <p>{success}</p>
      </div>
    );
  }
  return null;
}

/** Website chưa cấu hình Firebase. */
export function NotConfigured() {
  return (
    <div className="notice notice--info" role="status">
      <span aria-hidden="true">ℹ️</span>
      <p>Chức năng tài khoản chưa được cài đặt trên website này. Em vẫn học bình thường được, tiến độ được lưu trên máy này.</p>
    </div>
  );
}
