// Kiểm thử GĐ 2: LocalAdapter (chuyển đổi trên bộ nhớ thật/giả) và hành động tương thích v1. Chạy: node --test scripts/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalAdapter, V1_KEY, V1_BACKUP_KEY, GUEST_KEY, V2_CORRUPT_PREFIX, DEVICE_KEY } from '../../src/services/storage.js';
import { toLegacyView, practiceTotals, summarizeAnswer, createEmptyProgress } from '../../src/domain/progressModel.js';
import * as act from '../../src/domain/legacyActions.js';
import { computeAchievements } from '../../src/data/achievements.js';
import { SPECS, ADDED, ORDER, sampleV1, emptyV1, ALL_SEEN, oldQuestions, answersFor } from './fixtures.mjs';

/** Bộ nhớ giả (giống localStorage); failSet/alter để giả lập lỗi. */
function memStorage(init = {}, { failSet = () => false, failGet = () => false, alter = (k, v) => v } = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k) => { if (failGet(k)) throw new Error('SecurityError'); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => { if (failSet(k, v)) throw new Error('QuotaExceededError'); m.set(k, alter(k, String(v))); },
    removeItem: (k) => m.delete(k),
    map: m,
  };
}
let clock = 1_800_000_000_000;
let idn = 0;
const adapterFor = (storage, opts = {}) => createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: () => ++clock, randomId: () => `id${++idn}`, ...opts });
const v1Raw = () => JSON.stringify(sampleV1());
/** GĐ 4: giao diện hiện hoàn thành theo completedAt → bài loại B (v1-proven) cũng là hoàn thành (thời điểm chuyển đổi);
 *  bài loại A giữ đúng thời điểm v1. Trả về state v1 kèm các bài B – dùng để so với giao diện sau chuyển đổi. */
function withProven(v1state, progress) {
  const s = structuredClone(v1state);
  for (const [id, L] of Object.entries(progress.lessons)) if (L.source === 'v1-proven') s.completedLessons[id] = L.completedAt;
  return s;
}

/** Phần của state mà giao diện dùng – so sánh v1 gốc với dữ liệu sau chuyển đổi (loại bỏ dữ liệu lạ đã chuyển vào orphans). */
function uiView(state) {
  const known = (id) => SPECS.get(id);
  const lessonActivity = {};
  for (const [id, a] of Object.entries(state.lessonActivity || {})) {
    if (!known(id)) continue;
    const seen = Object.fromEntries(Object.entries(a.seen || {}).filter(([k, v]) => ALL_SEEN[k] && v === true));
    const answers = Object.fromEntries(Object.entries(a.answers || {}).filter(([q, v]) => known(id).questionIds.includes(q) && typeof v === 'boolean'));
    if (Object.keys(seen).length || Object.keys(answers).length) lessonActivity[id] = { seen, answers };
  }
  return { completedLessons: state.completedLessons, recentLessons: state.recentLessons, practice: state.practice, tests: state.tests, name: state.profile.name, settings: { largeText: !!state.settings.largeText, reduceMotion: !!state.settings.reduceMotion }, lessonActivity };
}

test('GĐ2-1. Chuyển đổi v1 mẫu: v1 giữ nguyên từng ký tự, sao lưu nguyên văn, v2 được ghi, giao diện thấy y hệt v1', () => {
  const raw = v1Raw();
  const s = memStorage({ [V1_KEY]: raw });
  const r = adapterFor(s).load();
  assert.equal(r.status, 'migrated');
  assert.equal(r.readOnly, false);
  assert.equal(s.map.get(V1_KEY), raw);
  assert.equal(s.map.get(V1_BACKUP_KEY), raw);
  assert.ok(s.map.has(GUEST_KEY));
  assert.deepEqual(JSON.parse(s.map.get(GUEST_KEY)), r.progress);
  assert.deepEqual(uiView(toLegacyView(r.progress)), uiView(withProven(JSON.parse(raw), r.progress)));
  assert.deepEqual(computeAchievements(toLegacyView(r.progress)), computeAchievements(withProven(JSON.parse(raw), r.progress)));
});

