import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext.jsx';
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

/** Tạo phiên mới khi tham số trên URL thay đổi (reset trạng thái làm bài). */
function Keyed({ children }) {
  const { search, pathname } = useLocation();
  return <div key={pathname + search}>{children}</div>;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
      <ProgressProvider>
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
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </ProgressProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
