// Kiểm thử chuyển đổi v1 → v2 (GĐ 1). Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseV1, classifyV1Lesson, migrateV1toV2, planMigration } from '../../src/domain/migrate.js';
import { toLegacyView, practiceTotals, summarizeAnswer, normalizeProgress, createEmptyProgress } from '../../src/domain/progressModel.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { computeAchievements } from '../../src/data/achievements.js';
import { OPTS, NOW, SOURCE, SPECS, ADDED, ALL_SEEN, emptyV1, sampleV1, oldQuestions, addedQuestions, answersFor } from './fixtures.mjs';

const classify = (id, activity, completedValue) => classifyV1Lesson({ activity, completedValue, spec: SPECS.get(id), addedIds: ADDED });

test('1. Không có v1 → kế hoạch tạo v2 rỗng, không ghi sao lưu', () => {
  const plan = planMigration({ v1Raw: null, backupRaw: null, v2Raw: null }, OPTS);
  assert.equal(plan.status, 'fresh');
  assert.equal(plan.backupWrite, null);
  assert.deepEqual(plan.v2Write, createEmptyProgress());
});

test('2. Loại A: đã đánh dấu trong v1 → hoàn thành v1-marked, giữ thời điểm v1, KHÔNG tạo doneAt giả', () => {
  const v = emptyV1();
  v.completedLessons['bai-2'] = 1_700_000_200_000;
  const { progress, report } = migrateV1toV2(v, OPTS);
  const L = progress.lessons['bai-2'];
  assert.deepEqual(report.classes.A, ['bai-2']);
  assert.equal(L.completedAt, 1_700_000_200_000);
  assert.equal(L.source, 'v1-marked');
  assert.equal(L.access, 'v1-legacy');
  assert.deepEqual(L.sections, {});
});

test('2b. Loại A với giá trị không phải thời điểm (true) → thời điểm chuyển đổi', () => {
  const v = emptyV1();
  v.completedLessons['bai-5'] = true;
  assert.equal(migrateV1toV2(v, OPTS).progress.lessons['bai-5'].completedAt, NOW);
});

