// Kiểm thử LOGIC 8 TRÒ CHƠI (sinh câu hỏi, kiểm tra, tính điểm) và lưu kết quả trò chơi. Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../src/games/logic/common.js';
import * as G from '../../src/games/logic/games.js';
import { recordGameSession, gameStats, gameSessions, starsFor } from '../../src/domain/games.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { createEmptyProgress, practiceTotals, normalizeProgress } from '../../src/domain/progressModel.js';
import { encodeProgress, decodeDocs, splitPath } from '../../src/domain/cloudDocs.js';
import { stableStringify } from '../../src/domain/sync.js';

const SEEDS = 400;
const num = (s) => Number(String(s).replace(/\s/g, ''));
/** Tính "a op b" (op: + − × :). */
function evalFact(text) {
  const m = text.match(/^([\d ]+?) ([+−×:]) ([\d ]+?) = \?$/);
  assert.ok(m, `không đọc được phép tính: ${text}`);
  const a = num(m[1]), b = num(m[3]);
  return { '+': a + b, '−': a - b, '×': a * b, ':': a / b }[m[2]];
}
const distinct = (arr) => new Set(arr.map(String)).size === arr.length;

test('TC1. Đường đua & Bắn bóng: đáp án đúng, phương án khác nhau, có đáp án, không âm; phép chia hết', () => {
  for (const level of [...G.RACE_LEVELS, ...G.BUBBLE_LEVELS]) {
    for (let s = 0; s < SEEDS; s++) {
      const rng = createRng(s * 7 + level.id);
      const q = G.RACE_LEVELS.includes(level) ? G.raceQuestion(rng, level) : G.bubbleRound(rng, level);
      const opts = q.choices || q.values;
      assert.equal(evalFact(q.text), q.answer, q.text);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0);
      assert.equal(opts.filter((x) => x === q.answer).length, 1);
      assert.ok(distinct(opts) && opts.every((x) => x >= 0), JSON.stringify(opts));
      assert.equal(opts.length, G.RACE_LEVELS.includes(level) ? 3 : 5);
    }
  }
  // phạm vi theo màn
  for (let s = 0; s < SEEDS; s++) {
    const q1 = G.raceQuestion(createRng(s), G.RACE_LEVELS[0]);
    assert.ok(q1.answer <= 10, q1.text);
    const q2 = G.raceQuestion(createRng(s), G.RACE_LEVELS[2]);
    assert.ok(q2.answer <= 100, q2.text);
  }
  assert.deepEqual(G.raceResult({ won: true, correct: 10, answered: 10, steps: 10 }).stars, 3);
  assert.deepEqual(G.raceResult({ won: true, correct: 10, answered: 13, steps: 10 }).stars, 2);
  assert.deepEqual(G.raceResult({ won: false, correct: 7, answered: 9, steps: 7 }).stars, 1);
  assert.deepEqual(G.raceResult({ won: false, correct: 3, answered: 9, steps: 3 }).stars, 0);
});

test('TC2. Vương quốc số: xếp số, thứ tự, tia số (số bước ít nhất), cân bằng', () => {
  for (let s = 0; s < SEEDS; s++) {
    const rng = createRng(1000 + s);
    const b2 = G.kingdomPuzzle(rng, 'build2');
    assert.ok(G.checkKingdom(b2, { tens: Math.floor(b2.target / 10), ones: b2.target % 10 }));
    assert.ok(!G.checkKingdom(b2, { tens: b2.target % 10, ones: Math.floor(b2.target / 10) }) || b2.target % 11 === 0);
    const b3 = G.kingdomPuzzle(rng, 'build3');
    assert.ok(b3.target >= 101 && b3.target <= 999);
    assert.ok(G.checkKingdom(b3, { hundreds: Math.floor(b3.target / 100), tens: Math.floor(b3.target / 10) % 10, ones: b3.target % 10 }));
    const o = G.kingdomPuzzle(rng, 'order');
    assert.equal(new Set(o.numbers).size, 4);
    assert.ok(G.checkKingdom(o, { picked: [...o.numbers].sort((a, b) => a - b) }));
    assert.ok(!G.checkKingdom(o, { picked: [...o.numbers].sort((a, b) => b - a) }));
    const j = G.kingdomPuzzle(rng, 'jump');
    assert.ok(j.target >= 0 && j.target <= 100 && j.target !== j.start);
    // số bước ít nhất = BFS với ±1, ±10
    const seen = new Map([[j.start, 0]]);
    const queue = [j.start];
    while (queue.length) { const x = queue.shift(); for (const d of [1, -1, 10, -10]) { const y = x + d; if (y >= -20 && y <= 130 && !seen.has(y)) { seen.set(y, seen.get(x) + 1); queue.push(y); } } }
    assert.equal(j.best, seen.get(j.target));
    const bl = G.kingdomPuzzle(rng, 'balance');
    assert.equal(bl.left[0] + bl.left[1], bl.right[0] + bl.answer);
    assert.ok(bl.answer > 0 && bl.choices.includes(bl.answer) && distinct(bl.choices));
  }
  assert.equal(G.starsByMistakes(0), 3);
  assert.equal(G.starsByMistakes(3), 2);
  assert.equal(G.starsByMistakes(9), 1);
});

