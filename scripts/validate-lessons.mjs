/**
 * Kiểm tra nội dung bài giảng: node scripts/validate-lessons.mjs
 * - Đủ 8 phần, id câu hỏi không trùng, trang SGK nằm trong phạm vi bài.
 * - Đáp án đúng được chấm đúng; đáp án nằm trong lựa chọn.
 * - Tự tính lại mọi phép tính "a ± b = c" xuất hiện trong văn bản và hình minh hoạ.
 */
import { LESSON_CONTENT, LESSON_SECTIONS, lessonQuestions } from '../src/data/lessonContent.js';
import { getLesson } from '../src/data/curriculum.js';
import { QUESTION_UPDATES } from '../src/data/questionUpdates.js';
import { checkAnswer } from '../src/services/exerciseGenerator.js';
import { BLANK } from '../src/data/sample/exerciseTypes.js';

const errors = [];
const warn = [];
let mathChecked = 0;
const err = (id, msg) => errors.push(`[${id}] ${msg}`);

const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '-': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };
/**
 * Đơn vị đo được hỗ trợ trong văn bản: cm, dm, m, km, kg, l, đồng
 * (không khớp khi là một phần của từ, vd. "lần", "mét", "Nam").
 */
const UNIT = '(?<![a-zà-ỹA-ZÀ-Ỹ])(?:cm|dm|km|kg|m|l|đồng)(?![a-zà-ỹ])';
const stripUnits = (s) => String(s).replace(new RegExp(`\\s?${UNIT}`, 'g'), '');
/** Đơn vị đo độ dài quy về xăng-ti-mét (SGK Toán 2 – Tập hai, tr.65, 69: 1 dm = 10 cm, 1 m = 100 cm, 1 km = 1 000 m). */
const LEN_CM = { cm: 1, dm: 10, m: 100, km: 100000 };
const LEN_RE = '(\\d+)\\s?(km|dm|cm|m)(?![a-zà-ỹ])';
/** Đổi mọi "<số> <đơn vị độ dài>" trong chuỗi ra số xăng-ti-mét (để so sánh / cộng các độ dài khác đơn vị). */
const lengthsToCm = (str) => String(str).replace(new RegExp(`(?<![a-zà-ỹA-ZÀ-Ỹ])${LEN_RE}`, 'g'), (_, n, u) => String(Number(n) * LEN_CM[u]));
/** Các đơn vị độ dài xuất hiện trong một chuỗi. */
const lengthUnits = (str) => [...String(str).matchAll(new RegExp(`(?<![a-zà-ỹA-ZÀ-Ỹ])${LEN_RE}`, 'g'))].map((m) => m[2]);
/** "2 dm" → 20 (cm); "500 đồng" → 500; không phải số đo → NaN. */
function measure(str) {
  const t = joinThousands(String(str).trim());
  const m = t.match(/^(\d+)\s?(km|dm|cm|m|đồng)$/);
  if (!m) return NaN;
  return m[2] === 'đồng' ? Number(m[1]) : Number(m[1]) * LEN_CM[m[2]];
}
/** Mệnh giá tiền Việt Nam giới thiệu ở SGK tr.71. */
const NOTES = [100, 200, 500, 1000];
/**
 * Độ dài hợp lí của đồ vật (xăng-ti-mét) – dùng cho câu "chọn số đo phù hợp".
 * Mốc lấy từ SGK tr.66 (bàn học 10 dm, bút chì 10 cm, phòng học 10 m, bảng lớp khoảng 200 cm), tr.74 (cửa sổ 10 dm,
 * bàn gần 8 dm), tr.69–70 (quãng đường tính bằng km). Khoảng [min, max] rộng để chỉ loại các số đo vô lí – cần giáo viên xác nhận.
 */
const OBJECT_LENGTH = {
  'bút chì': [10, 25],
  'thước kẻ': [15, 40],
  'gang tay': [10, 25],
  'quyển vở': [15, 35],
  'bàn học': [60, 150],
  'cửa sổ': [60, 200],
  'bảng lớp': [150, 400],
  'cửa ra vào': [150, 300],
  'phòng học': [500, 1500],
  'sân trường': [2000, 20000],
  'cây cầu': [1000, 100000],
  'quãng đường giữa hai tỉnh': [1000000, 200000000],
  'cột cờ': [300, 1500],
  'gọt bút chì': [2, 8],
  'cạnh bàn học': [30, 150],
  'đường từ nhà em đến trường': [50000, 2000000],
};
const num = (s) => Number(stripUnits(s).replace(/\s/g, ''));

/** Phép tính hai số có nhớ ở hàng đơn vị không (cộng: tổng đơn vị ≥ 10; trừ: đơn vị số bị trừ < đơn vị số trừ). */
function hasCarry(a, op, b) {
  if (op === '+') return (a % 10) + (b % 10) >= 10;
  if (op === '−' || op === '-') return a % 10 < b % 10;
  return false;
}

/**
 * Phép cộng/trừ hai số (đặt tính) có nhớ ở hàng nào: false | 'units' | 'tens' | 'both'.
 * Cộng: hàng đơn vị nhớ khi tổng ≥ 10; hàng chục nhớ khi tổng các chục (kể cả nhớ) ≥ 10.
 * Trừ: hàng đơn vị nhớ khi chữ số bị trừ bé hơn; hàng chục tương tự (sau khi trừ nhớ).
 */
function carryKind(a, op, b) {
  const d = (n, k) => Math.floor(n / k) % 10;
  let u, t;
  if (op === '+') { u = d(a, 1) + d(b, 1) >= 10; t = d(a, 10) + d(b, 10) + (u ? 1 : 0) >= 10; }
  else if (op === '−') { u = d(a, 1) < d(b, 1); t = d(a, 10) - (u ? 1 : 0) < d(b, 10); }
  else return false;
  return u && t ? 'both' : u ? 'units' : t ? 'tens' : false;
}
/** Giải bài "Tìm chữ số thích hợp" dạng đặt tính có dấu "?": trả về mọi lời giải { a, b, result }. */
function solveDigitPuzzle(f) {
  const parts = [String(f.a), String(f.b), String(f.result)];
  const qs = parts.join('').split('').filter((c) => c === '?').length;
  const out = [];
  for (let k = 0; k < 10 ** qs; k++) {
    const digits = String(k).padStart(qs, '0').split('');
    let i = 0;
    const nums = parts.map((p) => p.split('').map((c) => (c === '?' ? digits[i++] : c)).join(''));
    if (nums.some((x) => x.length > 1 && x[0] === '0')) continue;
    const [a, b, r] = nums.map(Number);
    if (OPS[f.op](a, b) === r) out.push({ a, b, result: r });
  }
  return out;
}
/* ---------- Thống kê, xác suất (SGK Toán 2 – Tập hai, tr.100 – 109) ---------- */
const PICTO_ICONS = ['circle', 'square', 'triangle', 'rect', 'car', 'flower', 'bundle', 'bag', 'dot'];
const BALL_COLOR_NAMES = ['xanh', 'đỏ', 'vàng'];
/** Số liệu của biểu đồ tranh: [{ label, value }] (value = số hình × giá trị mỗi hình). */
const pictoData = (fig) => (fig.items || []).map((it) => ({ label: it.label, value: it.count * (fig.unit || 1) + (it.ones || 0) }));
/** Bảng số liệu hai cột "Loại | Số …": [{ label, value }]; null nếu không phải bảng số liệu. */
function statTable(fig) {
  if (fig?.type !== 'table' || (fig.head || []).length !== 2 || !/^Số /.test(fig.head[1])) return null;
  return fig.rows.map((r) => ({ label: r[0], value: /^\d+$/.test(r[1]) ? Number(r[1]) : NaN }));
}
/** Số liệu của hình (biểu đồ tranh hoặc bảng số liệu) cho các câu hỏi đọc số liệu. */
const statData = (fig) => (fig?.type === 'pictograph' ? pictoData(fig) : statTable(fig));
/** Nhãn duy nhất có giá trị lớn nhất / bé nhất; null nếu có nhiều nhãn cùng giá trị. */
function extremeLabel(data, mode) {
  const best = mode === 'min' ? Math.min(...data.map((d) => d.value)) : Math.max(...data.map((d) => d.value));
  const w = data.filter((d) => d.value === best);
  return w.length === 1 ? w[0].label : null;
}
const CHANCE = { all: 'Chắc chắn', some: 'Có thể', none: 'Không thể' };
/** Kết luận chắc chắn / có thể / không thể từ danh sách các khả năng (true = sự việc xảy ra). */
const chanceOf = (outs) => (outs.length && outs.every(Boolean) ? CHANCE.all : outs.some(Boolean) ? CHANCE.some : CHANCE.none);
/** Mọi cách chia: mỗi người nhận ít nhất `min` (số nguyên), tổng không quá `total`. */
function shares(total, people, min) {
  const out = [];
  const go = (acc, left) => {
    if (acc.length === people) { out.push(acc); return; }
    for (let k = min; k <= left; k++) go([...acc, k], left - k);
  };
  go([], total);
  return out;
}
/** Các khả năng của một sự việc. spec: { box, color } (hộp bóng) | { dice: { cmp, n } } | { share: {…}, event: {…} } */
function chanceOutcomes(spec, fig, id) {
  if (spec.draw) {
    // Lấy cùng lúc `k` quả trong hộp `box`: liệt kê mọi cách chọn k quả khác nhau
    const box = (fig?.boxes || []).find((b) => b.label === spec.box);
    if (!box) { err(id, `Xác suất: hình không có hộp "${spec.box}"`); return null; }
    const k = spec.draw;
    const combos = [];
    const go = (start, acc) => { if (acc.length === k) { combos.push(acc.map((i) => box.balls[i])); return; } for (let i = start; i < box.balls.length; i++) go(i + 1, [...acc, i]); };
    go(0, []);
    const e = spec.event || {};
    return combos.map((c) => (e.all ? c.every((x) => x === e.all) : e.atLeast ? c.filter((x) => x === e.atLeast.color).length >= e.atLeast.n : NaN));
  }
  if (spec.color) {
    const box = (fig?.boxes || []).find((b) => b.label === spec.box);
    if (!box) { err(id, `Xác suất: hình không có hộp "${spec.box}"`); return null; }
    return box.balls.map((c) => c === spec.color);
  }
  if (spec.dice) {
    const faces = fig?.type === 'dice' ? fig.faces : [1, 2, 3, 4, 5, 6];
    const { cmp, n } = spec.dice;
    return faces.map((v) => (cmp === '<' ? v < n : cmp === '>' ? v > n : v === n));
  }
  if (spec.share) {
    const { total, people, min = 1 } = spec.share;
    const e = spec.event || {};
    return shares(total, people, min).map((v) => {
      const given = v.reduce((a, b) => a + b, 0);
      if (e.remain != null) return total - given === e.remain;
      if (e.person != null) return v[e.person] === e.gets;
      if (e.allGet) return v.every((x) => x >= 1);
      return NaN;
    });
  }
  err(id, 'Xác suất: thiếu dữ liệu để liệt kê các khả năng');
  return null;
}

/** Bài học chỉ gồm phép tính không nhớ / có nhớ (theo tên bài SGK Chủ đề 12) – áp dụng cho đặt tính. */
const CARRY_RULES = {
  'bai-59': { op: '+', carry: false, name: 'Phép cộng (không nhớ)' },
  'bai-60': { op: '+', carry: true, name: 'Phép cộng (có nhớ)' },
  'bai-61': { op: '−', carry: false, name: 'Phép trừ (không nhớ)' },
  'bai-62': { op: '−', carry: true, name: 'Phép trừ (có nhớ)' },
};
function checkCarryRule(id, a, op, b) {
  const rule = CARRY_RULES[String(id).split('/')[0]];
  if (!rule || rule.op !== op) return;
  mathChecked++;
  const c = carryKind(a, op, b);
  if (rule.carry && !c) err(id, `${rule.name}: ${a} ${op} ${b} không có nhớ`);
  if (!rule.carry && c) err(id, `${rule.name}: ${a} ${op} ${b} có nhớ`);
}

/* ---------- Thời gian & lịch (theo SGK Toán 2, trang 112 và 116) ---------- */
/** Buổi trong ngày theo bảng SGK tr.112 (giờ 1–24). */
function dayPart(h) {
  if (h >= 1 && h <= 10) return 'sáng';
  if (h === 11 || h === 12) return 'trưa';
  if (h >= 13 && h <= 18) return 'chiều';
  if (h >= 19 && h <= 21) return 'tối';
  if (h >= 22 && h <= 24) return 'đêm';
  return null;
}
const h12 = (h) => (h > 12 ? h - 12 : h);
const fmtClock = (h, m) => `${h} giờ${m ? ` ${m} phút` : ''}`;
/** "13:15" → "1 giờ 15 phút chiều" (theo bảng các buổi). */
const fmtSpoken = (h, m) => `${fmtClock(h12(h), m)} ${dayPart(h)}`;
const fmtDigital = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
/** Đổi "1 ngày", "20 giờ", "60 phút", "2 giờ 30 phút", "07:30" ra số phút; không đổi được → NaN. */
function toMinutes(str) {
  const s = String(str).trim();
  const hm = s.match(/^(\d{1,2}):(\d{2})$/);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  const re = /(\d+)\s(ngày|giờ|phút)/g;
  let total = 0, found = false, rest = s;
  for (const m of s.matchAll(re)) {
    found = true;
    total += Number(m[1]) * { ngày: 1440, giờ: 60, phút: 1 }[m[2]];
    rest = rest.replace(m[0], '');
  }
  return found && !rest.trim() ? total : NaN;
}
const MONTH_DAYS = { 1: [31], 2: [28, 29], 3: [31], 4: [30], 5: [31], 6: [30], 7: [31], 8: [31], 9: [30], 10: [31], 11: [30], 12: [31] };
const WEEKDAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const weekdayOf = (cal, day) => (cal.start + day - 1) % 7;

/* ---------- Sơ đồ chuỗi phép tính ---------- */
const chainValues = (f) => (f.steps || []).reduce((acc, [op, n]) => [...acc, OPS[op] ? OPS[op](acc[acc.length - 1], n) : NaN], [f.start]);

/* ---------- Bảng nhân / bảng chia (cùng công thức với LessonFigure.FactTable) ---------- */
function factRow(op, a, k) {
  if (op === '×') return { left: `${a} × ${k}`, r: a * k };
  if (op === ':') return { left: `${a * k} : ${a}`, r: k };
  return { left: `${a} ${op} ${k}`, r: op === '+' ? a + k : a - k };
}

/* ---------- Đọc số bằng chữ (đến 99) – để kiểm tra câu "Đọc là: Năm nhân hai bằng mười." ---------- */
const DIGIT_W = { không: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9 };
const ONLY_AFTER_TENS = ['mốt', 'tư', 'lăm']; // chỉ dùng ở hàng đơn vị sau "mươi"/"mười"
function wordsToNum(ws) {
  const d = (w) => DIGIT_W[w];
  if (ws.length === 1) return ws[0] === 'mười' ? 10 : d(ws[0]) != null && !ONLY_AFTER_TENS.includes(ws[0]) ? d(ws[0]) : NaN;
  if (ws.length === 2 && ws[0] === 'mười') return d(ws[1]) > 0 && !['mốt', 'năm', 'tư'].includes(ws[1]) ? 10 + d(ws[1]) : NaN;
  if (ws[1] === 'mươi' && d(ws[0]) >= 2 && !ONLY_AFTER_TENS.includes(ws[0])) {
    if (ws.length === 2) return d(ws[0]) * 10;
    if (ws.length === 3 && d(ws[2]) > 0 && ws[2] !== 'năm') return d(ws[0]) * 10 + d(ws[2]);
  }
  return NaN;
}

/* ---------- Đếm hình trong hình vẽ (tính từ toạ độ) ----------
 * Hai điểm "được nối" khi cùng nằm trên một đoạn thẳng/cạnh đã vẽ.
 * Chỉ dùng các điểm khai báo trong `points` (kể cả điểm 'hide').
 */
function geoCounter(f) {
  const P = f.points || {};
  const names = Object.keys(P);
  const xy = (n) => [P[n][0], P[n][1]];
  const segs = [...(f.segments || []), ...(f.lines || [])].map(([a, b]) => [xy(a), xy(b)]);
  (f.polygons || []).forEach((pg) => pg.pts.forEach((p, i) => segs.push([p, pg.pts[(i + 1) % pg.pts.length]])));
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const onSeg = (p, [a, b]) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (Math.abs(cross(a, b, p)) / len > 1) return false; // cách đường thẳng > 1px
    const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (len * len);
    return t >= -0.001 && t <= 1.001;
  };
  const linked = (m, n) => segs.some((s) => onSeg(xy(m), s) && onSeg(xy(n), s));
  const col = (a, b, c) => Math.abs(cross(xy(a), xy(b), xy(c))) < 150; // ~thẳng hàng
  const segX = (a, b, c, d) => { // hai đoạn ab, cd cắt nhau (trong)
    const [A, B, C, D] = [a, b, c, d].map(xy);
    return cross(A, B, C) * cross(A, B, D) < 0 && cross(C, D, A) * cross(C, D, B) < 0;
  };
  const pairs = [], tris = [], quads = [];
  names.forEach((a, i) => names.slice(i + 1).forEach((b) => linked(a, b) && pairs.push([a, b])));
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (let k = j + 1; k < names.length; k++) {
    const [a, b, c] = [names[i], names[j], names[k]];
    if (!col(a, b, c) && linked(a, b) && linked(b, c) && linked(a, c)) tris.push([a, b, c]);
  }
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (let k = j + 1; k < names.length; k++) for (let l = k + 1; l < names.length; l++) {
    const s = [names[i], names[j], names[k], names[l]];
    const orders = [[s[0], s[1], s[2], s[3]], [s[0], s[1], s[3], s[2]], [s[0], s[2], s[1], s[3]]];
    const ok = orders.some(([a, b, c, d]) =>
      linked(a, b) && linked(b, c) && linked(c, d) && linked(d, a) &&
      !col(a, b, c) && !col(b, c, d) && !col(c, d, a) && !col(d, a, b) &&
      !segX(a, b, c, d) && !segX(b, c, d, a));
    if (ok) quads.push(s);
  }
  return { segments: pairs, triangles: tris, quads };
}

