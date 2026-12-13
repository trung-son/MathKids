/**
 * ĐỘNG LỰC HỌC TẬP – XP, cấp độ, huy hiệu, chuỗi ngày học, nhiệm vụ ngày/tuần. Hàm thuần.
 *
 * MỌI con số được TÍNH LẠI từ dữ liệu hoạt động thật đã lưu (phần bài đã xong, bài hoàn thành, lượt trả lời, lượt
 * luyện tập, bài kiểm tra, lượt chơi). Không có bộ đếm XP riêng → tải lại trang, đồng bộ nhiều lần, gộp nhiều thiết bị
 * (hợp theo ID) KHÔNG làm cộng trùng điểm hay nhận trùng huy hiệu. Mở trang không bao giờ cộng điểm.
 *
 * Ngày được tính theo giờ của thiết bị. Dữ liệu chuyển từ v1 (lượt trả lời "v1", bộ đếm luyện tập cũ) được tính XP và
 * huy hiệu, nhưng KHÔNG tính vào chuỗi ngày / nhiệm vụ (vì chúng cùng mang thời điểm chuyển đổi, không phải ngày học thật).
 */
import { SECTION_KEYS } from './progressModel.js';
import { gameSessions } from './games.js';

const isTime = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;
const pad = (n) => String(n).padStart(2, '0');

/** Khoá ngày theo giờ thiết bị: "2026-12-13". */
export function dayKey(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
/** Khoá tuần (thứ Hai đầu tuần). */
export function weekKey(t) {
  const d = new Date(t);
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(monday.getTime());
}
const prevDayKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1, 12).getTime());
};

/* ---------------- Điểm thưởng ---------------- */

export const XP_RULES = {
  section: 5, // mỗi phần bài học hoàn thành
  lesson: 30, // mỗi bài học hoàn thành
  firstCorrect: 3, // lần đầu trả lời đúng một câu trong bài
  practiceSession: 5, // mỗi lượt luyện tập
  practiceCorrect: 2, // mỗi câu đúng khi luyện tập
  testBase: 10, // mỗi bài kiểm tra
  testPerPoint: 2, // mỗi điểm (0–10)
  gamePlayed: 2, // lượt chơi chưa hoàn thành
  gameCompleted: 5, // lượt chơi hoàn thành
  gamePerStar: 5, // mỗi sao
  dailyQuest: 20,
  weeklyQuest: 50,
};

export const LEVELS = [
  ['Hạt mầm', '🌱'], ['Chồi non', '🌿'], ['Lá xanh', '🍃'], ['Cây nhỏ', '🌳'], ['Bông hoa', '🌸'],
  ['Ong chăm chỉ', '🐝'], ['Bướm xinh', '🦋'], ['Ngôi sao nhỏ', '⭐'], ['Sao sáng', '🌟'], ['Mặt trăng', '🌙'],
  ['Mặt trời', '☀️'], ['Cầu vồng', '🌈'], ['Tên lửa', '🚀'], ['Hành tinh', '🪐'], ['Siêu sao Toán học', '👑'],
];
/** XP tối thiểu của cấp L (L từ 1): 0, 100, 300, 600, 1000, 1500, … */
export const levelMinXp = (L) => 50 * (L - 1) * L;

export function levelInfo(xp) {
  let L = 1;
  while (L < LEVELS.length && xp >= levelMinXp(L + 1)) L += 1;
  const min = levelMinXp(L);
  const next = L < LEVELS.length ? levelMinXp(L + 1) : null;
  return {
    level: L, name: LEVELS[L - 1][0], icon: LEVELS[L - 1][1], min, next,
    progress: next == null ? 1 : (xp - min) / (next - min), toNext: next == null ? 0 : next - xp, max: next == null,
  };
}

/* ---------------- Nhiệm vụ ---------------- */