test('TC3. Siêu thị: chỉ dùng tờ 100/200/500/1 000 đồng; tổng ≤ 1 000; tiền thừa đúng; trả được bằng các tờ tiền', () => {
  assert.deepEqual(G.NOTES, [100, 200, 500, 1000]);
  for (let s = 0; s < SEEDS; s++) {
    for (const lv of G.MARKET_LEVELS) {
      const r = G.marketRound(createRng(s * 3 + lv.id), lv.type);
      const total = r.items.reduce((a, i) => a + i.price, 0);
      assert.equal(r.total, total);
      assert.ok(total <= 1000 && total > 0);
      if (lv.type === 'change') { assert.equal(r.target, 1000 - total); assert.ok(r.target >= 100); }
      else assert.equal(r.target, total);
      assert.equal(r.target % 100, 0, 'mọi số tiền đều trả được bằng tờ 100 đồng');
      if (r.choices) { assert.ok(r.choices.includes(r.target) && distinct(r.choices) && r.choices.every((x) => x > 0)); }
    }
  }
  assert.equal(G.noteSum([500, 200, 100]), 800);
});

test('TC4. Đồng hồ: nhãn giờ đúng, màn "giờ đúng" không có phút; buổi trong ngày theo SGK; kéo kim làm tròn 15 phút', () => {
  for (let s = 0; s < SEEDS; s++) {
    for (const lv of G.CLOCK_LEVELS) {
      const r = G.clockRound(createRng(s * 5 + lv.id), lv);
      assert.ok(r.h >= 1 && r.h <= 12 && lv.minutes.includes(r.m));
      if (r.choices) {
        assert.equal(r.choices.length, 3);
        assert.ok(distinct(r.choices) && r.choices.includes(r.answer));
      }
      if (lv.type === 'read') assert.equal(r.answer, G.timeLabel(r.h, r.m));
      if (lv.id === 1) assert.ok(r.choices.every((c) => !c.includes('phút')), r.choices.join(' | '));
      if (lv.type === 'day') { assert.ok(r.h24 >= 13 && r.h24 <= 22); assert.equal(r.answer, `${G.timeLabel(r.h24 - 12, r.m)} ${G.partOfDay(r.h24)}`); }
    }
  }
  assert.equal(G.partOfDay(15), 'chiều');
  assert.equal(G.partOfDay(20), 'tối');
  assert.equal(G.partOfDay(22), 'đêm');
  assert.deepEqual(G.clockAngles(3, 30), { hour: 105, minute: 180 });
  assert.equal(G.snapMinute(95), 15);
  assert.equal(G.snapMinute(170), 30);
  assert.equal(G.snapMinute(350), 0);
  assert.equal(G.snapHour(0), 12);
  assert.equal(G.snapHour(95), 3);
});

test('TC5. Ghép hình: mọi câu đố có lời giải; đặt sai / chồng mảnh bị từ chối; xoay 4 lần trở lại như cũ', () => {
  for (const pz of G.TILE_PUZZLES) {
    const placements = pz.solution.map(([piece, rot, at]) => ({ piece, rot, at }));
    assert.ok(G.isSolved(pz, placements), pz.name);
    assert.deepEqual([...placements.map((p) => p.piece)].sort(), [...pz.pieces].sort(), `${pz.name}: lời giải dùng đúng các mảnh`);
    const total = pz.pieces.reduce((a, p) => a + G.PIECES[p].length, 0);
    assert.equal(total, pz.target.length, `${pz.name}: tổng số ô của mảnh = số ô hình mẫu`);
    assert.equal(G.coverOf(pz, [{ piece: pz.pieces[0], rot: 0, at: [-1, 0] }]), null, 'ra ngoài hình mẫu');
    assert.equal(G.coverOf(pz, [placements[0], placements[0]]), null, 'chồng mảnh');
  }
  for (const cells of Object.values(G.PIECES)) assert.deepEqual(G.rotateCells(cells, 4), G.normalizeCells(cells));
  for (let s = 0; s < 50; s++) { const r = G.shapeSortRound(createRng(s)); assert.ok(G.SHAPE_VARIANTS[r.kind].includes(r.points)); }
  for (let s = 0; s < 50; s++) { const r = G.solidRound(createRng(s)); assert.ok(['tru', 'cau'].includes(r.kind)); }
});

