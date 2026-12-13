/**
 * Phần dùng chung của bộ sinh câu hỏi trò chơi – hàm thuần, có seed (createRng) để kiểm thử được.
 * Phạm vi số và phép tính theo chương trình Toán 2 (KNTT): cộng/trừ trong phạm vi 20 (qua 10), 100 (có nhớ),
 * 1 000; bảng nhân/chia 2 và 5. Đây là câu hỏi TỰ SINH để luyện tập (không phải câu hỏi trong SGK).
 */
import { randInt, pick, shuffle } from '../../utils/random.js';

export { randInt, pick, shuffle };
export { createRng } from '../../utils/random.js';

const fmt = (n) => (Math.abs(n) >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
export const formatNumber = fmt;

/** Một phép tính { a, op, b, c } theo loại. Kết quả luôn là số tự nhiên. */
export function makeFact(rng, kind) {
  switch (kind) {
    case 'add10': { const a = randInt(rng, 1, 9); const b = randInt(rng, 1, 10 - a); return { a, op: '+', b, c: a + b }; }
    case 'sub10': { const a = randInt(rng, 3, 10); const b = randInt(rng, 1, a - 1); return { a, op: '−', b, c: a - b }; }
    case 'add20': { // cộng qua 10 trong phạm vi 20
      const a = randInt(rng, 2, 9); const b = randInt(rng, Math.max(2, 11 - a), 9); return { a, op: '+', b, c: a + b };
    }
    case 'sub20': { // trừ qua 10 trong phạm vi 20
      const c = randInt(rng, 2, 9); const b = randInt(rng, Math.max(2, 11 - c), 9); return { a: b + c, op: '−', b, c };
    }
    case 'add100': {
      const a = randInt(rng, 11, 89); const b = randInt(rng, 2, Math.min(60, 100 - a)); return { a, op: '+', b, c: a + b };
    }
    case 'sub100': {
      const a = randInt(rng, 21, 99); const b = randInt(rng, 2, a - 5); return { a, op: '−', b, c: a - b };
    }
    case 'add1000': {
      const a = randInt(rng, 10, 80) * 10; const b = randInt(rng, 1, (1000 - a) / 10) * 10; return { a, op: '+', b, c: a + b };
    }
    case 'mul': { const a = pick(rng, [2, 5]); const b = randInt(rng, 1, 10); return { a, op: '×', b, c: a * b }; }
    case 'div': { const d = pick(rng, [2, 5]); const q = randInt(rng, 1, 10); return { a: d * q, op: ':', b: d, c: q }; }
    default: return makeFact(rng, 'add10');
  }
}

/** Phép tính ngẫu nhiên từ danh sách loại. */
export const factFrom = (rng, kinds) => makeFact(rng, pick(rng, kinds));

export const factText = (f) => `${fmt(f.a)} ${f.op} ${fmt(f.b)}`;

/**
 * n phương án số (có đáp án), khác nhau, không âm, gần đáp án (±1, ±2, ±10) – sai "hợp lí" như lỗi trẻ hay gặp.
 */
export function numberChoices(rng, answer, n = 3, spreads = [1, 2, 10]) {
  const cands = new Set();
  for (const s of shuffle(rng, spreads)) { cands.add(answer + s); cands.add(answer - s); }
  cands.delete(answer);
  const wrong = shuffle(rng, [...cands].filter((x) => x >= 0)).slice(0, n - 1);
  let k = 3;
  while (wrong.length < n - 1) { const x = answer + k; if (x !== answer && !wrong.includes(x)) wrong.push(x); k += 1; }
  return shuffle(rng, [answer, ...wrong]);
}

/** Bỏ dấu tiếng Việt khi so sánh chữ (dùng trong kiểm thử). */
export const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
