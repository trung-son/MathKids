import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useAuth } from './AuthContext.jsx';
import { ProgressProvider } from './ProgressContext.jsx';
import { createAccountSession, createGuestSession } from '../services/accountSession.js';

/**
 * Chọn PHIÊN DỮ LIỆU theo trạng thái đăng nhập và tạo ProgressProvider tương ứng:
 *   – chưa đăng nhập → phiên khách (LocalStorage v2:guest, như trước GĐ 2);
 *   – đã đăng nhập   → phiên của tài khoản đó (bộ nhớ riêng trên máy + đồng bộ Firestore).
 * Đổi phiên → ProgressProvider được tạo lại (key khác) → không bao giờ còn dữ liệu của phiên trước trên màn hình.
 * useSync(): trạng thái đồng bộ cho giao diện (thanh trên cùng, trang Tài khoản).
 */
const SessionContext = createContext(null);

export function SessionProvider({ guestAdapter, children }) {
  const { status, user } = useAuth();
  const uid = (status === 'signed-in' || status === 'restoring') && user?.uid ? user.uid : null;
  const guest = useMemo(() => createGuestSession(guestAdapter), [guestAdapter]);
  const session = useMemo(() => (uid ? createAccountSession(uid, { guestAdapter }) : guest), [uid, guest, guestAdapter]);

  // Bắt đầu / dừng đồng bộ theo vòng đời phiên (StrictMode dev: dừng rồi chạy lại – được hỗ trợ)
  useEffect(() => {
    session.start();
    return () => session.stop();
  }, [session]);

  return (
    <SessionContext.Provider value={session}>
      <ProgressProvider key={session.key} adapter={session.adapter} session={session.kind === 'account' ? session : null}>
        {children}
      </ProgressProvider>
    </SessionContext.Provider>
  );
}

export function useSession() {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession phải dùng bên trong <SessionProvider>');
  return s;
}

/** Trạng thái đồng bộ hiện tại của phiên ({ state, lastSyncedAt, error, pending }). */
export function useSync() {
  const s = useSession();
  const status = useSyncExternalStore(s.subscribeStatus, s.getStatus, s.getStatus);
  return { kind: s.kind, uid: s.uid, status, syncNow: s.syncNow, flush: s.flush };
}