test('TC6. Thám tử: dãy số đúng quy luật, trong phạm vi; số bí ẩn có DUY NHẤT một đáp án theo các manh mối', () => {
  for (let s = 0; s < SEEDS; s++) {
    for (const lv of G.DETECTIVE_LEVELS.filter((l) => l.type === 'seq')) {
      const r = G.sequenceRound(createRng(s * 11 + lv.id), lv);
      for (let i = 1; i < r.terms.length; i++) assert.equal(r.terms[i] - r.terms[i - 1], r.step);
      assert.ok(r.terms.every((t) => t >= 0 && t <= lv.max), r.terms.join(','));
      assert.equal(r.answer, r.terms[r.hole]);
      assert.ok(r.hole >= 1);
    }
    const rd = G.riddleRound(createRng(5000 + s));
    const ok = (x, clue) => {
      let m = clue.match(/lớn hơn (\d+) và bé hơn (\d+)/); if (m) return x > +m[1] && x < +m[2];
      m = clue.match(/hàng chục .* là (\d)/); if (m) return Math.floor(x / 10) === +m[1];
      m = clue.match(/hàng đơn vị .* là (\d)/); if (m) return x % 10 === +m[1];
      m = clue.match(/cộng (\d+) thì được (\d+)/); if (m) return x + +m[1] === +m[2];
      throw new Error(`manh mối lạ: ${clue}`);
    };
    const cands = (clues) => Array.from({ length: 90 }, (_, i) => i + 10).filter((x) => clues.every((c) => ok(x, c)));
    assert.deepEqual(cands(rd.clues), [rd.answer]);
    assert.ok(cands(rd.clues.slice(0, 1)).length >= 3, 'manh mối đầu còn nhiều khả năng');
  }
  assert.deepEqual([1, 2, 3].map(G.riddlePoints), [30, 20, 10]);
});

test('TC7. Vượt chướng ngại vật: 3 phương án khác nhau có đáp án; phép tính đúng', () => {
  for (let s = 0; s < SEEDS; s++) {
    for (const lv of G.OBSTACLE_LEVELS) {
      const q = G.obstacleQuestion(createRng(s * 13 + lv.id), lv);
      assert.equal(q.choices.length, 3, JSON.stringify(q));
      assert.ok(distinct(q.choices) && q.choices.includes(q.answer));
      if (/^[\d ]+ [+−×:] [\d ]+ = \?$/.test(q.prompt)) assert.equal(String(evalFact(q.prompt)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), q.answer);
      const cmp = q.prompt.match(/^([\d ]+) \? ([\d ]+)$/);
      if (cmp) { const a = num(cmp[1]), b = num(cmp[2]); assert.equal(q.answer, a > b ? '>' : a < b ? '<' : '='); }
    }
  }
});

test('TC8. Lưu lượt chơi: bản ghi practiceSessions kind "game"; mở màn theo sao; trùng ID không ghi 2 lần; không lẫn vào thống kê luyện tập', () => {
  let p = createEmptyProgress();
  p = recordGameSession(p, { gameId: 'duong-dua', level: 1, score: 120, stars: 3, correct: 10, total: 10, durationSec: 60, completed: true }, { id: 'gm-1', at: 1000 });
  p = recordGameSession(p, { gameId: 'duong-dua', level: 1, score: 80, stars: 2, correct: 8, total: 10, completed: true }, { id: 'gm-1', at: 2000 }); // trùng ID
  p = recordGameSession(p, { gameId: 'duong-dua', level: 2, score: 30, stars: 0, correct: 3, total: 10, completed: true }, { id: 'gm-2', at: 3000 });
  assert.equal(gameSessions(p).length, 2);
  const st = gameStats(p, 'duong-dua', 4);
  assert.deepEqual({ plays: st.plays, best: st.bestScore, unlocked: st.unlocked, stars1: st.bestStars[1] }, { plays: 2, best: 120, unlocked: 2, stars1: 3 });
  assert.equal(practiceTotals(p).sessions, 0, 'trò chơi không tính là lượt luyện tập');
  // hai thiết bị: hợp theo ID
  let q = createEmptyProgress();
  q = recordGameSession(q, { gameId: 'ban-bong', level: 1, score: 50, stars: 1, correct: 6, total: 10, completed: true }, { id: 'gm-3', at: 2500 });
  const m = mergeProgress(p, q);
  assert.equal(gameSessions(m).length, 3);
  assert.equal(stableStringify(mergeProgress(m, p)), stableStringify(m));
  // đi qua tài liệu cloud và chuẩn hoá vẫn nguyên
  const { root, docs } = encodeProgress(normalizeProgress(m));
  const back = decodeDocs(root, [...docs].map(([path, data]) => ({ ...splitPath(path), data: { ...data, gen: 0 } })));
  assert.equal(stableStringify(gameSessions(back)), stableStringify(gameSessions(m)));
  assert.equal(starsFor(9, 10), 3);
  assert.equal(starsFor(7, 10), 2);
  assert.equal(starsFor(5, 10), 1);
  assert.equal(starsFor(2, 10), 0);
});
