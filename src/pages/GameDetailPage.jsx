import { Link, Navigate, useParams } from 'react-router-dom';
import { getGame, LEGACY_GAME_IDS } from '../games/catalog.js';
import GameShell from '../games/GameShell.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/** Trang chơi một trò: khung chung (giới thiệu → chọn màn → chơi → kết quả). Đường dẫn cũ của GĐ 1 được chuyển sang trò mới. */
export default function GameDetailPage() {
  const { gameId } = useParams();
  if (LEGACY_GAME_IDS[gameId]) return <Navigate to={`/tro-choi/${LEGACY_GAME_IDS[gameId]}`} replace />;
  const game = getGame(gameId);
  if (!game) return <NotFoundPage message="Không tìm thấy trò chơi này." />;
  return (
    <div className="game-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to="/tro-choi">Trò chơi</Link> › <span aria-current="page">{game.title}</span>
      </nav>
      <GameShell key={game.id} game={game} />
    </div>
  );
}
