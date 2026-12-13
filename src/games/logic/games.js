/**
 * LOGIC 8 TRÒ CHƠI – hàm thuần (sinh câu hỏi, kiểm tra, tính điểm). Không phụ thuộc React.
 * Câu hỏi tự sinh theo phạm vi kiến thức Toán 2 (KNTT) – không phải câu hỏi trong SGK.
 */
import { randInt, pick, shuffle, makeFact, factFrom, factText, numberChoices, formatNumber as fmt } from './common.js';

/* =============================== 1. Đường đua tính nhẩm =============================== */

export const RACE_STEPS = 10;
export const RACE_LEVELS = [
  { id: 1, name: 'Đường làng', desc: 'Cộng, trừ trong phạm vi 10', kinds: ['add10', 'sub10'], secondsPerStep: 7 },
  { id: 2, name: 'Đường đồi', desc: 'Cộng, trừ qua 10 (phạm vi 20)', kinds: ['add20', 'sub20'], secondsPerStep: 7 },
  { id: 3, name: 'Đường cao tốc', desc: 'Cộng, trừ trong phạm vi 100', kinds: ['add100', 'sub100'], secondsPerStep: 9 },
  { id: 4, name: 'Đường đua sao', desc: 'Bảng nhân 2, 5 và bảng chia 2, 5', kinds: ['mul', 'div'], secondsPerStep: 6 },
];
export function raceQuestion(rng, level) {
  const f = factFrom(rng, level.kinds);
  return { text: `${factText(f)} = ?`, answer: f.c, choices: numberChoices(rng, f.c, 3) };
}
/** Thắng (về đích trước bạn Rùa) → 2–3 sao theo độ chính xác; thua nhưng đi được ≥ 7/10 → 1 sao. */
export function raceResult({ won, correct, answered, steps }) {
  const acc = answered ? correct / answered : 0;
  const stars = won ? (acc >= 0.9 ? 3 : 2) : steps >= 7 ? 1 : 0;
  return { stars, score: correct * 10 + (won ? 50 : 0), completed: true };
}

/* =============================== 2. Giải cứu vương quốc số =============================== */

export const KINGDOM_PUZZLES = 5;
export const KINGDOM_LEVELS = [
  { id: 1, name: 'Làng Chục – Đơn vị', icon: '🏡', type: 'build2', desc: 'Xếp thẻ chục và đơn vị để tạo đúng số' },
  { id: 2, name: 'Cầu Thứ Tự', icon: '🌉', type: 'order', desc: 'Chọn các số từ bé đến lớn để bắc cầu' },
  { id: 3, name: 'Tháp Trăm', icon: '🗼', type: 'build3', desc: 'Xếp trăm, chục, đơn vị (số đến 1 000)' },
  { id: 4, name: 'Rừng Tia Số', icon: '🐸', type: 'jump', desc: 'Giúp ếch nhảy tới đúng số trên tia số' },
  { id: 5, name: 'Lâu Đài Cân Bằng', icon: '🏰', type: 'balance', desc: 'Chọn quả cân để cân thăng bằng' },
];
/** Số bước nhảy ít nhất từ a tới b khi chỉ nhảy ±10 hoặc ±1. */
export function minJumps(a, b) {
  const d = b - a;
  let best = Infinity;
  for (let k = -20; k <= 20; k++) best = Math.min(best, Math.abs(k) + Math.abs(d - 10 * k));
  return best;
}
export function kingdomPuzzle(rng, type) {
  switch (type) {
    case 'build2': return { type, target: randInt(rng, 11, 99) };
    case 'build3': { let t; do { t = randInt(rng, 101, 999); } while (t % 10 === 0 && t % 100 === 0); return { type, target: t }; }
    case 'order': {
      const max = pick(rng, [100, 100, 1000]);
      const set = new Set();
      while (set.size < 4) set.add(max === 100 ? randInt(rng, 10, 99) : randInt(rng, 100, 999));
      const numbers = shuffle(rng, [...set]);
      return { type, numbers, answer: [...numbers].sort((a, b) => a - b) };
    }
    case 'jump': {
      const start = randInt(rng, 10, 60);
      let target;
      do { target = start + randInt(rng, -9, 35); } while (target === start || target < 0 || target > 100 || Math.abs(target - start) < 3);
      return { type, start, target, best: minJumps(start, target) };
    }
    case 'balance': {
      const a = randInt(rng, 10, 45), b = randInt(rng, 5, 40), c = randInt(rng, 5, a + b - 5);
      const answer = a + b - c;
      return { type, left: [a, b], right: [c], answer, choices: numberChoices(rng, answer, 4, [1, 10, 5]) };
    }
    default: return null;
  }
}
export function checkKingdom(p, state) {
  switch (p.type) {
    case 'build2': return (state.tens || 0) * 10 + (state.ones || 0) === p.target;
    case 'build3': return (state.hundreds || 0) * 100 + (state.tens || 0) * 10 + (state.ones || 0) === p.target;
    case 'order': return Array.isArray(state.picked) && state.picked.length === p.answer.length && state.picked.every((n, i) => n === p.answer[i]);
    case 'jump': return state.pos === p.target;
    case 'balance': return state.value === p.answer;
    default: return false;
  }
}
/** Sao theo số lần sai trong màn: 0–1 → 3, 2–3 → 2, nhiều hơn → 1. */
export const starsByMistakes = (mistakes) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);