/* ---------- Hình khối (Chủ đề 9) ---------- */
const SOLID_SHAPES = ['cylinder', 'cylinderLying', 'sphere', 'cube', 'box', 'cone', 'egg', 'blank'];
const SHAPE_VI = { cylinder: 'Khối trụ', sphere: 'Khối cầu', cube: 'Khối lập phương', box: 'Khối hộp chữ nhật' };
const normShape = (s) => (s === 'cylinderLying' ? 'cylinder' : s);
/**
 * Danh mục đồ vật – dạng khối dùng trong bài (đối chiếu hình SGK Tập hai trang 34, 38, 39).
 * Mọi đồ vật được hỏi phải có trong danh mục; 'other' = không phải bốn dạng khối đã học.
 */
const OBJECT_SHAPES = {
  // SGK tr.34: khám phá và hoạt động 2
  'Lon sữa': 'cylinder', 'Khúc gỗ': 'cylinder', 'Ống tre': 'cylinder', 'Ống đựng bút': 'cylinder', 'Ống nhựa': 'cylinder',
  'Quả bóng đá': 'sphere', 'Quả bóng chày': 'sphere', 'Quả bóng chuyền': 'sphere', 'Quả địa cầu': 'sphere',
  // SGK tr.38 – 39: luyện tập
  'Quyển sách': 'box', 'Khối rubik': 'cube', 'Cái xô': 'cylinder', 'Quả cam': 'sphere', 'Hộp quà': 'box', 'Cái trống': 'cylinder',
  'Tháp nghiêng Pi-sa': 'cylinder', 'Kim tự tháp': 'other', 'Toà nhà hình quả cầu': 'sphere',
  // Đồ vật quen thuộc dùng thêm trong ví dụ, câu hỏi (cần giáo viên xác nhận)
  'Lon nước ngọt': 'cylinder', 'Ống hút': 'cylinder', 'Viên bi': 'sphere', 'Quả bóng bàn': 'sphere', 'Quả bóng rổ': 'sphere',
  'Con xúc xắc': 'cube', 'Bao diêm': 'box',
};
const shapeOfName = (vi) => Object.keys(SHAPE_VI).find((k) => SHAPE_VI[k].toLowerCase() === String(vi).toLowerCase());
/** Chu kì nhỏ nhất của dãy hình (bỏ qua ô trống); null nếu không có chu kì lặp ít nhất 2 lần. */
function solidPeriod(items) {
  const s = items.map((it) => normShape(it.shape));
  for (let p = 1; p <= Math.floor(s.length / 2); p++) {
    const ok = s.every((x, i) => x === 'blank' || s.slice(i % p).filter((_, j) => j % p === 0).every((y) => y === 'blank' || y === x));
    if (ok && s.slice(0, p).some((x) => x !== 'blank')) return p;
  }
  return null;
}
function solidPatternAnswer(items) {
  const p = solidPeriod(items);
  const gap = items.findIndex((it) => it.shape === 'blank');
  if (!p || gap < 0) return null;
  const same = items.find((it, i) => i % p === gap % p && it.shape !== 'blank');
  return same ? normShape(same.shape) : null;
}

/* ---------- Số trong phạm vi 1 000 (Chủ đề 10) ---------- */
/** "1 000" → "1000" (SGK viết số có 4 chữ số tách nhóm bằng khoảng trắng). */
const joinThousands = (s) => String(s).replace(/(\d) (\d{3})(?!\d)/g, '$1$2');
const DIG_VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
/**
 * Cách đọc số theo SGK Toán 2 tập hai tr.50 – 52, 61: 304 "ba trăm linh tư", 231 "… ba mươi mốt",
 * 724 "… hai mươi tư", 465 "… sáu mươi lăm", 710 "bảy trăm mười", 105 "một trăm linh năm".
 * Trả về danh sách cách đọc chấp nhận (cách SGK + biến thể "bốn" thay "tư").
 */