export const DAILY_QUESTS = [
  { id: 'd-sections', icon: '📘', title: 'Hoàn thành 2 phần bài học', metric: 'sections', target: 2, to: '/kien-thuc' },
  { id: 'd-correct', icon: '🎯', title: 'Trả lời đúng 10 câu', metric: 'correct', target: 10, to: '/bai-tap' },
  { id: 'd-game', icon: '🎮', title: 'Chơi 1 trò chơi', metric: 'games', target: 1, to: '/tro-choi' },
  { id: 'd-practice', icon: '✏️', title: 'Hoàn thành 1 lượt luyện tập', metric: 'practice', target: 1, to: '/bai-tap' },
  { id: 'd-lesson', icon: '🌟', title: 'Học xong 1 bài', metric: 'lessons', target: 1, to: '/kien-thuc' },
  { id: 'd-stars', icon: '⭐', title: 'Giành 3 sao trong trò chơi', metric: 'stars', target: 3, to: '/tro-choi' },
];
export const WEEKLY_QUESTS = [
  { id: 'w-days', icon: '📅', title: 'Học 4 ngày trong tuần', metric: 'days', target: 4, to: '/kien-thuc' },
  { id: 'w-lessons', icon: '📚', title: 'Học xong 3 bài', metric: 'lessons', target: 3, to: '/kien-thuc' },
  { id: 'w-test', icon: '📝', title: 'Làm 1 bài kiểm tra đạt từ 8 điểm', metric: 'testsGood', target: 1, to: '/kiem-tra' },
  { id: 'w-games', icon: '🕹️', title: 'Chơi 3 trò chơi khác nhau', metric: 'distinctGames', target: 3, to: '/tro-choi' },
  { id: 'w-correct', icon: '🏹', title: 'Trả lời đúng 60 câu', metric: 'correct', target: 60, to: '/bai-tap' },
];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Chọn n nhiệm vụ cố định cho một ngày / tuần (cùng khoá → cùng nhiệm vụ trên mọi thiết bị). */
function pickQuests(pool, key, n = 3) {
  let s = hash(key) || 1;
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}
export const questsForDay = (key) => pickQuests(DAILY_QUESTS, `d:${key}`);
export const questsForWeek = (key) => pickQuests(WEEKLY_QUESTS, `w:${key}`);

/* ---------------- Huy hiệu ---------------- */

export const BADGE_CATEGORIES = [
  ['learn', 'Học bài'], ['practice', 'Luyện tập'], ['test', 'Kiểm tra'], ['game', 'Trò chơi'], ['streak', 'Chuỗi ngày học'], ['level', 'Cấp độ'],
];
export const BADGES = [
  { id: 'lesson-1', cat: 'learn', icon: '🌱', title: 'Khởi đầu tốt', desc: 'Học xong bài học đầu tiên', test: (c) => c.lessons >= 1 },
  { id: 'lesson-5', cat: 'learn', icon: '📗', title: 'Chăm chỉ', desc: 'Học xong 5 bài', test: (c) => c.lessons >= 5 },
  { id: 'lesson-10', cat: 'learn', icon: '📚', title: 'Mọt sách nhỏ', desc: 'Học xong 10 bài', test: (c) => c.lessons >= 10 },
  { id: 'lesson-25', cat: 'learn', icon: '🎒', title: 'Học trò giỏi', desc: 'Học xong 25 bài', test: (c) => c.lessons >= 25 },
  { id: 'lesson-50', cat: 'learn', icon: '🏅', title: 'Nhà toán học nhí', desc: 'Học xong 50 bài', test: (c) => c.lessons >= 50 },
  { id: 'lesson-75', cat: 'learn', icon: '👑', title: 'Hoàn thành chương trình', desc: 'Học xong cả 75 bài', test: (c) => c.lessons >= 75 },
  { id: 'topic-1', cat: 'learn', icon: '🗺️', title: 'Chinh phục chủ đề', desc: 'Học xong mọi bài của 1 chủ đề', test: (c) => c.topics >= 1 },
  { id: 'topic-7', cat: 'learn', icon: '🧭', title: 'Nửa chặng đường', desc: 'Học xong 7 chủ đề', test: (c) => c.topics >= 7 },
  { id: 'practice-1', cat: 'practice', icon: '✏️', title: 'Bắt tay luyện tập', desc: 'Hoàn thành 1 lượt luyện tập', test: (c) => c.practice >= 1 },
  { id: 'practice-10', cat: 'practice', icon: '💪', title: 'Siêng năng', desc: 'Hoàn thành 10 lượt luyện tập', test: (c) => c.practice >= 10 },
  { id: 'correct-50', cat: 'practice', icon: '🎯', title: 'Thiện xạ', desc: 'Trả lời đúng 50 câu', test: (c) => c.correct >= 50 },
  { id: 'correct-300', cat: 'practice', icon: '🏹', title: 'Cung thủ Toán học', desc: 'Trả lời đúng 300 câu', test: (c) => c.correct >= 300 },
  { id: 'test-1', cat: 'test', icon: '📝', title: 'Dũng cảm', desc: 'Làm bài kiểm tra đầu tiên', test: (c) => c.tests >= 1 },
  { id: 'test-good-3', cat: 'test', icon: '🥈', title: 'Vững vàng', desc: '3 bài kiểm tra đạt từ 8 điểm', test: (c) => c.testsGood >= 3 },
  { id: 'test-10', cat: 'test', icon: '🏆', title: 'Điểm 10', desc: 'Đạt điểm 10 một bài kiểm tra', test: (c) => c.testsPerfect >= 1 },
  { id: 'game-1', cat: 'game', icon: '🎮', title: 'Người chơi mới', desc: 'Chơi trò chơi đầu tiên', test: (c) => c.games >= 1 },
  { id: 'game-3stars', cat: 'game', icon: '⭐', title: 'Ba ngôi sao', desc: 'Đạt 3 sao ở một màn chơi', test: (c) => c.threeStarGames >= 1 },
  { id: 'game-all', cat: 'game', icon: '🕹️', title: 'Nhà thám hiểm', desc: 'Chơi đủ cả 8 trò chơi', test: (c, o) => c.distinctGames >= o.gameCount },
  { id: 'game-master', cat: 'game', icon: '🌟', title: 'Bậc thầy trò chơi', desc: 'Đạt 3 sao ở cả 8 trò chơi', test: (c, o) => c.threeStarGames >= o.gameCount },
  { id: 'streak-3', cat: 'streak', icon: '🔥', title: 'Ngọn lửa nhỏ', desc: 'Học 3 ngày liên tiếp', test: (c) => c.bestStreak >= 3 },
  { id: 'streak-7', cat: 'streak', icon: '🔥', title: 'Bền bỉ', desc: 'Học 7 ngày liên tiếp', test: (c) => c.bestStreak >= 7 },
  { id: 'streak-14', cat: 'streak', icon: '☄️', title: 'Không ngừng nghỉ', desc: 'Học 14 ngày liên tiếp', test: (c) => c.bestStreak >= 14 },
  { id: 'level-5', cat: 'level', icon: '🚀', title: 'Lên cấp 5', desc: 'Đạt cấp độ 5', test: (c) => c.level >= 5 },
  { id: 'level-10', cat: 'level', icon: '🌈', title: 'Lên cấp 10', desc: 'Đạt cấp độ 10', test: (c) => c.level >= 10 },
];

