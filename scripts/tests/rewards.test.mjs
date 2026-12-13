// Kiểm thử ĐỘNG LỰC HỌC TẬP: XP, cấp độ, huy hiệu, chuỗi ngày, nhiệm vụ – tính lại từ dữ liệu, không cộng trùng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRewards, levelInfo, levelMinXp, dayKey, weekKey, questsForDay, questsForWeek, XP_RULES, BADGES, activityEvents } from '../../src/domain/rewards.js';
import { recordGameSession } from '../../src/domain/games.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { createEmptyProgress, normalizeProgress } from '../../src/domain/progressModel.js';
import * as act from '../../src/domain/legacyActions.js';
import * as seq from '../../src/domain/sequence.js';
import { migrateV1toV2 } from '../../src/domain/migrate.js';
import { TOPICS } from '../../src/data/curriculum.js';
import { SPECS, ORDER, OPTS, sampleV1 } from './fixtures.mjs';

const DAY = 86_400_000;
const T0 = new Date(2026, 11, 7, 9, 0, 0).getTime(); // thứ Hai 07/12/2026, 9 giờ sáng (giờ máy)
const topics = TOPICS.map((t) => ({ id: t.id, lessonIds: t.lessonIds }));

function learnAll(p, id, t) {
  const spec = SPECS.get(id);
  let q = p;
  const conf = (k) => { q = seq.confirmSection(q, id, k, spec, ORDER, t).progress; };
  const ans = (qid) => { q = seq.recordAttempt(q, id, qid, { id: `a-${id}-${qid}`, correct: true, at: t }, spec, ORDER).progress; };
  conf('objectives'); spec.warmUpIds.forEach(ans);
  for (let i = 0; i < spec.discoverySteps; i++) q = seq.markDiscoveryStepSeen(q, id, i, spec, ORDER, t).progress;
  conf('discovery'); conf('theory'); conf('examples'); [...spec.practiceIds, ...spec.applicationIds].forEach(ans); conf('textbook');
  return q;
}

test('RW1. Cấp độ: ngưỡng 0, 100, 300, 600, 1000…; cấp cao nhất 15', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(levelMinXp), [0, 100, 300, 600, 1000]);
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  assert.equal(levelInfo(1000).level, 5);
  assert.equal(levelInfo(10 ** 9).level, 15);
  assert.equal(levelInfo(10 ** 9).max, true);
  const l = levelInfo(200);
  assert.equal(l.toNext, 100);
  assert.ok(l.progress > 0.49 && l.progress < 0.51);
});

test('RW2. XP tính từ dữ liệu: học xong 1 bài = 8 phần + bài + câu đúng lần đầu; gộp với chính nó / tải lại không cộng trùng', () => {
  const spec = SPECS.get('bai-1');
  const p = learnAll(createEmptyProgress(), 'bai-1', T0);
  const r = computeRewards(p, { now: T0, topics });
  const base = 8 * XP_RULES.section + XP_RULES.lesson + spec.questionIds.length * XP_RULES.firstCorrect;
  assert.ok(r.xp >= base, `${r.xp} ≥ ${base}`);
  // XP = phần cơ bản + thưởng nhiệm vụ (bội của 20)
  assert.equal((r.xp - base) % XP_RULES.dailyQuest, 0);
  const again = computeRewards(mergeProgress(p, p), { now: T0, topics });
  assert.equal(again.xp, r.xp, 'gộp lặp lại không cộng trùng');
  assert.equal(computeRewards(JSON.parse(JSON.stringify(p)), { now: T0, topics }).xp, r.xp, 'tải lại không cộng trùng');
  // trả lời lại câu đã đúng → không thêm XP câu đúng lần đầu
  const p2 = seq.recordAttempt(p, 'bai-1', spec.questionIds[0], { id: 'a-lai', correct: true, at: T0 + 1000 }, spec, ORDER).progress;
  assert.equal(computeRewards(p2, { now: T0, topics }).xp, r.xp);
});

test('RW3. Hai thiết bị cùng chơi/luyện tập → XP của bản gộp = tổng các hoạt động KHÁC NHAU (hợp theo ID)', () => {
  let a = createEmptyProgress();
  let b = createEmptyProgress();
  a = act.recordPracticeSession(a, [{ lessonId: 'bai-1', correct: true }, { lessonId: 'bai-1', correct: false }], { id: 'ps-a', at: T0 });
  b = act.recordPracticeSession(b, [{ lessonId: 'bai-2', correct: true }], { id: 'ps-b', at: T0 + 1000 });
  a = recordGameSession(a, { gameId: 'duong-dua', level: 1, stars: 3, score: 100, correct: 10, total: 10, completed: true }, { id: 'gm-a', at: T0 + 2000 });
  b = recordGameSession(b, { gameId: 'ban-bong', level: 1, stars: 1, score: 40, correct: 5, total: 10, completed: true }, { id: 'gm-b', at: T0 + 3000 });
  const shared = act.saveTestResult(createEmptyProgress(), { id: 'kt-1', finishedAt: T0 + 4000, score: 9, total: 10, correct: 9, details: [] });
  a = mergeProgress(a, shared); b = mergeProgress(b, shared);
  const m = mergeProgress(a, b);
  const ev = activityEvents(m);
  assert.equal(ev.filter((e) => e.kind === 'test').length, 1, 'bài kiểm tra chung chỉ tính 1 lần');
  const r = computeRewards(m, { now: T0, topics });
  const expectBase = (XP_RULES.practiceSession + 2 * 1) + (XP_RULES.practiceSession + 2 * 1)
    + (XP_RULES.gameCompleted + 3 * XP_RULES.gamePerStar) + (XP_RULES.gameCompleted + 1 * XP_RULES.gamePerStar)
    + (XP_RULES.testBase + 9 * XP_RULES.testPerPoint);
  assert.equal((r.xp - expectBase) % XP_RULES.dailyQuest === 0 || (r.xp - expectBase) % XP_RULES.weeklyQuest === 0, true);
  assert.ok(r.xp >= expectBase);
  assert.equal(computeRewards(mergeProgress(m, a), { now: T0, topics }).xp, r.xp);
  assert.equal(r.counters.games, 2);
  assert.equal(r.counters.distinctGames, 2);
  assert.equal(r.counters.threeStarGames, 1);
  for (const id of ['game-1', 'game-3stars', 'test-1', 'practice-1']) assert.ok(r.badges.find((x) => x.id === id).unlocked, id);
});

