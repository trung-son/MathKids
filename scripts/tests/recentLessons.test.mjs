// recentLessons làm bằng chứng quyền truy cập di sản (loại C).
// v1 ghi recentLessons trong useEffect của LessonPage ngay khi trang bài được mở (mọi kích thước màn hình, không cần cuộn).
// Chạy: node --test scripts/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyV1Lesson, migrateV1toV2, planMigration, recentLessonIds } from '../../src/domain/migrate.js';
import { toLegacyView, normalizeProgress, createEmptyProgress } from '../../src/domain/progressModel.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { isLessonUnlocked } from '../../src/domain/sequence.js';
import { createLocalAdapter, V1_KEY, V1_BACKUP_KEY } from '../../src/services/storage.js';
import { computeAchievements } from '../../src/data/achievements.js';
import { OPTS, NOW, SPECS, ADDED, ORDER, ALL_SEEN, emptyV1, sampleV1, oldQuestions, answersFor } from './fixtures.mjs';

const rec = (...ids) => ids.map((id, i) => ({ lessonId: id, at: 1_700_002_000_000 - i * 1000 }));
const cls = (id, activity, inRecent) => classifyV1Lesson({ activity, completedValue: undefined, spec: SPECS.get(id), addedIds: ADDED, inRecent });

test('R1. Chỉ có recentLessons (vd. mở trang trên điện thoại, không cuộn) → C: quyền di sản, không hoàn thành, giao diện như v1', () => {
  const v = emptyV1();
  v.recentLessons = rec('bai-20');
  const { progress: p, report } = migrateV1toV2(v, OPTS);
  const L = p.lessons['bai-20'];
  assert.deepEqual(report.classes.C, ['bai-20']);
  assert.deepEqual(report.recentOnly, ['bai-20']);
  assert.deepEqual(report.classes.D, []);
  assert.deepEqual([L.access, L.completedAt, L.source, L.markedAt], ['v1-legacy', null, null, null]);
  assert.deepEqual([L.seen, L.answers], [{}, {}]);
  // (điều chỉnh sau GĐ 4) mọi bài đều mở tự do; quyền di sản chỉ còn là dữ liệu được giữ nguyên
  assert.equal(isLessonUnlocked(p, ORDER, 'bai-20'), true);
  assert.equal(isLessonUnlocked(p, ORDER, 'bai-21'), true);
  assert.equal(isLessonUnlocked(p, ORDER, 'bai-19'), true);
  // giao diện GĐ 2–3: không có bài hoàn thành, không có hoạt động bài – như v1
  const view = toLegacyView(p);
  assert.deepEqual(view.completedLessons, {});
  assert.deepEqual(view.lessonActivity, {});
  assert.deepEqual(view.recentLessons, v.recentLessons);
  assert.deepEqual(computeAchievements(view), computeAchievements(v));
  // bản ghi lessonActivity rỗng + có trong recentLessons → vẫn C
  v.lessonActivity['bai-20'] = { seen: {}, answers: {} };
  assert.deepEqual(migrateV1toV2(v, OPTS).report.classes.C, ['bai-20']);
  // hàm phân loại
  assert.equal(cls('bai-20', undefined, false), 'D');
  assert.equal(cls('bai-20', undefined, true), 'C');
  assert.equal(cls('bai-20', { seen: {}, answers: {} }, true), 'C');
  assert.equal(cls('bai-20', undefined), 'D'); // mặc định inRecent = false (giữ hành vi cũ khi không truyền)
});

test('R2. Có cả recentLessons và seen/answers → C, giữ nguyên seen/answers; không tính vào recentOnly', () => {
  const v = emptyV1();
  v.recentLessons = rec('bai-6', 'bai-8');
  v.lessonActivity['bai-6'] = { seen: { objectives: true }, answers: {} };
  v.lessonActivity['bai-8'] = { seen: { objectives: true, warmUp: true }, answers: answersFor(oldQuestions('bai-8').slice(0, 3)) };
  const { progress: p, report } = migrateV1toV2(v, OPTS);
  assert.deepEqual(report.classes.C.sort(), ['bai-6', 'bai-8']);
  assert.deepEqual(report.recentOnly, []);
  assert.deepEqual(p.lessons['bai-6'].seen, { objectives: NOW });
  assert.deepEqual(Object.keys(p.lessons['bai-8'].seen).sort(), ['objectives', 'warmUp']);
  assert.equal(Object.keys(p.lessons['bai-8'].answers).length, 3);
  for (const id of ['bai-6', 'bai-8']) assert.deepEqual([p.lessons[id].access, p.lessons[id].completedAt], ['v1-legacy', null], id);
});