/* =============================== 3. Siêu thị Toán học =============================== */

/** Tờ tiền trong SGK Toán 2 (Bài "Tiền Việt Nam"): 100, 200, 500, 1 000 đồng. */
export const NOTES = [100, 200, 500, 1000];
export const MARKET_ITEMS = [
  { id: 'keo', name: 'Viên kẹo', icon: '🍬', price: 100 },
  { id: 'chuoi', name: 'Quả chuối', icon: '🍌', price: 200 },
  { id: 'bong', name: 'Quả bóng bay', icon: '🎈', price: 200 },
  { id: 'but', name: 'Bút chì', icon: '✏️', price: 300 },
  { id: 'tao', name: 'Quả táo', icon: '🍎', price: 300 },
  { id: 'thuoc', name: 'Thước kẻ', icon: '📏', price: 400 },
  { id: 'banh', name: 'Bánh quy', icon: '🍪', price: 500 },
  { id: 'sua', name: 'Hộp sữa', icon: '🧃', price: 600 },
  { id: 'vo', name: 'Quyển vở', icon: '📒', price: 700 },
  { id: 'sap', name: 'Hộp sáp màu', icon: '🖍️', price: 800 },
];
export const MARKET_ROUNDS = 5;
export const MARKET_LEVELS = [
  { id: 1, name: 'Trả đúng tiền', type: 'pay', desc: 'Chọn các tờ tiền để trả đúng giá một món hàng' },
  { id: 2, name: 'Giỏ hàng', type: 'total', desc: 'Tính tổng tiền hai món, rồi trả đúng số tiền' },
  { id: 3, name: 'Tiền thừa', type: 'change', desc: 'Đưa tờ 1 000 đồng, tính và nhận đúng tiền thừa' },
];
export const noteSum = (notes) => notes.reduce((s, n) => s + n, 0);
/** Phương án số tiền: bội của 100, trong khoảng 100 – 1 000, khác nhau, có đáp án. */
function moneyChoices(rng, answer) {
  const c = shuffle(rng, [answer - 200, answer - 100, answer + 100, answer + 200].filter((x) => x >= 100 && x <= 1000)).slice(0, 2);
  return shuffle(rng, [answer, ...c]);
}
export function marketRound(rng, type) {
  if (type === 'pay') { const item = pick(rng, MARKET_ITEMS); return { type, items: [item], total: item.price, target: item.price }; }
  let items;
  do { items = shuffle(rng, MARKET_ITEMS).slice(0, 2); } while (noteSum(items.map((i) => i.price)) > (type === 'change' ? 900 : 1000));
  const total = items[0].price + items[1].price;
  if (type === 'total') return { type, items, total, target: total, choices: moneyChoices(rng, total) };
  return { type, items, total, paid: 1000, target: 1000 - total, choices: moneyChoices(rng, 1000 - total) };
}
export const fmtMoney = (n) => `${fmt(n)} đồng`;

/* =============================== 4. Đồng hồ kỳ diệu =============================== */