/* ---------------- Sự kiện hoạt động ---------------- */

/** Mọi hoạt động có thời điểm, sắp theo thời gian (thứ tự cố định khi trùng thời điểm). */
export function activityEvents(p) {
  const ev = [];
  for (const [lessonId, L] of Object.entries(p?.lessons || {})) {
    for (const k of SECTION_KEYS) {
      const t = L.sections?.[k]?.doneAt;
      if (isTime(t)) ev.push({ t, kind: 'section', lessonId, key: k, ord: `s:${lessonId}:${k}` });
    }
    // bài hoàn thành từ v1 (đánh dấu cũ / chứng minh khi chuyển đổi): thời điểm không phải ngày học thật → 'legacy'
    if (isTime(L.completedAt)) ev.push({ t: L.completedAt, kind: 'lesson', lessonId, legacy: !!L.source && L.source !== 'v2', ord: `l:${lessonId}` });
    for (const [qid, e] of Object.entries(L.answers || {})) {
      const list = Object.entries(e?.attempts || {}).filter(([, a]) => isTime(a?.at)).sort(([ia, a], [ib, b]) => a.at - b.at || (ia < ib ? -1 : 1));
      let gotCorrect = false;
      for (const [aid, a] of list) {
        ev.push({ t: a.at, kind: 'answer', lessonId, qid, correct: !!a.correct, firstCorrect: !!a.correct && !gotCorrect, legacy: a.source === 'v1', ord: `a:${aid}` });
        if (a.correct) gotCorrect = true;
      }
    }
  }
  for (const s of p?.practiceSessions || []) {
    if (!isTime(s?.at)) continue;
    if (s.kind === 'session') {
      const items = Array.isArray(s.items) ? s.items : [];
      ev.push({ t: s.at, kind: 'practice', answered: items.length, correct: items.filter((i) => i?.correct).length, ord: `p:${s.id}` });
    } else if (s.kind === 'v1-aggregate') {
      ev.push({ t: s.at, kind: 'practice-legacy', sessions: s.sessions || 0, answered: s.answered || 0, correct: s.correct || 0, legacy: true, ord: `p:${s.id}` });
    }
  }
  for (const g of gameSessions(p)) {
    if (!isTime(g.at)) continue;
    ev.push({ t: g.at, kind: 'game', gameId: g.gameId, level: g.level, stars: g.completed ? g.stars : 0, score: g.score, correct: g.correct, total: g.total, completed: g.completed, ord: `g:${g.id}` });
  }
  for (const t of p?.tests || []) {
    if (!isTime(t?.finishedAt)) continue;
    ev.push({ t: t.finishedAt, kind: 'test', score: Number(t.score) || 0, total: Number(t.total) || 0, correct: Number(t.correct) || 0, testId: t.id, title: t.title, ord: `t:${t.id}` });
  }
  return ev.sort((a, b) => a.t - b.t || (a.ord < b.ord ? -1 : a.ord > b.ord ? 1 : 0));
}

