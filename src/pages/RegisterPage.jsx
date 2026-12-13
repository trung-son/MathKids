import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell, { PasswordField, FormMessage, NotConfigured } from '../components/account/AuthShell.jsx';
import { authErrorMessage, validateEmail, validateNewPassword } from '../services/firebase/authErrors.js';
import { safeNext } from './LoginPage.jsx';
import { setPendingNickname } from '../services/accountStore.js';

/**
 * Đăng ký: CHỈ email + mật khẩu (+ biệt danh tuỳ chọn). Không hỏi tên thật, ngày sinh, số điện thoại, địa chỉ, trường học
 * hay ảnh. Biệt danh được lưu trong tiến độ của tài khoản (không gửi cho Firebase Auth).
 * Sau khi đăng ký: nếu máy có tiến độ khách → hộp thoại hỏi có đưa vào tài khoản không (GuestImportDialog).
 */
export default function RegisterPage() {
  const auth = useAuth();
  const location = useLocation();
  const next = safeNext(location.state?.from);
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Đăng ký xong → trang Chào mừng (chọn ảnh đại diện) trừ khi đang được dẫn tới một trang cụ thể
  if (auth.status === 'signed-in') return <Navigate to={location.state?.from ? next : '/chao-mung'} replace state={{ justRegistered: true }} />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const v = validateEmail(email) || validateNewPassword(password, confirm) || (agree ? null : 'Em nhờ bố mẹ (hoặc thầy cô) đọc và đánh dấu đồng ý với Điều khoản & Quyền riêng tư nhé.');
    if (v) { setError(v); return; }
    setBusy(true);
    setError('');
    try {
      // Biệt danh được đặt vào tài khoản mới khi tiến độ của tài khoản đã sẵn sàng (AccountEffects trong AppLayout)
      setPendingNickname(nickname);
      await auth.signUp(email, password);
    } catch (err) {
      setPendingNickname('');
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      icon="🌟"
      color="green"
      title="Tạo tài khoản"
      subtitle="Nhờ bố mẹ hoặc thầy cô giúp em tạo tài khoản nhé."
      foot={<p>Đã có tài khoản? <Link to="/dang-nhap" state={location.state}>Đăng nhập</Link></p>}
    >
      {!auth.configured ? <NotConfigured /> : (
        <form className="card stack" onSubmit={submit} noValidate aria-busy={busy}>
          <div className="field">
            <label htmlFor="reg-nickname">Tên hiển thị / biệt danh <span className="muted">(không bắt buộc)</span></label>
            <input id="reg-nickname" className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={30} autoComplete="nickname" placeholder="Ví dụ: Bạn Gấu" aria-describedby="reg-nickname-hint" />
            <span id="reg-nickname-hint" className="small muted">Không cần tên thật – một biệt danh vui là đủ.</span>
          </div>
          <div className="field">
            <label htmlFor="reg-email">Email (của bố mẹ hoặc thầy cô)</label>
            <input id="reg-email" className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} required />
          </div>
          <PasswordField id="reg-password" label="Mật khẩu" value={password} onChange={setPassword} autoComplete="new-password" hint="Ít nhất 6 ký tự. Không dùng lại mật khẩu của tài khoản khác." />
          <PasswordField id="reg-confirm" label="Nhập lại mật khẩu" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          <label className="consent">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required aria-describedby="consent-hint" />
            <span>Bố mẹ (hoặc thầy cô) đã đọc và đồng ý với <Link to="/dieu-khoan" target="_blank" rel="noopener">Điều khoản &amp; Quyền riêng tư</Link> của MathKids.</span>
          </label>
          <span id="consent-hint" className="sr-only">Bắt buộc để tạo tài khoản</span>
          <FormMessage error={error} />
          <button type="submit" className="btn btn--brand btn--lg btn--block" disabled={busy}>{busy ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}</button>
          <p className="small muted" style={{ margin: 0 }}>
            🔒 MathKids chỉ lưu email (để đăng nhập) và tiến độ học. Không hỏi tên thật, ngày sinh, số điện thoại, địa chỉ,
            trường học hay ảnh.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