test('GĐ2-2. Đủ các loại A, B, C, D sau khi chuyển đổi qua LocalAdapter', () => {
  const v = sampleV1();
  v.lessonActivity['bai-7'] = { seen: {}, answers: {} }; // D (có bản ghi rỗng)
  const s = memStorage({ [V1_KEY]: JSON.stringify(v) });
  const { progress: p, report } = adapterFor(s).load();
  assert.deepEqual(report.classes.A.sort(), ['bai-1', 'bai-2', 'bai-40']);
  assert.deepEqual(report.classes.B.sort(), ['bai-3', 'bai-9']);
  assert.deepEqual(report.classes.C.sort(), ['bai-12', 'bai-4', 'bai-6']);
  assert.deepEqual(report.classes.D, ['bai-7']);
  for (const id of ['bai-1', 'bai-2', 'bai-40']) assert.deepEqual([p.lessons[id].source, p.lessons[id].access, !!p.lessons[id].markedAt], ['v1-marked', 'v1-legacy', true], id);
  for (const id of ['bai-3', 'bai-9']) assert.deepEqual([p.lessons[id].source, p.lessons[id].access, p.lessons[id].markedAt], ['v1-proven', 'v1-legacy', null], id);
  for (const id of ['bai-12', 'bai-4', 'bai-6']) assert.deepEqual([p.lessons[id].completedAt, p.lessons[id].access], [null, 'v1-legacy'], id);
  assert.equal(p.lessons['bai-7'], undefined);
});

test('GĐ2-3. Chạy lại nhiều lần: không chuyển đổi lại, không ghi đè, không nhân đôi', () => {
  const raw = v1Raw();
  const s = memStorage({ [V1_KEY]: raw });
  const first = adapterFor(s).load();
  const v2After1 = s.map.get(GUEST_KEY);
  for (let i = 0; i < 3; i++) {
    const r = adapterFor(s).load();
    assert.equal(r.status, 'already-v2');
    assert.deepEqual(r.progress, first.progress);
  }
  assert.equal(s.map.get(GUEST_KEY), v2After1);
  assert.equal(s.map.get(V1_BACKUP_KEY), raw);
  assert.equal(s.map.get(V1_KEY), raw);
  const p = first.progress;
  assert.equal(p.practiceSessions.length, 1);
  assert.equal(summarizeAnswer(p.lessons['bai-1'].answers[oldQuestions('bai-1')[0]]).count, 1);
});

test('GĐ2-4. Tiến độ học sau chuyển đổi được giữ khi tải lại (không bị chuyển đổi đè lên)', () => {
  const s = memStorage({ [V1_KEY]: v1Raw() });
  const ad = adapterFor(s);
  let p = ad.load().progress;
  p = act.recordLessonAnswer(p, 'bai-1', oldQuestions('bai-1')[0], { id: 'a-moi', correct: true, at: ++clock });
  p = act.recordPracticeSession(p, [{ lessonId: 'bai-2', correct: true }], { id: 'ps-moi', at: ++clock });
  p = act.toggleLessonMark(p, 'bai-5', ++clock);
  assert.ok(ad.save(p));
  const again = adapterFor(s).load().progress;
  assert.deepEqual(again, p);
  assert.equal(summarizeAnswer(again.lessons['bai-1'].answers[oldQuestions('bai-1')[0]]).count, 2);
  assert.equal(practiceTotals(again).sessions, 5);
  // v1 thay đổi về sau (vd. tab cũ còn mở) KHÔNG ghi đè v2
  s.map.set(V1_KEY, JSON.stringify(emptyV1()));
  assert.deepEqual(adapterFor(s).load().progress, p);
});