test('3. Loại B: đủ 8 seen + đủ câu cũ (câu bổ sung chưa làm) → hoàn thành v1-proven', () => {
  assert.ok(addedQuestions('bai-3').length === 1);
  assert.equal(classify('bai-3', { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-3')) }), 'B');
  const v = emptyV1();
  v.lessonActivity['bai-3'] = { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-3')) };
  const L = migrateV1toV2(v, OPTS).progress.lessons['bai-3'];
  assert.equal(L.completedAt, NOW);
  assert.equal(L.source, 'v1-proven');
  assert.deepEqual(L.sections, {});
});

test('4. Thiếu 1 khoá seen → C (không hoàn thành, giữ quyền di sản)', () => {
  for (const k of Object.keys(ALL_SEEN)) {
    const seen = { ...ALL_SEEN };
    delete seen[k];
    assert.equal(classify('bai-8', { seen, answers: answersFor(oldQuestions('bai-8')) }), 'C', `thiếu ${k}`);
  }
});

test('5. Thiếu 1 câu cũ → C', () => {
  const qs = oldQuestions('bai-15');
  for (let i = 0; i < qs.length; i++) {
    const ans = answersFor(qs);
    delete ans[qs[i]];
    assert.equal(classify('bai-15', { seen: { ...ALL_SEEN }, answers: ans }), 'C', `thiếu ${qs[i]}`);
  }
});

test('6. Đủ câu cũ, thiếu câu bổ sung → vẫn B (câu trong questionUpdates không tính)', () => {
  for (const id of ['bai-1', 'bai-4', 'bai-9', 'bai-13']) {
    assert.ok(addedQuestions(id).length >= 1, id);
    assert.equal(classify(id, { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions(id)) }), 'B', id);
  }
});

test('7. Có câu bổ sung nhưng thiếu câu cũ → C', () => {
  const ans = answersFor([...oldQuestions('bai-4').slice(1), ...addedQuestions('bai-4')]);
  assert.equal(classify('bai-4', { seen: { ...ALL_SEEN }, answers: ans }), 'C');
});

test('8. Câu làm SAI vẫn tính là đã làm (B khi mọi câu cũ đều sai)', () => {
  assert.equal(classify('bai-20', { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-20'), () => false) }), 'B');
  const v = emptyV1();
  v.lessonActivity['bai-20'] = { seen: { objectives: true }, answers: { [oldQuestions('bai-20')[0]]: false } };
  const s = summarizeAnswer(migrateV1toV2(v, OPTS).progress.lessons['bai-20'].answers[oldQuestions('bai-20')[0]]);
  assert.deepEqual([s.attempted, s.count, s.bestCorrect, s.lastCorrect], [true, 1, false, false]);
});

test('9. Chỉ mở trang (seen.objectives) → C: quyền di sản, không hoàn thành', () => {
  assert.equal(classify('bai-6', { seen: { objectives: true }, answers: {} }), 'C');
  const v = emptyV1();
  v.lessonActivity['bai-6'] = { seen: { objectives: true }, answers: {} };
  const L = migrateV1toV2(v, OPTS).progress.lessons['bai-6'];
  assert.equal(L.completedAt, null);
  assert.equal(L.access, 'v1-legacy');
  assert.deepEqual(L.seen, { objectives: NOW });
});

test('10. Không có hoạt động → D (không tạo bản ghi bài)', () => {
  assert.equal(classify('bai-7', { seen: {}, answers: {} }), 'D');
  assert.equal(classify('bai-7', undefined), 'D');
  const v = emptyV1();
  v.lessonActivity['bai-7'] = { seen: {}, answers: {} };
  assert.equal(migrateV1toV2(v, OPTS).progress.lessons['bai-7'], undefined);
});

test('11. Giữ nguyên recentLessons, tests (kể cả details, đúng thứ tự), settings, tên → nickname', () => {
  const v1 = sampleV1();
  const { progress } = migrateV1toV2(v1, OPTS);
  assert.deepEqual(progress.recentLessons, v1.recentLessons);
  assert.deepEqual(progress.tests, v1.tests);
  assert.equal(progress.profile.nickname, 'HS mẫu');
  assert.equal(progress.settings.largeText, true);
  assert.equal(progress.settings.reduceMotion, false);
});

test('12. practice v1 → một bản ghi v1-aggregate, tổng không đổi', () => {
  const v1 = sampleV1();
  const { progress } = migrateV1toV2(v1, OPTS);
  assert.equal(progress.practiceSessions.length, 1);
  assert.equal(progress.practiceSessions[0].id, `v1-aggregate:${SOURCE}`);
  assert.deepEqual(practiceTotals(progress), v1.practice);
});

test('13. Chạy lại an toàn: cùng đầu vào → cùng kết quả; không ghi đè v2; sao lưu nguyên văn, chỉ một lần', () => {
  const v1Raw = JSON.stringify(sampleV1());
  const a = planMigration({ v1Raw, backupRaw: null, v2Raw: null }, OPTS);
  const b = planMigration({ v1Raw, backupRaw: null, v2Raw: null }, OPTS);
  assert.deepEqual(a, b);
  assert.equal(a.status, 'migrated');
  assert.equal(a.backupWrite, v1Raw); // chép nguyên văn từng ký tự
  // lần 2: đã có sao lưu và đã có v2 → không ghi gì thêm
  const again = planMigration({ v1Raw, backupRaw: v1Raw, v2Raw: JSON.stringify(a.v2Write) }, OPTS);
  assert.equal(again.status, 'already-v2');
  assert.equal(again.backupWrite, null);
  assert.equal(again.v2Write, null);
  // có v2 nhưng chưa có sao lưu → chỉ ghi sao lưu
  const onlyBackup = planMigration({ v1Raw, backupRaw: null, v2Raw: JSON.stringify(a.v2Write) }, OPTS);
  assert.equal(onlyBackup.backupWrite, v1Raw);
  assert.equal(onlyBackup.v2Write, null);
  // kế hoạch không bao giờ có lệnh ghi/xoá khoá v1
  for (const plan of [a, again, onlyBackup]) assert.deepEqual(Object.keys(plan).sort(), ['backupWrite', 'report', 'status', 'v2Write']);
});

test('14. v1 hỏng → không lỗi, sao lưu nguyên văn, v2 rỗng; phần hợp lệ trong v1 sai kiểu vẫn chuyển được', () => {
  for (const raw of ['{không phải json', '"chuỗi"', '[1,2,3]', 'null', '42']) {
    const plan = planMigration({ v1Raw: raw, backupRaw: null, v2Raw: null }, OPTS);
    assert.equal(plan.status, 'v1-invalid', raw);
    assert.equal(plan.backupWrite, raw);
    assert.deepEqual(plan.v2Write, createEmptyProgress());
  }
  const weird = { version: 1, completedLessons: 'sai', lessonActivity: { 'bai-1': 5, 'bai-2': { seen: 'x', answers: [1] }, 'bai-3': { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-3')) } }, practice: { sessions: 'ba', answered: -4 }, tests: 'không', recentLessons: [null, { lessonId: 'bai-3', at: 5 }] };
  const { progress, report } = migrateV1toV2(weird, OPTS);
  assert.equal(progress.lessons['bai-3'].source, 'v1-proven');
  assert.deepEqual(report.classes.D.sort(), ['bai-1', 'bai-2']);
  assert.deepEqual(progress.tests, []);
  assert.deepEqual(progress.recentLessons, [{ lessonId: 'bai-3', at: 5 }]);
  assert.equal(parseV1(undefined).ok, false);
});

test('15. Bài/câu/khoá không còn khớp nội dung → giữ trong orphans, không mất', () => {
  const v1 = sampleV1();
  const { progress, report } = migrateV1toV2(v1, OPTS);
  assert.deepEqual(report.orphanLessons, ['bai-99']);
  assert.deepEqual(progress.orphans.lessons['bai-99'].activity, v1.lessonActivity['bai-99']);
  assert.equal(progress.orphans.answers['bai-1']['cau-khong-ton-tai'], true);
  assert.equal(progress.orphans.seen['bai-12'].abc, true);
});

test('16. Số liệu dẫn xuất: giao diện (GĐ 4) thấy bài A như v1 (cùng thời điểm) + bài B là hoàn thành; mọi số liệu khác như v1', () => {
  const v1 = sampleV1();
  const { progress, report } = migrateV1toV2(v1, OPTS);
  assert.deepEqual(report.classes.A.sort(), ['bai-1', 'bai-2', 'bai-40']);
  assert.deepEqual(report.classes.B.sort(), ['bai-3', 'bai-9']);
  assert.deepEqual(report.classes.C.sort(), ['bai-12', 'bai-4', 'bai-6']);
  const view = toLegacyView(progress);
  // GĐ 4: hoàn thành lấy từ completedAt – bài A giữ đúng thời điểm v1, bài B (v1-proven) dùng thời điểm chuyển đổi
  assert.deepEqual(view.completedLessons, { ...v1.completedLessons, 'bai-3': NOW, 'bai-9': NOW });
  // mô hình mới: A và B đều có completedAt (dùng từ GĐ 4)
  assert.deepEqual(Object.keys(progress.lessons).filter((id) => progress.lessons[id].completedAt).sort(), ['bai-1', 'bai-2', 'bai-3', 'bai-40', 'bai-9']);
  assert.equal(progress.lessons['bai-3'].markedAt, null);
  assert.equal(progress.lessons['bai-1'].markedAt, v1.completedLessons['bai-1']);
  // luyện tập, kiểm tra, bài gần đây, hồ sơ, cài đặt giữ nguyên
  assert.deepEqual(view.practice, v1.practice);
  assert.deepEqual(view.tests, v1.tests);
  assert.deepEqual(view.recentLessons, v1.recentLessons);
  assert.equal(view.profile.name, v1.profile.name);
  assert.deepEqual(view.settings, v1.settings);
  // câu trả lời hiển thị như v1 (lần gần nhất), seen như v1 (trừ khoá lạ đã vào orphans)
  for (const id of ['bai-1', 'bai-3', 'bai-4', 'bai-9']) {
    const known = Object.fromEntries(Object.entries(v1.lessonActivity[id].answers).filter(([q]) => SPECS.get(id).questionIds.includes(q)));
    assert.deepEqual(view.lessonActivity[id].answers, known, id);
    assert.deepEqual(view.lessonActivity[id].seen, v1.lessonActivity[id].seen, id);
  }
  // huy hiệu: như v1 cộng thêm 2 bài B được công nhận
  assert.deepEqual(computeAchievements(view), computeAchievements({ ...v1, completedLessons: view.completedLessons }));
});

test('16b. Hai thiết bị cùng chuyển đổi v1 rồi gộp → lượt thử v1 của cả hai đều được giữ (ID khác nhau)', () => {
  const vA = emptyV1();
  const vB = emptyV1();
  const q = oldQuestions('bai-7')[0];
  vA.lessonActivity['bai-7'] = { seen: { objectives: true }, answers: { [q]: false } };
  vB.lessonActivity['bai-7'] = { seen: { objectives: true }, answers: { [q]: true } };
  const pA = migrateV1toV2(vA, { ...OPTS, sourceId: 'may-A' }).progress;
  const pB = migrateV1toV2(vB, { ...OPTS, sourceId: 'may-B', now: NOW + 5 }).progress;
  const s = summarizeAnswer(mergeProgress(pA, pB).lessons['bai-7'].answers[q]);
  assert.equal(s.count, 2);
  assert.equal(s.bestCorrect, true);
  assert.equal(s.lastCorrect, true);
  // gộp lại lần nữa không nhân đôi
  assert.equal(summarizeAnswer(mergeProgress(mergeProgress(pA, pB), pB).lessons['bai-7'].answers[q]).count, 2);
});

test('16c. Kết quả chuyển đổi đã ở dạng chuẩn (normalizeProgress không đổi gì)', () => {
  const { progress } = migrateV1toV2(sampleV1(), OPTS);
  assert.deepEqual(normalizeProgress(progress), progress);
});
