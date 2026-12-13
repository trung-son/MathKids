import { useState } from 'react';
import { GAMES } from '../games/catalog.js';
import { TOPICS } from '../data/curriculum.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import GameCard from '../components/games/GameCard.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { gameStats } from '../domain/games.js';

export default function GamesPage() {
  const { progress } = useProgress();
  const [topicNum, setTopicNum] = useState(0);
  const topicsWithGames = TOPICS.filter((t) => GAMES.some((g) => g.relatedTopics.includes(t.number)));
  const list = topicNum ? GAMES.filter((g) => g.relatedTopics.includes(topicNum)) : GAMES;
  const totals = GAMES.reduce((a, g) => { const s = gameStats(progress, g.id, g.levels.length); return { stars: a.stars + s.totalStars, max: a.max + g.levels.length * 3, plays: a.plays + s.plays }; }, { stars: 0, max: 0, plays: 0 });

  return (
    <div>
      <PageHeader icon="🎮" color="purple" title="Trò chơi Toán học" subtitle="8 trò chơi – vừa chơi vừa luyện Toán lớp 2. Đạt sao để mở khoá màn mới!" />

      <div className="games-banner card">
        <span className="games-banner__icon" aria-hidden="true">🏆</span>
        <div>
          <strong>Em đã có {totals.stars}/{totals.max} ⭐</strong>
          <p className="small muted" style={{ margin: 0 }}>{totals.plays ? `${totals.plays} lượt chơi. Mỗi màn có 3 sao – thử đạt đủ sao ở mọi trò nhé!` : 'Chọn một trò chơi để bắt đầu. Kết quả được lưu vào tiến độ của em.'}</p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Lọc theo chủ đề" style={{ margin: '20px 0' }}>
        <button type="button" className="chip" aria-pressed={topicNum === 0} onClick={() => setTopicNum(0)}>Tất cả</button>
        {topicsWithGames.map((t) => (
          <button key={t.id} type="button" className="chip" aria-pressed={topicNum === t.number} onClick={() => setTopicNum(t.number)}>
            {t.icon} Chủ đề {t.number}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="grid grid--3 stagger">
          {list.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      ) : (
        <EmptyState icon="🎲" title="Chưa có trò chơi" text="Chủ đề này chưa có trò chơi." />
      )}
    </div>
  );
}