test('GĐ2-5. Sao lưu thất bại → không ghi v2, chế độ chỉ đọc, v1 nguyên vẹn; lần sau bình thường', () => {
  const raw = v1Raw();
  let broken = true;
  const s = memStorage({ [V1_KEY]: raw }, { failSet: (k) => broken && k === V1_BACKUP_KEY });
  const r = adapterFor(s).load();
  assert.equal(r.status, 'backup-failed');
  assert.equal(r.readOnly, true);
  assert.equal(s.map.has(GUEST_KEY), false);
  assert.equal(s.map.get(V1_KEY), raw);
  assert.deepEqual(uiView(toLegacyView(r.progress)), uiView(withProven(JSON.parse(raw), r.progress))); // vẫn hiển thị đúng tiến độ cũ
  broken = false;
  const r2 = adapterFor(s).load();
  assert.equal(r2.status, 'migrated');
  assert.equal(s.map.get(V1_BACKUP_KEY), raw);
});

test('GĐ2-6. Sao lưu đọc lại không khớp (bộ nhớ làm sai dữ liệu) → coi như thất bại, không ghi v2', () => {
  const s = memStorage({ [V1_KEY]: v1Raw() }, { alter: (k, v) => (k === V1_BACKUP_KEY ? v.slice(0, -1) : v) });
  const r = adapterFor(s).load();
  assert.equal(r.status, 'backup-failed');
  assert.equal(s.map.has(GUEST_KEY), false);
});

test('GĐ2-7. Ghi v2 thất bại khi chuyển đổi → v1 + sao lưu nguyên; lần sau chuyển đổi lại cho cùng kết quả, không ghi lại sao lưu', () => {
  const raw = v1Raw();
  let broken = true;
  const s = memStorage({ [V1_KEY]: raw }, { failSet: (k) => broken && k === GUEST_KEY });
  const r = adapterFor(s, { now: () => 42 }).load();
  assert.equal(r.status, 'save-failed');
  assert.equal(s.map.get(V1_BACKUP_KEY), raw);
  broken = false;
  let backupWrites = 0;
  const s2 = { ...s, setItem: (k, v) => { if (k === V1_BACKUP_KEY) backupWrites++; s.setItem(k, v); } };
  const r2 = adapterFor(s2, { now: () => 42 }).load();
  assert.equal(r2.status, 'migrated');
  assert.equal(backupWrites, 0);
  assert.deepEqual(r2.progress, r.progress);
});

test('GĐ2-8. v2 hỏng → giữ bản hỏng riêng, khôi phục từ v1; nếu không giữ được bản hỏng thì không ghi đè gì', () => {
  const raw = v1Raw();
  const s = memStorage({ [V1_KEY]: raw, [V1_BACKUP_KEY]: raw, [GUEST_KEY]: '{hỏng' });
  const r = adapterFor(s).load();
  assert.equal(r.status, 'migrated');
  const kept = [...s.map.keys()].filter((k) => k.startsWith(V2_CORRUPT_PREFIX));
  assert.equal(kept.length, 1);
  assert.equal(s.map.get(kept[0]), '{hỏng');
  assert.deepEqual(uiView(toLegacyView(r.progress)), uiView(withProven(JSON.parse(raw), r.progress)));
  // không giữ được bản hỏng → chỉ đọc, v2 hỏng vẫn còn nguyên
  const s2 = memStorage({ [V1_KEY]: raw, [GUEST_KEY]: '[1,2]' }, { failSet: (k) => k.startsWith(V2_CORRUPT_PREFIX) });
  const r2 = adapterFor(s2).load();
  assert.equal(r2.readOnly, true);
  assert.equal(s2.map.get(GUEST_KEY), '[1,2]');
});

test('GĐ2-9. Người dùng mới (không có v1) → v2 rỗng, không tạo sao lưu', () => {
  const s = memStorage({});
  const r = adapterFor(s).load();
  assert.equal(r.status, 'fresh');
  assert.deepEqual(r.progress, createEmptyProgress());
  assert.equal(s.map.has(V1_BACKUP_KEY), false);
  assert.equal(s.map.has(V1_KEY), false);
});

