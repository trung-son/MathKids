/**
 * ĐỊNH DẠNG CÂU TRẢ LỜI CỦA TRỢ LÝ AI để hiển thị AN TOÀN (hàm thuần – có test).
 * Không bao giờ dùng HTML do AI viết: chữ được tách thành các khối (đoạn văn, danh sách) và các mẩu (chữ thường,
 * chữ đậm **…**, phép tính) để React hiển thị như văn bản.
 * Phép tính được làm nổi bật cho dễ đọc; kí hiệu quen thuộc với học sinh lớp 2: 7 * 5 / 7 x 5 → 7 × 5, 9 - 4 → 9 − 4.
 */
const NUM = String.raw`\d{1,3}(?:[ \u00A0]\d{3})+(?!\d)|\d+`;
const OP = String.raw`\s*[+−×=<>]\s*|\s+:\s+`;
const EXPR_RE = new RegExp(String.raw`(?:${NUM})(?:(?:${OP})(?:${NUM}|\?|…|\.\.\.))+`, 'g');

/** Đổi kí hiệu phép tính cho quen thuộc (chỉ khi đứng giữa hai số). */
export function normalizeMath(text) {
  return String(text ?? '')
    .replace(/(\d)\s*\*\s*(?=\d)/g, '$1 × ')
    .replace(/(\d)\s+[xX]\s+(?=\d)/g, '$1 × ')
    .replace(/(\d)\s+-\s+(?=\d)/g, '$1 − ');
}

function mathSegments(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(EXPR_RE)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push({ kind: 'math', text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** Phép tính dài hơn chừng này (kí tự) mới được phép xuống dòng; phép tính ngắn luôn nằm trọn một dòng. */
export const MATH_WRAP_AFTER = 16;

/**
 * Cách hiển thị một phép tính → { text, long }.
 *  – Ngắn (≤ 16 kí tự): giữ nguyên, hiển thị trên một dòng.
 *  – Dài (màn hình hẹp có thể không đủ chỗ): chỉ được xuống dòng NGAY TRƯỚC dấu phép tính (+ − × : = < >). Số có dấu
 *    cách hàng nghìn (1 000) và cặp "dấu + số" (+ 37) luôn đi liền nhau nhờ dấu cách không ngắt (U+00A0).
 *    Chữ số và thứ tự không đổi – chỉ đổi loại dấu cách.
 */
export function mathDisplay(text) {
  const s = String(text ?? '');
  if ([...s].length <= MATH_WRAP_AFTER) return { text: s, long: false };
  const glued = s
    .replace(/(\d)[ \u00A0](?=\d{3}(?!\d))/g, '$1\u00A0')
    .replace(/([+−×=<>:])[ \u00A0]+/g, '$1\u00A0');
  return { text: glued, long: true };
}

/** Một dòng → các mẩu: chữ thường / chữ đậm / phép tính. */
export function inlineSegments(line) {
  const out = [];
  const parts = String(line).split(/\*\*(.+?)\*\*/g);
  parts.forEach((part, i) => {
    if (!part) return;
    if (i % 2 === 1) out.push({ kind: 'strong', text: part });
    else out.push(...mathSegments(part));
  });
  return out;
}

const UL_RE = /^\s*(?:[-*•])\s+(.*)$/;
const OL_RE = /^\s*\d{1,2}[.)]\s+(.*)$/;

/**
 * @returns {Array<{ type: 'p', lines: object[][] } | { type: 'ul'|'ol', items: object[][] }>}
 */
export function formatReply(text) {
  const lines = normalizeMath(text).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let cur = null;
  const flush = () => { if (cur) blocks.push(cur); cur = null; };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flush(); continue; }
    const ul = UL_RE.exec(line);
    const ol = !ul && OL_RE.exec(line);
    if (ul || ol) {
      const type = ul ? 'ul' : 'ol';
      if (!cur || cur.type !== type) { flush(); cur = { type, items: [] }; }
      cur.items.push(inlineSegments((ul || ol)[1]));
      continue;
    }
    if (!cur || cur.type !== 'p') { flush(); cur = { type: 'p', lines: [] }; }
    cur.lines.push(inlineSegments(line.trim()));
  }
  flush();
  return blocks;
}
