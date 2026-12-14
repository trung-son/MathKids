/**
 * PHÂN TÍCH HỌC TẬP – TÍNH HOÀN TOÀN BẰNG CODE (hàm thuần, chỉ ĐỌC tiến độ, không bao giờ sửa / ghi tiến độ).
 * Trợ lý AI chỉ được nhờ "nói lại cho dễ hiểu" các con số đã tính ở đây (insightsToFacts), không tự suy ra thêm.
 *
 * Mỗi câu chỉ tính LẦN THỬ ĐẦU TIÊN (đo đúng mức hiểu bài, không bị thổi phồng khi em làm lại nhiều lần):
 *  – câu trong bài học (lessons[*].answers[*].attempts – lần thử sớm nhất);
 *  – câu luyện tập (practiceSessions kind 'session' – mỗi câu một lần);
 *  – câu trong bài kiểm tra (tests[*].details nếu có);
 *  – tổng luyện tập cũ từ v1 (v1-aggregate: chỉ có tổng theo bài, không có thời điểm → không dùng cho xu hướng).
 * Ngưỡng (không đủ dữ liệu thì KHÔNG kết luận):
 *  – cần ≥ 15 câu mới nhận xét; một chủ đề cần ≥ 8 câu mới xếp "làm tốt" (≥ 85 %) hay "cần ôn" (< 65 %);
 *  – xu hướng: so 7 ngày gần nhất với 7 ngày trước đó, mỗi khoảng cần ≥ 10 câu; chênh ≥ 10 điểm % mới gọi là tiến bộ /
 *    giảm, còn lại là "giữ vững".
 */
import { LESSONS, TOPICS, getLesson, getTopic } from '../../data/curriculum.js';
import { resumeLessonId } from '../progression.js';
import { gameSessions } from '../games.js';
import { dayKey } from '../rewards.js';

export const INSIGHT_RULES = Object.freeze({ minTotal: 15, minTopic: 8, strong: 85, weak: 65, trendMin: 10, trendDelta: 10, windowDays: 7 });

const DAY = 86400000;
const isTime = (t) => typeof t === 'number' && Number.isFinite(t) && t > 0;
const pct = (correct, answered) => (answered ? Math.round((correct / answered) * 100) : 0);

/** Các câu trả lời (một bản ghi mỗi câu): { lessonId, correct, at|null, source } */
export function answerRecords(p) {
  const out = [];
  for (const [lessonId, L] of Object.entries(p?.lessons || {})) {
    for (const entry of Object.values(L?.answers || {})) {
      const list = Object.entries(entry?.attempts || {}).filter(([, a]) => a && typeof a === 'object');
      if (!list.length) continue;
      list.sort(([ia, a], [ib, b]) => (a.at ?? 0) - (b.at ?? 0) || (ia < ib ? -1 : 1));
      const [, first] = list[0];
      out.push({ lessonId, correct: !!first.correct, at: isTime(first.at) && first.source !== 'v1' ? first.at : null, source: 'lesson' });
    }
  }
  for (const s of p?.practiceSessions || []) {
    if (s?.kind === 'session' && Array.isArray(s.items)) {
      for (const it of s.items) if (it && it.lessonId) out.push({ lessonId: it.lessonId, correct: !!it.correct, at: isTime(s.at) ? s.at : null, source: 'practice' });
    }
  }
  for (const t of p?.tests || []) {
    if (!Array.isArray(t?.details)) continue;
    for (const d of t.details) {
      const lessonId = d?.q?.lessonId;
      if (lessonId) out.push({ lessonId, correct: !!d.correct, at: isTime(t.finishedAt) ? t.finishedAt : null, source: 'test' });
    }
  }
  return out;
}

function legacyByLesson(p) {
  const by = {};
  for (const s of p?.practiceSessions || []) {
    if (s?.kind !== 'v1-aggregate') continue;
    for (const [lid, v] of Object.entries(s.byLesson || {})) {
      const cur = by[lid] || { answered: 0, correct: 0 };
      by[lid] = { answered: cur.answered + (v?.answered || 0), correct: cur.correct + (v?.correct || 0) };
    }
  }
  return by;
}

