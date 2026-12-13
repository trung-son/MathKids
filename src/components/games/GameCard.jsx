import { Link } from 'react-router-dom';
import { useProgress } from '../../context/ProgressContext.jsx';
import { gameStats } from '../../domain/games.js';
import { Stars } from '../../games/kit.jsx';

/** Thẻ trò chơi: hình, tên, mô tả, kĩ năng, số sao đã đạt (tính từ các lượt chơi đã lưu). */
export default function GameCard({ game }) {
  const { progress } = useProgress();
  const st = gameStats(progress, game.id, game.levels.length);
  const maxStars = game.levels.length * 3;
  return (
    <Link to={`/tro-choi/${game.id}`} className="card card--hover card-link game-card" data-color={game.color}>
      <div className="game-card__art" aria-hidden="true">
        <span>{game.icon}</span>
      </div>
      <div className="game-card__body">
        <h3>{game.title}</h3>
        <p className="muted small">{game.desc}</p>
        <div className="chips">
          {game.skills.slice(0, 2).map((s) => <span key={s} className="badge badge--explore">{s}</span>)}
        </div>
        <div className="game-card__foot">
          <span className="game-card__stars" title={`${st.totalStars}/${maxStars} sao`}>
            <Stars value={Math.round((st.totalStars / maxStars) * 3)} size="sm" label={`Đã đạt ${st.totalStars} trên ${maxStars} sao`} />
            <small>{st.totalStars}/{maxStars}</small>
          </span>
          <span className="game-card__cta">{st.plays ? 'Chơi tiếp' : 'Chơi ngay'} ▶</span>
        </div>
      </div>
    </Link>
  );
}