test('GĐ2-10. v1 hỏng → sao lưu nguyên văn, v2 rỗng, v1 không đổi; bộ nhớ bị chặn → chỉ đọc', () => {
  const s = memStorage({ [V1_KEY]: '{không-phải-json' });
  const r = adapterFor(s).load();
  assert.equal(r.status, 'v1-invalid');
  assert.equal(s.map.get(V1_BACKUP_KEY), '{không-phải-json');
  assert.equal(s.map.get(V1_KEY), '{không-phải-json');
  const blocked = memStorage({}, { failGet: () => true });
  const rb = adapterFor(blocked).load();
  assert.equal(rb.status, 'storage-unavailable');
  assert.equal(rb.readOnly, true);
});

test('GĐ2-11. Sao lưu đã có (khác v1 hiện tại) KHÔNG bị ghi đè', () => {
  const s = memStorage({ [V1_KEY]: v1Raw(), [V1_BACKUP_KEY]: 'ban-sao-luu-cu' });
  adapterFor(s).load();
  assert.equal(s.map.get(V1_BACKUP_KEY), 'ban-sao-luu-cu');
});

test('GĐ2-12. Mã thiết bị được lưu và dùng lại; lượt thử v1 có ID v1:<mã thiết bị>', () => {
  const s = memStorage({ [V1_KEY]: v1Raw() });
  const p = adapterFor(s).load().progress;
  const dev = s.map.get(DEVICE_KEY);
  assert.match(dev, /^id\d+$/);
  assert.deepEqual(Object.keys(p.lessons['bai-1'].answers[oldQuestions('bai-1')[0]].attempts), [`v1:${dev}`]);
  const ad2 = adapterFor(s);
  assert.equal(ad2.deviceId(), dev);
});

