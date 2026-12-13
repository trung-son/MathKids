import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSession, useSync } from '../context/SessionContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { FormMessage } from '../components/account/AuthShell.jsx';
import { GuestSummaryList, useGuestData } from '../components/account/AccountWidgets.jsx';
import { authErrorMessage, syncStatusText } from '../services/firebase/authErrors.js';
import { readGuestImport, writeGuestImport } from '../services/accountStore.js';
import { deleteAccount } from '../services/accountDeletion.js';
import { useToast } from '../context/ToastContext.jsx';
import { AvatarFace } from '../components/account/AvatarPicker.jsx';

const time = (t) => (t ? new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

/** Trang Tài khoản (cần đăng nhập): thông tin, đồng bộ, tiến độ khách trên máy, bảo mật, đăng xuất. */
export default function AccountPage() {
  const auth = useAuth();
  const session = useSession();
  const { status, syncNow, flush } = useSync();
  const { state, completedCount, totalLessons, importGuestProgress } = useProgress();
  const guest = useGuestData();
  const navigate = useNavigate();
  const location = useLocation();
  const [msg, setMsg] = useState({ error: '', success: '' });
  const [busy, setBusy] = useState('');
  const [pendingWarn, setPendingWarn] = useState(false);
  const [decision, setDecision] = useState(() => (session.uid ? readGuestImport(session.uid) : null));
  const [del, setDel] = useState({ open: false, password: '', sure: false, error: '', busy: false });
  const { notify } = useToast();
  const doDelete = async (e) => {
    e.preventDefault();
    if (!del.sure || !del.password || del.busy) return;
    setDel((d) => ({ ...d, busy: true, error: '' }));
    try {
      await deleteAccount({ password: del.password, stopSync: () => session.stop(), beforeDeleteUser: () => navigate('/', { replace: true }) });
      notify({ icon: '👋', title: 'Đã xoá tài khoản', text: 'Tài khoản và tiến độ trên máy chủ đã được xoá. Tiến độ khách trên máy này vẫn còn.', tone: 'brand', timeout: 8000 });
    } catch (err) {
      setDel((d) => ({ ...d, busy: false, error: authErrorMessage(err) }));
    }
  };
  const t = syncStatusText(status);
  const user = auth.user;

  const run = async (key, fn, success) => {
    setBusy(key);
    setMsg({ error: '', success: '' });
    try { await fn(); if (success) setMsg({ error: '', success }); } catch (e) { setMsg({ error: authErrorMessage(e), success: '' }); } finally { setBusy(''); }
  };

  const signOut = async (force = false) => {
    setBusy('signout');
    if (!force) {
      const r = await flush(8000);
      if (r.pending) { setPendingWarn(true); setBusy(''); return; }
    }
    try {
      // Rời trang Tài khoản TRƯỚC khi đăng xuất: nếu không, trang cần đăng nhập sẽ chuyển sang "Đăng nhập" ngay khi
      // trạng thái đổi (kiểm thử trình duyệt AU-O0 đã bắt được lỗi này).
      navigate('/', { replace: true });
      await auth.signOut();
    } catch (e) {
      setMsg({ error: authErrorMessage(e), success: '' });
      setBusy('');
    }
  };

  const importNow = () => {
    importGuestProgress(guest.progress);
    const d = { choice: 'imported', at: Date.now(), summary: guest.summary };
    writeGuestImport(session.uid, d);
    setDecision(d);
    setMsg({ error: '', success: 'Đã đưa tiến độ khách trên máy này vào tài khoản.' });
  };

  return (
    <div>
      <PageHeader icon="🔐" color="purple" title="Tài khoản" subtitle="Lưu tiến độ lên tài khoản để học tiếp trên mọi máy." />
      <div className="stack" style={{ maxWidth: 720 }}>
        {location.state?.justRegistered && (
          <div className="notice notice--ok" role="status"><span aria-hidden="true">🎉</span><p>Tạo tài khoản thành công! Từ giờ tiến độ của em được lưu lên tài khoản.</p></div>
        )}
        <FormMessage error={msg.error} success={msg.success} />

        <section className="card account-card">
          <h2>Thông tin</h2>
          <dl className="account-info">
            <dt>Ảnh</dt><dd><AvatarFace size={44} /> <Link to="/ho-so">Đổi ảnh</Link></dd>
            <dt>Email</dt><dd>{user?.email || 'Đang tải…'}</dd>
            {user?.createdAt && <><dt>Tham gia</dt><dd>{new Date(user.createdAt).toLocaleDateString('vi-VN')}</dd></>}
            <dt>Biệt danh</dt><dd>{state.profile.name || <span className="muted">Chưa đặt</span>} · <Link to="/cai-dat">Đổi</Link></dd>
            <dt>Tiến độ</dt><dd>{completedCount}/{totalLessons} bài đã học xong</dd>
          </dl>
        </section>

        <section className="card account-card" aria-labelledby="sync-title">
          <h2 id="sync-title">Đồng bộ</h2>
          <p className={`sync-line sync-line--${t.tone}`} role="status" aria-live="polite">
            <span aria-hidden="true">{t.icon}</span> {t.long}
            {status.state === 'synced' && status.lastSyncedAt ? ` (lúc ${time(status.lastSyncedAt)})` : ''}
          </p>
          <p className="small muted">
            Tiến độ luôn được lưu trên máy này trước, rồi tự đồng bộ lên tài khoản khi có mạng. Đăng nhập cùng tài khoản trên
            máy khác là học tiếp được đúng chỗ.
          </p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => syncNow()} disabled={status.state === 'syncing'}>
            🔄 Đồng bộ ngay
          </button>
        </section>

        {guest.summary?.meaningful && (
          <section className="card account-card" aria-labelledby="guest-title">
            <h2 id="guest-title">Tiến độ khách trên máy này</h2>
            <p>Trước khi đăng nhập, trên máy này có:</p>
            <GuestSummaryList summary={guest.summary} />
            {decision?.choice === 'imported' ? (
              <p className="small">✅ Đã đưa vào tài khoản lúc {time(decision.at)}. Tiến độ khách vẫn được giữ nguyên trên máy.</p>
            ) : (
              <>
                <p className="small muted">
                  {decision?.choice === 'kept-separate' ? 'Em đã chọn để riêng. ' : ''}
                  Đưa vào tài khoản sẽ cộng thêm tiến độ này vào tài khoản, không xoá gì của tài khoản.
                </p>
                <button type="button" className="btn btn--accent btn--sm" onClick={importNow}>Đưa vào tài khoản</button>
              </>
            )}
          </section>
        )}

        <section className="card account-card" aria-labelledby="security-title">
          <h2 id="security-title">Bảo mật</h2>
          <p>
            {user?.emailVerified ? '✅ Email đã được xác minh.' : '✉️ Email chưa được xác minh.'}
          </p>
          <div className="row">
            {!user?.emailVerified && (
              <button type="button" className="btn btn--ghost btn--sm" disabled={!!busy} onClick={() => run('verify', auth.sendVerification, 'Đã gửi thư xác minh. Em nhờ bố mẹ mở thư và bấm vào liên kết, rồi bấm "Kiểm tra lại".')}>
                Gửi thư xác minh
              </button>
            )}
            {!user?.emailVerified && (
              <button type="button" className="btn btn--ghost btn--sm" disabled={!!busy} onClick={() => run('refresh', auth.refreshUser)}>Kiểm tra lại</button>
            )}
            <button type="button" className="btn btn--ghost btn--sm" disabled={!!busy || !user?.email} onClick={() => run('reset', () => auth.sendPasswordReset(user.email), 'Đã gửi thư đổi mật khẩu tới email của tài khoản.')}>
              Đổi mật khẩu
            </button>
          </div>
          <p className="small muted">
            🔒 MathKids chỉ lưu email (để đăng nhập) và tiến độ học. Mỗi tài khoản chỉ đọc và ghi được dữ liệu của chính mình.
          </p>
        </section>

        <section className="card account-card" aria-labelledby="signout-title">
          <h2 id="signout-title">Đăng xuất</h2>
          <p className="small muted">Đăng xuất xong, máy này trở về chế độ khách. Tiến độ của tài khoản không bị mất.</p>
          {pendingWarn ? (
            <div className="notice" role="alert">
              <div>
                <p><strong>Còn thay đổi chưa lưu lên tài khoản</strong> (có thể do mất mạng). Nếu đăng xuất bây giờ, các thay đổi vẫn
                  được giữ trên máy này và sẽ tự đồng bộ khi em đăng nhập lại trên máy này.</p>
                <div className="row" style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPendingWarn(false)}>Ở lại</button>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => signOut(true)}>Vẫn đăng xuất</button>
                </div>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn--ghost" disabled={busy === 'signout'} onClick={() => signOut(false)}>
              {busy === 'signout' ? 'Đang lưu và đăng xuất…' : '🚪 Đăng xuất'}
            </button>
          )}
        </section>

        <section className="card account-card account-danger" aria-labelledby="delete-title">
          <h2 id="delete-title">Xoá tài khoản</h2>
          <p className="small muted">
            Xoá hẳn tài khoản, toàn bộ tiến độ trên máy chủ và bản của tài khoản trên máy này. Không thể hoàn tác.
            Tiến độ khách trên máy này không bị ảnh hưởng.
          </p>
          {!del.open ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDel((d) => ({ ...d, open: true }))}>🗑️ Tôi muốn xoá tài khoản…</button>
          ) : (
            <form className="stack" onSubmit={doDelete} noValidate aria-busy={del.busy}>
              <div className="field">
                <label htmlFor="del-password">Nhập mật khẩu để xác nhận (dành cho bố mẹ)</label>
                <input id="del-password" className="input" type="password" autoComplete="current-password" value={del.password} onChange={(e) => setDel((d) => ({ ...d, password: e.target.value }))} />
              </div>
              <label className="consent">
                <input type="checkbox" checked={del.sure} onChange={(e) => setDel((d) => ({ ...d, sure: e.target.checked }))} />
                <span>Tôi hiểu: tài khoản và toàn bộ tiến độ của tài khoản sẽ bị xoá vĩnh viễn.</span>
              </label>
              <FormMessage error={del.error} />
              <div className="row">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDel({ open: false, password: '', sure: false, error: '', busy: false })}>Huỷ</button>
                <button type="submit" className="btn btn--danger btn--sm" disabled={!del.sure || !del.password || del.busy}>{del.busy ? 'Đang xoá…' : 'Xoá vĩnh viễn'}</button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
