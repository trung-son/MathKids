import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { MAIN_NAV, ACCOUNT_NAV, AI_NAV } from '../../data/navigation.js';
import { aiConfigured } from '../../services/aiTutor.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import Logo from './Logo.jsx';
import ErrorBoundary from '../ErrorBoundary.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { AccountChip, SyncNotice, GuestImportDialog, AccountEffects } from '../account/AccountWidgets.jsx';
import { RewardsWatcher } from '../rewards/RewardWidgets.jsx';
import { getAvatar } from '../../data/avatars.js';

function SideLink({ item }) {
  return (
    <NavLink to={item.to} end={item.end} className="nav__link" data-color={item.color} title={item.label}>
      <span className="nav__icon" aria-hidden="true">{item.icon}</span>
      <span className="nav__text">{item.label}</span>
    </NavLink>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const { state, completedCount, totalLessons, percent, saveFailed, progress } = useProgress();
  const name = state.profile.name.trim();
  const avatar = getAvatar(progress.profile?.avatar);

  // Cuộn lên đầu khi đổi trang
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Điều hướng chính">
        <Logo />
        <nav className="nav" aria-label="Mục chính">
          {MAIN_NAV.map((item) => <SideLink key={item.to} item={item} />)}
          {aiConfigured && <SideLink item={AI_NAV} />}
          <div className="nav__label">Tài khoản</div>
          {ACCOUNT_NAV.map((item) => <SideLink key={item.to} item={item} />)}
        </nav>
        <div className="sidebar__foot">
          <Link to="/ho-so" className="mini-progress card-link">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <span>Tiến độ học</span>
              <strong>{percent}%</strong>
            </div>
            <ProgressBar value={percent} size="sm" label="Tiến độ học tập" />
            <div className="muted" style={{ marginTop: 6 }}>{completedCount}/{totalLessons} bài đã học</div>
          </Link>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <Logo className="topbar__logo" />
          <div className="topbar__greet">
            Xin chào, <strong>{name || 'bạn nhỏ'}</strong> 👋
          </div>
          <div className="spacer" />
          <AccountChip />
          <Link to="/ho-so" className={`avatar ${avatar ? 'avatar--pic' : ''}`} data-color={avatar?.color} aria-label="Hồ sơ học tập" title="Hồ sơ học tập">
            {avatar ? <span aria-hidden="true">{avatar.icon}</span> : (name[0] || '🙂').toUpperCase()}
          </Link>
          <ThemeToggle />
          {/* Trợ lý AI trên điện thoại (thanh bên bị ẩn; thanh dưới giữ nguyên 6 mục): chỉ hiện khi vừa chỗ – 420–760 px,
              chữ lớn 440–760 px (styles/ai.css); 360 px thì thanh trên đã kín chỗ nên nút ẩn */}
          {aiConfigured && <Link to="/tro-ly-ai" className="icon-btn topbar__ai" aria-label="Trợ lý AI" title="Trợ lý AI">🤖</Link>}
          <Link to="/cai-dat" className="icon-btn" aria-label="Cài đặt" title="Cài đặt">⚙️</Link>
        </header>

        <main className="content" id="noi-dung">
          {saveFailed && (
            <div className="notice notice--error" role="alert" style={{ marginBottom: 16 }}>
              <span aria-hidden="true">⚠️</span>
              <p>Trình duyệt đang chặn bộ nhớ (LocalStorage) nên tiến độ học sẽ không được lưu lại.</p>
            </div>
          )}
          <SyncNotice />
          <ErrorBoundary key={pathname}>
            <div className="route-enter">
              <Outlet />
            </div>
          </ErrorBoundary>
        </main>
      </div>

      <GuestImportDialog />
      <AccountEffects />
      <RewardsWatcher />

      <nav className="bottom-nav" aria-label="Điều hướng nhanh">
        {MAIN_NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
