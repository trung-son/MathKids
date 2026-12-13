import { useState } from 'react';
import { useProgress } from '../context/ProgressContext.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useSession } from '../context/SessionContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

export default function SettingsPage() {
  const { state, setProfileName, setSetting, resetAll } = useProgress();
  const { theme, setTheme } = useTheme();
  const { kind } = useSession();
  const auth = useAuth();
  const isAccount = kind === 'account';
  const [name, setName] = useState(state.profile.name);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const saveName = (e) => {
    e.preventDefault();
    setProfileName(name.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <PageHeader icon="⚙️" color="blue" title="Cài đặt" subtitle="Tuỳ chỉnh MathKids cho phù hợp với em." />

      <div className="stack" style={{ maxWidth: 680 }}>
        <form className="card" onSubmit={saveName}>
          <h2>Tên của em</h2>
          <div className="field">
            <label htmlFor="name">Tên hiển thị</label>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <input id="name" className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Minh Anh" />
              <button type="submit" className="btn" disabled={name.trim() === state.profile.name}>Lưu</button>
            </div>
            <span className="small muted" aria-live="polite">{saved ? '✓ Đã lưu tên!' : isAccount ? 'Tên được lưu trong tài khoản và đồng bộ giữa các máy. Không cần tên thật – biệt danh là đủ.' : 'Tên chỉ được lưu trên máy này.'}</span>
          </div>
        </form>

        <section className="card">
          <h2>Hiển thị</h2>
          <label className="switch">
            <span><strong>Giao diện tối</strong><br /><span className="small muted">Nền tối dịu, đỡ chói mắt khi học buổi tối. Có thể đổi nhanh bằng nút mặt trời/mặt trăng ở góc trên.</span></span>
            <input type="checkbox" checked={theme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} />
          </label>
          <label className="switch">
            <span><strong>Chữ to hơn</strong><br /><span className="small muted">Dễ đọc hơn trên màn hình nhỏ.</span></span>
            <input type="checkbox" checked={state.settings.largeText} onChange={(e) => setSetting('largeText', e.target.checked)} />
          </label>
          <label className="switch">
            <span><strong>Giảm chuyển động</strong><br /><span className="small muted">Tắt các hiệu ứng chuyển động.</span></span>
            <input type="checkbox" checked={state.settings.reduceMotion} onChange={(e) => setSetting('reduceMotion', e.target.checked)} />
          </label>
        </section>

        <section className="card">
          <h2>Dữ liệu học tập</h2>
          {isAccount ? (
            <p className="small muted">
              Tiến độ được lưu trên máy này và đồng bộ với tài khoản {auth.user?.email ? <strong>{auth.user.email}</strong> : 'của em'}. Học trên máy khác:
              chỉ cần đăng nhập cùng tài khoản.
            </p>
          ) : (
            <p className="small muted">
              Tiến độ được lưu trong trình duyệt (LocalStorage) của máy này. Xoá dữ liệu trình duyệt cũng sẽ xoá tiến độ.
              {auth.configured && <> <Link to="/dang-nhap">Đăng nhập</Link> để lưu tiến độ lên tài khoản và học tiếp trên máy khác.</>}
            </p>
          )}
          {resetDone && <p className="small" role="status">✓ Đã xoá toàn bộ tiến độ.</p>}
          {!confirmReset ? (
            <button type="button" className="btn btn--ghost" onClick={() => { setConfirmReset(true); setResetDone(false); }}>
              🗑️ Xoá toàn bộ tiến độ
            </button>
          ) : (
            <div className="notice notice--error" role="alert">
              <div>
                <p>
                  <strong>Em chắc chắn chứ?</strong> Toàn bộ bài đã học, kết quả luyện tập và kiểm tra sẽ bị xoá.
                  {isAccount && ' Tiến độ của tài khoản sẽ bị xoá trên MỌI máy đăng nhập tài khoản này (kể cả trên máy chủ). Tiến độ khách trên máy này không bị ảnh hưởng.'}
                </p>
                <div className="row" style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(false)}>Huỷ</button>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => { resetAll(); setName(''); setConfirmReset(false); setResetDone(true); }}
                  >
                    Xoá hết
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
