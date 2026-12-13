import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadAuth, firebaseConfigured } from '../services/firebase/client.js';
import { readAuthHint, writeAuthHint, AUTH_HINT_KEY } from '../services/accountStore.js';

/**
 * ĐĂNG NHẬP (Firebase Authentication – email + mật khẩu).
 *
 * status:
 *   'unavailable' – website chưa có cấu hình Firebase → chỉ dùng chế độ khách
 *   'checking'    – đang kiểm tra (chưa từng đăng nhập trên máy này) → hiển thị như khách
 *   'restoring'   – máy này lần trước đã đăng nhập (gợi ý mathkids:auth:uid) → hiện ngay tiến độ trên máy của tài khoản đó
 *                   trong lúc Firebase xác nhận; Firebase báo đã đăng xuất → chuyển về khách
 *   'signed-in' | 'signed-out'
 * Đăng nhập được Firebase giữ khi tải lại trang (IndexedDB). MathKids không lưu mật khẩu, mã truy cập hay email ở đâu cả;
 * gợi ý trên máy chỉ là mã tài khoản (uid).
 * Không thu thập thêm thông tin cá nhân: chỉ email + mật khẩu (tên hiển thị là biệt danh, lưu trong tiến độ).
 */
const AuthContext = createContext(null);

const pickUser = (u) => (u ? { uid: u.uid, email: u.email || '', emailVerified: !!u.emailVerified, createdAt: u.metadata?.creationTime ? Date.parse(u.metadata.creationTime) : null } : null);

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => {
    if (!firebaseConfigured) return { status: 'unavailable', user: null };
    const hint = readAuthHint();
    return hint ? { status: 'restoring', user: { uid: hint, email: '', emailVerified: false } } : { status: 'checking', user: null };
  });

  useEffect(() => {
    if (!firebaseConfigured) return undefined;
    let unsub = null;
    let cancelled = false;
    const start = () => {
      loadAuth().then(({ auth, mod }) => {
        if (cancelled) return;
        unsub = mod.onAuthStateChanged(auth, (u) => {
          writeAuthHint(u ? u.uid : null);
          setState(u ? { status: 'signed-in', user: pickUser(u) } : { status: 'signed-out', user: null });
        });
      }).catch(() => {
        // Không tải được Firebase (mất mạng lúc mở trang…): giữ tài khoản đã biết trên máy, không thì là khách
        if (!cancelled) setState((s) => (s.status === 'restoring' ? s : { status: 'signed-out', user: null, loadError: true }));
      });
    };
    // Có gợi ý đăng nhập → tải ngay; không có → tải khi trình duyệt rảnh (không làm chậm trang của khách)
    let idle = null;
    if (readAuthHint()) start();
    else if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 2500 });
    else idle = window.setTimeout(start, 1200);
    // Tab khác đăng nhập / đăng xuất → kiểm tra lại
    const onStorage = (e) => { if (e.key === AUTH_HINT_KEY && !unsub) start(); };
    window.addEventListener('storage', onStorage);
    return () => {
      cancelled = true;
      unsub?.();
      window.removeEventListener('storage', onStorage);
      if (idle != null) { if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle); window.clearTimeout(idle); }
    };
  }, []);

  const withAuth = useCallback(async (fn) => {
    const { auth, mod } = await loadAuth();
    return fn(auth, mod);
  }, []);

  const value = useMemo(() => ({
    ...state,
    configured: firebaseConfigured,
    isSignedIn: state.status === 'signed-in' || state.status === 'restoring',
    /** Đăng ký: chỉ email + mật khẩu. Tên hiển thị (biệt danh) được lưu trong tiến độ của tài khoản, không gửi cho Auth. */
    signUp: (email, password) => withAuth((auth, mod) => mod.createUserWithEmailAndPassword(auth, email.trim(), password)).then((c) => pickUser(c.user)),
    signIn: (email, password) => withAuth((auth, mod) => mod.signInWithEmailAndPassword(auth, email.trim(), password)).then((c) => pickUser(c.user)),
    signOut: () => withAuth((auth, mod) => mod.signOut(auth)).then(() => { writeAuthHint(null); }),
    /** Thư đặt lại mật khẩu (trang đặt lại do Firebase cung cấp – không cần cấu hình tên miền). */
    sendPasswordReset: (email) => withAuth((auth, mod) => mod.sendPasswordResetEmail(auth, email.trim())),
    sendVerification: () => withAuth((auth, mod) => (auth.currentUser ? mod.sendEmailVerification(auth.currentUser) : Promise.reject(Object.assign(new Error('signed-out'), { code: 'auth/user-token-expired' })))),
    /** Tải lại thông tin tài khoản (vd. sau khi bấm liên kết xác minh email). */
    refreshUser: () => withAuth(async (auth) => {
      if (!auth.currentUser) return null;
      await auth.currentUser.reload();
      const u = pickUser(auth.currentUser);
      setState({ status: 'signed-in', user: u });
      return u;
    }),
  }), [state, withAuth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải dùng bên trong <AuthProvider>');
  return ctx;
}
