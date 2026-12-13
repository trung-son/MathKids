/**
 * GIẢI THÍCH ĐÁP ÁN cho câu hỏi TỰ SINH (luyện tập, kiểm tra) – suy ra từ chính phép tính trong câu hỏi, theo cách làm của
 * Toán 2: cộng/trừ qua 10 bằng "tách để làm tròn 10", cộng/trừ có nhớ theo cột, nhân là cộng các số hạng bằng nhau, chia là
 * phép tính ngược của nhân. Câu không suy ra được (vd. toán có lời văn) → chỉ nêu đáp số. Không phải lời giải trong SGK.
 */
import { BLANK } from '../data/sample/exerciseTypes.js';
import { answerText } from './exerciseGenerator.js';

const num = (s) => Number(String(s).replace(/\s/g, ''));
const isNum = (s) => typeof s === 'string' ? /^\d[\d ]*$/.test(s.trim()) : Number.isFinite(s);
const fmt = (n) => (Math.abs(n) >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));

/** Cách tính một phép tính a op b. */
export function explainFact(a, op, b) {
  if (op === '+') {
    const c = a + b;
    if (a < 10 && b < 10 && c > 10) return `Tách ${b} = ${10 - a} + ${c - 10}: ${a} + ${10 - a} = 10, rồi 10 + ${c - 10} = ${c}.`;
    if (a < 100 && b < 100 && (a % 10) + (b % 10) >= 10) {
      const u = (a % 10) + (b % 10);
      return `Cộng theo cột: ${a % 10} + ${b % 10} = ${u}, viết ${u % 10} nhớ 1; ${Math.floor(a / 10)} + ${Math.floor(b / 10)} thêm 1 bằng ${Math.floor(c / 10)}, viết ${Math.floor(c / 10)}. Vậy ${a} + ${b} = ${c}.`;
    }
    return `${fmt(a)} + ${fmt(b)} = ${fmt(c)}.`;
  }
  if (op === '−') {
    const c = a - b;
    if (a > 10 && a < 20 && b < 10 && c < 10 && b > a - 10) return `Tách ${b} = ${a - 10} + ${b - (a - 10)}: ${a} − ${a - 10} = 10, rồi 10 − ${b - (a - 10)} = ${c}.`;
    if (a < 100 && b < 100 && (a % 10) < (b % 10)) {
      return `Trừ theo cột: ${a % 10} không trừ được ${b % 10}, lấy ${10 + (a % 10)} − ${b % 10} = ${(10 + (a % 10)) - (b % 10)}, viết ${(10 + (a % 10)) - (b % 10)} nhớ 1; ${Math.floor(b / 10)} thêm 1 bằng ${Math.floor(b / 10) + 1}, ${Math.floor(a / 10)} − ${Math.floor(b / 10) + 1} = ${Math.floor(c / 10)}. Vậy ${a} − ${b} = ${c}.`;
    }
    return `${fmt(a)} − ${fmt(b)} = ${fmt(c)}.`;
  }
  if (op === '×') {
    const c = a * b;
    if (b <= 5) return `${a} × ${b} = ${Array(b).fill(a).join(' + ')} = ${c}.`;
    return `${a} × ${b} nghĩa là ${a} được lấy ${b} lần: ${a} × ${b} = ${c}.`;
  }
  if (op === ':') {
    const c = a / b;
    return `${a} : ${b} = ${c} vì ${b} × ${c} = ${a}.`;
  }
  return null;
}

/** Giải thích một câu hỏi tự sinh (hoặc null nếu không suy ra được cách làm). */
export function explainQuestion(q) {
  if (!q) return null;
  try {
    if (q.type === 'column') return explainFact(q.a, q.op, q.b);
    const t = q.tokens;
    if (q.type === 'fill' && Array.isArray(t) && t.length === 5 && t[3] === '=' && ['+', '−', '×', ':'].includes(t[1])) {
      const [A, op, B, , C] = t;
      if (C === BLANK && isNum(A) && isNum(B)) return explainFact(num(A), op, num(B));
      if (B === BLANK && isNum(A) && isNum(C)) {
        const a = num(A), c = num(C);
        if (op === '+') return `Tìm số hạng chưa biết: lấy tổng trừ số hạng đã biết: ${fmt(c)} − ${fmt(a)} = ${fmt(c - a)}.`;
        if (op === '−') return `Tìm số trừ: lấy số bị trừ trừ hiệu: ${fmt(a)} − ${fmt(c)} = ${fmt(a - c)}.`;
        if (op === '×') return `Tìm thừa số: lấy tích chia thừa số đã biết: ${c} : ${a} = ${c / a}.`;
        if (op === ':') return `Tìm số chia: lấy số bị chia chia thương: ${a} : ${c} = ${a / c}.`;
      }
    }
    if (q.type === 'mcq') {
      const m = String(q.prompt).match(/phép tính ([\d ]+) ([+−×:]) ([\d ]+) là/);
      if (m) return explainFact(num(m[1]), m[2], num(m[3]));
    }
    if (q.type === 'operator' && Array.isArray(t)) {
      if (t.length === 3 && t[1] === BLANK) {
        const a = num(t[0]), b = num(t[2]);
        if (Number.isFinite(a) && Number.isFinite(b)) {
          return a === b ? `Hai số bằng nhau: ${t[0]} = ${t[2]}.` : `${t[0]} ${a > b ? '>' : '<'} ${t[2]} vì ${a > b ? `${t[0]} lớn hơn ${t[2]}` : `${t[0]} bé hơn ${t[2]}`} (so sánh từ hàng cao nhất: trăm, rồi chục, rồi đơn vị).`;
        }
      }
      if (t.length === 5 && t[1] === BLANK && t[3] === '=') return `${t[0]} ${q.answer} ${t[2]} = ${t[4]}.`;
    }
    if (q.type === 'order') return `${q.direction === 'desc' ? 'Từ lớn đến bé' : 'Từ bé đến lớn'}: ${q.answer.join(', ')}. So sánh hàng cao nhất trước.`;
    if (q.type === 'match') return q.items.map((i) => `${i.left} = ${i.right}`).join('; ') + '.';
    if (q.type === 'word') return `Đáp số: ${answerText(q)}.`;
  } catch { /* câu hỏi lạ: không giải thích */ }
  return null;
}
