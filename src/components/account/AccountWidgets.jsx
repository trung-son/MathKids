import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSession, useSync } from '../../context/SessionContext.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useModalFocus } from '../../hooks/useModalFocus.js';
import { syncStatusText } from '../../services/firebase/authErrors.js';
import { guestSummary } from '../../domain/sync.js';
import { LESSON_ORDER } from '../../services/lessonSpecs.js';
import { readGuestImport, writeGuestImport, takePendingNickname } from '../../services/accountStore.js';
import { LoadingState } from '../ui/StateView.jsx';
import AuthShell, { NotConfigured } from './AuthShell.jsx';

/** Nút trên thanh đầu trang: khách → "Đăng nhập"; tài khoản → trạng thái đồng bộ (bấm để mở trang Tài khoản). */
export function AccountChip() {
  const auth = useAuth();
  const { kind, status } = useSync();
  if (kind !== 'account') {
    if (!auth.configured) return null;
    return (
      <>
        <Link to="/dang-nhap" className="account-chip account-chip--guest" title="Đăng nhập để lưu tiến độ lên tài khoản">
          <span aria-hidden="true">🔑</span>
          <span className="account-chip__text">Đăng nhập</span>
        </Link>
        <Link to="/dang-ky" className="btn btn--brand btn--sm account-register" title="Tạo tài khoản miễn phí">✨ Đăng ký</Link>
      </>
    );
  }
  const t = syncStatusText(status);
  return (
    <Link to="/tai-khoan" className={`account-chip account-chip--${t.tone}`} title={t.long} aria-label={`Tài khoản: ${t.long}`}>
      <span aria-hidden="true" className={status.state === 'syncing' ? 'account-chip__spin' : undefined}>{t.icon}</span>
      <span className="account-chip__text" aria-live="polite">{t.short}</span>
    </Link>
  );
}

/** Thông báo mất kết nối / lỗi đồng bộ ở đầu nội dung (chỉ khi đã đăng nhập). */
export function SyncNotice() {
  const { kind, status } = useSync();
  if (kind !== 'account' || (status.state !== 'offline' && status.state !== 'error' && status.state !== 'blocked')) return null;
  const t = syncStatusText(status);
  return (
    <div className={`notice ${t.tone === 'error' ? 'notice--error' : ''} sync-notice`} role="status">
      <span aria-hidden="true">{t.icon}</span>
      <p>{t.long} <Link to="/tai-khoan">Xem chi tiết</Link></p>
    </div>
  );
}

/** Trang cần đăng nhập: chưa đăng nhập → chuyển tới Đăng nhập (đăng nhập xong quay lại đúng trang). */
export function RequireAuth({ children }) {
  const auth = useAuth();
  const location = useLocation();
  if (!auth.configured) return <AuthShell icon="🔐" title="Tài khoản"><NotConfigured /></AuthShell>;
  if (auth.status === 'checking') return <LoadingState text="Đang kiểm tra đăng nhập…" />;
  if (!auth.isSignedIn) return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />;
  return children;
}

/** Tóm tắt tiến độ khách trên máy này (đọc, KHÔNG ghi). */
export function useGuestData() {
  const session = useSession();
  const [version, setVersion] = useState(0);
  const data = useMemo(() => {
    void version;
    const ga = session.guestAdapter;
    if (!ga) return null;
    let p = ga.read ? ga.read() : null;
    if (!p) { try { p = ga.load().progress; } catch { p = null; } }
    return p ? { progress: p, summary: guestSummary(p, LESSON_ORDER) } : null;
  }, [session, version]);
  return { ...data, refresh: () => setVersion((v) => v + 1) };
}

export function GuestSummaryList({ summary }) {
  if (!summary) return null;
  const items = [
    summary.completedLessons > 0 && `${summary.completedLessons} bài đã học xong`,
    summary.inProgressLessons > 0 && `${summary.inProgressLessons} bài đang học dở`,
    summary.answeredQuestions > 0 && `${summary.answeredQuestions} câu đã trả lời`,
    summary.practiceSessions > 0 && `${summary.practiceSessions} lượt luyện tập`,
    summary.tests > 0 && `${summary.tests} bài kiểm tra`,
  ].filter(Boolean);
  return <ul className="guest-summary">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
}

