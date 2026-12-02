import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { LESSONS, TOPICS, getLesson } from '../data/curriculum.js';
import { GAMES } from '../data/sample/games.js';
import { computeAchievements } from '../data/achievements.js';
import { lessonHasExercises } from '../services/exerciseGenerator.js';
import Mascot from '../components/illustrations/Mascot.jsx';
import MathDecor from '../components/illustrations/MathDecor.jsx';
import ProgressRing from '../components/ui/ProgressRing.jsx';
import TopicCard from '../components/curriculum/TopicCard.jsx';
import LessonItem from '../components/curriculum/LessonItem.jsx';
import GameCard from '../components/games/GameCard.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { SampleBadge } from '../components/ui/DataBadge.jsx';

function greetingByHour() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export default function HomePage() {
  const { state, completedCount, totalLessons, percent, resumeLessonId } = useProgress();
  const name = state.profile.name.trim();

  // "Học tiếp": bài đang học dở mở gần đây nhất; không có thì bài đầu tiên chưa hoàn thành (75 bài học tự do)
  const nextLesson = resumeLessonId ? getLesson(resumeLessonId) : null;
  const recent = state.recentLessons.map((r) => getLesson(r.lessonId)).filter(Boolean).slice(0, 4);

  // Gợi ý: các bài chưa hoàn thành tiếp theo có bài tập (tối đa 3)
  const startIdx = nextLesson ? LESSONS.indexOf(nextLesson) : 0;
  const suggested = LESSONS.slice(startIdx).filter((l) => lessonHasExercises(l.id)).slice(0, 3);

  const accuracy = state.practice.answered ? Math.round((state.practice.correct / state.practice.answered) * 100) : null;
  const achievements = computeAchievements(state);
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const featuredGames = GAMES.filter((g) => g.featured);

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
          <p>
            Học theo đúng sách <strong>Toán 2 – Kết nối tri thức với cuộc sống</strong>: {TOPICS.length} chủ đề,{' '}
            {totalLessons} bài học, có bài tập, kiểm tra và trò chơi.
          </p>
          <div className="row">
            {nextLesson ? (
              <Link to={`/kien-thuc/${nextLesson.id}`} className="btn btn--secondary btn--lg">
                {completedCount ? 'Học tiếp' : 'Bắt đầu học'} 🚀
              </Link>
            ) : (
              <Link to="/kiem-tra" className="btn btn--secondary btn--lg">Làm bài kiểm tra 🏆</Link>
            )}
            <Link to="/bai-tap" className="btn btn--ghost btn--lg">Luyện tập</Link>
          </div>
          {nextLesson && (
            <p className="hero__next">
              Bài tiếp theo: <strong>Bài {nextLesson.number}. {nextLesson.title}</strong>
            </p>
          )}
        </div>
        <Mascot size={200} className="hero__mascot" />
      </section>

      {/* ---------- Tiến độ + gần đây ---------- */}
      <div className="home-split">
        <section className="card progress-card" aria-labelledby="h-progress">
          <h2 id="h-progress">Tiến độ học tập</h2>
          <div className="progress-card__body">
            <ProgressRing value={percent} label={`Đã học ${percent}% chương trình`} />
            <ul className="stat-list">
              <li><span>📚</span><div><strong>{completedCount}/{totalLessons}</strong><small>bài đã học</small></div></li>
              <li><span>🎯</span><div><strong>{accuracy == null ? '—' : `${accuracy}%`}</strong><small>trả lời đúng</small></div></li>
              <li><span>📝</span><div><strong>{state.tests.length}</strong><small>bài kiểm tra</small></div></li>
            </ul>
          </div>
          <Link to="/ho-so" className="section__link">Xem hồ sơ học tập →</Link>
        </section>

        <section className="card" aria-labelledby="h-recent">
          <div className="section__head">
            <h2 id="h-recent">Bài học gần đây</h2>
            <Link to="/kien-thuc" className="section__link">Tất cả bài →</Link>
          </div>
          {recent.length ? (
            <ul className="lesson-list">
              {recent.map((l) => <LessonItem key={l.id} lesson={l} />)}
            </ul>
          ) : (
            <EmptyState
              icon="📖"
              title="Chưa có bài học nào"
              text="Mở một bài học bất kì, bài đó sẽ xuất hiện ở đây."
              action={nextLesson && <Link to={`/kien-thuc/${nextLesson.id}`} className="btn btn--sm">Mở Bài {nextLesson.number}</Link>}
            />
          )}
        </section>
      </div>

      {/* ---------- Chủ đề ---------- */}
      <section className="section" aria-labelledby="h-topics">
        <div className="section__head">
          <h2 id="h-topics">Các chủ đề Toán học</h2>
          <Link to="/kien-thuc" className="section__link">Xem chương trình →</Link>
        </div>
        <div className="grid grid--3">
          {TOPICS.map((t) => <TopicCard key={t.id} topic={t} />)}
        </div>
      </section>

      {/* ---------- Bài tập đề xuất ---------- */}
      <section className="section" aria-labelledby="h-suggest">
        <div className="section__head">
          <h2 id="h-suggest">Bài tập được đề xuất</h2>
          <SampleBadge text="Câu hỏi mẫu" />
        </div>
        <div className="grid grid--3">
          {suggested.map((l) => (
            <Link key={l.id} to={`/bai-tap/luyen-tap?bai=${l.id}`} className="card card--hover card-link suggest-card">
              <span className="badge">Bài {l.number}</span>
              <h3>{l.title}</h3>
              <span className="suggest-card__cta">Luyện 10 câu ✏️</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Trò chơi ---------- */}
      <section className="section" aria-labelledby="h-games">
        <div className="section__head">
          <h2 id="h-games">Trò chơi nổi bật</h2>
          <Link to="/tro-choi" className="section__link">Tất cả trò chơi →</Link>
        </div>
        <div className="grid grid--3">
          {featuredGames.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>

      {/* ---------- Thành tích ---------- */}
      <section className="section" aria-labelledby="h-badges">
        <div className="section__head">
          <h2 id="h-badges">Thành tích học tập</h2>
          <span className="muted small">{unlocked}/{achievements.length} huy hiệu</span>
        </div>
        <div className="grid grid--4">
          {achievements.map((a) => (
            <div key={a.id} className={`achv ${a.unlocked ? 'is-on' : ''}`}>
              <span className="achv__icon" aria-hidden="true">{a.unlocked ? a.icon : '🔒'}</span>
              <strong>{a.title}</strong>
              <small>{a.desc}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