export const CLOCK_ROUNDS = 6;
export const CLOCK_LEVELS = [
  { id: 1, name: 'Giờ đúng', type: 'read', minutes: [0], desc: 'Kim dài chỉ số 12: đọc đúng giờ' },
  { id: 2, name: 'Giờ hơn', type: 'read', minutes: [15, 30], desc: 'Đọc giờ 15 phút, 30 phút' },
  { id: 3, name: 'Quay kim', type: 'set', minutes: [0, 15, 30], desc: 'Kéo kim đồng hồ chỉ đúng giờ' },
  { id: 4, name: 'Buổi trong ngày', type: 'day', minutes: [0, 15, 30], desc: '15 giờ còn gọi là 3 giờ chiều' },
];
export const timeLabel = (h, m) => (m ? `${h} giờ ${m} phút` : `${h} giờ`);
/** Buổi theo SGK (Bài 29): sáng 1–10, trưa 11–12, chiều 13–18, tối 19–21, đêm 22–24. */
export const partOfDay = (h24) => (h24 <= 10 ? 'sáng' : h24 <= 12 ? 'trưa' : h24 <= 18 ? 'chiều' : h24 <= 21 ? 'tối' : 'đêm');
export function clockAngles(h, m) {
  return { hour: ((h % 12) + m / 60) * 30, minute: m * 6 };
}
export function clockRound(rng, level) {
  const m = pick(rng, level.minutes);
  const h = randInt(rng, 1, 12);
  if (level.type === 'read') {
    const answer = timeLabel(h, m);
    const wrong = new Set();
    if (m === 30) wrong.add(timeLabel((h % 12) + 1, 30)); // lỗi hay gặp: đọc theo số kim ngắn sắp chỉ tới
    // màn có nhiều loại phút: phương án sai cùng giờ, khác phút; màn "giờ đúng": chỉ khác giờ (chưa học phút)
    if (level.minutes.length > 1) for (const mm of level.minutes) wrong.add(timeLabel(h, mm));
    for (const hh of [((h + 10) % 12) + 1, (h % 12) + 1, ((h + 5) % 12) + 1]) wrong.add(timeLabel(hh, m));
    wrong.delete(answer);
    const picked = [...(m === 30 ? [timeLabel((h % 12) + 1, 30)] : []), ...shuffle(rng, [...wrong])].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    return { type: 'read', h, m, answer, choices: shuffle(rng, [answer, ...picked]) };
  }
  if (level.type === 'set') return { type: 'set', h, m, answer: timeLabel(h, m) };
  const h24 = randInt(rng, 13, 22);
  const part = partOfDay(h24);
  const answer = `${timeLabel(h24 - 12, m)} ${part}`;
  const wrongs = [`${timeLabel(h24 - 12, m)} sáng`, `${timeLabel(((h24 - 12) % 12) + 1, m)} ${part}`, `${timeLabel(h24 - 10, m)} ${part}`].filter((x) => x !== answer);
  return { type: 'day', h: h24 - 12, h24, m, answer, prompt: `${timeLabel(h24, m)} còn gọi là:`, choices: shuffle(rng, [answer, ...wrongs.slice(0, 2)]) };
}
/** Kim phút kéo tới góc bất kì → làm tròn tới 15 phút gần nhất. Kim giờ → giờ gần nhất (1–12). */
export const snapMinute = (deg) => ((Math.round((((deg % 360) + 360) % 360) / 90) * 15) % 60);
export const snapHour = (deg) => { const h = Math.round((((deg % 360) + 360) % 360) / 30) % 12; return h === 0 ? 12 : h; };

/* =============================== 5. Ghép hình thông minh =============================== */