function eventXp(e) {
  switch (e.kind) {
    case 'section': return XP_RULES.section;
    case 'lesson': return XP_RULES.lesson;
    case 'answer': return e.firstCorrect ? XP_RULES.firstCorrect : 0;
    case 'practice': return XP_RULES.practiceSession + XP_RULES.practiceCorrect * e.correct;
    case 'practice-legacy': return XP_RULES.practiceSession * e.sessions + XP_RULES.practiceCorrect * e.correct;
    case 'test': return XP_RULES.testBase + XP_RULES.testPerPoint * Math.max(0, Math.min(10, e.score));
    case 'game': return e.completed ? XP_RULES.gameCompleted + XP_RULES.gamePerStar * e.stars : XP_RULES.gamePlayed;
    default: return 0;
  }
}
/** Số câu trả lời đúng mà một hoạt động đóng góp. */
function eventCorrect(e) {
  if (e.kind === 'answer') return e.correct ? 1 : 0;
  if (e.kind === 'practice' || e.kind === 'practice-legacy' || e.kind === 'test' || e.kind === 'game') return e.correct || 0;
  return 0;
}

const emptyMetrics = () => ({ sections: 0, lessons: 0, correct: 0, games: 0, practice: 0, stars: 0, tests: 0, testsGood: 0, distinctGames: 0, days: 0, _games: new Set(), _days: new Set() });
function addMetrics(m, e) {
  if (e.kind === 'section') m.sections += 1;
  if (e.kind === 'lesson') m.lessons += 1;
  m.correct += eventCorrect(e);
  if (e.kind === 'practice') m.practice += 1;
  if (e.kind === 'game') { m.games += 1; m.stars += e.stars; m._games.add(e.gameId); m.distinctGames = m._games.size; }
  if (e.kind === 'test') { m.tests += 1; if (e.score >= 8) m.testsGood += 1; }
  m._days.add(dayKey(e.t)); m.days = m._days.size;
}

/**
 * Tính toàn bộ phần thưởng.
 * @param p      tiến độ v2 (đã chuẩn hoá)
 * @param o.now  thời điểm hiện tại (ngày hôm nay, tuần này, chuỗi ngày)
 * @param o.topics [{ id, lessonIds }] – để tính chủ đề đã học xong
 * @param o.gameCount số trò chơi (huy hiệu "chơi đủ / 3 sao cả các trò")
 */
