// Kiểm thử gộp tiến độ (GĐ 1). Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress, mergeGuestIntoAccount } from '../../src/domain/merge.js';
import { createEmptyProgress, createEmptyLesson, normalizeProgress, summarizeAnswer, practiceTotals, SECTION_KEYS } from '../../src/domain/progressModel.js';
import { ORDER, SPECS, NOW } from './fixtures.mjs';

/* ---------- Bộ sinh dữ liệu ngẫu nhiên có hạt giống cố định (không cần thư viện) ---------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
function randomProgress(r) {
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const t = () => NOW + Math.floor(r() * 50);
  const p = createEmptyProgress();
  p.profile = { nickname: pick(['', 'Bé Na', 'Bin']), updatedAt: Math.floor(r() * 3) };
  p.settings = { largeText: r() < 0.5, reduceMotion: r() < 0.5, updatedAt: Math.floor(r() * 3) };
  p.migratedFrom = r() < 0.5 ? 'v1' : null;
  p.migratedAt = p.migratedFrom ? t() : null;
  for (let i = 0; i < 4; i++) p.recentLessons.push({ lessonId: pick(ORDER.slice(0, 12)), at: t() });
  for (const id of ORDER.slice(0, 6)) {
    if (r() < 0.3) continue;
    const L = createEmptyLesson();
    const s = SPECS.get(id);
    for (const k of SECTION_KEYS) { if (r() < 0.4) L.seen[k] = t(); if (r() < 0.4) L.sections[k] = { doneAt: t() }; }
    for (let i = 0; i < s.discoverySteps; i++) if (r() < 0.5) L.discoverySeen.push(i);
    for (let i = 0; i < s.exampleCount; i++) if (r() < 0.5) L.examplesDone.push(i);
    if (r() < 0.3) L.textbookOpenedAt = t();
    for (const q of s.questionIds) {
      if (r() < 0.5) continue;
      const attempts = {};
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) attempts[`${pick(['A', 'B', 'C'])}-${Math.floor(r() * 4)}`] = { correct: r() < 0.5, at: t() };
      L.answers[q] = { attempts };
    }
    if (r() < 0.3) { L.completedAt = t(); L.source = pick(['v2', 'v1-marked', 'v1-proven']); }
    if (r() < 0.3) L.access = 'v1-legacy';
    L.updatedAt = t();
    p.lessons[id] = L;
  }
  for (let i = 0; i < 3; i++) if (r() < 0.6) p.practiceSessions.push({ id: `s-${Math.floor(r() * 5)}`, kind: 'session', at: t(), items: [{ lessonId: 'bai-1', correct: r() < 0.5 }] });
  for (let i = 0; i < 3; i++) if (r() < 0.6) p.tests.push({ id: `kt-${Math.floor(r() * 5)}`, finishedAt: t(), score: Math.floor(r() * 11), details: [] });
  if (r() < 0.3) p.orphans = { lessons: { [`bai-9${Math.floor(r() * 3)}`]: { completed: null, activity: { seen: { objectives: true } } } }, answers: {}, seen: {} };
  return normalizeProgress(p);
}

test('23. Gộp giao hoán, kết hợp, luỹ đẳng (300 bộ dữ liệu ngẫu nhiên)', () => {
  const r = rng(20261130);
  // Dạng chuẩn = gộp với bản rỗng (khử trùng ID, sắp xếp, giữ 8 bài gần đây). Dữ liệu ngẫu nhiên cố ý có ID trùng/chưa sắp xếp.
  const canon = (x) => mergeProgress(x, createEmptyProgress());
  for (let i = 0; i < 100; i++) {
    const a = randomProgress(r);
    const b = randomProgress(r);
    const c = randomProgress(r);
    assert.deepEqual(mergeProgress(a, b), mergeProgress(b, a), `giao hoán #${i}`);
    assert.deepEqual(mergeProgress(mergeProgress(a, b), c), mergeProgress(a, mergeProgress(b, c)), `kết hợp #${i}`);
    assert.deepEqual(mergeProgress(a, a), canon(a), `luỹ đẳng #${i}`);
    assert.deepEqual(canon(canon(a)), canon(a), `dạng chuẩn ổn định #${i}`);
    assert.deepEqual(mergeProgress(mergeProgress(a, b), b), mergeProgress(a, b), `gộp lặp #${i}`);
    // gộp không làm mất bài, lượt thử, luyện tập, kiểm tra nào (theo ID)
    const m = mergeProgress(a, b);
    for (const x of [a, b]) {
      for (const [id, L] of Object.entries(x.lessons)) {
        for (const [q, e] of Object.entries(L.answers)) for (const aid of Object.keys(e.attempts)) assert.ok(m.lessons[id].answers[q].attempts[aid], `mất lượt thử #${i}`);
        if (L.completedAt) assert.ok(m.lessons[id].completedAt <= L.completedAt, `mất hoàn thành #${i}`);
        if (L.access) assert.equal(m.lessons[id].access, 'v1-legacy', `mất quyền di sản #${i}`);
      }
      for (const s of x.practiceSessions) assert.ok(m.practiceSessions.some((y) => y.id === s.id), `mất luyện tập #${i}`);
      for (const t of x.tests) assert.ok(m.tests.some((y) => y.id === t.id), `mất kiểm tra #${i}`);
    }
  }
});

test('24. Thời điểm hoàn thành sớm nhất thắng (kèm nguồn); bước/ví dụ được hợp; quyền di sản không bị gỡ', () => {
  const a = createEmptyProgress();
  const b = createEmptyProgress();
  a.lessons['bai-1'] = { ...createEmptyLesson(), completedAt: NOW + 10, source: 'v2', discoverySeen: [0, 1], examplesDone: [3], sections: { objectives: { doneAt: NOW + 5 } }, updatedAt: NOW + 10 };
  b.lessons['bai-1'] = { ...createEmptyLesson(), completedAt: NOW + 3, source: 'v1-marked', discoverySeen: [2, 4], examplesDone: [0], sections: { objectives: { doneAt: NOW + 7 }, warmUp: { doneAt: NOW + 8 } }, access: 'v1-legacy', updatedAt: NOW + 3 };
  const L = mergeProgress(a, b).lessons['bai-1'];
  assert.equal(L.completedAt, NOW + 3);
  assert.equal(L.source, 'v1-marked');
  assert.deepEqual(L.discoverySeen, [0, 1, 2, 4]);
  assert.deepEqual(L.examplesDone, [0, 3]);
  assert.deepEqual(L.sections, { objectives: { doneAt: NOW + 5 }, warmUp: { doneAt: NOW + 8 } });
  assert.equal(L.access, 'v1-legacy');
  assert.equal(L.updatedAt, NOW + 10);
});

test('25. Lượt thử: hợp theo ID – không mất lượt trên 2 thiết bị, không đếm trùng lượt đã đồng bộ', () => {
  const q = SPECS.get('bai-1').practiceIds[0];
  const a = createEmptyProgress();
  const b = createEmptyProgress();
  a.lessons['bai-1'] = { ...createEmptyLesson(), answers: { [q]: { attempts: { 'mayA-1': { correct: false, at: NOW + 1 }, 'mayA-2': { correct: false, at: NOW + 4 } } } } };
  b.lessons['bai-1'] = { ...createEmptyLesson(), answers: { [q]: { attempts: { 'mayA-1': { correct: false, at: NOW + 1 }, 'mayB-1': { correct: true, at: NOW + 2 } } } } };
  const s = summarizeAnswer(mergeProgress(a, b).lessons['bai-1'].answers[q]);
  assert.equal(s.count, 3); // mayA-1 (có ở cả hai) chỉ tính 1 lần; mayA-2 và mayB-1 đều giữ
  assert.equal(s.bestCorrect, true);
  assert.equal(s.lastCorrect, false); // lượt mới nhất là mayA-2 (sai)
  assert.equal(s.lastAt, NOW + 4);
});

test('26. Luyện tập và kiểm tra: hợp theo ID, không đếm trùng; kiểm tra giữ 30 bài mới nhất (GĐ 2); bài gần đây giữ 8 mục mới nhất', () => {
  const a = createEmptyProgress();
  const b = createEmptyProgress();
  a.practiceSessions = [
    { id: 'v1-aggregate:mayA', kind: 'v1-aggregate', at: NOW, sessions: 4, answered: 40, correct: 31, byLesson: { 'bai-1': { answered: 40, correct: 31 } } },
    { id: 's-1', kind: 'session', at: NOW + 1, items: [{ lessonId: 'bai-2', correct: true }, { lessonId: 'bai-2', correct: false }] },
  ];
  b.practiceSessions = [
    { id: 's-1', kind: 'session', at: NOW + 1, items: [{ lessonId: 'bai-2', correct: true }, { lessonId: 'bai-2', correct: false }] },
    { id: 's-2', kind: 'session', at: NOW + 2, items: [{ lessonId: 'bai-3', correct: true }] },
  ];
  const m = mergeProgress(a, b);
  assert.deepEqual(practiceTotals(m), { sessions: 6, answered: 43, correct: 33, byLesson: { 'bai-1': { answered: 40, correct: 31 }, 'bai-2': { answered: 2, correct: 1 }, 'bai-3': { answered: 1, correct: 1 } } });
  assert.deepEqual(practiceTotals(mergeProgress(m, a)), practiceTotals(m));
  // 25 bài kiểm tra mỗi bên, 5 trùng → 45 bài khác nhau. GĐ 2 (thay đổi có chủ đích – lỗi 2 của báo cáo audit):
  // gộp dùng CHUNG giới hạn với khi lưu → giữ 30 bài mới nhất (kt-44 … kt-15), không còn dao động 30 ↔ 61.
  a.tests = Array.from({ length: 25 }, (_, i) => ({ id: `kt-${i}`, finishedAt: NOW + i, details: [] }));
  b.tests = Array.from({ length: 25 }, (_, i) => ({ id: `kt-${i + 20}`, finishedAt: NOW + i + 20, details: [] }));
  const tests = mergeProgress(a, b).tests;
  assert.equal(tests.length, 30);
  assert.equal(tests[0].id, 'kt-44');
  assert.equal(tests[29].id, 'kt-15');
  // bài gần đây
  a.recentLessons = ORDER.slice(0, 6).map((id, i) => ({ lessonId: id, at: NOW + i }));
  b.recentLessons = ORDER.slice(3, 10).map((id, i) => ({ lessonId: id, at: NOW + 100 + i }));
  const recent = mergeProgress(a, b).recentLessons;
  assert.equal(recent.length, 8);
  assert.deepEqual(recent.map((r) => r.lessonId), ['bai-10', 'bai-9', 'bai-8', 'bai-7', 'bai-6', 'bai-5', 'bai-4', 'bai-3']);
  assert.equal(recent.find((r) => r.lessonId === 'bai-4').at, NOW + 100); // bai-4 có ở cả hai bên: lấy thời điểm mới hơn (b)
});

test('27. Gộp dữ liệu khách vào tài khoản CHỈ khi đã xác nhận', () => {
  const account = createEmptyProgress();
  account.lessons['bai-1'] = { ...createEmptyLesson(), completedAt: NOW, source: 'v2' };
  const guest = createEmptyProgress();
  guest.lessons['bai-2'] = { ...createEmptyLesson(), access: 'v1-legacy' };
  for (const opts of [undefined, {}, { confirmed: false }, { confirmed: 'true' }, { confirmed: 1 }]) {
    const r = mergeGuestIntoAccount(account, guest, opts);
    assert.equal(r.merged, false);
    assert.deepEqual(r.progress, normalizeProgress(account));
  }
  const ok = mergeGuestIntoAccount(account, guest, { confirmed: true });
  assert.equal(ok.merged, true);
  assert.ok(ok.progress.lessons['bai-1'].completedAt && ok.progress.lessons['bai-2'].access === 'v1-legacy');
  // không sửa dữ liệu đầu vào
  assert.equal(account.lessons['bai-2'], undefined);
});

test('27b. Hồ sơ/cài đặt: bản sửa sau cùng thắng', () => {
  const a = createEmptyProgress();
  const b = createEmptyProgress();
  a.profile = { nickname: 'Bin', updatedAt: NOW + 5 };
  b.profile = { nickname: 'Bé Na', updatedAt: NOW + 9 };
  a.settings = { largeText: true, reduceMotion: false, updatedAt: NOW + 9 };
  b.settings = { largeText: false, reduceMotion: true, updatedAt: NOW + 1 };
  const m = mergeProgress(a, b);
  assert.equal(m.profile.nickname, 'Bé Na');
  assert.deepEqual(m.settings, a.settings);
});
