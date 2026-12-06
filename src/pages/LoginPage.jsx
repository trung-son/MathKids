import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell, { PasswordField, FormMessage, NotConfigured } from '../components/account/AuthShell.jsx';
import { authErrorMessage, validateEmail } from '../services/firebase/authErrors.js';

/** Trang chỉ đi tiếp tới đường dẫn nội bộ (không cho chuyển hướng ra trang khác). */
export const safeNext = (x) => (typeof x === 'string' && x.startsWith('/') && !x.startsWith('//') ? x : '/tai-khoan');

export default function LoginPage() {
  const auth = useAuth();
  const location = useLocation();
  const next = safeNext(location.state?.from);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (auth.status === 'signed-in') return <Navigate to={next} replace state={{ justSignedIn: true }} />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const v = validateEmail(email) || (password ? null : authErrorMessage('auth/missing-password'));
    if (v) { setError(v); return; }
    setBusy(true);
    setError('');
    try {
      await auth.signIn(email, password);
      // chuyển trang khi trạng thái đăng nhập đã cập nhật (Navigate ở trên)
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      icon="🔑"
      title="Đăng nhập"
      subtitle="Đăng nhập để lưu tiến độ lên tài khoản và học tiếp trên máy khác."
      foot={(
        <>
          <p>Chưa có tài khoản? <Link to="/dang-ky" state={location.state}>Đăng ký</Link></p>
          <p className="small muted">Không đăng nhập em vẫn học bình thường, tiến độ được lưu trên máy này.</p>
        </>
      )}
    >
      {!auth.configured ? <NotConfigured /> : (
        <form className="card stack" onSubmit={submit} noValidate aria-busy={busy}>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input id="login-email" className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} required />
          </div>
          <PasswordField id="login-password" label="Mật khẩu" value={password} onChange={setPassword} autoComplete="current-password" />
          <FormMessage error={error} />
          <button type="submit" className="btn btn--lg btn--block" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
          <p className="small" style={{ margin: 0, textAlign: 'center' }}><Link to="/quen-mat-khau">Quên mật khẩu?</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
