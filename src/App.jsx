import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import PageSkeleton from './components/ui/PageSkeleton.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SessionProvider } from './context/SessionContext.jsx';
import { AiProvider } from './context/AiContext.jsx';
import { STORAGE_KEY, createLocalAdapter } from './services/storage.js';
import { LESSON_SPECS, ADDED_QUESTION_IDS } from './services/lessonSpecs.js';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import HomePage from './pages/HomePage.jsx';
import KnowledgePage from './pages/KnowledgePage.jsx';
import LessonPage from './pages/LessonPage.jsx';
import ExercisesPage from './pages/ExercisesPage.jsx';
import PracticeSessionPage from './pages/PracticeSessionPage.jsx';
import TestsPage from './pages/TestsPage.jsx';
import TestSessionPage from './pages/TestSessionPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { RequireAuth } from './components/account/AccountWidgets.jsx';

// GĐ 3: trang ít dùng / nặng được tải khi mở (lazy) – trang chủ, kiến thức, bài học, bài tập, kiểm tra tải ngay.
const TestResultPage = lazy(() => import('./pages/TestResultPage.jsx'));
const GameDetailPage = lazy(() => import('./pages/GameDetailPage.jsx'));
const SgkPage = lazy(() => import('./pages/SgkPage.jsx'));
const SgkViewerPage = lazy(() => import('./pages/SgkViewerPage.jsx'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const WelcomePage = lazy(() => import('./pages/WelcomePage.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const AiHubPage = lazy(() => import('./pages/AiHubPage.jsx'));
const L = (el) => <Suspense fallback={<PageSkeleton />}>{el}</Suspense>;

/**
 * Tiến độ của khách: LocalAdapter (LocalStorage, khoá v2:guest) – tạo MỘT lần khi tải module, như trước đây.
 * storageKey: khoá ProgressProvider theo dõi để đồng bộ giữa các tab.
 * GĐ 2: SessionProvider chọn phiên khách (adapter này) hoặc phiên tài khoản (bộ nhớ riêng của tài khoản + đồng bộ Firestore)
 * theo trạng thái đăng nhập (AuthProvider – Firebase Authentication).
 * Trợ lý AI: AiProvider nằm BÊN TRONG phiên (con của ProgressProvider có key theo phiên) → đổi tài khoản / đăng xuất thì
 * hội thoại (chỉ trong bộ nhớ) bị xoá và yêu cầu đang chạy bị huỷ.
 */
const guestAdapter = {
  ...createLocalAdapter({ specs: LESSON_SPECS, addedIds: ADDED_QUESTION_IDS }),
  storageKey: STORAGE_KEY,
};

/** Tạo phiên mới khi tham số trên URL thay đổi (reset trạng thái làm bài). */
function Keyed({ children }) {
  const { search, pathname } = useLocation();
  return <div key={pathname + search}>{children}</div>;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
      <ToastProvider>
      <AuthProvider>
      <SessionProvider guestAdapter={guestAdapter}>
      <AiProvider>
        <ErrorBoundary>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="kien-thuc" element={<KnowledgePage />} />
              <Route path="kien-thuc/:lessonId" element={<LessonPage />} />
              <Route path="bai-tap" element={<ExercisesPage />} />
              <Route path="bai-tap/luyen-tap" element={<Keyed><PracticeSessionPage /></Keyed>} />
              <Route path="kiem-tra" element={<TestsPage />} />
              <Route path="kiem-tra/lam-bai" element={<Keyed><TestSessionPage /></Keyed>} />
              <Route path="kiem-tra/ket-qua/:resultId" element={L(<TestResultPage />)} />
              <Route path="tro-choi" element={<GamesPage />} />
              <Route path="tro-choi/:gameId" element={L(<GameDetailPage />)} />
              <Route path="thanh-tich" element={L(<AchievementsPage />)} />
              <Route path="sgk" element={L(<SgkPage />)} />
              <Route path="sgk/:lessonId" element={L(<SgkViewerPage />)} />
              <Route path="tro-ly-ai" element={L(<AiHubPage />)} />
              <Route path="ho-so" element={<ProfilePage />} />
              <Route path="cai-dat" element={<SettingsPage />} />
              <Route path="dang-nhap" element={L(<LoginPage />)} />
              <Route path="dang-ky" element={L(<RegisterPage />)} />
              <Route path="quen-mat-khau" element={L(<ForgotPasswordPage />)} />
              <Route path="dieu-khoan" element={L(<TermsPage />)} />
              <Route path="tai-khoan" element={<RequireAuth>{L(<AccountPage />)}</RequireAuth>} />
              <Route path="chao-mung" element={<RequireAuth>{L(<WelcomePage />)}</RequireAuth>} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </AiProvider>
      </SessionProvider>
      </AuthProvider>
      </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
