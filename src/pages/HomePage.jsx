import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSession } from '../context/SessionContext.jsx';
import { useRewards } from '../hooks/useRewards.js';
import { LESSONS, TOPICS, getLesson } from '../data/curriculum.js';
import { GAMES } from '../games/catalog.js';
import { lessonHasExercises } from '../services/exerciseGenerator.js';
import { XP_RULES } from '../domain/rewards.js';
import Mascot from '../components/illustrations/Mascot.jsx';
import MathDecor from '../components/illustrations/MathDecor.jsx';
import ProgressRing from '../components/ui/ProgressRing.jsx';
import TopicCard from '../components/curriculum/TopicCard.jsx';
import GameCard from '../components/games/GameCard.jsx';
import { SampleBadge } from '../components/ui/DataBadge.jsx';
import { LevelCard, StreakCard, QuestList, BadgeGrid } from '../components/rewards/RewardWidgets.jsx';
import { aiConfigured } from '../services/aiTutor.js';

function greetingByHour() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export default function HomePage() {
  const { state, completedCount, totalLessons, percent, resumeLessonId, lessonCursor } = useProgress();
  const auth = useAuth();
  const session = useSession();
  const rewards = useRewards();
  const name = state.profile.name.trim();

  // "Học tiếp": bài đang học dở mở gần đây nhất; không có thì bài đầu tiên chưa hoàn thành (75 bài học tự do)
  const nextLesson = resumeLessonId ? getLesson(resumeLessonId) : null;
  const cursor = nextLesson ? lessonCursor(nextLesson.id) : null;

  // Gợi ý: các bài chưa hoàn thành tiếp theo có bài tập (tối đa 3)
  const startIdx = nextLesson ? LESSONS.indexOf(nextLesson) : 0;
  const suggested = LESSONS.slice(startIdx).filter((l) => lessonHasExercises(l.id)).slice(0, 3);
  const featuredGames = GAMES.filter((g) => g.featured).slice(0, 3);
  const unlockedBadges = rewards.badges.filter((b) => b.unlocked).sort((a, b) => b.unlockedAt - a.unlockedAt);
  const showcase = [...unlockedBadges, ...rewards.badges.filter((b) => !b.unlocked)].slice(0, 6);
  const isGuest = session.kind !== 'account';

  return (
    <div className="page-enter">
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <MathDecor />
        <div className="hero__text">
          <span className="hero__eyebrow">{greetingByHour()} 👋</span>
          <h1>
            Chào {name || 'bạn nhỏ'}! <br />
            Cùng học Toán lớp 2 nhé!
          </h1>
          <div className="hero__chips">
            <Link to="/thanh-tich" className="hero-chip" title="Cấp độ và điểm kinh nghiệm"><span aria-hidden="true">{rewards.level.icon}</span> Cấp {rewards.level.level} · {rewards.xp} XP</Link>
            <Link to="/thanh-tich" className="hero-chip" title="Chuỗi ngày học liên tiếp"><span aria-hidden="true">🔥</span> {rewards.streak.current} ngày liên tiếp</Link>
            <Link to="/thanh-tich" className="hero-chip" title="Huy hiệu"><span aria-hidden="true">🏅</span> {unlockedBadges.length}/{rewards.badges.length} huy hiệu</Link>
          </div>
          <p>
            Học theo đúng sách <strong>Toán 2 – Kết nối tri thức với cuộc sống</strong>: {TOPICS.length} chủ đề,{' '}
            {totalLessons} bài học, bài tập, kiểm tra và {GAMES.length} trò chơi.
          </p>
          <div className="row">
            {nextLesson ? (
              <Link to={`/kien-thuc/${nextLesson.id}`} className="btn btn--brand btn--lg">
                {completedCount ? 'Học tiếp' : 'Bắt đầu học'} <span className="btn__icon" aria-hidden="true">🚀</span>
              </Link>
            ) : (
              <Link to="/kiem-tra" className="btn btn--brand btn--lg">Làm bài kiểm tra 🏆</Link>
            )}
            <Link to="/tro-choi" className="btn btn--ghost btn--lg">🎮 Chơi trò chơi</Link>
          </div>
          {nextLesson && (
            <p className="hero__next">
              Bài tiếp theo: <strong>Bài {nextLesson.number}. {nextLesson.title}</strong>
            </p>
          )}
        </div>
        <Mascot size={200} className="hero__mascot" />
      </section>

      {/* ---------- Mời tạo tài khoản (khách) ---------- */}
      {isGuest && auth.configured && (
        <section className="card join-card" aria-labelledby="h-join">
          <span className="join-card__art" aria-hidden="true">☁️</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 id="h-join">Lưu tiến độ lên tài khoản</h2>
            <p>Tạo tài khoản miễn phí (nhờ bố mẹ giúp nhé) để học tiếp trên mọi máy và không bao giờ mất tiến độ.</p>
          </div>
          <div className="row">
            <Link to="/dang-ky" className="btn btn--brand">✨ Đăng ký</Link>
            <Link to="/dang-nhap" className="btn btn--ghost">🔑 Đăng nhập</Link>
          </div>
        </section>
      )}

      {/* ---------- Hôm nay ---------- */}
      <div className="home-today stagger" style={{ marginTop: 'var(--sp-6)' }}>
        <section className="card continue-card" aria-labelledby="h-continue">
          <h2 id="h-continue">Tiến độ học tập</h2>
          <div className="continue-card__row">
            <ProgressRing value={percent} label={`Đã học ${percent}% chương trình`} />
            <div>
              <strong>{completedCount}/{totalLessons}</strong> bài đã học xong
              {nextLesson && cursor && (
                <>
                  <h3 style={{ marginTop: 8 }}>Bài {nextLesson.number}. {nextLesson.title}</h3>
                  <small className="muted">{cursor.doneCount ? `Đã xong ${cursor.doneCount}/8 phần` : 'Chưa bắt đầu'}</small>
                </>
              )}
            </div>
          </div>
          <div className="row">
            {nextLesson && <Link to={`/kien-thuc/${nextLesson.id}`} className="btn btn--sm">{cursor?.doneCount ? 'Học tiếp phần sau' : 'Mở bài học'} →</Link>}
            <Link to="/ho-so" className="section__link">Xem hồ sơ →</Link>
          </div>
        </section>
        <QuestList title="Nhiệm vụ hôm nay" quests={rewards.daily.quests} bonus={XP_RULES.dailyQuest} />
        <StreakCard rewards={rewards} />
      </div>

      {/* ---------- Trợ lý AI (chỉ khi đã bật) ---------- */}
      {aiConfigured && (
        <section className="card ai-home" aria-labelledby="h-ai">
          <span className="ai-home__art" aria-hidden="true">🤖</span>
          <div className="ai-home__text">
            <h2 id="h-ai">Trợ lý AI MathKids</h2>
            <p>Gia sư Toán gợi ý từng bước nhỏ: hỏi bài, giải bài tập, xem em cần ôn chủ đề nào.{isGuest ? ' Đăng nhập để hỏi Trợ lý nhé.' : ''}</p>
          </div>
          <div className="row ai-home__links">
            <Link to="/tro-ly-ai?tab=hoi-ai" className="btn btn--explore btn--sm">💬 Hỏi AI</Link>
            <Link to="/tro-ly-ai?tab=giai-bai" className="btn btn--ghost btn--sm">🧩 Giải bài tập</Link>
            <Link to="/tro-ly-ai?tab=phan-tich" className="btn btn--ghost btn--sm">📊 Phân tích học tập</Link>
          </div>
        </section>
      )}

      {/* ---------- Chủ đề ---------- */}
      <section className="section" aria-labelledby="h-topics">
        <div className="section__head">
          <h2 id="h-topics">Các chủ đề Toán học</h2>
          <Link to="/kien-thuc" className="section__link">Xem chương trình →</Link>
        </div>
        <div className="grid grid--3 stagger">
          {TOPICS.map((t) => <TopicCard key={t.id} topic={t} />)}
        </div>
      </section>

      {/* ---------- Trò chơi ---------- */}
      <section className="section" aria-labelledby="h-games">
        <div className="section__head">
          <h2 id="h-games">Trò chơi nổi bật</h2>
          <Link to="/tro-choi" className="section__link">Cả {GAMES.length} trò chơi →</Link>
        </div>
        <div className="grid grid--3 stagger">
          {featuredGames.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>

      {/* ---------- Bài tập đề xuất ---------- */}
      <section className="section" aria-labelledby="h-suggest">
        <div className="section__head">
          <h2 id="h-suggest">Bài tập được đề xuất</h2>
          <SampleBadge text="Câu hỏi mẫu" />
        </div>
        <div className="grid grid--3 stagger">
          {suggested.map((l) => (
            <Link key={l.id} to={`/bai-tap/luyen-tap?bai=${l.id}`} className="card card--hover card-link suggest-card">
              <span className="badge">Bài {l.number}</span>
              <h3>{l.title}</h3>
              <span className="suggest-card__cta">Luyện 10 câu ✏️</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Thành tích ---------- */}
      <section className="section" aria-labelledby="h-badges">
        <div className="section__head">
          <h2 id="h-badges">Thành tích học tập</h2>
          <Link to="/thanh-tich" className="section__link">{unlockedBadges.length}/{rewards.badges.length} huy hiệu →</Link>
        </div>
        <div className="achv-top">
          <LevelCard rewards={rewards} compact />
          <BadgeGrid badges={showcase} />
        </div>
      </section>
    </div>
  );
}
