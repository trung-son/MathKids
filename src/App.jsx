import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { SessionProvider } from './context/SessionContext.jsx';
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
import TestResultPage from './pages/TestResultPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import GameDetailPage from './pages/GameDetailPage.jsx';
import SgkPage from './pages/SgkPage.jsx';
import SgkViewerPage from './pages/SgkViewerPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import { RequireAuth } from './components/account/AccountWidgets.jsx';

/**
 * Tiến độ của khách: LocalAdapter (LocalStorage, khoá v2:guest) – tạo MỘT lần khi tải module, như trước đây.
 * storageKey: khoá ProgressProvider theo dõi để đồng bộ giữa các tab.
 * GĐ 2: SessionProvider chọn phiên khách (adapter này) hoặc phiên tài khoản (bộ nhớ riêng của tài khoản + đồng bộ Firestore)
 * theo trạng thái đăng nhập (AuthProvider – Firebase Authentication).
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
      <AuthProvider>
      <SessionProvider guestAdapter={guestAdapter}>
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
              <Route path="kiem-tra/ket-qua/:resultId" element={<TestResultPage />} />
              <Route path="tro-choi" element={<GamesPage />} />
              <Route path="tro-choi/:gameId" element={<GameDetailPage />} />
              <Route path="sgk" element={<SgkPage />} />
              <Route path="sgk/:lessonId" element={<SgkViewerPage />} />
              <Route path="ho-so" element={<ProfilePage />} />
              <Route path="cai-dat" element={<SettingsPage />} />
              <Route path="dang-nhap" element={<LoginPage />} />
              <Route path="dang-ky" element={<RegisterPage />} />
              <Route path="quen-mat-khau" element={<ForgotPasswordPage />} />
              <Route path="tai-khoan" element={<RequireAuth><AccountPage /></RequireAuth>} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </SessionProvider>
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