function windowStats(records, from, to) {
  const list = records.filter((r) => r.at != null && r.at >= from && r.at < to);
  const correct = list.filter((r) => r.correct).length;
  return { answered: list.length, correct, accuracy: pct(correct, list.length) };
}

/**
 * @param {object} p tiến độ v2
 * @param {{ now?: number, order?: string[] }} [opts]
 */
export function computeInsights(p, { now = Date.now(), order = LESSONS.map((l) => l.id) } = {}) {
  const R = INSIGHT_RULES;
  const records = answerRecords(p);
  const legacy = legacyByLesson(p);

  // Theo chủ đề
  const topicAgg = new Map();
  const add = (lessonId, answered, correct) => {
    const topicId = getLesson(lessonId)?.topicId;
    if (!topicId) return;
    const cur = topicAgg.get(topicId) || { answered: 0, correct: 0 };
    topicAgg.set(topicId, { answered: cur.answered + answered, correct: cur.correct + correct });
  };
  records.forEach((r) => add(r.lessonId, 1, r.correct ? 1 : 0));
  Object.entries(legacy).forEach(([lid, v]) => add(lid, v.answered, v.correct));
  const byTopic = TOPICS.filter((t) => topicAgg.has(t.id)).map((t) => {
    const v = topicAgg.get(t.id);
    return { topicId: t.id, number: t.number, title: t.title, answered: v.answered, correct: v.correct, accuracy: pct(v.correct, v.answered) };
  });

  const answered = byTopic.reduce((n, t) => n + t.answered, 0);
  const correct = byTopic.reduce((n, t) => n + t.correct, 0);
  const enough = answered >= R.minTotal;
  const eligible = byTopic.filter((t) => t.answered >= R.minTopic);
  const strengths = enough ? eligible.filter((t) => t.accuracy >= R.strong).sort((a, b) => b.accuracy - a.accuracy || b.answered - a.answered).slice(0, 3) : [];
  const weaknesses = enough ? eligible.filter((t) => t.accuracy < R.weak).sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered).slice(0, 3) : [];

  // Xu hướng 7 ngày gần nhất so với 7 ngày trước đó
  const recent = windowStats(records, now - R.windowDays * DAY, now + 1);
  const previous = windowStats(records, now - 2 * R.windowDays * DAY, now - R.windowDays * DAY);
  let direction = null;
  if (recent.answered >= R.trendMin && previous.answered >= R.trendMin) {
    const diff = recent.accuracy - previous.accuracy;
    direction = diff >= R.trendDelta ? 'up' : diff <= -R.trendDelta ? 'down' : 'flat';
  }

  // Hoạt động
  const activeDays = new Set();
  const since = now - R.windowDays * DAY;
  records.forEach((r) => { if (r.at != null && r.at >= since && r.at <= now) activeDays.add(dayKey(r.at)); });
  for (const L of Object.values(p?.lessons || {})) {
    for (const s of Object.values(L?.sections || {})) if (isTime(s?.doneAt) && s.doneAt >= since && s.doneAt <= now) activeDays.add(dayKey(s.doneAt));
  }
  const games = gameSessions(p);
  games.forEach((g) => { if (isTime(g.at) && g.at >= since && g.at <= now) activeDays.add(dayKey(g.at)); });
  const lessonIds = Object.keys(p?.lessons || {});
  const lessonsCompleted = order.filter((id) => p?.lessons?.[id]?.completedAt != null).length;
  const lessonsInProgress = lessonIds.filter((id) => {
    const L = p.lessons[id];
    return L?.completedAt == null && Object.values(L?.sections || {}).some((s) => s?.doneAt != null);
  }).length;
  const tests = (p?.tests || []).filter((t) => isTime(t?.finishedAt)).sort((a, b) => b.finishedAt - a.finishedAt);
  const lastTests = tests.slice(0, 5);
  const avgScore = lastTests.length ? Math.round((lastTests.reduce((n, t) => n + (Number(t.score) || 0), 0) / lastTests.length) * 10) / 10 : null;
  const hasWrongTestQuestions = tests.some((t) => Array.isArray(t.details) && t.details.some((d) => d && !d.correct && d.q));

  const nextId = resumeLessonId(p, order);
  const nextLesson = nextId ? getLesson(nextId) : null;

  // Gợi ý việc nên làm (đường dẫn trong MathKids)
  const recommendations = [];
  for (const w of weaknesses.slice(0, 2)) {
    recommendations.push({ kind: 'practice-topic', text: `Luyện thêm chủ đề ${w.number}: ${w.title}`, to: `/bai-tap/luyen-tap?chuDe=${w.topicId}` });
  }
  if (hasWrongTestQuestions) recommendations.push({ kind: 'review-wrong', text: 'Làm lại các câu sai trong bài kiểm tra', to: '/bai-tap/luyen-tap?onSai=1' });
  if (nextLesson) recommendations.push({ kind: 'next-lesson', text: `Học tiếp Bài ${nextLesson.number}. ${nextLesson.title}`, to: `/kien-thuc/${nextLesson.id}` });
  if (!enough) recommendations.push({ kind: 'practice', text: 'Làm thêm vài lượt luyện tập để MathKids hiểu em hơn', to: '/bai-tap' });

  return {
    enough,
    rules: R,
    totals: { answered, correct, accuracy: pct(correct, answered) },
    byTopic,
    strengths,
    weaknesses,
    trend: { recent, previous, direction },
    activity: {
      activeDaysLast7: activeDays.size,
      lessonsCompleted,
      lessonsTotal: order.length,
      lessonsInProgress,
      tests: tests.length,
      avgTestScore: avgScore,
      games: games.length,
    },
    next: nextLesson ? { lessonId: nextLesson.id, number: nextLesson.number, title: nextLesson.title } : null,
    recommendations,
  };
}

