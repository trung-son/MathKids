/**
 * CẤU HÌNH FIREBASE (Web) – đọc từ biến môi trường Vite, KHÔNG viết thẳng vào mã nguồn (CLAUDE.md: không đưa key vào repo).
 *
 *   Máy cá nhân : file .env.local ở thư mục gốc (đã bị .gitignore chặn) – xem mẫu .env.example
 *   GitHub Pages: Settings → Secrets and variables → Actions → Variables (deploy.yml truyền vào lúc build)
 *
 * Cấu hình Web của Firebase không phải mật khẩu (nó nằm trong mã chạy trên trình duyệt); dữ liệu được bảo vệ bằng
 * Firebase Auth + Firestore Security Rules. Thiếu cấu hình → website vẫn chạy bình thường ở chế độ khách, trang tài khoản
 * báo "chưa cấu hình".
 * Không dùng Firebase Analytics (measurementId) – hạn chế thu thập dữ liệu của học sinh.
 */
const env = import.meta.env || {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId);