function readVi(n) {
  if (!Number.isInteger(n) || n < 0 || n > 1000) return [];
  if (n === 1000) return ['một nghìn'];
  if (n < 10) return [DIG_VI[n]];
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10;
  const head = h ? [`${DIG_VI[h]} trăm`] : [];
  let tail;
  if (t === 0) tail = u ? [`linh ${u === 4 ? 'tư' : DIG_VI[u]}`] : [];
  else if (t === 1) tail = ['mười', ...(u ? [u === 5 ? 'lăm' : DIG_VI[u]] : [])];
  else tail = [`${DIG_VI[t]} mươi`, ...(u ? [u === 1 ? 'mốt' : u === 4 ? 'tư' : u === 5 ? 'lăm' : DIG_VI[u]] : [])];
  const main = [...head, ...tail].join(' ');
  return main.includes('tư') ? [main, main.replace('tư', 'bốn')] : [main];
}
const NUM_WORDS = new Set([...DIG_VI, 'trăm', 'mươi', 'mười', 'linh', 'mốt', 'tư', 'lăm', 'nghìn']);
const normWords = (s) => String(s).toLowerCase().replace(/[“”".]/g, '').trim().replace(/\s+/g, ' ');
const isNumberWords = (s) => normWords(s).split(' ').every((w) => NUM_WORDS.has(w));
const wordsToNumber = (s) => { const w = normWords(s); for (let n = 0; n <= 1000; n++) if (readVi(n).includes(w)) return n; return NaN; };
const PLACE = { trăm: 100, chục: 10, 'đơn vị': 1 };
const digitAt = (n, place) => Math.floor(n / PLACE[place]) % 10;
/** Viết số thành tổng các trăm, chục, đơn vị theo mẫu SGK tr.56: 345 = 300 + 40 + 5; 408 = 400 + 8. */
const expandStr = (n) => [Math.floor(n / 100) * 100, (Math.floor(n / 10) % 10) * 10, n % 10].filter((x) => x).join(' + ');

/** Tính biểu thức "a op b op c" từ trái sang phải. */
function evalExpr(str) {
  const parts = stripUnits(lengthsToCm(joinThousands(str))).trim().split(/\s+/);
  if (parts.length % 2 === 0) return NaN;
  let v = Number(parts[0]);
  for (let i = 1; i < parts.length; i += 2) {
    const f = OPS[parts[i]];
    if (!f) return NaN;
    v = f(v, Number(parts[i + 1]));
  }
  return v;
}

/**
 * NGOẠI LỆ ĐÃ ĐƯỢC XÁC NHẬN: câu sai có chủ đích (dùng cho hoạt động "Đúng hay sai?").
 * Chỉ miễn kiểm tra ĐÚNG cụm chữ này, ĐÚNG trong bài này. Mọi phép tính khác – kể cả
 * nằm trong ngoặc kép – vẫn bị kiểm tra. Ngoại lệ không còn được dùng sẽ bị báo lỗi.
 */
const INTENTIONAL_FALSE = [
  { lesson: 'bai-14', phrase: '“9 + 5 bằng 13”', reason: 'Khám phá "Đúng hay sai?" – học sinh tính lại để thấy câu này sai (đã duyệt).' },
];
const usedExceptions = new Set();
function removeIntentionalFalse(id, text) {
  const lesson = String(id).split('/')[0];
  let t = String(text);
  for (const x of INTENTIONAL_FALSE) {
    if (x.lesson === lesson && t.includes(x.phrase)) {
      t = t.split(x.phrase).join(' ');
      usedExceptions.add(x);
    }
  }
  return t;
}

/** Tìm và kiểm tra các đẳng thức số học trong một đoạn văn bản. */
/**
 * Kiểm tra các câu về số trong phạm vi 1 000 xuất hiện trong văn bản:
 *  – "465 đọc là bốn trăm sáu mươi lăm"      – "Số 345 gồm 3 trăm, 4 chục và 5 đơn vị"
 *  – "Số liền trước của 300 là 299"             – "Số liền sau của 999 là 1000"
 */
function checkNumberFacts(id, text) {
  // Đọc số tiền: "1000 đồng đọc là một nghìn đồng" (văn bản đã nối số hàng nghìn)
  for (const m of text.matchAll(/(\d+) đồng đọc là:?\s*“?([a-zà-ỹ ]+?) đồng/gi)) {
    mathChecked++;
    if (!readVi(Number(m[1])).includes(normWords(m[2]))) err(id, `Đọc số tiền sai: ${m[1]} đồng đọc là "${readVi(Number(m[1]))[0]} đồng", văn bản ghi "${m[2].trim()} đồng"`);
  }
  for (const m of text.matchAll(/(\d+)\s+đọc là:?\s*“?([^”.;,\n(]+)/gi)) {
    if (!isNumberWords(m[2])) continue; // vd. "6 đọc là: Hai nhân ba bằng sáu" – không phải cách đọc một số
    mathChecked++;
    if (!readVi(Number(m[1])).includes(normWords(m[2]))) err(id, `Đọc số sai: ${m[1]} đọc là "${readVi(Number(m[1]))[0]}", văn bản ghi "${m[2].trim()}"`);
  }
  for (const m of text.matchAll(/(\d+) gồm (\d+) trăm,? (\d+) chục,?(?: và)? (\d+) đơn vị/g)) {
    mathChecked++;
    if (Number(m[2]) * 100 + Number(m[3]) * 10 + Number(m[4]) !== Number(m[1])) err(id, `Cấu tạo số sai: "${m[0]}"`);
  }
  // "là 30 − 1 = 29" là phép tính, không phải câu khẳng định → bỏ qua khi sau số có dấu phép tính
  for (const m of text.matchAll(/[Ss]ố liền (trước|sau) của (\d+) là (\d+)(?!\d)(?!\s?[+−×:]\s?\d)/g)) {
    mathChecked++;
    const exp = Number(m[2]) + (m[1] === 'sau' ? 1 : -1);
    if (exp !== Number(m[3])) err(id, `Số liền ${m[1]} của ${m[2]} là ${exp}, văn bản ghi ${m[3]}`);
  }
}

function checkTextMath(id, rawText) {
  const text = joinThousands(removeIntentionalFalse(id, rawText));
  checkNumberFacts(id, text);
  // Kết quả phải là số trọn vẹn (?!\d); dấu ":" chỉ là dấu chia khi có khoảng trắng hai bên
  // (tránh nhầm "3 × 5 = 15: 3 là thừa số" thành "3 × 5 = 1").
  const re = new RegExp(`(\\d+(?:\\s?${UNIT})?(?:\\s[+−×:]\\s\\d+(?:\\s?${UNIT})?)+)\\s=\\s(\\d+)(?!\\d)(?!\\s?[+−×]\\s?\\d)(?!\\s:\\s\\d)`, 'g');
  for (const m of String(text).matchAll(re)) {
    const left = stripUnits(m[1]);
    const v = evalExpr(left);
    if (Number.isNaN(v)) continue;
    mathChecked++;
    if (v !== Number(m[2])) err(id, `Sai phép tính trong văn bản: "${m[0]}" (đúng: ${v})`);
    // Chỉ cộng, trừ, nhân, chia các số đo cùng một đơn vị; kết quả ghi đúng đơn vị đó
    // Mọi đơn vị đo (cm, dm, m, km, kg, l, đồng): không trộn đơn vị; kết quả ghi đúng đơn vị của các số hạng
    const us = new Set([...String(m[1]).matchAll(new RegExp(UNIT, 'g'))].map((x) => x[0]));
    if (us.size > 1) err(id, `Phép tính có các số đo khác đơn vị (${[...us].join(', ')}): "${m[0]}" – phải đổi về cùng đơn vị`);
    const after = String(text).slice(m.index + m[0].length).match(/^\s?\(?(km|dm|cm|m|kg|l|đồng)(?![a-zà-ỹ])/);
    if (us.size === 1 && after && !us.has(after[1])) err(id, `Đơn vị của kết quả sai: "${m[0]} ${after[1]}" (phải là ${[...us][0]})`);
  }
  // ":" chỉ là dấu chia khi có khoảng trắng hai bên → "Đổi: 4 m = 40 dm" vẫn được kiểm
  // Câu quy đổi "1 m = 100 cm", "2 dm = 20 cm", dãy "1 m = 10 dm = 100 cm" (số đo không nằm trong phép tính)
  for (const m of String(text).matchAll(new RegExp(`(?<![+−×]\\s)(?<!\\s:\\s)(?<![\\d])${LEN_RE}(?=\\s=\\s${LEN_RE}(?!\\s?[+−×:]\\s?\\d))`, 'g'))) {
    mathChecked++;
    const L = Number(m[1]) * LEN_CM[m[2]], R = Number(m[3]) * LEN_CM[m[4]];
    if (L !== R) err(id, `Quy đổi sai: "${m[1]} ${m[2]} = ${m[3]} ${m[4]}" (${m[1]} ${m[2]} = ${L / LEN_CM[m[4]]} ${m[4]})`);
  }
  // So sánh số đo "1 m > 90 cm", "31 kg > 29 kg > 26 kg"
  for (const m of String(text).matchAll(new RegExp(`(?<![+−×]\\s)(?<!\\s:\\s)(?<![\\d])(\\d+)\\s?(km|dm|cm|m|kg|l|đồng)(?![a-zà-ỹ])(?=\\s([<>])\\s(\\d+)\\s?(km|dm|cm|m|kg|l|đồng)(?![a-zà-ỹ])(?!\\s?[+−×:]\\s?\\d))`, 'g'))) {
    const kind = (u) => (u in LEN_CM ? 'len' : u);
    if (kind(m[2]) !== kind(m[5])) { err(id, `So sánh hai đại lượng khác loại: "${m[0]} ${m[3]} ${m[4]} ${m[5]}"`); continue; }
    mathChecked++;
    const val = (n, u) => Number(n) * (LEN_CM[u] || 1);
    const [L, R] = [val(m[1], m[2]), val(m[4], m[5])];
    if (!(m[3] === '>' ? L > R : L < R)) err(id, `So sánh sai: "${m[1]} ${m[2]} ${m[3]} ${m[4]} ${m[5]}"`);
  }
  // Dãy đẳng thức "2 × 3 = 2 + 2 + 2 = 6": mọi vế phải bằng nhau (dạng "a op b = c" đã kiểm ở trên)
  const TERM = `\\d+(?:\\s?${UNIT})?(?:\\s[+−×:]\\s\\d+(?:\\s?${UNIT})?)*`;
  for (const m of String(text).matchAll(new RegExp(`${TERM}(?:\\s=\\s${TERM})+`, 'g'))) {
    const parts = m[0].split(/\s=\s/);
    if (parts.length < 3 && !parts.slice(1).some((p) => /\s[+−×:]\s/.test(p))) continue;
    const vals = parts.map((p) => evalExpr(p));
    if (vals.some(Number.isNaN)) continue;
    mathChecked++;
    if (new Set(vals).size !== 1) err(id, `Sai dãy đẳng thức: "${m[0]}" (các vế lần lượt bằng ${vals.join(', ')})`);
  }
  const spoken = text; // không còn bỏ qua toàn bộ nội dung trong ngoặc kép
  // "28 + 35 bằng 63", "2 × 3 bằng 6"
  for (const m of spoken.matchAll(/(\d+) ([+−×:]) (\d+) bằng (\d+)/g)) {
    const v = OPS[m[2]](Number(m[1]), Number(m[3]));
    mathChecked++;
    if (v !== Number(m[4])) err(id, `Sai phép tính: "${m[0]}" (đúng: ${v})`);
  }
  // Phép tính viết bằng lời: "7 cộng 8 bằng 15", "3 thêm 1 bằng 4", "lấy 12 trừ 7 bằng 5", "2 nhân 3 bằng 6"
  for (const m of spoken.matchAll(/(\d+) (cộng|thêm|trừ|nhân|chia) (\d+) bằng (\d+)/g)) {
    const [a, b, r] = [Number(m[1]), Number(m[3]), Number(m[4])];
    const v = { trừ: a - b, nhân: a * b, chia: a / b }[m[2]] ?? a + b;
    mathChecked++;
    if (v !== r) err(id, `Sai phép tính viết bằng lời: "${m[0]}" (đúng: ${v})`);
  }
  // Đọc phép nhân/chia bằng chữ: "Đọc là: Năm nhân hai bằng mười." (vế trái lấy cụm số dài nhất ở cuối)
  for (const m of spoken.toLowerCase().matchAll(/([a-zà-ỹ ]+?)\s(nhân|chia)\s([a-zà-ỹ ]+?)\sbằng\s([a-zà-ỹ ]+)/g)) {
    const L = m[1].trim().split(/\s+/), R = m[3].trim().split(/\s+/), S = m[4].trim().split(/\s+/);
    let a = NaN, c = NaN;
    for (let i = 0; i < L.length && Number.isNaN(a); i++) a = wordsToNum(L.slice(i));
    for (let j = S.length; j > 0 && Number.isNaN(c); j--) c = wordsToNum(S.slice(0, j));
    const b = wordsToNum(R);
    if ([a, b, c].some(Number.isNaN)) continue;
    mathChecked++;
    const v = m[2] === 'nhân' ? a * b : a / b;
    if (v !== c) err(id, `Sai cách đọc phép tính: "${m[0].trim()}" (${a} ${m[2] === 'nhân' ? '×' : ':'} ${b} = ${v})`);
  }
  // "2 không trừ được 7" chỉ đúng khi số đầu bé hơn số sau
  for (const m of spoken.matchAll(/(\d+) không trừ được (\d+)/g)) {
    mathChecked++;
    if (Number(m[1]) >= Number(m[2])) err(id, `"${m[0]}" sai: ${m[1]} trừ được ${m[2]}`);
  }
}

function perfectResponse(q) {
  if (q.type === 'match') return Object.fromEntries(q.items.map((it, i) => [i, it.right]));
  return q.answer;
}

function checkFigure(id, f) {
  if (!f) return;
  switch (f.type) {
    case 'column': {
      mathChecked++;
      if ([f.a, f.b, f.result].some((x) => String(x).includes('?'))) {
        // Bài "Tìm chữ số thích hợp": phải có đúng một cách điền
        const sol = solveDigitPuzzle(f);
        if (sol.length !== 1) { err(id, `Tìm chữ số: ${f.a} ${f.op} ${f.b} = ${f.result} có ${sol.length} cách điền (phải đúng 1)`); break; }
        checkCarryRule(id, sol[0].a, f.op, sol[0].b);
        break;
      }
      if (OPS[f.op](f.a, f.b) !== f.result) err(id, `Hình đặt tính sai: ${f.a} ${f.op} ${f.b} ≠ ${f.result}`);
      if (f.carry != null) {
        // Dấu nhớ phải đúng hàng: true = hàng đơn vị; 'tens' = hàng chục; 'both' = cả hai
        const VI = { units: 'hàng đơn vị', tens: 'hàng chục', both: 'cả hàng đơn vị và hàng chục' };
        const exp = carryKind(f.a, f.op, f.b), got = f.carry === true ? 'units' : f.carry;
        if (exp !== got) err(id, `Hình đặt tính ${f.a} ${f.op} ${f.b}: phép tính ${exp ? `có nhớ ở ${VI[exp]}` : 'không có nhớ'}, hình đánh dấu ${got ? `nhớ ở ${VI[got] || got}` : 'không nhớ'}`);
      }
      checkCarryRule(id, f.a, f.op, f.b);
      if (f.steps) {
        // Các bước theo lời SGK: tính lại từng câu, chữ số "viết …" phải lần lượt là chữ số kết quả từ hàng đơn vị
        f.steps.forEach((t) => checkTextMath(id, t));
        const written = f.steps.flatMap((t) => [...t.matchAll(/viết (\d+)/g)].map((m) => m[1]));
        const digits = String(f.result).split('').reverse();
        mathChecked++;
        if (written.join() !== digits.join()) err(id, `Các bước đặt tính ${f.a} ${f.op} ${f.b}: viết lần lượt ${written.join(', ')}, kết quả có các chữ số ${digits.join(', ')} (từ hàng đơn vị)`);
        const saysCarry = f.steps.some((t) => /nhớ 1/.test(t));
        if (saysCarry !== !!carryKind(f.a, f.op, f.b)) err(id, `Các bước đặt tính ${f.a} ${f.op} ${f.b}: ${saysCarry ? 'ghi "nhớ 1" nhưng phép tính không nhớ' : 'thiếu "nhớ 1"'}`);
      }
      break;
    }
    case 'regroup': {
      mathChecked++;
      const okAdd = f.mode !== 'sub' && hasCarry(f.a, '+', f.b) && f.a + f.b <= 100;
      const okSub = f.mode === 'sub' && hasCarry(f.a, '−', f.b) && f.a > f.b;
      if (!okAdd && !okSub) err(id, `Bảng gộp/tháo bó không hợp lệ (không có nhớ hoặc vượt 100): ${f.a} ${f.mode === 'sub' ? '−' : '+'} ${f.b}`);
      break;
    }
    case 'split': {
      mathChecked++;
      if (f.parts.reduce((s, x) => s + x, 0) !== f.whole) err(id, `Hình tách số sai: ${f.whole}`);
      break;
    }
    case 'parts': {
      const s = f.expr.map((e) => (Array.isArray(e) ? e[0] : e)).join(' ');
      checkTextMath(id, s);
      break;
    }
    case 'math':
    case 'solution':
      (f.lines || []).forEach((l) => checkTextMath(id, l));
      break;
    case 'table': {
      const H = f.head || [];
      const isNum = (x) => /^\d+$/.test(x ?? '');
      f.rows.forEach((r) => r.forEach((cell) => checkTextMath(id, cell)));
      // Bảng hàng (Nghìn | Trăm | Chục | Đơn vị | Viết số | Đọc số) hoặc (Số | Số trăm | Số chục | Số đơn vị)
      const colOf = (...names) => names.map((n) => H.indexOf(n)).find((i) => i >= 0) ?? -1;
      const cN = colOf('Nghìn'), cT = colOf('Trăm', 'Số trăm'), cC = colOf('Chục', 'Số chục'), cU = colOf('Đơn vị', 'Số đơn vị');
      const cV = colOf('Viết số', 'Số'), cR = colOf('Đọc số');
      if (cV >= 0 && cR >= 0 && !(cT >= 0 || cC >= 0)) { // bảng chỉ có "Viết số | Đọc số"
        f.rows.forEach((r) => {
          const v = Number(joinThousands(r[cV]).replace(/\s/g, ''));
          if (r[cR] === '?' || r[cV] === '?') return;
          mathChecked++;
          if (!readVi(v).includes(normWords(r[cR]))) err(id, `Bảng: ${r[cV]} đọc là "${readVi(v)[0]}", bảng ghi "${r[cR]}"`);
        });
      }
      if (cV >= 0 && (cT >= 0 || cC >= 0) && cU >= 0) {
        f.rows.forEach((r) => {
          const v = Number(joinThousands(r[cV]).replace(/\s/g, ''));
          const d = (c) => (c < 0 || r[c] === '' ? 0 : Number(r[c]));
          if (![cN, cT, cC, cU].some((c) => c >= 0 && r[c] === '?') && r[cV] !== '?') {
            mathChecked++;
            if (d(cN) * 1000 + d(cT) * 100 + d(cC) * 10 + d(cU) !== v) err(id, `Bảng hàng sai: ${r.join(' | ')}`);
          }
          if (cR >= 0 && r[cR] !== '?' && r[cV] !== '?') {
            mathChecked++;
            if (!readVi(v).includes(normWords(r[cR]))) err(id, `Bảng: ${r[cV]} đọc là "${readVi(v)[0]}", bảng ghi "${r[cR]}"`);
          }
        });
      }
      // Bảng số đo (Chủ đề 11): mọi ô "Độ dài/Chiều dài/Số đo/Đổi ra/Thùng xe dài" phải là số đo hợp lệ
      const MEAS = ['Số đo', 'Đổi ra', 'Chiều dài', 'Độ dài', 'Thùng xe dài', 'Độ cao'];
      H.forEach((h, c) => {
        if (!MEAS.includes(h)) return;
        f.rows.forEach((r) => { if (r[c] !== '?' && Number.isNaN(measure(r[c]))) err(id, `Bảng: ô "${r[c]}" (cột ${h}) không phải số đo`); });
      });
      if (H.includes('Phép tính') && H.includes('Kết quả')) {
        // Bảng "Phép tính | Kết quả": mọi dòng phải đúng (bảng tìm phép tính sai dùng cột "Kết quả … viết")
        const [ie, ir] = [H.indexOf('Phép tính'), H.indexOf('Kết quả')];
        f.rows.forEach((r) => {
          if (r[ir] === '?') return;
          mathChecked++;
          checkTextMath(id, `${r[ie]} = ${r[ir]}`);
          if (Number.isNaN(evalExpr(r[ie]))) err(id, `Bảng: không tính được "${r[ie]}"`);
        });
      }
      if (H.length === 3 && H[0].startsWith('Số trên') && H[2].startsWith('Số ')) {
        // Bảng "Số trên … | các phép tính | Số …" (SGK Toán 2 tập 2 tr.23, mèo câu cá): mọi phép tính ở cột giữa
        // phải có kết quả bằng số ở cột đầu, và cột cuối đếm đúng số phép tính
        f.rows.forEach((r) => {
          const ex = r[1].split(';').map((s) => s.trim()).filter(Boolean);
          ex.forEach((e) => { mathChecked++; if (evalExpr(e) !== Number(r[0])) err(id, `Bảng: ${e} = ${evalExpr(e)}, không phải ${r[0]}`); });
          mathChecked++;
          if (ex.length !== Number(r[2])) err(id, `Bảng: hàng ${r[0]} có ${ex.length} phép tính, bảng ghi ${r[2]}`);
        });
      }
      if (H[0] === 'Số đo' && H[1] === 'Đổi ra') {
        // Bảng đổi đơn vị: hai ô cùng dòng phải bằng nhau và khác đơn vị
        f.rows.forEach(([a, b]) => {
          if (b === '?') return;
          mathChecked++;
          if (measure(a) !== measure(b)) err(id, `Bảng đổi đơn vị sai: ${a} ≠ ${b}`);
          if (a.split(' ').pop() === b.split(' ').pop()) err(id, `Bảng đổi đơn vị: ${a} và ${b} cùng đơn vị`);
        });
      }
      if (H.includes('Độ dài') && H.includes('Thùng xe dài')) {
        // Xếp thùng hàng lên xe: thùng phải ngắn hơn (hoặc bằng) thùng xe; mỗi xe chỉ nhận một thùng
        const [ia, ib, ix] = [H.indexOf('Độ dài'), H.indexOf('Thùng xe dài'), H.indexOf('Xếp lên xe')];
        f.rows.forEach((r) => { mathChecked++; if (measure(r[ia]) > measure(r[ib])) err(id, `Bảng: ${r[0]} dài ${r[ia]}, không xếp vừa thùng xe ${r[ib]}`); });
        if (ix >= 0 && new Set(f.rows.map((r) => r[ix])).size !== f.rows.length) err(id, 'Bảng: một xe được xếp hai thùng hàng');
      }
      if (H[0] === 'Loại' && H[1] === 'Số tờ') {
        // Bảng loại tiền: tên loại phải là cách đọc đúng của một mệnh giá ở SGK tr.71
        f.rows.forEach(([name, cnt]) => {
          mathChecked++;
          if (!NOTES.some((v) => readVi(v).map((w) => `${w} đồng`).includes(normWords(name)))) err(id, `Bảng: "${name}" không phải tên một loại tờ tiền ở SGK tr.71`);
          if (cnt !== '?' && !/^\d+$/.test(cnt)) err(id, `Bảng: số tờ "${cnt}" không hợp lệ`);
        });
      }
      if (H[0] === 'Đồ vật' && H[1] === 'Dạng khối') {
        // Bảng đồ vật – dạng khối: đối chiếu danh mục OBJECT_SHAPES
        f.rows.forEach(([obj, vi]) => {
          mathChecked++;
          if (!(obj in OBJECT_SHAPES)) err(id, `Đồ vật "${obj}" chưa có trong danh mục OBJECT_SHAPES`);
          else if (SHAPE_VI[OBJECT_SHAPES[obj]] !== vi) err(id, `"${obj}" có dạng ${SHAPE_VI[OBJECT_SHAPES[obj]] || 'khác'}, bảng ghi "${vi}"`);
        });
      } else if (H.filter((x) => x === 'Thừa số').length === 2 && H.includes('Tích')) {
        // Bảng thừa số – tích: mỗi dòng là một phép nhân ("?" là ô cần điền, bỏ qua)
        const [i1, i2, it] = [H.indexOf('Thừa số'), H.lastIndexOf('Thừa số'), H.indexOf('Tích')];
        f.rows.forEach((r) => { if ([r[i1], r[i2], r[it]].every(isNum)) { mathChecked++; if (r[i1] * r[i2] !== Number(r[it])) err(id, `Bảng thừa số – tích sai: ${r[i1]} × ${r[i2]} ≠ ${r[it]}`); } });
      } else if (['Số bị trừ', 'Số trừ', 'Hiệu'].every((x) => H.includes(x))) {
        const [ia, ib, ic] = ['Số bị trừ', 'Số trừ', 'Hiệu'].map((x) => H.indexOf(x));
        f.rows.forEach((r) => { if ([r[ia], r[ib], r[ic]].every(isNum)) { mathChecked++; if (r[ia] - r[ib] !== Number(r[ic])) err(id, `Bảng số bị trừ – số trừ – hiệu sai: ${r[ia]} − ${r[ib]} ≠ ${r[ic]}`); } });
      } else if (H.filter((x) => x === 'Số hạng').length === 2 && H.includes('Tổng')) {
        const [i1, i2, it] = [H.indexOf('Số hạng'), H.lastIndexOf('Số hạng'), H.indexOf('Tổng')];
        f.rows.forEach((r) => { if ([r[i1], r[i2], r[it]].every(isNum)) { mathChecked++; if (Number(r[i1]) + Number(r[i2]) !== Number(r[it])) err(id, `Bảng số hạng – tổng sai: ${r[i1]} + ${r[i2]} ≠ ${r[it]}`); } });
      } else if (['Số bị chia', 'Số chia', 'Thương'].every((x) => H.includes(x))) {
        const [ia, ib, ic] = ['Số bị chia', 'Số chia', 'Thương'].map((x) => H.indexOf(x));
        f.rows.forEach((r) => { if ([r[ia], r[ib], r[ic]].every(isNum)) { mathChecked++; if (r[ia] / r[ib] !== Number(r[ic])) err(id, `Bảng số bị chia – số chia – thương sai: ${r[ia]} : ${r[ib]} ≠ ${r[ic]}`); } });
      } else if (!(cV >= 0 && (cT >= 0 || cC >= 0) && cU >= 0)) {
        // Bảng chục/đơn vị theo vị trí cột (số | chục | đơn vị) – bảng có tên cột hàng đã được kiểm ở trên
        f.rows.forEach((r) => {
          if (isNum(r[0]) && isNum(r[1]) && isNum(r[2])) {
            mathChecked++;
            if (Number(r[1]) * 10 + Number(r[2]) !== Number(r[0])) err(id, `Bảng chục/đơn vị sai: ${r.join('|')}`);
          }
        });
      }
      break;
    }
    case 'blocks': {
      if (f.items) { // so sánh hai mô hình: dấu phải đúng
        const vals = f.items.map((it) => (it.hundreds || 0) * 100 + (it.tens || 0) * 10 + (it.ones || 0));
        f.items.forEach((it) => { if (![it.hundreds || 0, it.tens || 0, it.ones || 0].every((x) => Number.isInteger(x) && x >= 0 && x <= 10)) err(id, 'Mô hình so sánh: số lượng không hợp lệ'); });
        if (f.sign === '+' || f.sign === '−') {
          mathChecked++;
          const r = OPS[f.sign](vals[0], vals[1]);
          if (r < 0) err(id, `Mô hình phép trừ: ${vals[0]} bé hơn ${vals[1]}`);
          if (f.result !== r) err(id, `Mô hình phép tính: ${vals[0]} ${f.sign} ${vals[1]} = ${r}, hình ghi ${f.result}`);
        } else if (f.sign) {
          mathChecked++;
          const exp = vals[0] > vals[1] ? '>' : vals[0] < vals[1] ? '<' : '=';
          if (exp !== f.sign) err(id, `Mô hình so sánh: ${vals[0]} ${exp} ${vals[1]}, hình ghi dấu "${f.sign}"`);
        }
        break;
      }
      const { hundreds = 0, tens = 0, ones = 0 } = f;
      if (![hundreds, tens, ones].every((x) => Number.isInteger(x) && x >= 0 && x <= 10)) err(id, `Mô hình trăm – chục – đơn vị: số lượng không hợp lệ (${hundreds}, ${tens}, ${ones})`);
      // value: số mà lời giảng nêu cho mô hình
      if (f.value != null) { mathChecked++; if (hundreds * 100 + tens * 10 + ones !== f.value) err(id, `Mô hình có ${hundreds * 100 + tens * 10 + ones}, lời giảng ghi ${f.value}`); }
      break;
    }
    case 'solids': {
      const items = f.items || [];
      items.forEach((it) => { if (!SOLID_SHAPES.includes(it.shape)) err(id, `Hình khối: dạng "${it.shape}" không hỗ trợ`); });
      items.forEach((it) => { if (it.name && it.shape !== 'blank') {
        if (!(it.name in OBJECT_SHAPES)) err(id, `Hình khối: đồ vật "${it.name}" chưa có trong danh mục`);
        else if (OBJECT_SHAPES[it.name] !== normShape(it.shape)) err(id, `Hình khối: "${it.name}" là ${OBJECT_SHAPES[it.name]}, hình vẽ là ${it.shape}`);
      } });
      // counts: { cylinder: 4, sphere: 1, … } – số khối nêu trong lời giảng (khối trụ đứng và nằm đều tính là khối trụ)
      Object.entries(f.counts || {}).forEach(([shape, n]) => {
        mathChecked++;
        const got = items.filter((it) => normShape(it.shape) === shape).length;
        if (got !== n) err(id, `Hình khối: lời giảng ghi ${n} ${SHAPE_VI[shape] || shape}, hình có ${got}`);
      });
      // labels: { sphere: 'B', cylinder: 'D' } – "hình B là khối cầu …"
      Object.entries(f.labels || {}).forEach(([shape, lab]) => {
        mathChecked++;
        const got = items.filter((it) => normShape(it.shape) === shape).map((it) => it.label).join(', ');
        if (got !== lab) err(id, `Hình khối: ${SHAPE_VI[shape] || shape} là hình ${got || '(không có)'}, lời giảng ghi ${lab}`);
      });
      if (items.some((it) => it.shape === 'blank')) {
        mathChecked++;
        if (items.filter((it) => it.shape === 'blank').length !== 1 || !solidPatternAnswer(items)) err(id, 'Hình khối: dãy quy luật phải có đúng một ô trống và lặp lại theo một nhóm hình');
        // patternAnswer: hình đúng ở ô trống mà lời giảng nêu
        if (f.patternAnswer && solidPatternAnswer(items) !== f.patternAnswer) err(id, `Hình khối: ô trống là ${SHAPE_VI[solidPatternAnswer(items)]}, lời giảng ghi ${SHAPE_VI[f.patternAnswer] || f.patternAnswer}`);
      }
      break;
    }
    case 'canStack':
      if (!(Number.isInteger(f.rows) && f.rows >= 1 && f.rows <= 6)) err(id, `Tháp hộp: số hàng ${f.rows} không hợp lệ`);
      if (f.total != null) { mathChecked++; if (f.total !== (f.rows * (f.rows + 1)) / 2) err(id, `Tháp hộp ${f.rows} hàng có ${(f.rows * (f.rows + 1)) / 2} hộp, lời giảng ghi ${f.total}`); }
      break;
    case 'equalGroups': {
      // n nhóm, mỗi nhóm g; quy ước SGK: phép nhân "g × n", phép chia "g×n : n = g" hoặc "g×n : g = n"
      const { groups: n, each: g } = f;
      if (!(Number.isInteger(n) && n >= 1 && n <= 10 && Number.isInteger(g) && g >= 1 && g <= 10)) err(id, `Nhóm bằng nhau: số nhóm/số trong mỗi nhóm không hợp lệ (${n}, ${g})`);
      if (f.expr) {
        mathChecked++;
        const m = String(f.expr).match(/^(\d+) ([×:]) (\d+)(?: = (\d+))?$/);
        if (!m) err(id, `Nhóm bằng nhau: biểu thức "${f.expr}" không hợp lệ`);
        else {
          const [a, op, b, c] = [Number(m[1]), m[2], Number(m[3]), m[4] == null ? null : Number(m[4])];
          if (op === '×') {
            if (a !== g || b !== n) err(id, `Nhóm bằng nhau: ${n} nhóm, mỗi nhóm ${g} → viết ${g} × ${n} (số trong mỗi nhóm × số nhóm), không phải ${a} × ${b}`);
            if (c != null && c !== a * b) err(id, `Nhóm bằng nhau: ${a} × ${b} ≠ ${c}`);
          } else if (a !== g * n || c == null || !((b === n && c === g) || (b === g && c === n))) {
            err(id, `Nhóm bằng nhau: hình có ${g * n} chấm chia thành ${n} nhóm, mỗi nhóm ${g}; phép chia "${f.expr}" không khớp hình`);
          }
        }
      }
      break;
    }
    case 'tenFrame': {
      mathChecked++;
      if (f.mode === 'sub') {
        if (!(f.whole >= 11 && f.whole <= 19 && f.take >= 1 && f.take <= 10)) err(id, `Khung 10 ô (trừ) không hợp lệ: ${f.whole} − ${f.take}`);
        if (f.whole - f.take >= 10) err(id, `Khung 10 ô (trừ) không qua 10: ${f.whole} − ${f.take}`);
      } else if (!(f.a >= 1 && f.a <= 9 && f.b >= 1 && f.b <= 9 && f.a + f.b > 10)) {
        err(id, `Khung 10 ô (cộng) không hợp lệ/không qua 10: ${f.a} + ${f.b}`);
      }
      break;
    }
    case 'factTable':
      if (!['+', '−', '×', ':'].includes(f.op) || f.from > f.to) err(id, 'Bảng cộng/trừ/nhân/chia không hợp lệ');
      if (['×', ':'].includes(f.op) && !(f.a >= 1 && f.from >= 1 && f.to <= 10)) err(id, 'Bảng nhân/chia: chỉ lập từ 1 đến 10');
      (f.hide || []).forEach((k) => { if (k < f.from || k > f.to) err(id, `Bảng: dòng ẩn ${k} ngoài bảng`); });
      break;
    case 'numberLine':
      if (f.unit && !(f.unit in LEN_CM)) err(id, `Tia số: đơn vị "${f.unit}" không hỗ trợ`);
      if (f.step && ((f.to - f.from) % f.step !== 0 || (f.hide || []).some((v) => (v - f.from) % f.step !== 0 || v < f.from || v > f.to))) err(id, 'Tia số: số bị che hoặc điểm cuối không nằm trên vạch chia');
      if ((f.to - f.from) / (f.step || 1) > 12) err(id, 'Tia số: quá nhiều vạch (tối đa 12) – khó đọc trên điện thoại');
      if (f.hops) {
        const end = f.hops.start + f.hops.count * (f.hops.dir || 1);
        if (f.hops.start < f.from || f.hops.start > f.to || end < f.from || end > f.to) err(id, 'Bước nhảy vượt ra ngoài tia số');
      }
      break;
    case 'balance': {
      const kgs = (arr) => (arr.length && arr.every((x) => typeof x === 'object' && x.kg != null) ? arr.reduce((t, x) => t + x.kg, 0) : null);
      const L = kgs(f.left || []);
      const R = kgs(f.right || []);
      if (!['left', 'right', 'equal'].includes(f.tilt)) err(id, 'Cân đĩa thiếu/sai "tilt"');
      if (L != null && R != null) {
        mathChecked++;
        const expect = L > R ? 'left' : L < R ? 'right' : 'equal';
        if (expect !== f.tilt) err(id, `Cân đĩa nghiêng sai: ${L} kg – ${R} kg`);
      }
      break;
    }
    case 'geo': {
      const pts = f.points || {};
      const names = [
        ...[...(f.segments || []), ...(f.lines || []), ...(f.dashed || [])].flatMap((r) => r.slice(0, 2)),
        ...[...(f.collinear || []), ...(f.notCollinear || [])].flat(),
      ];
      names.forEach((n) => { if (!pts[n]) err(id, `Hình học: điểm "${n}" chưa được khai báo`); });
      // Diện tích tam giác tạo bởi 3 điểm: 0 ⇔ thẳng hàng
      const area = ([a, b, c]) => {
        const [x1, y1] = pts[a], [x2, y2] = pts[b], [x3, y3] = pts[c];
        return Math.abs((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)) / 2;
      };
      (f.collinear || []).forEach((t) => { mathChecked++; if (t.every((n) => pts[n]) && area(t) > 0.5) err(id, `Hình học: ${t.join(', ')} được khẳng định thẳng hàng nhưng toạ độ không thẳng hàng`); });
      (f.notCollinear || []).forEach((t) => { mathChecked++; if (t.every((n) => pts[n]) && area(t) < 150) err(id, `Hình học: ${t.join(', ')} được khẳng định KHÔNG thẳng hàng nhưng gần như thẳng hàng`); });
      (f.polygons || []).forEach((pg) => { if (!(pg.pts?.length >= 3)) err(id, 'Hình học: đa giác cần ít nhất 3 đỉnh'); });
      // Nhãn độ dài phải có dạng "<số> cm"
      (f.segments || []).forEach(([a, b, label]) => { if (label && !/^\d+ (cm|dm|m|km)$/.test(label)) err(id, `Hình học: nhãn độ dài "${label}" của ${a}${b} không hợp lệ`); });
      if (new Set((f.segments || []).filter((x) => x[2]).map((x) => x[2].split(' ')[1])).size > 1) err(id, 'Hình học: các nhãn độ dài dùng nhiều đơn vị khác nhau');
      // counts: { segments?, triangles?, quads? } – số hình nêu trong lời giảng, tính lại từ toạ độ
      if (f.counts) {
        const g = geoCounter(f);
        Object.entries(f.counts).forEach(([k, v]) => {
          mathChecked++;
          if (!g[k]) err(id, `Hình học: loại đếm "${k}" không hỗ trợ`);
          else if (g[k].length !== v) err(id, `Hình học: lời giảng ghi ${v} ${k}, tính từ hình được ${g[k].length} (${g[k].map((x) => x.join('')).join(', ')})`);
        });
      }
      break;
    }
    case 'clock':
    case 'clocks': {
      const items = f.type === 'clock' ? [f] : f.items || [];
      items.forEach((c) => {
        if (![0, 15, 30].includes(c.m)) err(id, `Đồng hồ: ${c.m} phút ngoài phạm vi lớp 2 (chỉ 0, 15, 30 phút)`);
        if (c.digital ? !(Number.isInteger(c.h) && c.h >= 0 && c.h <= 23) : !(Number.isInteger(c.h) && c.h >= 1 && c.h <= 12)) err(id, `Đồng hồ ${c.digital ? 'điện tử' : 'kim'}: giờ ${c.h} không hợp lệ`);
        // Nhãn ghi đúng dạng "H giờ" / "H giờ M phút" phải khớp với vị trí kim
        const lm = String(c.label || '').match(/^(\d+) giờ(?: (\d+) phút)?$/);
        if (lm) { mathChecked++; if (Number(lm[1]) !== c.h || Number(lm[2] || 0) !== c.m) err(id, `Đồng hồ chỉ ${c.h} giờ ${c.m} phút, nhãn ghi "${c.label}"`); }
      });
      break;
    }
    case 'calendar':
      if (!MONTH_DAYS[f.month]?.includes(f.days)) err(id, `Lịch: tháng ${f.month} không có ${f.days} ngày (theo SGK tr.116)`);
      if (!(Number.isInteger(f.start) && f.start >= 0 && f.start <= 6)) err(id, 'Lịch: start phải từ 0 (thứ Hai) đến 6 (Chủ nhật)');
      [...(f.hide || []), ...(f.mark || [])].forEach((d) => { if (!(d >= 1 && d <= f.days)) err(id, `Lịch: ngày ${d} ngoài tháng`); });
      // claims: [[ngày, 'Thứ …'], …] – các câu "ngày X là thứ …" trong lời giảng đi kèm tờ lịch này
      (f.claims || []).forEach(([d, wd]) => {
        mathChecked++;
        if (WEEKDAYS[weekdayOf(f, d)] !== wd) err(id, `Lịch: ngày ${d} là ${WEEKDAYS[weekdayOf(f, d)]}, lời giảng ghi "${wd}"`);
      });
      break;
    case 'ruler':
      if (!(Number.isInteger(f.from) && Number.isInteger(f.to) && f.from >= 0 && f.to > f.from && f.to <= f.max)) err(id, `Thước: đoạn ${f.from}–${f.to} không hợp lệ (thước dài ${f.max} cm)`);
      if (!/^[A-Z]{2}$/.test(f.name || '')) err(id, 'Thước: tên đoạn thẳng phải gồm 2 chữ cái in hoa');
      break;
    case 'bathScale':
      if (!(Number.isInteger(f.value) && f.value > 0 && f.value < 200)) err(id, `Cân bàn đồng hồ: giá trị ${f.value} không hợp lệ`);
      break;
    case 'dial':
      if (!(f.value >= 0 && f.value < f.max)) err(id, `Cân đồng hồ: giá trị ${f.value} ngoài thang 0–${f.max}`);
      if (f.step && f.max % f.step !== 0) err(id, 'Cân đồng hồ: max phải chia hết cho step');
      break;
    case 'liters':
      if (!f.items?.every((it) => it.jugs.length && it.jugs.every((j) => j > 0))) err(id, 'Ca lít không hợp lệ');
      break;
    case 'chain': {
      // Mọi ô trong sơ đồ phải là số tự nhiên trong phạm vi 100
      const vals = chainValues(f);
      mathChecked += (f.steps || []).length;
      if (!(f.steps || []).length || f.steps.some(([op, n]) => !['+', '−', '×', ':'].includes(op) || !Number.isInteger(n))) err(id, 'Sơ đồ chuỗi phép tính: bước không hợp lệ');
      // range: phạm vi số của chủ đề (mặc định 100; Chủ đề 10: 1 000)
      vals.forEach((v, i) => { if (!(Number.isInteger(v) && v >= 0 && v <= (f.range || 100))) err(id, `Sơ đồ chuỗi phép tính: ô ${i} = ${v} ngoài phạm vi 0–${f.range || 100}`); });
      (f.hide || []).forEach((i) => { if (!(i >= 0 && i < vals.length)) err(id, `Sơ đồ chuỗi phép tính: ô ẩn ${i} không tồn tại`); });
      // claims: [[chỉ số ô, giá trị]] – các giá trị nêu trong lời giảng đi kèm sơ đồ
      (f.claims || []).forEach(([i, v]) => { mathChecked++; if (vals[i] !== v) err(id, `Sơ đồ chuỗi phép tính: ô ${i} là ${vals[i]}, lời giảng ghi ${v}`); });
      break;
    }
    case 'pictograph': {
      const items = f.items || [];
      if (!PICTO_ICONS.includes(f.icon)) err(id, `Biểu đồ tranh: hình "${f.icon}" không hỗ trợ`);
      if (new Set(items.map((it) => it.label)).size !== items.length) err(id, 'Biểu đồ tranh: tên loại bị trùng');
      items.forEach((it) => { if (!Number.isInteger(it.count) || it.count < 0 || it.count > 12) err(id, `Biểu đồ tranh: số hình của "${it.label}" không hợp lệ (${it.count})`); });
      items.forEach((it) => { if (it.ones != null && (!Number.isInteger(it.ones) || it.ones < 0 || it.ones > 9)) err(id, `Biểu đồ tranh: số chấm lẻ của "${it.label}" phải từ 0 đến 9`); });
      items.forEach((it) => { if (it.icon && !PICTO_ICONS.includes(it.icon)) err(id, `Biểu đồ tranh: hình "${it.icon}" của "${it.label}" không hỗ trợ`); });
      if (items.some((it) => it.ones) && !/1\b/.test(f.legend || '')) err(id, 'Biểu đồ tranh có chấm lẻ: chú thích phải ghi giá trị mỗi chấm (vd. "mỗi chấm là 1 quả")');
      if ((f.unit || 1) !== 1 && !/\d/.test(f.legend || '')) err(id, 'Biểu đồ tranh: mỗi hình biểu thị nhiều đơn vị thì phải có chú thích (vd. "Mỗi bó gồm 10 que tính")');
      if (f.legend && f.unit && f.unit !== 1 && !String(f.legend).includes(String(f.unit))) err(id, `Biểu đồ tranh: chú thích không ghi giá trị ${f.unit} của mỗi hình`);
      // claims: { max, min, equal: [a, b] } – điều lời giảng khẳng định khi nhìn biểu đồ
      const data = pictoData(f);
      // shapeCounts / colorCounts: { square: 8, … } – số hình theo dạng / theo màu mà lời giảng nêu
      [['shapeCounts', (it) => it.icon || f.icon], ['colorCounts', (it) => it.color]].forEach(([key, get]) => Object.entries(f.claims?.[key] || {}).forEach(([v, n]) => {
        mathChecked++;
        const got = items.filter((it) => get(it) === v).reduce((t, it) => t + it.count, 0);
        if (got !== n) err(id, `Biểu đồ tranh: lời giảng ghi ${n} hình ${v}, hình vẽ có ${got}`);
      }));
      if (f.claims?.max) { mathChecked++; if (extremeLabel(data, 'max') !== f.claims.max) err(id, `Biểu đồ tranh: nhiều nhất là ${extremeLabel(data, 'max') || '(nhiều loại bằng nhau)'}, lời giảng ghi ${f.claims.max}`); }
      if (f.claims?.min) { mathChecked++; if (extremeLabel(data, 'min') !== f.claims.min) err(id, `Biểu đồ tranh: ít nhất là ${extremeLabel(data, 'min') || '(nhiều loại bằng nhau)'}, lời giảng ghi ${f.claims.min}`); }
      if (f.claims?.equal) {
        mathChecked++;
        const [a, b] = f.claims.equal.map((l) => data.find((d) => d.label === l)?.value);
        if (a == null || b == null || a !== b) err(id, `Biểu đồ tranh: ${f.claims.equal.join(' và ')} không bằng nhau`);
      }
      break;
    }
    case 'dice':
      if ((f.faces || []).some((v) => !Number.isInteger(v) || v < 1 || v > 6) || new Set(f.faces).size !== f.faces.length) err(id, 'Xúc xắc: các mặt phải là các số khác nhau từ 1 đến 6');
      // claims: [{ cmp, n, word }] – câu khẳng định trong lời giảng, vd. "ít hơn 7 chấm: chắc chắn"
      (f.claims || []).forEach((c) => {
        mathChecked++;
        const got = chanceOf(chanceOutcomes({ dice: c }, f, id));
        if (got.toLowerCase() !== c.word.toLowerCase()) err(id, `Xúc xắc: mặt trên ${{ '<': 'ít hơn', '>': 'nhiều hơn', '=': 'có' }[c.cmp]} ${c.n} chấm là "${got}", lời giảng ghi "${c.word}"`);
      });
      break;
    case 'ballBox': {
      (f.boxes || []).forEach((b) => {
        if (!b.balls?.length || b.balls.length > 4) err(id, `Hộp bóng "${b.label}": cần 1 – 4 quả bóng`);
        b.balls.forEach((c) => { if (!BALL_COLOR_NAMES.includes(c)) err(id, `Hộp bóng "${b.label}": màu "${c}" không hỗ trợ`); });
      });
      // claim: { color, words: { Mai: 'chắc chắn', … } } – câu khẳng định trong lời giảng
      if (f.claim) Object.entries(f.claim.words).forEach(([who, word]) => {
        mathChecked++;
        const outs = chanceOutcomes({ box: who, color: f.claim.color }, f, id);
        if (outs && chanceOf(outs).toLowerCase() !== word.toLowerCase()) err(id, `Hộp bóng: ${who} ${chanceOf(outs).toLowerCase()} lấy được bóng ${f.claim.color}, lời giảng ghi "${word}"`);
      });
      break;
    }
    case 'money': {
      (f.notes || []).forEach((v) => { if (!NOTES.includes(v)) err(id, `Tờ tiền ${v} đồng không thuộc các loại giới thiệu ở SGK tr.71 (${NOTES.join(', ')})`); });
      if (f.labels && f.labels.length !== f.notes.length) err(id, 'Tiền: số nhãn khác số tờ tiền');
      if (f.labels && new Set(f.labels).size !== f.labels.length) err(id, 'Tiền: nhãn bị trùng');
      if (f.total != null) { mathChecked++; const t = f.notes.reduce((a, b) => a + b, 0); if (t !== f.total) err(id, `Tiền: các tờ cộng lại ${t} đồng, hình ghi ${f.total} đồng`); }
      if (f.caption) checkTextMath(id, f.caption);
      break;
    }
    case 'summary':
    case 'groups':
    case 'tens':
    case 'compare':
    case 'cards':
    case 'bars':
    case 'emoji':
      break;
    default:
      err(id, `Loại hình minh hoạ không hỗ trợ: ${f.type}`);
  }
}

function checkQuestion(lessonId, q) {
  const id = `${lessonId}/${q.id}`;
  if (!q.id) err(lessonId, 'Câu hỏi thiếu id');
  if (!checkAnswer(q, perfectResponse(q))) err(id, 'Đáp án đúng không được chấm đúng');
  if (q.type === 'mcq') {
    if (!q.options.includes(q.answer)) err(id, 'Đáp án không nằm trong lựa chọn');
    checkTextMath(`${id} (đáp án đúng)`, q.answer); // lựa chọn đúng phải đúng về tính toán
    if (new Set(q.options).size !== q.options.length) err(id, 'Lựa chọn bị trùng');
  }
  if (q.type === 'operator') {
    if (!q.options.includes(q.answer)) err(id, 'Dấu đúng không nằm trong lựa chọn');
    const i = q.tokens.indexOf(BLANK);
    if (q.options.includes('>')) {
      const side = (arr) => { const t = arr.join(' '); const v = evalExpr(t); return Number.isNaN(v) ? toMinutes(t) : v; };
      const L = side(q.tokens.slice(0, i));
      const R = side(q.tokens.slice(i + 1));
      if (Number.isNaN(L) || Number.isNaN(R)) err(id, 'So sánh: không tính được giá trị hai vế');
      const expect = L > R ? '>' : L < R ? '<' : '=';
      mathChecked++;
      if (expect !== q.answer) err(id, `Dấu so sánh sai: ${L} ${expect} ${R}`);
    }
  }
  if (q.type === 'fill' && q.tokens.includes('=')) {
    const eq = q.tokens.indexOf('=');
    // Bỏ các chữ không phải đơn vị (vd. "quả"); giữ đơn vị để đổi về cùng đơn vị khi hai vế khác đơn vị
    const keep = (t) => t === BLANK || /^(cm|dm|m|km|kg|l|đồng)$/.test(t) || !/^[a-zà-ỹ ]+$/i.test(t);
    const L = q.tokens.slice(0, eq).filter(keep);
    const R = q.tokens.slice(eq + 1).filter(keep);
    const uL = lengthUnits(L.map((t) => (t === BLANK ? '0' : t)).join(' ')), uR = lengthUnits(R.map((t) => (t === BLANK ? '0' : t)).join(' '));
    if ((uL.length > 0) !== (uR.length > 0)) err(id, 'Đẳng thức điền số: một vế có đơn vị độ dài, vế kia không');
    const sub = (arr) => arr.map((t) => (t === BLANK ? q.answer : t)).join(' ');
    const lv = evalExpr(sub(L));
    const rv = evalExpr(sub(R));
    if (!Number.isNaN(lv) && !Number.isNaN(rv)) {
      mathChecked++;
      if (lv !== rv) err(id, `Đẳng thức điền số sai: ${sub(L)} = ${sub(R)}`);
    } else warn.push(`${id}: không tự kiểm tra được biểu thức`);
  }
  if (q.type === 'column') {
    checkCarryRule(id, q.a, q.op, q.b);
    mathChecked++;
    if (String(OPS[q.op](q.a, q.b)) !== q.answer) err(id, 'Đáp án đặt tính sai');
  }
  if (q.type === 'match') {
    const rights = q.items.map((i) => i.right).sort().join();
    if (rights !== [...q.rightOptions].sort().join()) err(id, 'rightOptions không khớp items');
    // Nối phép nhân ↔ phép chia không phải đẳng thức "trái = phải" → kiểm bằng check 'mulDiv'
    if (q.check?.kind !== 'mulDiv') q.items.forEach((it) => checkTextMath(id, `${it.left.replace(/Tổng của (\d+) và (\d+)/, '$1 + $2').replace(/Hiệu của (\d+) và (\d+)/, '$1 − $2')} = ${it.right}`));
  }
  if (q.type === 'order') {
    // Mỗi ô có thể là số ("72"), phép tính ("29 + 6") hoặc thời gian ("07:30") → so sánh theo giá trị
    const val = (x) => { const v = evalExpr(x); return Number.isNaN(v) ? toMinutes(x) : v; };
    if (q.numbers.some((x) => Number.isNaN(val(x)))) err(id, 'Ô sắp xếp không tính được giá trị');
    if (new Set(q.numbers.map(val)).size !== q.numbers.length) err(id, 'Các ô sắp xếp có giá trị trùng nhau');
    const sorted = [...q.numbers].sort((a, b) => (q.direction === 'asc' ? val(a) - val(b) : val(b) - val(a)));
    if (sorted.join() !== q.answer.join()) err(id, 'Thứ tự sắp xếp sai');
    if (q.numbers.join() === q.answer.join()) err(id, 'Các ô sắp xếp đang được cho sẵn đúng thứ tự');
  }
  // Đo bằng thước: đáp án phải bằng độ dài đoạn thẳng vẽ trên thước
  if (q.figure?.type === 'ruler' && q.type === 'fill') {
    mathChecked++;
    if (Number(q.answer) !== q.figure.to - q.figure.from) err(id, `Đáp án đo thước ${q.answer} khác độ dài vẽ ${q.figure.to - q.figure.from} cm`);
  }
  // Đếm đa giác có n đỉnh trong hình: q.check = { countSides: 4 }
  if (q.check?.countSides) {
    mathChecked++;
    const cnt = (q.figure?.polygons || []).filter((p) => p.pts.length === q.check.countSides).length;
    if (String(cnt) !== String(q.answer)) err(id, `Hình có ${cnt} đa giác ${q.check.countSides} đỉnh nhưng đáp án là ${q.answer}`);
  }
  // Kiểm tra đồng hồ / lịch bằng dữ liệu hình: q.check = { kind, … }
  if (q.check?.kind) {
    mathChecked++;
    const f = q.figure || {};
    const clk = f.type === 'clock' ? f : f.type === 'clocks' ? f.items?.[0] : null;
    const a = String(q.answer);
    switch (q.check.kind) {
      case 'readClock': // đáp án = cách đọc đồng hồ kim, vd. "4 giờ 30 phút"
        if (!clk || a !== fmtClock(clk.h, clk.m)) err(id, `Đọc đồng hồ: đáp án "${a}" khác "${clk && fmtClock(clk.h, clk.m)}"`);
        break;
      case 'clockHour': // đáp án = số giờ trên đồng hồ kim
        if (!clk || a !== String(clk.h)) err(id, `Đọc đồng hồ: số giờ "${a}" khác ${clk && clk.h}`);
        break;
      case 'spoken': // đáp án = cách gọi theo buổi của giờ q.check.h, q.check.m
        if (a !== fmtSpoken(q.check.h, q.check.m || 0)) err(id, `Gọi giờ theo buổi: "${a}" khác "${fmtSpoken(q.check.h, q.check.m || 0)}"`);
        break;
      case 'hour12': // đáp án = số giờ khi gọi theo buổi (vd. 17 giờ → 5)
        if (a !== String(h12(q.check.h))) err(id, `Gọi giờ theo buổi: số giờ "${a}" khác ${h12(q.check.h)}`);
        break;
      case 'toDigital': { // đồng hồ kim + buổi → đồng hồ điện tử
        const to24 = (h, part) => (part === 'sáng' || (part === 'trưa' && h !== 12) ? h : part === 'trưa' ? 12 : h + 12);
        const exp = clk && fmtDigital(to24(clk.h, q.check.part), clk.m);
        if (!clk || a !== exp || dayPart(to24(clk.h, q.check.part)) !== q.check.part) err(id, `Đổi sang đồng hồ điện tử: "${a}" khác "${exp}"`);
        break;
      }
      case 'weekday': // đáp án = thứ của ngày q.check.day trên tờ lịch
        if (f.type !== 'calendar' || a !== WEEKDAYS[weekdayOf(f, q.check.day)]) err(id, `Lịch: ngày ${q.check.day} là ${f.type === 'calendar' ? WEEKDAYS[weekdayOf(f, q.check.day)] : '?'}, không phải "${a}"`);
        break;
      case 'countWeekday': { // đáp án = số ngày có thứ q.check.weekday (0 = thứ Hai … 6 = Chủ nhật)
        const cnt = f.type === 'calendar' ? Array.from({ length: f.days }, (_, i) => i + 1).filter((d) => weekdayOf(f, d) === q.check.weekday).length : -1;
        if (a !== String(cnt)) err(id, `Lịch: có ${cnt} ngày ${WEEKDAYS[q.check.weekday]}, không phải ${a}`);
        break;
      }
      case 'monthLength': // đáp án = số ngày của tháng (theo SGK tr.116)
        if (!MONTH_DAYS[q.check.month] || MONTH_DAYS[q.check.month].length !== 1 || a !== String(MONTH_DAYS[q.check.month][0])) err(id, `Số ngày tháng ${q.check.month} không phải ${a}`);
        break;
      case 'chain': { // đáp án = giá trị ô q.check.node của sơ đồ chuỗi phép tính
        const v = f.type === 'chain' ? chainValues(f)[q.check.node] : NaN;
        if (num(a) !== v) err(id, `Sơ đồ chuỗi phép tính: ô ${q.check.node} là ${v}, không phải ${a}`);
        if (f.type === 'chain' && !(f.hide || []).includes(q.check.node)) err(id, `Sơ đồ chuỗi phép tính: ô hỏi (${q.check.node}) đang hiện sẵn đáp án`);
        break;
      }
      case 'countSegments': // đáp án = số đoạn thẳng (cặp điểm nằm trên cùng một nét vẽ)
      case 'countTriangles': // đáp án = số hình tam giác (kể cả hình ghép)
      case 'countQuads': { // đáp án = số hình tứ giác (kể cả hình ghép)
        const key = { countSegments: 'segments', countTriangles: 'triangles', countQuads: 'quads' }[q.check.kind];
        const found = f.type === 'geo' ? geoCounter(f)[key] : [];
        if (num(a) !== found.length) err(id, `Đếm hình: tính từ hình vẽ được ${found.length} (${found.map((x) => x.join('')).join(', ')}), đáp án là ${a}`);
        break;
      }
      case 'balanceWeight': { // cân đĩa thăng bằng: đáp án = tổng các quả cân ở đĩa bên kia
        // Đĩa có vật cần tìm có thể có thêm quả cân: khối lượng vật = tổng quả cân đĩa bên kia − quả cân cùng đĩa
        const kgOf = (x) => (typeof x === 'object' && x.kg != null ? x.kg : null);
        const isKg = (arr) => arr?.length && arr.every((x) => kgOf(x) != null);
        const side = isKg(f.left) ? f.left : isKg(f.right) ? f.right : null;
        const unk = side === f.left ? f.right : f.left;
        const same = (unk || []).filter((x) => kgOf(x) != null).reduce((t, x) => t + x.kg, 0);
        if ((unk || []).filter((x) => kgOf(x) == null).length !== 1) err(id, 'Cân đĩa: phải có đúng một vật cần tìm khối lượng');
        const total = side ? side.reduce((t, x) => t + x.kg, 0) - same : NaN;
        if (f.type !== 'balance' || f.tilt !== 'equal') err(id, 'Cân đĩa: câu hỏi tính khối lượng nhưng cân không thăng bằng');
        if (num(a) !== total) err(id, `Cân đĩa: tổng quả cân là ${total} kg, đáp án là ${a}`);
        break;
      }
      case 'dial': { // cân đồng hồ: đáp án = số kim chỉ, trừ khối lượng quả cân đặt cùng (q.check.minus)
        const exp = f.type === 'dial' ? f.value - (q.check.minus || 0) : NaN;
        if (num(a) !== exp) err(id, `Cân đồng hồ: kim chỉ ${f.value}${q.check.minus ? ` − ${q.check.minus}` : ''} = ${exp}, đáp án là ${a}`);
        break;
      }
      case 'groups': { // hình nhóm bằng nhau: q.check.ask = 'total' (mặc định) | 'each' | 'groups' | 'expr'
        if (f.type !== 'equalGroups') { err(id, 'Câu hỏi nhóm bằng nhau thiếu hình equalGroups'); break; }
        const { groups: n, each: g } = f;
        const exp = { total: g * n, each: g, groups: n, expr: `${g} × ${n} = ${g * n}` }[q.check.ask || 'total'];
        if (q.check.ask === 'expr' ? a !== exp : num(a) !== exp) err(id, `Nhóm bằng nhau (${n} nhóm, mỗi nhóm ${g}): đáp án đúng là "${exp}", không phải "${a}"`);
        break;
      }
      case 'fact': { // ô "?" của bảng nhân/chia: đáp án = kết quả dòng k
        const ok = f.type === 'factTable' && (f.hide || []).includes(q.check.k);
        const r = f.type === 'factTable' ? factRow(f.op, f.a, q.check.k).r : NaN;
        if (!ok || num(a) !== r) err(id, `Bảng ${f.op === ':' ? 'chia' : 'nhân'} ${f.a}: dòng ${q.check.k} có kết quả ${r}, đáp án là ${a}${ok ? '' : ' (dòng này không bị ẩn)'}`);
        break;
      }
      case 'mulExpr': { // chọn phép nhân cho tình huống "mỗi nhóm `each`, có `groups` nhóm"
        const { each, groups } = q.check;
        if (![`${each} × ${groups}`, `${each} × ${groups} = ${each * groups}`].includes(a)) err(id, `Phép nhân thích hợp là "${each} × ${groups}" (số trong mỗi nhóm × số nhóm), không phải "${a}"`);
        break;
      }
      case 'divExpr': { // chọn phép chia cho tình huống chia `total` theo `by`
        const { total, by } = q.check;
        if (![`${total} : ${by}`, `${total} : ${by} = ${total / by}`].includes(a)) err(id, `Phép chia thích hợp là "${total} : ${by} = ${total / by}", không phải "${a}"`);
        break;
      }
      case 'blocksValue': { // số biểu diễn bởi mô hình trăm – chục – đơn vị
        const v = f.type === 'blocks' ? (f.hundreds || 0) * 100 + (f.tens || 0) * 10 + (f.ones || 0) : NaN;
        if (num(a) !== v) err(id, `Mô hình biểu diễn số ${v}, đáp án là ${a}`);
        break;
      }
      case 'readNumber': { // đáp án = cách đọc số q.check.n
        if (!readVi(q.check.n).includes(normWords(a))) err(id, `${q.check.n} đọc là "${readVi(q.check.n)[0]}", đáp án là "${a}"`);
        break;
      }
      case 'fromWords': { // đáp án = số có cách đọc q.check.words
        const v = wordsToNumber(q.check.words);
        if (Number.isNaN(v) || num(a) !== v) err(id, `"${q.check.words}" là số ${v}, đáp án là ${a}`);
        if (!String(q.prompt).toLowerCase().includes(normWords(q.check.words))) err(id, 'Cách đọc trong kiểm tra không có trong đề bài');
        break;
      }
      case 'readMatch': // nối số ↔ cách đọc (một bên là số, bên kia là chữ)
        q.items.forEach((it) => {
          const [n, w] = /^\d[\d ]*$/.test(it.left) ? [num(it.left), it.right] : [num(it.right), it.left];
          mathChecked++;
          if (!readVi(n).includes(normWords(w))) err(id, `Nối: ${n} đọc là "${readVi(n)[0]}", không phải "${w}"`);
        });
        break;
      case 'compose': { // số gồm h trăm, t chục, o đơn vị
        const { h = 0, t = 0, o = 0 } = q.check;
        if (num(a) !== h * 100 + t * 10 + o) err(id, `Số gồm ${h} trăm, ${t} chục, ${o} đơn vị là ${h * 100 + t * 10 + o}, đáp án là ${a}`);
        if (!new RegExp(`${h} trăm,? ${t} chục`).test(`${q.prompt} ${q.explain || ''}`)) err(id, 'Cấu tạo số trong kiểm tra không khớp đề bài/lời giải');
        break;
      }
      case 'unitsEq': { // "10 đơn vị bằng: 1 chục" – quan hệ đơn vị, chục, trăm, nghìn (SGK tr.40)
        const V = { 'đơn vị': 1, chục: 10, trăm: 100, nghìn: 1000 };
        const parse = (s) => { const m = String(s).match(/^(\d+) (đơn vị|chục|trăm|nghìn)$/); return m ? Number(m[1]) * V[m[2]] : NaN; };
        const from = parse(q.check.from);
        const hits = (q.options || []).filter((o) => parse(o) === from);
        if (Number.isNaN(from) || hits.length !== 1 || hits[0] !== a) err(id, `${q.check.from} bằng: ${hits.join(', ') || '(không có lựa chọn đúng)'}; đáp án là "${a}"`);
        if (!q.prompt.startsWith(q.check.from)) err(id, 'Kiểm tra quan hệ đơn vị không khớp đề bài');
        break;
      }
      case 'countBy': { // đếm theo chục / theo trăm: `count` nhóm, mỗi nhóm `unit`
        const { unit, count } = q.check;
        if (num(a) !== unit * count) err(id, `${count} nhóm, mỗi nhóm ${unit}: có ${unit * count}, đáp án là ${a}`);
        if (!q.prompt.includes(String(unit)) || !new RegExp(`(^|\\D)${count}(\\D|$)`).test(q.prompt)) err(id, `Đếm theo nhóm: đề bài không có ${unit} hoặc ${count}`);
        break;
      }
      case 'unitsMatch': // nối "5 chục" ↔ "50", "1 nghìn" ↔ "1 000"
        q.items.forEach((it) => {
          const m = it.left.match(/^(\d+) (đơn vị|chục|trăm|nghìn)$/);
          const v = m ? Number(m[1]) * { 'đơn vị': 1, chục: 10, trăm: 100, nghìn: 1000 }[m[2]] : NaN;
          mathChecked++;
          if (num(it.right) !== v) err(id, `Nối: ${it.left} là ${v}, không phải ${it.right}`);
        });
        break;
      case 'compareClaim': { // Đ/S cho câu so sánh q.check.expr, vd. "420 = 240"
        const m = String(q.check.expr).match(/^(.+?) ([<>=]) (.+)$/);
        const [L, R] = m ? [evalExpr(m[1]), evalExpr(m[3])] : [NaN, NaN];
        const truth = m && { '<': L < R, '>': L > R, '=': L === R }[m[2]];
        if (!m || Number.isNaN(L) || Number.isNaN(R)) err(id, `Không đọc được câu so sánh "${q.check.expr}"`);
        else if (a !== (truth ? 'Đúng' : 'Sai')) err(id, `"${q.check.expr}" là câu ${truth ? 'đúng' : 'sai'}, đáp án là "${a}"`);
        if (!joinThousands(q.prompt).includes(joinThousands(q.check.expr))) err(id, 'Câu so sánh trong kiểm tra không có trong đề bài');
        break;
      }
      case 'extreme3': { // số lớn nhất / bé nhất có ba chữ số (khác nhau)
        const all = Array.from({ length: 900 }, (_, i) => i + 100).filter((n) => !q.check.distinct || new Set(String(n)).size === 3);
        const v = q.check.mode === 'min' ? all[0] : all[all.length - 1];
        if (num(a) !== v) err(id, `Số ${q.check.mode === 'min' ? 'bé' : 'lớn'} nhất có ba chữ số${q.check.distinct ? ' khác nhau' : ''} là ${v}, đáp án là ${a}`);
        break;
      }
      case 'digitOf': { // chữ số hàng q.check.place của q.check.n
        const d = digitAt(q.check.n, q.check.place);
        if (num(a) !== d) err(id, `Số ${q.check.n} có ${d} ${q.check.place}, đáp án là ${a}`);
        break;
      }
      case 'placeValue': { // giá trị của hàng q.check.place trong tổng (vd. 514 = ? + 10 + 4 → 500)
        const v = digitAt(q.check.n, q.check.place) * PLACE[q.check.place];
        if (num(a) !== v) err(id, `${q.check.n} có hàng ${q.check.place} là ${v}, đáp án là ${a}`);
        break;
      }
      case 'expand': { // viết số thành tổng các trăm, chục, đơn vị (bỏ số hạng 0 như mẫu SGK)
        // chấp nhận "300 + 40 + 5" hoặc "345 = 300 + 40 + 5"
        const okForms = [expandStr(q.check.n), `${q.check.n} = ${expandStr(q.check.n)}`].map((x) => x.replace(/\s/g, ''));
        if (!okForms.includes(a.replace(/\s/g, ''))) err(id, `${q.check.n} viết thành tổng là "${expandStr(q.check.n)}", đáp án là "${a}"`);
        break;
      }
      case 'neighbor': { // số liền trước / liền sau
        const v = q.check.n + (q.check.dir === 'after' ? 1 : -1);
        if (num(a) !== v) err(id, `Số liền ${q.check.dir === 'after' ? 'sau' : 'trước'} của ${q.check.n} là ${v}, đáp án là ${a}`);
        break;
      }
      case 'onlyRound': { // "Số nào là số tròn chục / tròn trăm?" – đúng một lựa chọn
        const hits = (q.options || []).filter((o) => num(o) % q.check.unit === 0);
        if (hits.length !== 1 || hits[0] !== a) err(id, `Số tròn ${q.check.unit === 100 ? 'trăm' : 'chục'} trong các lựa chọn: ${hits.join(', ') || '(không có)'}; đáp án là "${a}"`);
        break;
      }
      case 'countIf': { // đếm các số thoả điều kiện so với q.check.ref
        const cmp = { '>': (x) => x > q.check.ref, '<': (x) => x < q.check.ref }[q.check.cmp];
        const cnt = q.check.numbers.filter(cmp).length;
        q.check.numbers.forEach((x) => { if (!String(joinThousands(q.prompt + ' ' + (q.figure ? JSON.stringify(q.figure) : ''))).includes(String(x))) err(id, `Số ${x} của kiểm tra không có trong đề/hình`); });
        if (num(a) !== cnt) err(id, `Có ${cnt} số ${q.check.cmp} ${q.check.ref}, đáp án là ${a}`);
        break;
      }
      case 'solidLabel': { // "Hình nào là khối …?" → nhãn các hình có dạng đó
        const exp = (f.items || []).filter((it) => normShape(it.shape) === q.check.shape).map((it) => it.label).join(', ');
        if (!exp || a !== exp) err(id, `Hình khối: ${SHAPE_VI[q.check.shape]} là hình "${exp}", đáp án là "${a}"`);
        break;
      }
      case 'countSolid': { // đếm số khối có dạng q.check.shape trong hình
        const exp = (f.items || []).filter((it) => normShape(it.shape) === q.check.shape).length;
        if (num(a) !== exp) err(id, `Hình khối: có ${exp} ${SHAPE_VI[q.check.shape]}, đáp án là ${a}`);
        break;
      }
      case 'solidPattern': { // ô trống trong dãy quy luật
        const exp = f.type === 'solids' ? solidPatternAnswer(f.items || []) : null;
        if (!exp || shapeOfName(a) !== exp) err(id, `Quy luật hình khối: ô trống là ${SHAPE_VI[exp] || '?'}, đáp án là "${a}"`);
        break;
      }
      case 'objectShape': { // đồ vật q.check.object có dạng khối nào
        const s = OBJECT_SHAPES[q.check.object];
        if (!s) err(id, `Đồ vật "${q.check.object}" chưa có trong danh mục`);
        else if (shapeOfName(a) !== s) err(id, `"${q.check.object}" có dạng ${SHAPE_VI[s] || 'khác'}, đáp án là "${a}"`);
        break;
      }
      case 'objectWithShape': { // "Đồ vật nào có dạng khối …?" – đúng một lựa chọn có dạng đó
        const unknown = (q.options || []).filter((o) => !(o in OBJECT_SHAPES));
        if (unknown.length) err(id, `Đồ vật chưa có trong danh mục: ${unknown.join(', ')}`);
        const hits = (q.options || []).filter((o) => OBJECT_SHAPES[o] === q.check.shape);
        if (hits.length !== 1 || hits[0] !== a) err(id, `Đồ vật có dạng ${SHAPE_VI[q.check.shape]}: ${hits.join(', ') || '(không có)'}; đáp án là "${a}"`);
        break;
      }
      case 'objectShapes': // nối đồ vật ↔ dạng khối
        q.items.forEach((it) => {
          const s = OBJECT_SHAPES[it.left];
          if (!s) err(id, `Đồ vật "${it.left}" chưa có trong danh mục`);
          else if (SHAPE_VI[s] !== it.right) err(id, `Nối: "${it.left}" có dạng ${SHAPE_VI[s] || 'khác'}, không phải "${it.right}"`);
        });
        break;
      case 'shapeClaims': { // mỗi lựa chọn dạng "<đồ vật> giống khối …" – chỉ đáp án là câu đúng
        const truth = (o) => { const m = o.match(/^(.+) giống (khối .+)$/); return m && OBJECT_SHAPES[m[1]] != null ? OBJECT_SHAPES[m[1]] === shapeOfName(m[2]) : null; };
        (q.options || []).forEach((o) => { if (truth(o) == null) err(id, `Không kiểm tra được câu "${o}" (đồ vật chưa có trong danh mục)`); });
        const trues = (q.options || []).filter((o) => truth(o) === true);
        if (trues.length !== 1 || trues[0] !== a) err(id, `Câu đúng là: ${trues.join(' | ') || '(không có)'}; đáp án là "${a}"`);
        break;
      }
      case 'stackCount': { // tháp hộp: hàng dưới `rows` hộp, mỗi hàng trên bớt 1
        const rows = f.type === 'canStack' ? f.rows : q.check.rows;
        const exp = (rows * (rows + 1)) / 2;
        if (num(a) !== exp) err(id, `Tháp ${rows} hàng có ${exp} hộp, đáp án là ${a}`);
        break;
      }
      case 'swapToOrder': { // "Đổi chỗ hai toa nào để được dãy xếp theo thứ tự…": lựa chọn "Toa X và toa Y"
        const nums = q.check.numbers;
        if (!String(q.prompt).includes(nums.join(', '))) err(id, `swapToOrder: đề bài không có dãy "${nums.join(', ')}"`);
        const sorted = (arr) => arr.every((x, i) => i === 0 || (q.check.dir === 'desc' ? arr[i - 1] > x : arr[i - 1] < x));
        const works = (q.options || []).filter((o) => {
          const m = o.match(/(\d+)\D+(\d+)/);
          if (!m) return false;
          const [i, j] = [nums.indexOf(Number(m[1])), nums.indexOf(Number(m[2]))];
          if (i < 0 || j < 0) return false;
          const arr = [...nums]; [arr[i], arr[j]] = [arr[j], arr[i]];
          return sorted(arr);
        });
        mathChecked++;
        if (works.length !== 1 || works[0] !== a) err(id, `Đổi chỗ đúng thứ tự: ${works.join(' | ') || '(không có)'}; đáp án là "${a}"`);
        break;
      }
      case 'equalPair': { // "Hai phép tính nào có kết quả bằng nhau?": mỗi lựa chọn "X và Y"; chỉ đáp án có X = Y; mọi phép tính phải có trong đề
        const pairs = (q.options || []).map((o) => o.split(' và ').map((x) => x.trim()));
        if (pairs.some((p) => p.length !== 2 || p.some((x) => Number.isNaN(evalExpr(x))))) { err(id, 'equalPair: lựa chọn phải có dạng "phép tính và phép tính"'); break; }
        pairs.flat().forEach((x) => { if (!String(q.prompt).includes(x)) err(id, `equalPair: đề bài không có phép tính "${x}"`); });
        const eq = (q.options || []).filter((_, i) => evalExpr(pairs[i][0]) === evalExpr(pairs[i][1]));
        mathChecked++;
        if (eq.length !== 1 || eq[0] !== a) err(id, `Lựa chọn có hai kết quả bằng nhau: ${eq.join(' | ') || '(không có)'}; đáp án là "${a}"`);
        break;
      }
      case 'neighborClaim': { // Đúng/Sai: "Số liền sau/trước của n là v"
        const claim = `Số liền ${q.check.dir === 'after' ? 'sau' : 'trước'} của ${q.check.n} là ${q.check.v}`;
        if (!String(q.prompt).includes(claim)) err(id, `neighborClaim: đề bài không có câu "${claim}"`);
        const truth = q.check.n + (q.check.dir === 'after' ? 1 : -1) === q.check.v ? 'Đúng' : 'Sai';
        mathChecked++;
        if (truth !== a) err(id, `"${claim}" là câu ${truth.toLowerCase()}, đáp án là "${a}"`);
        break;
      }
      case 'rowMaxOrder': { // bảng: mỗi hàng là một danh sách số (cột q.check.col); lấy số lớn nhất mỗi hàng, xếp từ bé đến lớn
        if (f.type !== 'table') { err(id, 'rowMaxOrder cần hình bảng'); break; }
        const maxes = f.rows.map((r) => Math.max(...String(r[q.check.col]).split(',').map((x) => Number(x.trim()))));
        const exp = [...maxes].sort((x, y) => x - y).join(', ');
        if (maxes.some(Number.isNaN) || exp !== a) err(id, `Số lớn nhất mỗi hàng xếp từ bé đến lớn là "${exp}", đáp án là "${a}"`);
        break;
      }
      case 'litersMax': { // "Đồ vật nào đựng nhiều nước nhất?" với hình ca lít: số lít mỗi đồ vật = tổng các ca bên cạnh
        if (f.type !== 'liters') { err(id, 'litersMax cần hình ca lít (liters)'); break; }
        const sums = f.items.map((it) => [it.label, it.jugs.reduce((s, j) => s + j, 0)]);
        const best = q.check.mode === 'min' ? Math.min(...sums.map((x) => x[1])) : Math.max(...sums.map((x) => x[1]));
        const winners = sums.filter((x) => x[1] === best).map((x) => x[0]);
        if (winners.length !== 1 || winners[0] !== a) err(id, `${q.check.mode === 'min' ? 'Ít' : 'Nhiều'} nước nhất là ${winners.join(', ')} (${best} l), đáp án là "${a}"`);
        if (sums.map((x) => x[0]).sort().join() !== [...(q.options || [])].sort().join()) err(id, 'litersMax: lựa chọn phải đúng bằng tên các đồ vật trong hình');
        break;
      }
      case 'maxOf': { // "… nào lớn nhất / nặng nhất?": values = { lựa chọn: số hoặc biểu thức } – mỗi giá trị phải có trong đề
        // giá trị: số, biểu thức, số đo hoặc thời gian (vd. "7 giờ 30 phút")
        const vals = Object.entries(q.check.values).map(([k, v]) => [k, typeof v === 'number' ? v : Number.isNaN(evalExpr(v)) ? toMinutes(v) : evalExpr(v), v]);
        vals.forEach(([k, , raw]) => { if (!String(q.prompt).includes(String(raw))) err(id, `So sánh: đề bài không có "${raw}" (của ${k})`); });
        // mode: 'min' cho câu hỏi "… nào bé nhất / thấp nhất?"
        const best = q.check.mode === 'min' ? Math.min(...vals.map((x) => x[1])) : Math.max(...vals.map((x) => x[1]));
        const winners = vals.filter((x) => x[1] === best).map((x) => x[0]);
        if (winners.length !== 1 || winners[0] !== a) err(id, `${q.check.mode === 'min' ? 'Bé' : 'Lớn'} nhất là ${winners.join(', ')} (${best}), đáp án là "${a}"`);
        break;
      }
      case 'valueIs': // "Phép tính nào có kết quả bằng v?": đáp án phải bằng v và chỉ một lựa chọn bằng v
        if (evalExpr(a) !== q.check.value) err(id, `"${a}" = ${evalExpr(a)}, không bằng ${q.check.value}`);
        if ((q.options || []).filter((o) => evalExpr(o) === q.check.value).length !== 1) err(id, `Có ${(q.options || []).filter((o) => evalExpr(o) === q.check.value).length} lựa chọn bằng ${q.check.value} (phải đúng 1)`);
        break;
      case 'partName': // tên gọi của số q.check.number trong phép tính q.check.expr
      case 'partValue': { // giá trị của thành phần q.check.part trong q.check.expr
        const m = String(q.check.expr).match(/^(\d+) ([×:]) (\d+) = (\d+)$/);
        if (!m || OPS[m[2]](Number(m[1]), Number(m[3])) !== Number(m[4])) { err(id, `Thành phần phép tính: "${q.check.expr}" không đúng`); break; }
        const names = m[2] === '×' ? ['Thừa số', 'Thừa số', 'Tích'] : ['Số bị chia', 'Số chia', 'Thương'];
        const nums = [m[1], m[3], m[4]];
        if (q.check.kind === 'partName') {
          const exp = names[nums.indexOf(String(q.check.number))];
          if (a !== exp) err(id, `Trong ${q.check.expr}, số ${q.check.number} là "${exp}", không phải "${a}"`);
        } else {
          const exp = q.check.part === 'Thừa số' ? `${nums[0]} và ${nums[1]}` : nums[names.indexOf(q.check.part)];
          if (a !== exp) err(id, `Trong ${q.check.expr}, ${q.check.part.toLowerCase()} là "${exp}", không phải "${a}"`);
        }
        break;
      }
      case 'sumOf': { // viết tích thành tổng: a lấy `times` lần
        const exp = Array(q.check.times).fill(q.check.a).join(' + ');
        if (a !== exp) err(id, `Tích ${q.check.a} × ${q.check.times} viết thành tổng là "${exp}", không phải "${a}"`);
        break;
      }
      case 'repeatAdd': // nối tổng các số hạng bằng nhau ↔ phép nhân: "x + x + x" ↔ "x × 3"
        q.items.forEach((it) => {
          const terms = it.left.split(' + ');
          const ok = terms.length >= 2 && terms.every((t) => t === terms[0]) && it.right === `${terms[0]} × ${terms.length}`;
          if (!ok) err(id, `Nối tổng – phép nhân: "${it.left}" phải nối với "${terms[0]} × ${terms.length}", không phải "${it.right}"`);
        });
        break;
      case 'mulDiv': // nối phép nhân "a × b = c" ↔ phép chia lập từ nó "c : a = b" hoặc "c : b = a"
        q.items.forEach((it) => {
          checkTextMath(id, it.left); checkTextMath(id, it.right);
          const L = it.left.match(/^(\d+) × (\d+) = (\d+)$/), R = it.right.match(/^(\d+) : (\d+) = (\d+)$/);
          const ok = L && R && R[1] === L[3] && ((R[2] === L[1] && R[3] === L[2]) || (R[2] === L[2] && R[3] === L[1]));
          if (!ok) err(id, `Nối phép nhân – phép chia: "${it.right}" không lập được từ "${it.left}"`);
        });
        break;
      case 'tableRow': { // ô "?" ở dòng q.check.row của bảng thừa số/tích hoặc số bị chia/số chia/thương
        const H = f.head || [], r = (f.rows || [])[q.check.row] || [];
        const v = (name, nth = 0) => Number(r[nth ? H.lastIndexOf(name) : H.indexOf(name)]);
        let exp = NaN;
        if (H.includes('Tích')) exp = r[H.indexOf('Tích')] === '?' ? v('Thừa số') * v('Thừa số', 1) : NaN;
        else if (H.includes('Thương')) exp = r[H.indexOf('Thương')] === '?' ? v('Số bị chia') / v('Số chia') : NaN;
        else if (H.includes('Hiệu')) exp = r[H.indexOf('Hiệu')] === '?' ? v('Số bị trừ') - v('Số trừ') : NaN;
        else if (H.includes('Tổng')) exp = r[H.indexOf('Tổng')] === '?' ? v('Số hạng') + v('Số hạng', 1) : NaN;
        if (num(a) !== exp) err(id, `Bảng: ô "?" ở dòng ${q.check.row} có giá trị ${exp}, đáp án là ${a}`);
        break;
      }
      case 'mulWord': { // bài toán "mỗi nhóm `each`, có `groups` nhóm" → each × groups (quy ước SGK)
        const { each, groups } = q.check;
        if (num(a) !== each * groups) err(id, `Bài toán nhân: ${each} × ${groups} = ${each * groups}, đáp án là ${a}`);
        if (!String(q.explain || '').includes(`${each} × ${groups} = ${each * groups}`)) err(id, `Bài toán nhân: lời giải phải viết "${each} × ${groups} = ${each * groups}" (số trong mỗi nhóm × số nhóm)`);
        break;
      }
      case 'divWord': { // bài toán chia: total : by
        const { total, by } = q.check;
        const v = total / by;
        if (!Number.isInteger(v)) err(id, `Bài toán chia: ${total} : ${by} không chia hết`);
        if (num(a) !== v) err(id, `Bài toán chia: ${total} : ${by} = ${v}, đáp án là ${a}`);
        if (!String(q.explain || '').includes(`${total} : ${by} = ${v}`)) err(id, `Bài toán chia: lời giải phải viết "${total} : ${by} = ${v}"`);
        break;
      }
      case 'numberLine': // đáp án = số bị che (ô "?") duy nhất trên tia số
        if (f.type !== 'numberLine' || (f.hide || []).length !== 1 || num(a) !== f.hide[0]) err(id, `Tia số: số bị che là ${f.hide?.join(', ')}, đáp án là ${a}`);
        break;
      case 'pathLength': { // đáp án = tổng độ dài ghi trên các đoạn của hình
        const total = (f.segments || []).reduce((t, s) => t + (s[2] ? num(s[2]) : NaN), 0);
        const u = ((f.segments || []).find((x) => x[2])?.[2] || '').split(' ')[1] || 'cm';
        if (num(a) !== total) err(id, `Độ dài đường gấp khúc theo hình là ${total} ${u}, đáp án là ${a}`);
        if (q.tokens && !q.tokens.includes(u)) err(id, `Độ dài đường gấp khúc: đơn vị trong câu trả lời phải là ${u}`);
        break;
      }
      case 'convert': { // đổi đơn vị: q.check = { from: '2 dm', to: 'cm' } – đáp án là số đo theo đơn vị mới
        const v = measure(q.check.from), k = LEN_CM[q.check.to];
        if (Number.isNaN(v) || !k) { err(id, `Đổi đơn vị: không hiểu "${q.check.from}" → "${q.check.to}"`); break; }
        if (v % k) { err(id, `Đổi đơn vị: ${q.check.from} không đổi được ra số tròn ${q.check.to}`); break; }
        if (num(a) !== v / k) err(id, `Đổi đơn vị: ${q.check.from} = ${v / k} ${q.check.to}, đáp án là ${a}`);
        const shown = joinThousands([q.prompt, ...(q.tokens || [])].join(' ')).replace(/\s+/g, ' ');
        if (!shown.includes(joinThousands(q.check.from))) err(id, `Đổi đơn vị: đề không có "${q.check.from}"`);
        if (q.tokens && !q.tokens.includes(q.check.to) && !String(q.prompt).includes(q.check.to)) err(id, `Đổi đơn vị: đề không ghi đơn vị cần đổi "${q.check.to}"`);
        break;
      }
      case 'plausibleLength': { // chọn số đo hợp lí cho đồ vật q.check.object: chỉ đáp án nằm trong khoảng hợp lí
        const r = OBJECT_LENGTH[q.check.object];
        if (!r) { err(id, `Độ dài hợp lí: chưa có mốc cho "${q.check.object}"`); break; }
        if (!String(q.prompt).toLowerCase().includes(q.check.object)) err(id, `Độ dài hợp lí: đề không nhắc "${q.check.object}"`);
        const ok = (o) => { const v = measure(o); return v >= r[0] && v <= r[1]; };
        (q.options || []).forEach((o) => { if (Number.isNaN(measure(o))) err(id, `Độ dài hợp lí: lựa chọn "${o}" không phải số đo`); });
        const good = (q.options || []).filter(ok);
        if (good.length !== 1 || good[0] !== a) err(id, `Độ dài hợp lí của ${q.check.object} (${r[0]}–${r[1]} cm): lựa chọn hợp lí là ${good.join(', ') || 'không có'}, đáp án là "${a}"`);
        break;
      }
      case 'moneyCount': { // đếm số tờ q.check.note đồng trong hình tiền
        if (f.type !== 'money') { err(id, 'Đếm tờ tiền: câu hỏi không có hình tiền'); break; }
        const c = f.notes.filter((v) => v === q.check.note).length;
        if (num(a) !== c) err(id, `Hình có ${c} tờ ${q.check.note} đồng, đáp án là ${a}`);
        break;
      }
      case 'moneyTotal': { // tổng số tiền các tờ trong hình (q.check.labels: chỉ tính các tờ có nhãn này)
        if (f.type !== 'money') { err(id, 'Tổng tiền: câu hỏi không có hình tiền'); break; }
        const pick = q.check.labels ? f.notes.filter((_, i) => q.check.labels.includes(f.labels?.[i])) : f.notes;
        const t = pick.reduce((x, y) => x + y, 0);
        if (num(joinThousands(a)) !== t) err(id, `Tổng tiền theo hình là ${t} đồng, đáp án là ${a}`);
        break;
      }
      case 'noteLabel': { // "Tờ nào là tờ v đồng?" → nhãn của tờ duy nhất có mệnh giá v
        if (f.type !== 'money' || !f.labels) { err(id, 'Chọn tờ tiền: hình tiền cần có nhãn'); break; }
        const ls = f.labels.filter((_, i) => f.notes[i] === q.check.value);
        if (ls.length !== 1 || ls[0] !== a) err(id, `Tờ ${q.check.value} đồng là ${ls.join(', ') || 'không có'}, đáp án là ${a}`);
        break;
      }
      case 'readMoney': { // cách đọc số tiền q.check.value đồng
        const ok = readVi(q.check.value).map((w) => `${w} đồng`);
        if (!ok.includes(normWords(a))) err(id, `${q.check.value} đồng đọc là "${ok[0]}", đáp án là "${a}"`);
        if ((q.options || []).filter((o) => ok.includes(normWords(o))).length > 1) err(id, 'Đọc số tiền: có nhiều lựa chọn đúng');
        break;
      }
      case 'enoughMoney': { // có q.check.have (danh sách tờ) – mua món giá q.check.price: "Đủ" / "Không đủ"
        q.check.have.forEach((v) => { if (!NOTES.includes(v)) err(id, `Tờ ${v} đồng không có trong SGK tr.71`); });
        const t = q.check.have.reduce((x, y) => x + y, 0);
        const exp = t >= q.check.price ? 'Đủ' : 'Không đủ';
        if (a !== exp) err(id, `Có ${t} đồng, món giá ${q.check.price} đồng → "${exp}", đáp án là "${a}"`);
        if (!joinThousands(q.prompt).includes(`${q.check.price} đồng`)) err(id, `Đủ tiền: đề không ghi giá ${q.check.price} đồng`);
        if (f.type === 'money' && f.notes.join() !== q.check.have.join()) err(id, 'Đủ tiền: các tờ trong hình khác dữ liệu kiểm tra');
        break;
      }
      case 'readMoneyMatch': // nối số tiền "500 đồng" ↔ cách đọc "năm trăm đồng"
        q.items.forEach((it) => {
          const v = measure(it.left);
          const ok = readVi(v).map((w) => `${w} đồng`);
          if (!NOTES.includes(v)) err(id, `Nối đọc số tiền: "${it.left}" không phải mệnh giá ở SGK tr.71`);
          if (!ok.includes(normWords(it.right))) err(id, `Nối đọc số tiền: ${it.left} đọc là "${ok[0]}", không phải "${it.right}"`);
        });
        break;
      case 'rulerTimes': { // đo bằng thước dài q.check.ruler (vd. '2 dm') được đúng q.check.times lần
        const m = String(q.check.ruler).match(/^(\d+) (cm|dm|m)$/);
        if (!m) { err(id, `Đo nhiều lần: thước "${q.check.ruler}" không hợp lệ`); break; }
        const exp = Number(m[1]) * q.check.times;
        if (num(a) !== exp) err(id, `Đo ${q.check.times} lần thước ${q.check.ruler}: ${m[1]} × ${q.check.times} = ${exp} ${m[2]}, đáp án là ${a}`);
        if (!String(q.prompt).includes(q.check.ruler) || !String(q.prompt).includes(`${q.check.times} lần`)) err(id, `Đo nhiều lần: đề phải nêu thước ${q.check.ruler} và ${q.check.times} lần`);
        const ex = stripUnits(String(q.explain || ''));
        if (!ex.includes(`${m[1]} × ${q.check.times} = ${exp}`)) err(id, `Đo nhiều lần: lời giải phải có "${m[1]} × ${q.check.times} = ${exp}" (độ dài thước × số lần đo)`);
        if ((q.tokens && !q.tokens.includes(m[2])) || (q.unit && q.unit !== m[2])) err(id, `Đo nhiều lần: đơn vị kết quả phải là ${m[2]}`);
        break;
      }
      case 'fitMatch': { // nối đồ vật ↔ chỗ xếp vừa: số đo trong ngoặc, vế trái ≤ vế phải, chỉ một cách nối hợp lí
        const meas = (t) => measure((String(t).match(/\(([^)]+)\)/) || [])[1] || '');
        const L = q.items.map((it) => meas(it.left)), R = q.rightOptions.map(meas);
        if ([...L, ...R].some(Number.isNaN)) { err(id, 'Xếp vừa: mỗi ô phải ghi số đo trong ngoặc'); break; }
        q.items.forEach((it, i) => { if (L[i] > meas(it.right)) err(id, `Xếp vừa: ${it.left} không vừa ${it.right}`); });
        const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
        const good = perms(R.map((_, i) => i)).filter((p) => p.every((j, i) => L[i] <= R[j])).length;
        if (good !== 1) err(id, `Xếp vừa: có ${good} cách nối hợp lí (phải đúng 1)`);
        break;
      }
      case 'pictoCount': // số lượng của loại q.check.label đọc từ biểu đồ tranh / bảng số liệu
      case 'pictoTotal': // tổng số
      case 'pictoMax': // loại nhiều nhất
      case 'pictoMin': // loại ít nhất
      case 'pictoDiff': // loại a nhiều hơn loại b bao nhiêu
      case 'pictoEqual': { // loại có số lượng bằng loại q.check.label
        const data = statData(f);
        if (!data || data.some((d) => Number.isNaN(d.value))) { err(id, 'Đọc số liệu: câu hỏi cần biểu đồ tranh hoặc bảng số liệu "Loại | Số …" đầy đủ'); break; }
        const get = (l) => { const d = data.find((x) => x.label === l); if (!d) err(id, `Đọc số liệu: không có loại "${l}"`); return d?.value; };
        const k = q.check.kind;
        if (k === 'pictoCount') { if (num(a) !== get(q.check.label)) err(id, `${q.check.label}: ${get(q.check.label)}, đáp án là ${a}`); }
        if (k === 'pictoTotal') { const t = data.reduce((x, d) => x + d.value, 0); if (num(a) !== t) err(id, `Tổng số theo số liệu là ${t}, đáp án là ${a}`); }
        if (k === 'pictoMax' || k === 'pictoMin') {
          const l = extremeLabel(data, k === 'pictoMin' ? 'min' : 'max');
          if (!l) err(id, 'Đọc số liệu: có nhiều loại cùng nhiều nhất / ít nhất – câu hỏi không có đáp án duy nhất');
          else if (a !== l) err(id, `${k === 'pictoMin' ? 'Ít' : 'Nhiều'} nhất là ${l}, đáp án là "${a}"`);
        }
        if (k === 'pictoDiff') {
          const d = get(q.check.a) - get(q.check.b);
          if (!(d > 0)) err(id, `Đọc số liệu: ${q.check.a} không nhiều hơn ${q.check.b}`);
          if (num(a) !== d) err(id, `${q.check.a} nhiều hơn ${q.check.b}: ${d}, đáp án là ${a}`);
        }
        if (k === 'pictoEqual') {
          const v = get(q.check.label);
          const same = data.filter((d) => d.label !== q.check.label && d.value === v).map((d) => d.label);
          if (same.length !== 1 || same[0] !== a) err(id, `Loại bằng ${q.check.label}: ${same.join(', ') || '(không có)'}, đáp án là "${a}"`);
        }
        if (q.options) (k === 'pictoMax' || k === 'pictoMin' || k === 'pictoEqual') && q.options.forEach((o) => { if (!data.some((d) => d.label === o)) err(id, `Lựa chọn "${o}" không phải một loại trong số liệu`); });
        break;
      }
      case 'countAll': // tổng số đồ vật trong hình khối
        if (f.type !== 'solids' || num(a) !== f.items.length) err(id, `Hình có ${f.items?.length} đồ vật, đáp án là ${a}`);
        break;
      case 'chance': { // chắc chắn / có thể / không thể – liệt kê mọi khả năng
        const outs = chanceOutcomes(q.check, f, id);
        if (!outs) break;
        if (outs.some((x) => typeof x !== 'boolean')) { err(id, 'Xác suất: sự việc không xác định'); break; }
        const exp = chanceOf(outs);
        if (a !== exp) err(id, `Xác suất: kết luận đúng là "${exp}", đáp án là "${a}"`);
        if (q.options && q.options.join() !== Object.values(CHANCE).join()) err(id, 'Xác suất: lựa chọn phải là "Chắc chắn, Có thể, Không thể" theo thứ tự SGK');
        break;
      }
      case 'chanceMatch': // nối câu ↔ chắc chắn / có thể / không thể; q.check.events[i] ứng với items[i]
        q.items.forEach((it, i) => {
          const outs = chanceOutcomes({ ...q.check.base, event: q.check.events[i] }, f, id);
          if (outs && chanceOf(outs) !== it.right) err(id, `"${it.left}": kết luận đúng là "${chanceOf(outs)}", không phải "${it.right}"`);
        });
        break;
      case 'digitCompare': { // "Tìm chữ số thích hợp: 2?9 < 210" – đúng một chữ số thoả mãn
        const m = String(q.check.expr).match(/^(\S+) ([<>=]) (\S+)$/);
        if (!m || (q.check.expr.match(/\?/g) || []).length !== 1) { err(id, `So sánh tìm chữ số: "${q.check.expr}" phải có đúng một dấu "?"`); break; }
        if (!q.prompt.includes(q.check.expr)) err(id, 'So sánh tìm chữ số: đề bài không có biểu thức kiểm tra');
        const ok = [];
        for (let d = 0; d <= 9; d++) {
          const [L, R] = [m[1], m[3]].map((x) => x.replace('?', d));
          if ([L, R].some((x) => x.length > 1 && x[0] === '0')) continue;
          const [x, y] = [Number(L), Number(R)];
          if ({ '<': x < y, '>': x > y, '=': x === y }[m[2]]) ok.push(d);
        }
        mathChecked++;
        if (ok.length !== 1) err(id, `So sánh tìm chữ số: "${q.check.expr}" có ${ok.length} chữ số thoả mãn (${ok.join(', ')}) – phải đúng 1`);
        else if (num(a) !== ok[0]) err(id, `So sánh tìm chữ số: chữ số đúng là ${ok[0]}, đáp án là ${a}`);
        break;
      }
      case 'cardNumbers': { // ghép các thẻ số (mỗi thẻ dùng một lần, chữ số 0 không đứng đầu): lớn nhất / bé nhất / số lượng
        const ds = q.check.digits;
        if (f.type === 'cards' && f.digits.join() !== ds.join()) err(id, 'Ghép thẻ số: các thẻ trong hình khác dữ liệu kiểm tra');
        const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
        const nums = [...new Set(perms(ds).filter((p) => p[0] !== 0).map((p) => Number(p.join(''))))].sort((x, y) => x - y);
        const exp = q.check.mode === 'min' ? nums[0] : q.check.mode === 'count' ? nums.length : nums.at(-1);
        mathChecked++;
        if (num(a) !== exp) err(id, `Ghép thẻ ${ds.join(', ')}: được ${nums.join(', ')}; đáp án đúng là ${exp}, không phải ${a}`);
        break;
      }
      case 'legs': { // bài toán số chân: mỗi loại có ít nhất `min` con; tổng số chân `total`; đáp án = số con loại `ask`
        const { total, legs, ask, min = 1 } = q.check;
        const sols = [];
        const go = (i, acc, left) => {
          if (i === legs.length) { if (left === 0) sols.push(acc); return; }
          for (let c = min; c * legs[i] <= left; c++) go(i + 1, [...acc, c], left - c * legs[i]);
        };
        go(0, [], total);
        mathChecked++;
        if (sols.length !== 1) err(id, `Bài toán số chân: có ${sols.length} cách (${sols.map((x) => x.join('–')).join('; ')}) – phải đúng 1`);
        else if (num(a) !== sols[0][ask]) err(id, `Bài toán số chân: đáp án đúng là ${sols[0][ask]}, không phải ${a}`);
        break;
      }
      case 'pickSum': { // chọn `k` vật trong `values` có tổng `target` – đúng một cách chọn
        const { values, k, target } = q.check;
        const combos = [];
        const go = (start, acc) => { if (acc.length === k) { if (acc.reduce((x, i) => x + values[i], 0) === target) combos.push(acc.map((i) => values[i]).sort((x, y) => x - y)); return; } for (let i = start; i < values.length; i++) go(i + 1, [...acc, i]); };
        go(0, []);
        mathChecked++;
        if (combos.length !== 1) { err(id, `Chọn ${k} vật có tổng ${target}: có ${combos.length} cách – phải đúng 1`); break; }
        const nums = (t) => [...String(t).matchAll(/\d+/g)].map((x) => Number(x[0])).sort((x, y) => x - y);
        if (nums(a).join() !== combos[0].join()) err(id, `Chọn ${k} vật có tổng ${target}: đúng là ${combos[0].join(', ')}, đáp án là "${a}"`);
        const good = (q.options || []).filter((o) => { const v = nums(o); return v.length === k && v.reduce((x, y) => x + y, 0) === target; });
        if (q.options && good.length !== 1) err(id, `Chọn ${k} vật có tổng ${target}: có ${good.length} lựa chọn đúng`);
        break;
      }
      case 'clockMatch': { // nối đồng hồ kim (nhãn A, B, …) ↔ đồng hồ điện tử buổi chiều/tối "HH:MM"
        const clocks = f.type === 'clocks' ? f.items : [];
        q.items.forEach((it) => {
          const c = clocks.find((x) => x.label === it.left && !x.digital);
          const d = String(it.right).match(/^(\d{2}):(\d{2})$/);
          mathChecked++;
          if (!c || !d) { err(id, `Nối đồng hồ: không đọc được "${it.left}" – "${it.right}"`); return; }
          const [hh, mm] = [Number(d[1]), Number(d[2])];
          if (hh < 12 || hh % 12 !== c.h % 12 || mm !== c.m) err(id, `Nối đồng hồ: đồng hồ ${it.left} chỉ ${c.h} giờ ${c.m} phút, buổi chiều/tối là ${c.h + 12}:${String(c.m).padStart(2, '0')}, không phải ${it.right}`);
        });
        break;
      }
      case 'namedOp': { // "Tổng của a và b là" / "Hiệu của a và b là"
        const { op, a: x, b: y } = q.check;
        const phrase = `${op === '+' ? 'Tổng' : 'Hiệu'} của ${x} và ${y}`;
        const v = OPS[op](x, y);
        mathChecked++;
        if (!q.prompt.includes(phrase)) err(id, `Đề bài phải có "${phrase}"`);
        if (num(a) !== v) err(id, `${phrase} là ${v}, đáp án là ${a}`);
        if (q.options && q.options.filter((o) => num(o) === v).length !== 1) err(id, `${phrase}: phải có đúng một lựa chọn bằng ${v}`);
        break;
      }
      case 'filterOps': { // "Những phép tính nào có kết quả bé hơn / lớn hơn n?" – đáp án liệt kê đúng các phép tính thoả mãn
        const { exprs, cmp, n } = q.check;
        const sel = exprs.filter((e) => (cmp === '<' ? evalExpr(e) < n : evalExpr(e) > n));
        mathChecked++;
        exprs.forEach((e) => { if (!q.prompt.includes(e) && !(q.figure && JSON.stringify(q.figure).includes(e))) err(id, `Chọn phép tính: "${e}" không có trong đề hoặc hình`); });
        if (a !== sel.join(', ')) err(id, `Phép tính có kết quả ${cmp === '<' ? 'bé' : 'lớn'} hơn ${n}: ${sel.join(', ') || '(không có)'}, đáp án là "${a}"`);
        if (q.options && q.options.filter((o) => o === sel.join(', ')).length !== 1) err(id, 'Chọn phép tính: phải có đúng một lựa chọn đúng');
        break;
      }
      case 'shapeCount': { // đếm hình theo dạng (icon) và/hoặc màu trong biểu đồ tranh / tranh các hình
        if (f.type !== 'pictograph') { err(id, 'Đếm hình: câu hỏi cần hình các hình (pictograph)'); break; }
        const cnt = (flt) => (f.items || []).filter((it) => (!flt.icon || (it.icon || f.icon) === flt.icon) && (!flt.color || it.color === flt.color)).reduce((t, it) => t + it.count, 0);
        // minus: { icon?, color? } – "nhiều hơn bao nhiêu": số hình nhóm này trừ số hình nhóm kia
        const c = cnt(q.check) - (q.check.minus ? cnt(q.check.minus) : 0);
        mathChecked++;
        if (q.check.minus && c <= 0) err(id, 'Đếm hình: nhóm thứ nhất phải nhiều hơn nhóm thứ hai');
        if (num(a) !== c) err(id, `Đếm hình (${q.check.icon || 'mọi dạng'}, ${q.check.color || 'mọi màu'}${q.check.minus ? ' trừ nhóm thứ hai' : ''}): có ${c}, đáp án là ${a}`);
        break;
      }
      case 'colorPattern': { // dãy màu có quy luật, một ô trống: màu ở ô trống theo chu kì lặp ngắn nhất
        const items = f.items || [];
        const bi = items.findIndex((it) => it.shape === 'blank');
        const cols = items.map((it) => (it.shape === 'blank' ? null : it.color));
        let found = null;
        for (let p = 1; p <= Math.floor(items.length / 2) && !found; p++) {
          const okP = cols.every((c, i) => c == null || cols.every((d, j) => d == null || j % p !== i % p || d === c));
          if (okP) found = cols.find((c, i) => c != null && i % p === bi % p);
        }
        mathChecked++;
        if (bi < 0 || !found) { err(id, 'Dãy màu: không tìm được quy luật lặp'); break; }
        if (a !== q.check.names[found]) err(id, `Dãy màu: ô trống là màu ${found} ("${q.check.names[found]}"), đáp án là "${a}"`);
        break;
      }
      case 'evalIs': { // đáp án = giá trị biểu thức q.check.expr (tính từ trái sang phải); đề phải có biểu thức đó
        const v = evalExpr(q.check.expr);
        if (Number.isNaN(v)) { err(id, `Không tính được "${q.check.expr}"`); break; }
        if (!joinThousands(q.prompt).includes(joinThousands(q.check.expr))) err(id, `Đề không có biểu thức "${q.check.expr}"`);
        if (num(joinThousands(a)) !== v) err(id, `${q.check.expr} = ${v}, đáp án là ${a}`);
        if (q.options && q.options.filter((o) => num(joinThousands(o)) === v).length !== 1) err(id, `Phải có đúng một lựa chọn bằng ${v}`);
        break;
      }
      case 'digitPuzzle': { // "Tìm chữ số thích hợp": đáp án là số đầy đủ ở vị trí q.check.part ('a' | 'b' | 'result')
        if (f.type !== 'column') { err(id, 'Tìm chữ số: câu hỏi cần hình đặt tính có dấu "?"'); break; }
        const sol = solveDigitPuzzle(f);
        if (sol.length !== 1) break; // lỗi đã báo ở phần kiểm tra hình
        if (!String(f[q.check.part]).includes('?')) err(id, `Tìm chữ số: số ở vị trí "${q.check.part}" không có ô "?"`);
        if (num(a) !== sol[0][q.check.part]) err(id, `Tìm chữ số: lời giải duy nhất là ${sol[0].a} ${f.op} ${sol[0].b} = ${sol[0].result}, đáp án là ${a}`);
        break;
      }
      case 'findWrong': // bảng "Phép tính | Kết quả …": đáp án = nhãn các dòng tính sai (cách nhau bởi dấu phẩy)
      case 'fixWrong': { // sửa lại dòng q.check.label: đáp án = kết quả đúng
        const H = f.head || [];
        const ie = H.indexOf('Phép tính'), ir = H.findIndex((h) => /^Kết quả/.test(h));
        if (f.type !== 'table' || ie < 0 || ir < 0) { err(id, 'Tìm phép tính sai: cần bảng có cột "Phép tính" và "Kết quả …"'); break; }
        const label = (r) => (ie === 0 ? r[ie] : r[0]);
        const wrong = f.rows.filter((r) => evalExpr(r[ie]) !== num(r[ir]));
        mathChecked++;
        if (q.check.kind === 'findWrong') {
          const exp = wrong.map(label).join(', ');
          if (!wrong.length) err(id, 'Tìm phép tính sai: bảng không có phép tính sai');
          if (a !== exp) err(id, `Phép tính sai là ${exp || '(không có)'}, đáp án là "${a}"`);
        } else {
          const r = f.rows.find((x) => label(x) === q.check.label);
          if (!r) { err(id, `Sửa phép tính: không có dòng "${q.check.label}"`); break; }
          if (evalExpr(r[ie]) === num(r[ir])) err(id, `Sửa phép tính: dòng ${q.check.label} vốn đã đúng`);
          if (num(a) !== evalExpr(r[ie])) err(id, `Sửa phép tính: ${r[ie]} = ${evalExpr(r[ie])}, đáp án là ${a}`);
        }
        break;
      }
      case 'valueIsWords': { // "Phép tính nào có kết quả là số đọc là …": như valueIs, giá trị tính từ cách đọc
        const v = wordsToNumber(q.check.words);
        if (Number.isNaN(v)) { err(id, `Không đọc được số "${q.check.words}"`); break; }
        if (!normWords(q.prompt).includes(normWords(q.check.words))) err(id, `Đề không có cách đọc "${q.check.words}"`);
        if (evalExpr(a) !== v) err(id, `"${a}" = ${evalExpr(a)}, không bằng ${v} (${q.check.words})`);
        if ((q.options || []).filter((o) => evalExpr(o) === v).length !== 1) err(id, `Có ${(q.options || []).filter((o) => evalExpr(o) === v).length} lựa chọn bằng ${v} (phải đúng 1)`);
        break;
      }
      case 'solidOp': { // tổng / hiệu hai số ghi trên hai hình khối q.check.shapes
        if (f.type !== 'solids') { err(id, 'Phép tính trên hình khối: thiếu hình khối'); break; }
        const vals = q.check.shapes.map((sh) => f.items.filter((it) => normShape(it.shape) === sh));
        if (vals.some((v) => v.length !== 1)) { err(id, `Phép tính trên hình khối: mỗi dạng ${q.check.shapes.join(', ')} phải có đúng một hình`); break; }
        const [x, y] = vals.map((v) => num(v[0].label));
        const v = OPS[q.check.op](x, y);
        if (num(a) !== v) err(id, `Phép tính trên hình khối: ${x} ${q.check.op} ${y} = ${v}, đáp án là ${a}`);
        break;
      }
      case 'matchTime': // nối "HH:MM" ↔ cách gọi theo buổi
        q.items.forEach((it) => {
          const [dig, spoken] = /^\d{2}:\d{2}$/.test(it.left) ? [it.left, it.right] : [it.right, it.left];
          const [hh, mm] = dig.split(':').map(Number);
          if (fmtSpoken(hh, mm) !== spoken) err(id, `Nối giờ: ${dig} là "${fmtSpoken(hh, mm)}", không phải "${spoken}"`);
        });
        break;
      default:
        err(id, `Loại kiểm tra không hỗ trợ: ${q.check.kind}`);
    }
  }
  [q.prompt, q.explain, q.hint].forEach((t) => t && checkTextMath(id, t));
  if (q.type === 'word') {
    if (!q.explain) err(id, 'Bài toán lời văn thiếu lời giải (explain)');
    const results = [...joinThousands(q.explain || '').matchAll(/=\s(\d+)/g)].map((m) => m[1]);
    if (results.length && results.at(-1) !== String(q.answer)) err(id, `Lời giải ra ${results.at(-1)} nhưng đáp án là ${q.answer}`);
  }
  checkFigure(id, q.figure);
}

const allIds = new Set();
for (const [lessonId, c] of Object.entries(LESSON_CONTENT)) {
  const lesson = getLesson(lessonId);
  if (!lesson) { err(lessonId, 'Không có trong curriculum'); continue; }
  if (c.verified !== true) { warn.push(`${lessonId}: chưa xác minh – ${c.verifiedNote || ''}`); continue; }
  for (const s of LESSON_SECTIONS) {
    const v = c[s.key];
    if (!v || (Array.isArray(v) && !v.length)) err(lessonId, `Thiếu phần "${s.title}"`);
  }
  const inRange = (p) => p >= lesson.page && p <= lesson.endPage;
  (c.textbook?.pages || []).forEach((p) => !inRange(p) && err(lessonId, `Trang SGK ${p} ngoài phạm vi bài (${lesson.page}–${lesson.endPage})`));
  (c.discovery || []).forEach((d) => {
    if (d.sgkPage && !inRange(d.sgkPage)) err(lessonId, `Khám phá "${d.title}" trỏ trang ${d.sgkPage} ngoài bài`);
    (d.text || []).forEach((t) => checkTextMath(lessonId, t));
    checkFigure(`${lessonId}/discovery`, d.figure);
  });
  (c.theory || []).forEach((t, i) => {
    if (typeof t === 'string') return checkTextMath(lessonId, t);
    // Nhận xét có tiêu đề: tiêu đề phải ghi rõ là "Nhận xét"
    if (!t?.title || !t?.text) return err(lessonId, `Ghi nhớ mục ${i + 1}: nhận xét cần có title và text`);
    if (!/^Nhận xét/.test(t.title)) err(lessonId, `Ghi nhớ mục ${i + 1}: tiêu đề nhận xét phải bắt đầu bằng "Nhận xét"`);
    checkTextMath(lessonId, `${t.title} ${t.text}`);
  });
  // Cờ "tình huống giả định" chỉ nhận giá trị true
  [...(c.discovery || []), ...(c.examples || []), ...lessonQuestions(c)].forEach((x) => {
    if ('assumed' in x && x.assumed !== true) err(lessonId, `"assumed" chỉ được là true (${x.id || x.title})`);
  });
  (c.examples || []).forEach((ex, i) => {
    const id = `${lessonId}/ví dụ ${i + 1}`;
    if (!ex.steps?.length) err(id, 'Ví dụ thiếu các bước giải');
    [ex.problem, ex.answer, ...(ex.steps || [])].forEach((t) => checkTextMath(id, t));
    checkFigure(id, ex.figure);
  });
  checkFigure(`${lessonId}/warmUp`, c.warmUp?.figure);
  for (const q of lessonQuestions(c)) {
    if (allIds.has(q.id)) err(lessonId, `Trùng id câu hỏi ${q.id}`);
    allIds.add(q.id);
    checkQuestion(lessonId, q);
  }
}

// Danh sách câu hỏi bổ sung (tương thích tiến độ cũ): mọi id phải là câu hỏi có thật và không trùng giữa các đợt
const seenAdded = new Set();
for (const u of QUESTION_UPDATES) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(u.addedAt || '')) err('questionUpdates', `Đợt "${u.note}" thiếu ngày addedAt dạng YYYY-MM-DD`);
  for (const qid of u.ids) {
    if (!allIds.has(qid)) err('questionUpdates', `Câu bổ sung ${qid} không có trong dữ liệu bài học`);
    if (seenAdded.has(qid)) err('questionUpdates', `Câu bổ sung ${qid} bị khai báo hai lần`);
    seenAdded.add(qid);
  }
}

const verified = Object.values(LESSON_CONTENT).filter((c) => c.verified === true).length;
// Ngoại lệ phải còn được dùng (tránh danh sách ngoại lệ "chết" che lỗi khác)
for (const x of INTENTIONAL_FALSE) {
  if (!usedExceptions.has(x)) err(x.lesson, `Ngoại lệ câu sai có chủ đích ${x.phrase} không còn xuất hiện – hãy xoá khỏi INTENTIONAL_FALSE`);
}
console.log(`Bài đã xác minh: ${verified} | Câu hỏi: ${allIds.size} | Phép tính đã tự kiểm tra: ${mathChecked}`);
usedExceptions.forEach((x) => console.log(`ℹ Ngoại lệ đã xác nhận: [${x.lesson}] ${x.phrase} – ${x.reason}`));
warn.forEach((w) => console.log('⚠', w));
if (errors.length) {
  errors.forEach((e) => console.log('✗', e));
  process.exit(1);
}
console.log('✓ Không có lỗi.');
