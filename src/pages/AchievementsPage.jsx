import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useRewards } from '../hooks/useRewards.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { LevelCard, StreakCard, QuestList, BadgeSections } from '../components/rewards/RewardWidgets.jsx';
import { XP_RULES, recentActivity } from '../domain/rewards.js';
import { GAMES } from '../games/catalog.js';
import { gameStats } from '../domain/games.js';
import { Stars } from '../games/kit.jsx';
import { getLesson } from '../data/curriculum.js';
import { EmptyState } from '../components/ui/StateView.jsx';

const KIND = {
  lesson: (e) => ['🌟', `Hoàn thành ${getLesson(e.lessonId) ? `Bài ${getLesson(e.lessonId).number}. ${getLesson(e.lessonId).title}` : 'một bài học'}`],
  practice: (e) => ['✏️', `Luyện tập: đúng ${e.correct}/${e.answered} câu`],
  test: (e) => ['📝', `${e.title || 'Bài kiểm tra'}: ${e.score} điểm`],
  game: (e) => ['🎮', `${GAMES.find((g) => g.id === e.gameId)?.title || 'Trò chơi'} – màn ${e.level}: ${e.completed ? `${e.stars} sao` : 'chưa xong'}`],
};

/** Trang Thành tích: cấp độ, XP, chuỗi ngày, nhiệm vụ, huy hiệu, cúp trò chơi, lịch sử – tất cả tính từ hoạt động thật. */
export default function AchievementsPage() {
  const rewards = useRewards();
  const { progress } = useProgress();
  const history = recentActivity(progress, 15);
  const got = rewards.badges.filter((b) => b.unlocked).length;
  return (
    <div>
      <PageHeader icon="🏆" color="yellow" title="Thành tích của em" subtitle="Học bài, luyện tập, làm kiểm tra và chơi trò chơi để nhận XP, lên cấp và sưu tầm huy hiệu!" />
      <div className="achv-top stagger">
        <LevelCard rewards={rewards} />
        <StreakCard rewards={rewards} />
      </div>

      <div className="achv-quests stagger">
        <QuestList title="Nhiệm vụ hôm nay" quests={rewards.daily.quests} bonus={XP_RULES.dailyQuest} />
        <QuestList title="Nhiệm vụ tuần này" quests={rewards.weekly.quests} bonus={XP_RULES.weeklyQuest} />
      </div>

      <section className="section card" aria-labelledby="h-badges">
        <div className="section__head"><h2 id="h-badges">Bộ sưu tập huy hiệu</h2><span className="badge badge--reward">{got}/{rewards.badges.length}</span></div>
        <BadgeSections badges={rewards.badges} />
      </section>

      <section className="section" aria-labelledby="h-trophy">
        <div className="section__head"><h2 id="h-trophy">Cúp trò chơi</h2><Link to="/tro-choi" className="section__link">Chơi thêm →</Link></div>
        <ul className="trophy-grid stagger">
          {GAMES.map((g) => {
            const st = gameStats(progress, g.id, g.levels.length);
            return (
              <li key={g.id} className="card trophy" data-color={g.color}>
                <span className="trophy__icon" aria-hidden="true">{g.icon}</span>
                <strong>{g.title}</strong>
                <span className="trophy__levels">
                  {g.levels.map((lv) => <span key={lv.id} title={`Màn ${lv.id}: ${lv.name}`}><Stars value={st.bestStars[lv.id] || 0} size="sm" label={`Màn ${lv.id}: ${st.bestStars[lv.id] || 0} sao`} /></span>)}
                </span>
                <small className="muted">{st.plays ? `${st.plays} lượt · kỉ lục ${st.bestScore} điểm` : 'Chưa chơi'}</small>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section card" aria-labelledby="h-history">
        <div className="section__head"><h2 id="h-history">Hoạt động gần đây</h2><span className="muted small">Cách tính XP: phần bài +{XP_RULES.section}, bài học +{XP_RULES.lesson}, câu đúng lần đầu +{XP_RULES.firstCorrect}, lượt luyện tập +{XP_RULES.practiceSession} (+{XP_RULES.practiceCorrect}/câu đúng), kiểm tra +{XP_RULES.testBase} (+{XP_RULES.testPerPoint}/điểm), trò chơi +{XP_RULES.gameCompleted} (+{XP_RULES.gamePerStar}/sao)</span></div>
        {history.length ? (
          <ul className="history">
            {history.map((e) => {
              const [icon, text] = (KIND[e.kind] || (() => ['•', e.kind]))(e);
              return (
                <li key={e.ord}>
                  <span aria-hidden="true">{icon}</span>
                  <span className="history__text">{text}</span>
                  <small className="muted">{new Date(e.t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small>
                  {e.xp > 0 && <span className="badge badge--reward">+{e.xp} XP</span>}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon="🌱" title="Chưa có hoạt động" text="Hãy học một bài, luyện tập hoặc chơi một trò chơi – hoạt động của em sẽ hiện ở đây." action={<Link to="/kien-thuc" className="btn btn--brand btn--sm">Bắt đầu học</Link>} />
        )}
      </section>
    </div>
  );
}
