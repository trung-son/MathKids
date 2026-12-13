import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell, { FormMessage, NotConfigured } from '../components/account/AuthShell.jsx';
import { authErrorMessage, validateEmail } from '../services/firebase/authErrors.js';

/**
 * Quên mật khẩu: Firebase gửi thư có liên kết đặt lại mật khẩu (trang đặt lại do Firebase cung cấp).
 * Luôn báo cùng một câu (có hay không có tài khoản) – không để lộ email nào đã đăng ký.
 */
export default function ForgotPasswordPage() {
  const auth = useAuth();
  const [email, setEmail] = useState(auth.user?.email || '');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const v = validateEmail(email);
    if (v) { setError(v); return; }
    setBusy(true);
    setError('');
    try {
      await auth.sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      if (err?.code === 'auth/user-not-found') setSent(true); // không tiết lộ email chưa đăng ký
      else setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      icon="📮"
      color="orange"
      title="Quên mật khẩu"
      subtitle="Nhập email của tài khoản, MathKids sẽ gửi thư giúp em đặt mật khẩu mới."
      foot={<p><Link to="/dang-nhap">← Quay lại Đăng nhập</Link></p>}
    >
      {!auth.configured ? <NotConfigured /> : (
        <form className="card stack" onSubmit={submit} noValidate aria-busy={busy}>
          <div className="field">
            <label htmlFor="reset-email">Email</label>
            <input id="reset-email" className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setSent(false); }} maxLength={254} required />
          </div>
          <FormMessage
            error={error}
            success={sent ? 'Nếu email này có tài khoản MathKids, thư đặt lại mật khẩu đã được gửi. Em nhờ bố mẹ mở hộp thư (xem cả mục Thư rác) và bấm vào liên kết trong thư nhé.' : ''}
          />
          <button type="submit" className="btn btn--lg btn--block" disabled={busy}>{busy ? 'Đang gửi…' : sent ? 'Gửi lại thư' : 'Gửi thư đặt lại mật khẩu'}</button>
        </form>
      )}
    </AuthShell>
  );
}
