/** Các kí hiệu toán học trang trí nền (chỉ trang trí, ẩn với trình đọc màn hình). */
const ITEMS = [
  { ch: '+', x: '6%', y: '14%', c: '#FFB547', s: 34, d: 0 },
  { ch: '×', x: '88%', y: '12%', c: '#52C99A', s: 30, d: 0.8 },
  { ch: '3', x: '76%', y: '74%', c: '#ffffff', s: 40, d: 1.4 },
  { ch: '−', x: '14%', y: '78%', c: '#ffffff', s: 34, d: 0.4 },
  { ch: '=', x: '50%', y: '8%', c: '#ffd88f', s: 28, d: 1.1 },
  { ch: '7', x: '94%', y: '52%', c: '#ffd88f', s: 28, d: 1.8 },
];

export default function MathDecor() {
  return (
    <div className="math-decor" aria-hidden="true">
      {ITEMS.map((it, i) => (
        <span
          key={i}
          style={{
            left: it.x, top: it.y, color: it.c, fontSize: it.s, animationDelay: `${it.d}s`,
          }}
        >
          {it.ch}
        </span>
      ))}
    </div>
  );
}
