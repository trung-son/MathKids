import { Link } from 'react-router-dom';

export default function GameCard({ game }) {
  return (
    <Link to={`/tro-choi/${game.id}`} className="card card--hover card-link game-card" data-color={game.color}>
      <div className="game-card__art" aria-hidden="true">
        <span>{game.icon}</span>
      </div>
      <div className="game-card__body">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3>{game.title}</h3>
          {game.status === 'planned' && <span className="badge badge--muted">Sắp ra mắt</span>}
        </div>
        <p className="muted small">{game.desc}</p>
        <div className="chips">
          {game.skills.map((s) => <span key={s} className="badge">{s}</span>)}
        </div>
      </div>
    </Link>
  );
}
