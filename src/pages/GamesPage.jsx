import { useState } from 'react';
import { GAMES } from '../data/sample/games.js';
import { TOPICS } from '../data/curriculum.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import GameCard from '../components/games/GameCard.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';

export default function GamesPage() {
  const [topicNum, setTopicNum] = useState(0);
  const topicsWithGames = TOPICS.filter((t) => GAMES.some((g) => g.relatedTopics.includes(t.number)));
  const list = topicNum ? GAMES.filter((g) => g.relatedTopics.includes(topicNum)) : GAMES;

  return (
    <div>
      <PageHeader icon="🎮" color="pink" title="Trò chơi" subtitle="Vừa chơi vừa học Toán thật vui!" />

      <div className="games-banner card">
        <span aria-hidden="true" style={{ fontSize: '2rem' }}>🛠️</span>
        <p style={{ margin: 0 }}>
          Các trò chơi đang được phát triển và sẽ ra mắt ở giai đoạn sau. Em có thể xem trước giới thiệu từng trò chơi
          và luyện tập các kĩ năng liên quan ngay bây giờ.
        </p>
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
        <div className="grid grid--3">
          {list.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      ) : (
        <EmptyState icon="🎲" title="Chưa có trò chơi" text="Chủ đề này chưa có trò chơi." />
      )}
    </div>
  );
}
