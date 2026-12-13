/**
 * KHỞI TẠO FIREBASE MỘT LẦN – tải theo nhu cầu (dynamic import) để trang của khách không phải tải thêm Firebase ngay lúc mở.
 *   loadAuth()      → { app, auth, mod }   (firebase/app + firebase/auth)
 *   loadFirestore() → { app, db, mod }     (firebase/firestore – chỉ tải khi đã đăng nhập)
 * Đăng nhập được giữ khi tải lại trang (getAuth dùng IndexedDB của trình duyệt – Firebase quản lý, MathKids không lưu
 * mật khẩu hay mã truy cập ở đâu cả).
 */
import { firebaseConfig, firebaseConfigured } from './config.js';

let appPromise = null;
let authPromise = null;
let fsPromise = null;

export class FirebaseNotConfiguredError extends Error {
  constructor() {
    super('Firebase chưa được cấu hình (thiếu biến môi trường VITE_FIREBASE_*)');
    this.code = 'not-configured';
  }
}

function loadApp() {
  if (!firebaseConfigured) return Promise.reject(new FirebaseNotConfiguredError());
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ initializeApp, getApps }) => getApps()[0] ?? initializeApp(firebaseConfig));
    appPromise.catch(() => { appPromise = null; });
  }
  return appPromise;
}

export function loadAuth() {
  if (!authPromise) {
    authPromise = Promise.all([loadApp(), import('firebase/auth')]).then(([app, mod]) => {
      const auth = mod.getAuth(app);
      auth.languageCode = 'vi'; // thư đặt lại mật khẩu / xác minh bằng tiếng Việt
      return { app, auth, mod };
    });
    authPromise.catch(() => { authPromise = null; });
  }
  return authPromise;
}

export function loadFirestore() {
  if (!fsPromise) {
    fsPromise = Promise.all([loadApp(), import('firebase/firestore')]).then(([app, mod]) => ({ app, db: mod.getFirestore(app), mod }));
    fsPromise.catch(() => { fsPromise = null; });
  }
  return fsPromise;
}

export { firebaseConfigured };