export function computeRewards(p, { now = Date.now(), topics = [], gameCount = 8 } = {}) {
  const events = activityEvents(p);
  const lessonsDone = new Set();
  const counters = { lessons: 0, topics: 0, practice: 0, correct: 0, tests: 0, testsGood: 0, testsPerfect: 0, games: 0, distinctGames: 0, threeStarGames: 0, bestStreak: 0, level: 1 };
  const playedGames = new Set();
  const threeStar = new Set();
  const daily = new Map(); // dayKey → metrics
  const weekly = new Map(); // weekKey → metrics
  const daysWithLearning = new Set();
  const doneQuests = new Set();
  const unlocked = new Map(); // badgeId → t
  let xp = 0;

  const checkBadges = (t) => {
    counters.level = levelInfo(xp).level;
    for (const b of BADGES) if (!unlocked.has(b.id) && b.test(counters, { gameCount })) unlocked.set(b.id, t);
  };

  for (const e of events) {
    xp += eventXp(e);
    // bộ đếm toàn thời gian (cả dữ liệu cũ)
    if (e.kind === 'lesson' && !lessonsDone.has(e.lessonId)) {
      lessonsDone.add(e.lessonId);
      counters.lessons = lessonsDone.size;
      counters.topics = topics.filter((tp) => tp.lessonIds.length && tp.lessonIds.every((id) => lessonsDone.has(id))).length;
    }
    if (e.kind === 'practice') counters.practice += 1;
    if (e.kind === 'practice-legacy') counters.practice += e.sessions;
    counters.correct += eventCorrect(e);
    if (e.kind === 'test') { counters.tests += 1; if (e.score >= 8) counters.testsGood += 1; if (e.score >= 10) counters.testsPerfect += 1; }
    if (e.kind === 'game') {
      counters.games += 1;
      playedGames.add(e.gameId); counters.distinctGames = playedGames.size;
      if (e.completed && e.stars >= 3) { threeStar.add(e.gameId); counters.threeStarGames = threeStar.size; }
    }
    // chuỗi ngày + nhiệm vụ: chỉ hoạt động thật (không tính dữ liệu chuyển từ v1)
    if (!e.legacy) {
      const dk = dayKey(e.t);
      const wk = weekKey(e.t);
      if (!daysWithLearning.has(dk)) {
        daysWithLearning.add(dk);
        let s = 1;
        for (let k = prevDayKey(dk); daysWithLearning.has(k); k = prevDayKey(k)) s += 1;
        counters.bestStreak = Math.max(counters.bestStreak, s);
      }
      if (!daily.has(dk)) daily.set(dk, emptyMetrics());
      if (!weekly.has(wk)) weekly.set(wk, emptyMetrics());
      addMetrics(daily.get(dk), e);
      addMetrics(weekly.get(wk), e);
      for (const q of questsForDay(dk)) {
        const id = `${dk}|${q.id}`;
        if (!doneQuests.has(id) && daily.get(dk)[q.metric] >= q.target) { doneQuests.add(id); xp += XP_RULES.dailyQuest; }
      }
      for (const q of questsForWeek(wk)) {
        const id = `${wk}|${q.id}`;
        if (!doneQuests.has(id) && weekly.get(wk)[q.metric] >= q.target) { doneQuests.add(id); xp += XP_RULES.weeklyQuest; }
      }
    }
    checkBadges(e.t);
  }
  counters.level = levelInfo(xp).level;

  // chuỗi ngày hiện tại: tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học – chuỗi vẫn còn)
  const today = dayKey(now);
  const yesterday = prevDayKey(today);
  let current = 0;
  const startKey = daysWithLearning.has(today) ? today : daysWithLearning.has(yesterday) ? yesterday : null;
  for (let k = startKey; k && daysWithLearning.has(k); k = prevDayKey(k)) current += 1;
  const last14 = [];
  for (let i = 13, k = today; i >= 0; i--) { last14.unshift({ key: k, active: daysWithLearning.has(k) }); k = prevDayKey(k); }

  const questView = (list, metrics, key) => list.map((q) => {
    const value = Math.min(q.target, metrics?.[q.metric] || 0);
    return { ...q, value, done: doneQuests.has(`${key}|${q.id}`) };
  });
  const wk = weekKey(now);
  return {
    xp,
    level: levelInfo(xp),
    streak: { current, best: counters.bestStreak, today: daysWithLearning.has(today), last14, activeDays: daysWithLearning.size },
    daily: { key: today, quests: questView(questsForDay(today), daily.get(today), today) },
    weekly: { key: wk, quests: questView(questsForWeek(wk), weekly.get(wk), wk) },
    badges: BADGES.map(({ test: _t, ...b }) => ({ ...b, unlocked: unlocked.has(b.id), unlockedAt: unlocked.get(b.id) ?? null })),
    counters: { ...counters },
    questsDone: doneQuests.size,
  };
}

/** Hoạt động gần đây để hiển thị lịch sử (mới nhất trước). */
export function recentActivity(p, limit = 20) {
  const ev = activityEvents(p).filter((e) => e.kind !== 'answer' && e.kind !== 'section' && !e.legacy);
  return ev.slice(-limit).reverse().map((e) => ({ ...e, xp: eventXp(e) }));
}