export const SHAPE_ROUNDS = 8;
export const SHAPE_LEVELS = [
  { id: 1, name: 'Phân loại hình', type: 'sort', desc: 'Đưa mỗi hình vào đúng giỏ: tam giác, tứ giác, hình tròn' },
  { id: 2, name: 'Khối trụ – khối cầu', type: 'solid', desc: 'Đồ vật này có dạng khối trụ hay khối cầu?' },
  { id: 3, name: 'Ghép hình', type: 'tile', desc: 'Xếp các mảnh vừa khít vào hình mẫu' },
];
export const SHAPE_KINDS = [
  { id: 'tam-giac', label: 'Hình tam giác' },
  { id: 'tu-giac', label: 'Hình tứ giác' },
  { id: 'tron', label: 'Hình tròn' },
];
/** Các dạng hình (toạ độ trong khung 100×100) – tứ giác có nhiều kiểu để trẻ nhận ra "4 cạnh, 4 đỉnh". */
export const SHAPE_VARIANTS = {
  'tam-giac': ['50,10 90,85 10,85', '15,15 85,50 15,85', '20,85 80,85 80,20', '50,15 95,60 5,80'],
  'tu-giac': ['15,15 85,15 85,85 15,85', '10,30 90,30 90,70 10,70', '50,8 92,50 50,92 8,50', '25,20 75,20 92,80 8,80', '15,25 80,10 90,85 20,70'],
  tron: ['circle'],
};
export function shapeSortRound(rng) {
  const kind = pick(rng, SHAPE_KINDS).id;
  return { type: 'sort', kind, points: pick(rng, SHAPE_VARIANTS[kind]), color: pick(rng, ['#4f80ff', '#ff9f43', '#52c99a', '#8b6cf6', '#f06ba8']), rotate: randInt(rng, 0, 3) * 15 };
}
/** Đồ vật quen thuộc có dạng khối trụ / khối cầu (Bài 46). */
export const SOLID_OBJECTS = [
  ['⚽', 'Quả bóng đá', 'cau'], ['🏀', 'Quả bóng rổ', 'cau'], ['🍊', 'Quả cam', 'cau'], ['🌍', 'Quả địa cầu', 'cau'], ['🏐', 'Quả bóng chuyền', 'cau'],
  ['🥫', 'Hộp sữa hình lon', 'tru'], ['🥁', 'Cái trống', 'tru'], ['🕯️', 'Cây nến', 'tru'], ['🪵', 'Khúc gỗ', 'tru'], ['🧻', 'Cuộn giấy', 'tru'],
];
export function solidRound(rng) {
  const [icon, name, kind] = pick(rng, SOLID_OBJECTS);
  return { type: 'solid', icon, name, kind };
}
/** Mảnh ghép (toạ độ ô [hàng, cột]). */
export const PIECES = {
  D: [[0, 0], [0, 1]],
  I3: [[0, 0], [0, 1], [0, 2]],
  L3: [[0, 0], [1, 0], [1, 1]],
  O: [[0, 0], [0, 1], [1, 0], [1, 1]],
  L4: [[0, 0], [1, 0], [2, 0], [2, 1]],
};
export function normalizeCells(cells) {
  const minR = Math.min(...cells.map((c) => c[0])), minC = Math.min(...cells.map((c) => c[1]));
  return cells.map(([r, c]) => [r - minR, c - minC]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
/** Xoay 90° theo chiều kim đồng hồ `times` lần. */
export function rotateCells(cells, times = 1) {
  let out = cells;
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) out = normalizeCells(out.map(([r, c]) => [c, -r]));
  return normalizeCells(out);
}
/** Ô bị chiếm khi đặt mảnh (đã xoay) sao cho ô ĐẦU TIÊN của mảnh nằm ở `at`. */
export function placeCells(cells, at) {
  const [r0, c0] = cells[0];
  return cells.map(([r, c]) => [at[0] + r - r0, at[1] + c - c0]);
}
const parseTarget = (rows) => rows.flatMap((row, r) => [...row].map((ch, c) => (ch === '#' ? [r, c] : null)).filter(Boolean));
/** Câu đố ghép hình (có sẵn lời giải để kiểm thử). */
export const TILE_PUZZLES = [
  { name: 'Hình chữ nhật', rows: ['###', '###'], pieces: ['I3', 'I3'], solution: [['I3', 0, [0, 0]], ['I3', 0, [1, 0]]] },
  { name: 'Hai mảnh chữ L', rows: ['###', '###'], pieces: ['L3', 'L3'], solution: [['L3', 0, [0, 0]], ['L3', 2, [0, 1]]] },
  { name: 'Hình chữ L lớn', rows: ['#..', '#..', '###'], pieces: ['I3', 'D'], solution: [['I3', 1, [0, 0]], ['D', 0, [2, 1]]] },
  { name: 'Hình vuông 3 × 3', rows: ['###', '###', '###'], pieces: ['O', 'D', 'I3'], solution: [['O', 0, [0, 0]], ['D', 1, [0, 2]], ['I3', 0, [2, 0]]] },
  { name: 'Bậc thang', rows: ['#...', '##..', '###.', '####'], pieces: ['L3', 'I3', 'D', 'D'], solution: [['L3', 0, [0, 0]], ['I3', 0, [2, 0]], ['D', 0, [3, 0]], ['D', 0, [3, 2]]] },
  { name: 'Hình vuông 4 × 4', rows: ['####', '####', '####', '####'], pieces: ['O', 'O', 'L4', 'L4'], solution: [['O', 0, [0, 0]], ['O', 0, [0, 2]], ['L4', 1, [2, 0]], ['L4', 3, [2, 3]]] },
].map((p) => ({ ...p, target: parseTarget(p.rows), height: p.rows.length, width: Math.max(...p.rows.map((r) => r.length)) }));
export const cellKey = ([r, c]) => `${r},${c}`;
/** Kiểm tra một cách đặt: mọi ô trong hình mẫu, không chồng nhau. Trả về tập ô đã phủ, hoặc null nếu sai. */
export function coverOf(puzzle, placements) {
  const target = new Set(puzzle.target.map(cellKey));
  const used = new Set();
  for (const { piece, rot, at } of placements) {
    for (const cell of placeCells(rotateCells(PIECES[piece], rot), at)) {
      const k = cellKey(cell);
      if (!target.has(k) || used.has(k)) return null;
      used.add(k);
    }
  }
  return used;
}
export const isSolved = (puzzle, placements) => { const u = coverOf(puzzle, placements); return !!u && u.size === puzzle.target.length; };

/* =============================== 6. Thám tử tìm số =============================== */

export const DETECTIVE_ROUNDS = 6;
export const DETECTIVE_LEVELS = [
  { id: 1, name: 'Dãy số vui', type: 'seq', steps: [1, 2, 5, 10], max: 100, desc: 'Tìm quy luật, điền số còn thiếu (đến 100)' },
  { id: 2, name: 'Dãy số khó', type: 'seq', steps: [-1, -2, -5, -10, 100, 50], max: 1000, desc: 'Dãy số đếm thêm, đếm bớt (đến 1 000)' },
  { id: 3, name: 'Số bí ẩn', type: 'riddle', desc: 'Đọc từng manh mối để tìm số bí ẩn' },
];
export function sequenceRound(rng, level) {
  const step = pick(rng, level.steps);
  const len = 5;
  let start;
  if (step > 0) start = randInt(rng, step >= 50 ? 1 : 0, Math.floor((level.max - step * (len - 1)) / (step >= 50 ? 50 : 1))) * (step >= 50 ? 50 : 1);
  else start = randInt(rng, -step * (len - 1) + 1, level.max === 1000 ? 120 : 99);
  const terms = Array.from({ length: len }, (_, i) => start + step * i);
  const hole = randInt(rng, 1, len - 1);
  return { type: 'seq', terms, hole, step, answer: terms[hole] };
}
/** Manh mối cho số bí ẩn có hai chữ số – mỗi manh mối kèm điều kiện để kiểm tra. */
function riddleClues(rng, n) {
  const t = Math.floor(n / 10), u = n % 10;
  const lo = Math.max(9, n - randInt(rng, 3, 12)), hi = Math.min(100, n + randInt(rng, 3, 12));
  const k = randInt(rng, 2, 9);
  return [
    { text: `Số bí ẩn có hai chữ số, lớn hơn ${lo} và bé hơn ${hi}.`, ok: (x) => x > lo && x < hi },
    { text: `Chữ số hàng chục của số bí ẩn là ${t}.`, ok: (x) => Math.floor(x / 10) === t },
    { text: `Chữ số hàng đơn vị của số bí ẩn là ${u}.`, ok: (x) => x % 10 === u },
    { text: `Lấy số bí ẩn cộng ${k} thì được ${n + k}.`, ok: (x) => x + k === n + k },
  ];
}
export function riddleRound(rng) {
  for (;;) {
    const n = randInt(rng, 12, 98);
    const [range, tens, ones, sum] = riddleClues(rng, n);
    const order = rng() < 0.5 ? [range, tens, ones] : [range, ones, tens];
    const cands = (clues) => Array.from({ length: 90 }, (_, i) => i + 10).filter((x) => clues.every((c) => c.ok(x)));
    if (cands([order[0]]).length < 3) continue; // manh mối đầu phải còn nhiều khả năng
    const clues = cands(order).length === 1 ? order : [...order, sum];
    if (cands(clues).length !== 1) continue;
    return { type: 'riddle', answer: n, clues: clues.map((c) => c.text) };
  }
}
/** Điểm số bí ẩn: đoán đúng khi mới mở 1 manh mối → 30; mỗi manh mối thêm −10 (tối thiểu 10). */
export const riddlePoints = (cluesShown) => Math.max(10, 40 - 10 * cluesShown);

/* =============================== 7. Bắn bóng phép tính =============================== */

export const BUBBLE_ROUNDS = 10;
export const BUBBLE_LEVELS = [
  { id: 1, name: 'Bong bóng nhỏ', kinds: ['add10', 'sub10', 'add20'], speed: 1, desc: 'Cộng, trừ trong phạm vi 20' },
  { id: 2, name: 'Bong bóng lớn', kinds: ['add20', 'sub20', 'add100', 'sub100'], speed: 1.12, desc: 'Cộng, trừ trong phạm vi 100' },
  { id: 3, name: 'Bong bóng nhân chia', kinds: ['mul', 'div'], speed: 1.2, desc: 'Bảng nhân, chia 2 và 5' },
];
export function bubbleRound(rng, level) {
  const f = factFrom(rng, level.kinds);
  return { text: `${factText(f)} = ?`, answer: f.c, values: numberChoices(rng, f.c, 5, [1, 2, 3, 10]) };
}

/* =============================== 8. Vượt chướng ngại vật =============================== */

export const OBSTACLES = ['🪵', '🪨', '🌊', '🚧', '🌵', '🪵', '🪨', '🚧'];
export const CHECKPOINTS = [3, 6]; // sau chướng ngại vật thứ 3 và thứ 6 có cờ lưu
export const HEARTS = 3;
export const OBSTACLE_LEVELS = [
  { id: 1, name: 'Đồng cỏ', desc: 'Số đến 100, cộng trừ trong phạm vi 20', mix: ['fact20', 'compare100', 'nextPrev'] },
  { id: 2, name: 'Khu rừng', desc: 'Cộng trừ đến 100, đơn vị đo, giờ', mix: ['fact100', 'units', 'time'] },
  { id: 3, name: 'Núi lửa', desc: 'Số đến 1 000, nhân chia 2 và 5', mix: ['compare1000', 'muldiv', 'fact1000'] },
];
function choiceQ(rng, prompt, answer, wrongs) {
  const opts = [...new Set([String(answer), ...wrongs.map(String)])].filter((x, i, a) => a.indexOf(x) === i);
  return { prompt, answer: String(answer), choices: shuffle(rng, opts.slice(0, 3)) };
}
export function obstacleQuestion(rng, level) {
  const kind = pick(rng, level.mix);
  switch (kind) {
    case 'fact20': case 'fact100': case 'fact1000': case 'muldiv': {
      const f = factFrom(rng, kind === 'fact20' ? ['add20', 'sub20'] : kind === 'fact100' ? ['add100', 'sub100'] : kind === 'fact1000' ? ['add1000'] : ['mul', 'div']);
      return choiceQ(rng, `${factText(f)} = ?`, fmt(f.c), numberChoices(rng, f.c, 3, f.c >= 100 ? [10, 100] : [1, 2, 10]).filter((x) => x !== f.c).map(fmt));
    }
    case 'compare100': case 'compare1000': {
      const max = kind === 'compare100' ? 99 : 999;
      const a = randInt(rng, 10, max), b = rng() < 0.15 ? a : randInt(rng, 10, max);
      const ans = a > b ? '>' : a < b ? '<' : '=';
      return { prompt: `${fmt(a)} ? ${fmt(b)}`, answer: ans, choices: ['>', '<', '='] };
    }
    case 'nextPrev': {
      const n = randInt(rng, 10, 98);
      return rng() < 0.5 ? choiceQ(rng, `Số liền sau của ${n} là:`, n + 1, [n - 1, n + 10]) : choiceQ(rng, `Số liền trước của ${n} là:`, n - 1, [n + 1, n - 10]);
    }
    case 'units': {
      const q = pick(rng, [['1 dm = ? cm', 10, [1, 100]], ['1 m = ? dm', 10, [100, 1]], ['1 m = ? cm', 100, [10, 1000]], ['1 km = ? m', 1000, [100, 10]], ['1 giờ = ? phút', 60, [100, 30]], ['1 ngày = ? giờ', 24, [12, 60]]]);
      return choiceQ(rng, q[0], q[1], q[2]);
    }
    case 'time': {
      const h = randInt(rng, 13, 21);
      return choiceQ(rng, `${h} giờ còn gọi là:`, `${h - 12} giờ ${partOfDay(h)}`, [`${h - 12} giờ sáng`, `${h - 11} giờ ${partOfDay(h)}`]);
    }
    default: return choiceQ(rng, '2 + 3 = ?', 5, [4, 6]);
  }
}

/** Dùng lại trong kiểm thử: phép tính trực tiếp. */
export { makeFact };