test('R3. Bài ngoài 8 bài gần nhất: giữ quyền di sản nhờ bằng chứng khác; không có bằng chứng → D (vắng mặt không phải bằng chứng "chưa mở")', () => {
  const v = emptyV1();
  v.recentLessons = rec('bai-30', 'bai-29', 'bai-28', 'bai-27', 'bai-26', 'bai-25', 'bai-24', 'bai-23'); // đủ 8 bài
  v.lessonActivity['bai-5'] = { seen: { objectives: true }, answers: {} };                                // ngoài danh sách, có seen
  v.lessonActivity['bai-10'] = { seen: {}, answers: answersFor(oldQuestions('bai-10').slice(0, 1)) };      // ngoài danh sách, có answers
  v.completedLessons['bai-11'] = 1_700_000_000_000;                                                        // ngoài danh sách, đã đánh dấu
  v.lessonActivity['bai-13'] = { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-13')) };     // ngoài danh sách, đủ điều kiện B
  v.lessonActivity['bai-12'] = { seen: {}, answers: {} };                                                  // ngoài danh sách, không bằng chứng
  const { progress: p, report } = migrateV1toV2(v, OPTS);
  assert.deepEqual(report.classes.C.sort(), ['bai-10', 'bai-23', 'bai-24', 'bai-25', 'bai-26', 'bai-27', 'bai-28', 'bai-29', 'bai-30', 'bai-5']);
  assert.deepEqual(report.recentOnly.sort(), ['bai-23', 'bai-24', 'bai-25', 'bai-26', 'bai-27', 'bai-28', 'bai-29', 'bai-30']);
  assert.deepEqual(report.classes.A, ['bai-11']);
  assert.deepEqual(report.classes.B, ['bai-13']);
  assert.deepEqual(report.classes.D, ['bai-12']);
  for (const id of ['bai-5', 'bai-10', 'bai-11', 'bai-13']) assert.equal(p.lessons[id].access, 'v1-legacy', id);
  assert.equal(p.lessons['bai-12'], undefined);
  assert.equal(p.lessons['bai-31'], undefined);
  assert.equal(p.recentLessons.length, 8);
});

test('R4. Bài loại A/B đồng thời có trong recentLessons → giữ nguyên A/B; recentLessons không nâng thành B', () => {
  const v = sampleV1();
  v.recentLessons = rec('bai-1', 'bai-3', 'bai-9', 'bai-2', 'bai-4');
  const base = migrateV1toV2(sampleV1(), OPTS);
  const { progress: p, report } = migrateV1toV2(v, OPTS);
  assert.deepEqual(report.classes.A.sort(), ['bai-1', 'bai-2', 'bai-40']);
  assert.deepEqual(report.classes.B.sort(), ['bai-3', 'bai-9']);
  assert.deepEqual(report.classes.C.sort(), base.report.classes.C.sort());
  assert.deepEqual(report.recentOnly, []);
  for (const id of ['bai-1', 'bai-2', 'bai-3', 'bai-9', 'bai-4']) assert.deepEqual(p.lessons[id], base.progress.lessons[id], id);
  assert.equal(p.lessons['bai-1'].markedAt, v.completedLessons['bai-1']);
  assert.equal(p.lessons['bai-3'].markedAt, null);
  // có trong danh sách + đủ 8 seen nhưng thiếu 1 câu cũ → C, không phải B
  const w = emptyV1();
  w.recentLessons = rec('bai-14');
  w.lessonActivity['bai-14'] = { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-14').slice(1)) };
  const r = migrateV1toV2(w, OPTS);
  assert.deepEqual(r.report.classes.C, ['bai-14']);
  assert.equal(r.progress.lessons['bai-14'].completedAt, null);
});

test('R5. recentLessons không hợp lệ / ID không tồn tại → không dùng làm bằng chứng, không lỗi, không tạo orphans hay bài giả', () => {
  for (const bad of ['x', 5, null, {}, { 0: { lessonId: 'bai-8', at: 1 } }, true]) {
    const v = emptyV1();
    v.recentLessons = bad;
    const r = migrateV1toV2(v, OPTS);
    assert.deepEqual(r.progress.lessons, {}, JSON.stringify(bad));
    assert.deepEqual(r.progress.recentLessons, []);
    assert.equal(r.progress.orphans, null);
  }
  const v = emptyV1();
  v.recentLessons = [
    null, 5, 'bai-8', ['bai-8'],
    { lessonId: 7, at: 1 }, { lessonId: 'bai-8' }, { lessonId: 'bai-8', at: 'hôm qua' }, { lessonId: 'bai-8', at: -1 }, { lessonId: 'bai-8', at: NaN },
    { lessonId: 'bai-999', at: 1 }, { lessonId: '__proto__', at: 1 }, { lessonId: 'constructor', at: 1 }, { lessonId: '', at: 1 },
    { lessonId: 'bai-15', at: 2 }, { lessonId: 'bai-15', at: 1 }, // trùng → chỉ một bản ghi bài
  ];
  const { progress: p, report } = migrateV1toV2(v, OPTS);
  assert.deepEqual(Object.keys(p.lessons), ['bai-15']);
  assert.deepEqual(report.classes.C, ['bai-15']);
  assert.deepEqual(report.orphanLessons, []);
  assert.equal(p.orphans, null);
  assert.equal(Object.getPrototypeOf(p.lessons), Object.prototype);
  assert.deepEqual([...recentLessonIds(v, SPECS)], ['bai-15']);
  assert.deepEqual([...recentLessonIds(null, SPECS)], []);
  // mục đúng dạng vẫn giữ trong recentLessons như trước (Trang chủ tự bỏ ID không tồn tại, giống v1)
  assert.deepEqual(p.recentLessons.map((r) => r.lessonId), ['bai-999', '__proto__', 'constructor', '', 'bai-15', 'bai-15']);
  // bài không còn trong nội dung (bai-99, đã ở orphans) có trong recentLessons → vẫn chỉ ở orphans, không thành bài
  const s = sampleV1();
  s.recentLessons = rec('bai-99');
  const r2 = migrateV1toV2(s, OPTS);
  assert.deepEqual(r2.report.orphanLessons, ['bai-99']);
  assert.equal(r2.progress.lessons['bai-99'], undefined);
  assert.equal(JSON.stringify(normalizeProgress(r2.progress)), JSON.stringify(r2.progress));
});

test('R6. Quyền di sản từ recentLessons không bị gỡ khi gộp hay khi bài trước hoàn thành; chạy lại không chuyển đổi lại; v1 không đổi', () => {
  const v = emptyV1();
  v.recentLessons = rec('bai-20');
  const raw = JSON.stringify(v);
  const plan = planMigration({ v1Raw: raw, backupRaw: null, v2Raw: null }, OPTS);
  assert.equal(plan.status, 'migrated');
  assert.equal(plan.backupWrite, raw);
  assert.equal(JSON.stringify(v), raw);
  const p = plan.v2Write;
  assert.equal(planMigration({ v1Raw: raw, backupRaw: raw, v2Raw: JSON.stringify(p) }, OPTS).status, 'already-v2');
  const acct = createEmptyProgress();
  for (const m of [mergeProgress(p, acct), mergeProgress(acct, p)]) assert.equal(m.lessons['bai-20'].access, 'v1-legacy');
  // bài 19 hoàn thành sau đó → bài 20 vẫn giữ quyền di sản, vẫn chưa hoàn thành
  const q = normalizeProgress(structuredClone(p));
  q.lessons['bai-19'] = { ...structuredClone(q.lessons['bai-20']), access: null, completedAt: NOW + 5, source: 'v2' };
  const m = mergeProgress(q, p);
  assert.equal(m.lessons['bai-20'].access, 'v1-legacy');
  assert.equal(m.lessons['bai-20'].completedAt, null);
  assert.equal(isLessonUnlocked(m, ORDER, 'bai-20'), true);
});

test('R7. LocalAdapter: bài chỉ có trong recentLessons → C có quyền di sản; tải lại không đổi; v1 và sao lưu nguyên văn', () => {
  const m = new Map();
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, val) => m.set(k, String(val)), removeItem: (k) => m.delete(k) };
  let t = NOW;
  let n = 0;
  const ad = () => createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: () => ++t, randomId: () => `r${++n}` });
  const v = emptyV1();
  v.recentLessons = [{ lessonId: 'bai-33', at: 1_700_000_000_000 }, { lessonId: 'bai-1', at: 1_699_999_000_000 }];
  v.completedLessons['bai-1'] = 1_699_000_000_000;
  const raw = JSON.stringify(v);
  m.set(V1_KEY, raw);
  const r = ad().load();
  assert.equal(r.status, 'migrated');
  assert.deepEqual(r.report.classes.C, ['bai-33']);
  assert.deepEqual(r.report.recentOnly, ['bai-33']);
  assert.deepEqual(r.report.classes.A, ['bai-1']);
  assert.deepEqual([r.progress.lessons['bai-33'].access, r.progress.lessons['bai-33'].completedAt], ['v1-legacy', null]);
  const view = toLegacyView(r.progress);
  assert.deepEqual(view.completedLessons, v.completedLessons);
  assert.deepEqual(view.recentLessons, v.recentLessons);
  assert.deepEqual(view.lessonActivity, {});
  const again = ad().load();
  assert.equal(again.status, 'already-v2');
  assert.deepEqual(again.progress, r.progress);
  assert.equal(m.get(V1_KEY), raw);
  assert.equal(m.get(V1_BACKUP_KEY), raw);
});