test('GĐ2-13. Hành động mới cho kết quả GIỐNG HỆT reducer cũ (400 thao tác ngẫu nhiên, so từng bước)', () => {
  // Bản sao nguyên văn các reducer trong ProgressContext cũ (trước GĐ 2)
  const DEFAULT_STATE = emptyV1();
  const old = {
    toggleLessonComplete: (s, id, now) => { const c = { ...s.completedLessons }; if (c[id]) delete c[id]; else c[id] = now; return { ...s, completedLessons: c }; },
    visitLesson: (s, id, now) => { if (s.recentLessons[0]?.lessonId === id) return s; const rest = s.recentLessons.filter((r) => r.lessonId !== id); return { ...s, recentLessons: [{ lessonId: id, at: now }, ...rest].slice(0, 8) }; },
    recordPractice: (s, results) => { const byLesson = { ...s.practice.byLesson }; results.forEach(({ lessonId, correct }) => { const cur = byLesson[lessonId] || { answered: 0, correct: 0 }; byLesson[lessonId] = { answered: cur.answered + 1, correct: cur.correct + (correct ? 1 : 0) }; }); return { ...s, practice: { sessions: s.practice.sessions + 1, answered: s.practice.answered + results.length, correct: s.practice.correct + results.filter((r) => r.correct).length, byLesson } }; },
    markSectionSeen: (s, id, key) => { const a = s.lessonActivity[id] || { seen: {}, answers: {} }; if (a.seen[key]) return s; return { ...s, lessonActivity: { ...s.lessonActivity, [id]: { ...a, seen: { ...a.seen, [key]: true } } } }; },
    recordLessonAnswer: (s, id, q, correct) => { const a = s.lessonActivity[id] || { seen: {}, answers: {} }; return { ...s, lessonActivity: { ...s.lessonActivity, [id]: { ...a, answers: { ...a.answers, [q]: !!correct } } } }; },
    saveTestResult: (s, r) => ({ ...s, tests: [r, ...s.tests].slice(0, 30) }),
    setProfileName: (s, name) => ({ ...s, profile: { ...s.profile, name: name.slice(0, 30) } }),
    setSetting: (s, k, v) => ({ ...s, settings: { ...s.settings, [k]: v } }),
    resetAll: () => structuredClone(DEFAULT_STATE),
  };
  let seed = 7;
  const r = () => { seed = (seed * 1103515245 + 12345) % 2 ** 31; return seed / 2 ** 31; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lessons = ORDER.slice(0, 10);
  // trạng thái xuất phát: v1 mẫu đã chuyển đổi (người học cũ) – so với chính v1 đó
  let v1 = sampleV1();
  const s = memStorage({ [V1_KEY]: JSON.stringify(v1) });
  let v2 = adapterFor(s).load().progress;
  v1 = withProven(v1, v2); // GĐ 4: bài loại B hiện là hoàn thành
  // chỉ so phần dữ liệu khớp nội dung (orphans của v1 mẫu không hiển thị ở đâu)
  for (let step = 0; step < 400; step++) {
    const now = 1_900_000_000_000 + step;
    const id = pick(lessons);
    // GĐ 4: bỏ 'toggle' – nút đánh dấu thủ công đã gỡ, markedAt không còn quyết định hoàn thành (xem GĐ2-14)
    const kind = pick(['visit', 'practice', 'seen', 'answer', 'answer', 'test', 'name', 'setting', 'reset']);
    if (kind === 'reset' && r() < 0.8) continue; // hiếm
    if (kind === 'toggle') { v1 = old.toggleLessonComplete(v1, id, now); v2 = act.toggleLessonMark(v2, id, now); }
    if (kind === 'visit') { v1 = old.visitLesson(v1, id, now); v2 = act.visitLesson(v2, id, now); }
    if (kind === 'practice') { const res = [{ lessonId: id, correct: r() < 0.5 }, { lessonId: pick(lessons), correct: r() < 0.5 }]; v1 = old.recordPractice(v1, res); v2 = act.recordPracticeSession(v2, res, { id: `ps-${step}`, at: now }); }
    if (kind === 'seen') { const k = pick(Object.keys(ALL_SEEN)); v1 = old.markSectionSeen(v1, id, k); v2 = act.markSectionSeen(v2, id, k, now); }
    if (kind === 'answer') { const q = pick(SPECS.get(id).questionIds); const c = r() < 0.5; v1 = old.recordLessonAnswer(v1, id, q, c); v2 = act.recordLessonAnswer(v2, id, q, { id: `a-${step}`, correct: c, at: now }); }
    if (kind === 'test') { const t = { id: `kt-${step}`, score: Math.floor(r() * 11), total: 10, finishedAt: now, details: [] }; v1 = old.saveTestResult(v1, t); v2 = act.saveTestResult(v2, t); }
    if (kind === 'name') { const n = pick(['', 'Bin', 'Một cái tên rất rất rất dài để thử cắt bớt']); v1 = old.setProfileName(v1, n); v2 = act.setNickname(v2, n, now); }
    if (kind === 'setting') { const k = pick(['largeText', 'reduceMotion']); const v = r() < 0.5; v1 = old.setSetting(v1, k, v); v2 = act.setSetting(v2, k, v, now); }
    if (kind === 'reset') { v1 = old.resetAll(); v2 = act.resetProgress(); }
    const a = uiView(v1);
    const b = uiView(toLegacyView(v2));
    assert.deepEqual(b, a, `bước ${step} (${kind})`);
    assert.deepEqual(computeAchievements(toLegacyView(v2)), computeAchievements(v1), `huy hiệu bước ${step}`);
  }
});

test('GĐ2-14 (cập nhật GĐ 4). markedAt (nút đánh dấu cũ, đã gỡ) không bao giờ quyết định hoàn thành; completedAt giữ nguyên', () => {
  const s = memStorage({ [V1_KEY]: v1Raw() });
  let p = adapterFor(s).load().progress;
  const before = p.lessons['bai-1'].completedAt;
  p = act.toggleLessonMark(p, 'bai-1', 5); // bỏ markedAt của bài loại A
  assert.equal(p.lessons['bai-1'].markedAt, null);
  assert.equal(p.lessons['bai-1'].completedAt, before);
  assert.equal(toLegacyView(p).completedLessons['bai-1'], before); // vẫn hoàn thành (theo completedAt)
  p = act.toggleLessonMark(p, 'bai-3', 6); // bài loại B
  assert.equal(toLegacyView(p).completedLessons['bai-3'], p.lessons['bai-3'].completedAt);
  assert.equal(p.lessons['bai-3'].source, 'v1-proven');
  p = act.toggleLessonMark(p, 'bai-20', 7); // bài mới hoàn toàn: có markedAt nhưng KHÔNG hoàn thành
  assert.equal(p.lessons['bai-20'].completedAt, null);
  assert.equal(p.lessons['bai-20'].markedAt, 7);
  assert.equal(toLegacyView(p).completedLessons['bai-20'], undefined);
});

test('GĐ2-15. Đợt 3–5: câu bổ sung ghi nhận như câu thường; bài cũ có câu bổ sung chưa làm hiển thị như v1', () => {
  const v = emptyV1();
  // học sinh cũ: đã làm đủ 10 câu cũ của bài 1 và đã đánh dấu (giống kịch bản TH1)
  v.completedLessons['bai-1'] = 1_700_000_000_000;
  v.lessonActivity['bai-1'] = { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-1'), () => true) };
  const s = memStorage({ [V1_KEY]: JSON.stringify(v) });
  let p = adapterFor(s).load().progress;
  let view = toLegacyView(p);
  assert.equal(Object.keys(view.lessonActivity['bai-1'].answers).length, 10);
  assert.equal(view.lessonActivity['bai-1'].answers['b1-p8'], undefined); // câu bổ sung chưa làm
  p = act.recordLessonAnswer(p, 'bai-1', 'b1-p8', { id: 'a-x', correct: false, at: 1 });
  view = toLegacyView(p);
  assert.equal(view.lessonActivity['bai-1'].answers['b1-p8'], false);
  assert.equal(Object.keys(view.lessonActivity['bai-1'].answers).length, 11);
});

test('GĐ2-16. save() chỉ ghi khoá v2 khách – không bao giờ ghi/xoá v1 hay bản sao lưu', () => {
  const raw = v1Raw();
  const s = memStorage({ [V1_KEY]: raw });
  const ad = adapterFor(s);
  let p = ad.load().progress;
  const backup = s.map.get(V1_BACKUP_KEY);
  const written = [];
  const spy = { ...s, setItem: (k, v) => { written.push(k); s.setItem(k, v); }, removeItem: (k) => { written.push('xoá ' + k); s.removeItem(k); } };
  const ad2 = adapterFor(spy);
  for (let i = 0; i < 20; i++) {
    p = act.recordLessonAnswer(p, 'bai-2', oldQuestions('bai-2')[i % 5], { id: `a-s${i}`, correct: i % 2 === 0, at: ++clock });
    if (i % 4 === 0) p = act.toggleLessonMark(p, 'bai-1', ++clock);
    assert.ok(ad2.save(p));
  }
  p = act.resetProgress();
  assert.ok(ad2.save(p));
  assert.deepEqual([...new Set(written)], [GUEST_KEY]);
  assert.equal(s.map.get(V1_KEY), raw);
  assert.equal(s.map.get(V1_BACKUP_KEY), backup);
});

test('GĐ2-17. Lịch sử kiểm tra giữ tối đa 30 bài mới nhất – giống hệt v1', () => {
  let p = createEmptyProgress();
  let v1tests = [];
  for (let i = 0; i < 45; i++) {
    const t = { id: `kt-${i}`, score: i % 11, total: 10, finishedAt: 1_900_000_000_000 + i, details: [] };
    p = act.saveTestResult(p, t);
    v1tests = [t, ...v1tests].slice(0, 30);
  }
  assert.equal(p.tests.length, 30);
  assert.deepEqual(p.tests, v1tests);
  assert.deepEqual(toLegacyView(p).tests, v1tests);
  assert.equal(p.tests[0].id, 'kt-44');
});
