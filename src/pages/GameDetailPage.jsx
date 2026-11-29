import { Link, useParams } from 'react-router-dom';
import { getGame, GAMES } from '../data/sample/games.js';
import { TOPICS } from '../data/curriculum.js';
import GameCard from '../components/games/GameCard.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function GameDetailPage() {
  const { gameId } = useParams();
  const game = getGame(gameId);
  if (!game) return <NotFoundPage message="Không tìm thấy trò chơi này." />;

  const topics = TOPICS.filter((t) => game.relatedTopics.includes(t.number));
  const others = GAMES.filter((g) => g.id !== game.id).slice(0, 3);

  return (
    <div className="page-enter">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to="/tro-choi">Trò chơi</Link> › <span aria-current="page">{game.title}</span>
      </nav>

      <section className="card game-hero" data-color={game.color}>
        <div className="game-hero__art" aria-hidden="true">{game.icon}</div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <span className="badge badge--muted">🛠️ Đang phát triển</span>
          <h1 style={{ marginTop: 8 }}>{game.title}</h1>
          <p>{game.desc}</p>
          <div className="chips" style={{ marginBottom: 16 }}>
            {game.skills.map((s) => <span key={s} className="badge">{s}</span>)}
          </div>
          <p className="muted small">Trò chơi sẽ được phát triển ở giai đoạn sau. Trong lúc chờ, em hãy luyện tập các chủ đề liên quan nhé!</p>
          <div className="row">
            {topics.map((t) => (
              <Link key={t.id} to={`/bai-tap/luyen-tap?chuDe=${t.id}`} className="btn btn--secondary">
                {t.icon} Luyện chủ đề {t.number}
              </Link>
            ))}
            <Link to="/tro-choi" className="btn btn--ghost">← Tất cả trò chơi</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ marginTop: 32 }}>
        <div className="section__head"><h2>Trò chơi khác</h2></div>
        <div className="grid grid--3">{others.map((g) => <GameCard key={g.id} game={g} />)}</div>
      </section>
    </div>
  );
}