const TREND_TEXT = { up: 'tiến bộ', down: 'giảm một chút', flat: 'giữ vững' };
const fmtScore = (x) => String(x).replace('.', ',');

/** Các dòng số liệu gửi cho Trợ lý AI (không có tên, email hay mã tài khoản). */
export function insightsToFacts(ins) {
  const lines = [];
  const { totals, activity } = ins;
  if (!ins.enough) {
    lines.push(`- Chưa đủ dữ liệu để nhận xét điểm mạnh, điểm yếu (mới có ${totals.answered} câu trả lời; cần ít nhất ${ins.rules.minTotal} câu).`);
  } else {
    lines.push(`- Đã trả lời ${totals.answered} câu (lần làm đầu tiên), đúng ${totals.correct} câu (${totals.accuracy}%).`);
    if (ins.strengths.length) lines.push(`- Chủ đề làm tốt: ${ins.strengths.map((t) => `${t.title} (${t.accuracy}%, ${t.answered} câu)`).join('; ')}.`);
    if (ins.weaknesses.length) lines.push(`- Chủ đề cần ôn thêm: ${ins.weaknesses.map((t) => `${t.title} (${t.accuracy}%, ${t.answered} câu)`).join('; ')}.`);
    if (!ins.strengths.length && !ins.weaknesses.length) lines.push('- Chưa có chủ đề nào đủ số câu để xếp là làm tốt hay cần ôn.');
  }
  if (ins.trend.direction) {
    lines.push(`- 7 ngày gần đây đúng ${ins.trend.recent.accuracy}% (7 ngày trước đó ${ins.trend.previous.accuracy}%): ${TREND_TEXT[ins.trend.direction]}.`);
  }
  lines.push(`- Số ngày có học trong 7 ngày qua: ${activity.activeDaysLast7}.`);
  lines.push(`- Bài học đã xong: ${activity.lessonsCompleted}/${activity.lessonsTotal}; đang học dở: ${activity.lessonsInProgress}.`);
  if (activity.tests) lines.push(`- Bài kiểm tra đã làm: ${activity.tests}; điểm trung bình ${Math.min(activity.tests, 5)} bài gần nhất: ${fmtScore(activity.avgTestScore)}/10.`);
  if (activity.games) lines.push(`- Số lượt chơi trò chơi Toán: ${activity.games}.`);
  if (ins.next) lines.push(`- Bài nên học tiếp: Bài ${ins.next.number}. ${ins.next.title}.`);
  return lines.join('\n');
}