const LATER_KEY = (uid) => `mathkids:guest-import-later:${uid}`;

/**
 * Hỏi một lần sau khi đăng nhập / đăng ký: máy có tiến độ KHÁCH → có đưa vào tài khoản không?
 * Không bao giờ tự nhập. "Để riêng" → giữ tiến độ khách trên máy (đăng xuất là thấy lại), có thể nhập sau ở trang Tài khoản.
 * Esc / bấm ra ngoài → "Để sau" (hỏi lại lần mở website sau).
 */
export function GuestImportDialog() {
  const session = useSession();
  const { importGuestProgress } = useProgress();
  const guest = useGuestData();
  const [closed, setClosed] = useState(() => {
    if (session.kind !== 'account') return true;
    try { return !!window.sessionStorage.getItem(LATER_KEY(session.uid)); } catch { return false; }
  });
  const [done, setDone] = useState(null);
  const decided = session.kind === 'account' ? readGuestImport(session.uid) : null;
  const open = session.kind === 'account' && !closed && !decided && !!guest.summary?.meaningful;
  const boxRef = useRef(null);
  const later = () => {
    try { window.sessionStorage.setItem(LATER_KEY(session.uid), '1'); } catch { /* bỏ qua */ }
    setClosed(true);
  };
  useModalFocus(open, boxRef, later);

  if (done) {
    return (
      <div className="toast" role="status" aria-live="polite">
        <span aria-hidden="true">{done === 'imported' ? '✅' : '👌'}</span>
        <p>{done === 'imported' ? 'Đã đưa tiến độ trên máy này vào tài khoản. Tiến độ sẽ được đồng bộ sang các máy khác.' : 'Tiến độ khách vẫn được giữ riêng trên máy này.'}</p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDone(null)}>Đóng</button>
      </div>
    );
  }
  if (!open) return null;

  const choose = (choice) => {
    if (choice === 'imported') importGuestProgress(guest.progress);
    writeGuestImport(session.uid, { choice, at: Date.now(), summary: guest.summary });
    setClosed(true);
    setDone(choice);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="guest-import-title" aria-describedby="guest-import-desc" onClick={later}>
      <div className="modal__box card" ref={boxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        {/* Tiêu điểm ở tiêu đề (không ở nút): Enter không tự chọn – em phải chọn rõ một nút */}
        <h2 id="guest-import-title" tabIndex={-1} data-autofocus>Đưa tiến độ trên máy này vào tài khoản?</h2>
        <div id="guest-import-desc">
          <p>Trước khi đăng nhập, em đã học trên máy này:</p>
          <GuestSummaryList summary={guest.summary} />
          <p className="small muted">
            Đưa vào tài khoản: tiến độ được cộng thêm vào tài khoản (không xoá gì của tài khoản) và đồng bộ sang các máy khác.
            Để riêng: tiến độ vẫn nằm trên máy này, em có thể đưa vào sau ở trang Tài khoản.
          </p>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn--ghost" onClick={() => choose('kept-separate')}>Để riêng</button>
          <button type="button" className="btn btn--accent" onClick={() => choose('imported')}>Đưa vào tài khoản</button>
        </div>
      </div>
    </div>
  );
}

/** Việc nền khi đã đăng nhập: đặt biệt danh vừa nhập lúc đăng ký (nếu tài khoản chưa có tên). */
export function AccountEffects() {
  const session = useSession();
  const { state, setProfileName } = useProgress();
  const applied = useRef(false);
  useEffect(() => {
    if (session.kind !== 'account' || applied.current) return;
    applied.current = true;
    const name = takePendingNickname();
    if (name && !state.profile.name.trim()) setProfileName(name);
  }, [session.kind, state.profile.name, setProfileName]);
  return null;
}