test('RW4. Chuỗi ngày: 3 ngày liên tiếp → 3; nghỉ hôm nay vẫn giữ chuỗi tới hôm qua; nghỉ 2 ngày → 0; kỉ lục giữ nguyên', () => {
  let p = createEmptyProgress();
  for (let d = 0; d < 3; d++) p = act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }], { id: `ps-${d}`, at: T0 + d * DAY });
  const today = computeRewards(p, { now: T0 + 2 * DAY + 3600_000, topics });
  assert.equal(today.streak.current, 3);
  assert.equal(today.streak.today, true);
  assert.equal(computeRewards(p, { now: T0 + 3 * DAY, topics }).streak.current, 3, 'hôm nay chưa học: chuỗi vẫn còn');
  const lost = computeRewards(p, { now: T0 + 4 * DAY, topics });
  assert.equal(lost.streak.current, 0);
  assert.equal(lost.streak.best, 3);
  assert.ok(lost.badges.find((b) => b.id === 'streak-3').unlocked);
  assert.equal(lost.streak.last14.length, 14);
  // huy hiệu có ngày đạt = lúc đủ điều kiện (ngày thứ 3)
  assert.equal(dayKey(lost.badges.find((b) => b.id === 'streak-3').unlockedAt), dayKey(T0 + 2 * DAY));
});

test('RW5. Nhiệm vụ: cố định theo ngày/tuần (mọi thiết bị như nhau), hoàn thành → +XP một lần', () => {
  const k = dayKey(T0);
  assert.deepEqual(questsForDay(k).map((q) => q.id), questsForDay(k).map((q) => q.id));
  assert.equal(questsForDay(k).length, 3);
  assert.equal(new Set(questsForDay(k).map((q) => q.id)).size, 3);
  assert.equal(questsForWeek(weekKey(T0)).length, 3);
  assert.equal(weekKey(T0 + 3 * DAY), weekKey(T0), 'cùng tuần (thứ Hai → thứ Năm)');
  // làm đủ mọi loại hoạt động trong ngày → hoàn thành cả 3 nhiệm vụ của ngày
  let p = createEmptyProgress();
  p = learnAll(p, 'bai-1', T0);
  p = learnAll(p, 'bai-2', T0 + 60_000);
  p = act.recordPracticeSession(p, Array.from({ length: 10 }, () => ({ lessonId: 'bai-1', correct: true })), { id: 'ps-1', at: T0 + 120_000 });
  for (let i = 0; i < 2; i++) p = recordGameSession(p, { gameId: i ? 'ban-bong' : 'duong-dua', level: 1, stars: 3, score: 100, correct: 10, total: 10, completed: true }, { id: `gm-${i}`, at: T0 + 180_000 + i });
  const r = computeRewards(p, { now: T0 + 200_000, topics });
  assert.equal(r.daily.quests.filter((q) => q.done).length, 3, JSON.stringify(r.daily.quests));
  assert.ok(r.daily.quests.every((q) => q.value <= q.target));
  const r2 = computeRewards(mergeProgress(p, p), { now: T0 + 200_000, topics });
  assert.equal(r2.xp, r.xp);
});

test('RW6. Dữ liệu chuyển từ v1: tính XP và huy hiệu, KHÔNG tính chuỗi ngày / nhiệm vụ; huy hiệu không trùng; đủ danh sách', () => {
  const { progress } = migrateV1toV2(sampleV1(), OPTS);
  const r = computeRewards(normalizeProgress(progress), { now: OPTS.now, topics });
  assert.ok(r.xp > 0);
  assert.ok(r.badges.find((b) => b.id === 'lesson-1').unlocked, 'bài hoàn thành từ v1 vẫn được huy hiệu');
  assert.ok(r.badges.find((b) => b.id === 'practice-1').unlocked);
  assert.equal(r.streak.current, 0, 'bài hoàn thành lúc chuyển đổi không tạo chuỗi ngày');
  assert.equal(r.questsDone, 0);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  assert.equal(r.badges.length, BADGES.length);
  // tiến độ rỗng: không có gì, không lỗi
  const e = computeRewards(createEmptyProgress(), { now: T0, topics });
  assert.deepEqual([e.xp, e.level.level, e.streak.current, e.badges.filter((b) => b.unlocked).length], [0, 1, 0, 0]);
});
