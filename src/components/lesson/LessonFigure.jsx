/**
 * Hình minh hoạ cho bài giảng – vẽ từ dữ liệu (SVG / HTML), không cần ảnh.
 * Các loại: tens, numberLine, parts, column, compare, math, split, groups, cards, bars, table, solution, emoji,
 *           tenFrame, factTable, summary, balance, dial, bathScale, liters.
 */
import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';

/* ---------- Bó que tính (chục) và que lẻ (đơn vị) ---------- */
function Bundle({ size = 1, className }) {
  return (
    <svg className={className} width={44 * size} height={84 * size} viewBox="0 0 44 84" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={2 + i * 4} y="2" width="3.4" height="80" rx="1.7" fill={i % 2 ? '#8fd36b' : '#7bc657'} />
      ))}
      <rect x="0" y="38" width="44" height="8" rx="3" fill="#FFB547" />
    </svg>
  );
}
function Stick({ size = 1, className }) {
  return (
    <svg className={className} width={8 * size} height={84 * size} viewBox="0 0 8 84" aria-hidden="true">
      <rect x="2" y="2" width="4" height="80" rx="2" fill="#7bc657" />
    </svg>
  );
}
function Tens({ tens, ones, caption }) {
  return (
    <figure className="fig fig-tens" aria-label={`${tens} bó que tính và ${ones} que lẻ`}>
      <div className="fig-tens__row">
        <div className="fig-tens__group">{Array.from({ length: tens }, (_, i) => <Bundle key={i} />)}</div>
        {ones > 0 && <div className="fig-tens__group fig-tens__group--ones">{Array.from({ length: ones }, (_, i) => <Stick key={i} />)}</div>}
      </div>
      <div className="fig-tens__labels">
        <span><strong>{tens}</strong> chục</span>
        <span><strong>{ones}</strong> đơn vị</span>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Tia số ---------- */
const HL_COLORS = { main: '#f2667a', before: '#FFB547', after: '#4F80FF', a: '#52C99A', b: '#8B6CF6' };
/** Viết số có từ 4 chữ số trở lên theo cách SGK: 1 000. */
export const fmtNum = (v) => (Math.abs(v) >= 1000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(v));

/* { from, to, step? = 1, unit?, caption?, highlight?, hide?, arrows?, hops? }
 *   step: khoảng cách giữa hai vạch (vd. 10); unit: đơn vị ghi sau mỗi số (vd. 'dm', 'km')
 *
 * Tia số co giãn theo bề rộng khung (đo bằng ResizeObserver) và vẽ theo đơn vị px thật (viewBox = kích thước hiển thị):
 *  – đủ chỗ (máy tính): giữ nguyên hình gốc (mỗi khoảng 52 px, có đơn vị 64 px; chữ 19 / 17 px);
 *  – khung hẹp (điện thoại): thu khoảng cách giữa các vạch, chữ không nhỏ hơn 13 px;
 *  – nhãn dài không đủ chỗ trên một hàng: nhãn xếp so le dưới / trên tia số (vạch vẫn cách đều, giữ nguyên thứ tự);
 *    mũi tên cong / bước nhảy khi đó vòng lên trên hàng nhãn phía trên.
 * Không phải cuộn ngang: mọi vạch, số, ô “?”, vòng tô màu và mũi tên đều nằm trọn trong khung. */
/** Bề rộng ký tự của font Nunito đậm (đo trong trình duyệt, đơn vị em). */
const NL_CHAR_W = { ' ': 0.28, m: 0.89, d: 0.61, k: 0.56, l: 0.3 };
const nlTextW = (s, fs) => [...s].reduce((a, ch) => a + (NL_CHAR_W[ch] ?? 0.6), 0) * fs * 1.04;
const NL_GAP = 3.5; // khoảng trống tối thiểu giữa hai nhãn cạnh nhau (px)

function nlLayout({ W, n, labels, kinds, unit, wide, arcs }) {
  const step0 = unit ? 64 : 52;
  const pad0 = unit ? 36 : 28;
  const w0 = pad0 * 2 + n * step0 + 20;
  // Hình gốc – giống hệt trước đây khi khung đủ rộng
  const natural = { mode: 'goc', w: w0, h: 96, y: 44, pad: pad0, step: step0, fs: wide ? 17 : 19, qfs: 15, qBase: 5, r: 15, boxW: 28, boxH: 26, rectW: () => 60, rectH: 30, rr: 14, cyDown: 72, base: 6, stagger: false };
  if (!W || W >= w0) return natural;
  // edge: lề giữa nhãn đầu / cuối và mép khung (ưu tiên 6 px; chỉ dùng 2 px khi không còn cách nào giữ cỡ chữ)
  const fit = (fs, stagger, edge = 6) => {
    const Ls = labels.map((s) => nlTextW(s, fs));
    const boxW = Math.min(28, Math.max(20, fs + 8)), boxH = Math.min(26, fs + 9);
    const r = Math.max(fs * 0.5 + 2.5, ...Ls.filter((_, i) => kinds[i] === 'hl').map((L) => L / 2 + 3));
    const rectH = fs + 10;
    const rectW = (i) => Ls[i] + 10;
    const ws = Ls.map((L, i) => (kinds[i] === 'hide' ? boxW : kinds[i] === 'hl' ? (unit ? rectW(i) : 2 * r) : L));
    const pad = Math.max(ws[0] / 2 + edge, 16);
    const right = Math.max(22, ws[n] / 2 + edge);
    const step = Math.min(step0, (W - pad - right) / n);
    if (step < 14) return null;
    const d = stagger ? 2 : 1; // nhãn cùng hàng gần nhau nhất cách d khoảng
    for (let i = 0; i + d <= n; i++) if ((ws[i] + ws[i + d]) / 2 + NL_GAP > d * step) return null;
    const rr = Math.max(kinds.includes('hl') ? (unit ? rectH / 2 : r) : 0, kinds.includes('hide') ? boxH / 2 : 0, fs * 0.62);
    // Hàng trên (so le) chiếm [y − 10 − 2rr, y − 10]; có mũi tên cong thì chừa thêm chỗ phía trên cho mũi tên
    const y = stagger ? (arcs ? 44 : 10) + 2 * rr + 10 : 44;
    const cyDown = y + 10 + rr;
    return {
      mode: stagger ? 'so-le' : 'thu-gon', w: Math.ceil(pad + n * step + right), h: Math.ceil(cyDown + rr + 6), y, pad, step, fs,
      qfs: Math.min(15, fs), qBase: Math.min(15, fs) * 0.33, r, boxW, boxH, rectW, rectH, rr, cyDown, base: fs * 0.36, stagger,
    };
  };
  for (let fs = wide ? 17 : 19; fs >= 13; fs -= 0.5) { const g = fit(fs, false) || fit(fs, false, 2); if (g) return g; }
  for (let fs = 17; fs >= 12; fs -= 0.5) { const g = fit(fs, true) || fit(fs, true, 2); if (g) return g; }
  // Trường hợp cực hẹp (không có trong dữ liệu hiện tại): chữ nhỏ hơn 12 px, vẫn không cuộn
  for (let fs = 11.5; fs >= 8; fs -= 0.5) { const g = fit(fs, true, 2) || fit(fs, false, 2); if (g) return g; }
  return natural;
}

function NumberLine({ from, to, step: inc = 1, unit, caption, highlight = {}, hide = [], arrows, hops }) {
  const n = (to - from) / inc;
  const wide = to >= 100 || !!unit;
  const values = Array.from({ length: n + 1 }, (_, i) => from + i * inc);
  const labels = values.map((v) => `${fmtNum(v)}${unit ? ` ${unit}` : ''}`);
  const kinds = values.map((v) => (hide.includes(v) ? 'hide' : highlight[v] ? 'hl' : null));
  const boxRef = useRef(null);
  const [W, setW] = useState(0);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const read = () => setW(Math.floor(el.clientWidth));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const g = nlLayout({ W, n, labels, kinds, unit, wide, arcs: arrows != null || !!hops });
  const { y, pad, step, fs } = g;
  const x = (v) => pad + ((v - from) / inc) * step;
  const idx = (v) => Math.round((v - from) / inc);
  const up = (v) => g.stagger && idx(v) % 2 === 1; // nhãn so le: vị trí lẻ đặt trên tia số
  const cyOf = (v) => (up(v) ? 2 * y - g.cyDown : g.cyDown);
  // Điểm neo của mũi tên cong: đỉnh vạch; khi nhãn xếp so le thì mọi mũi tên neo ngay trên hàng nhãn phía trên
  // (cùng một độ cao, chỉ đúng cột của vạch, không cắt qua nhãn hay vòng tô màu)
  const anchor = (v, base) => (g.stagger ? y - 10 - 2 * g.rr - 3 : y - base);
  const arc = (a, b, base, lift) => {
    const ya = anchor(a, base), yb = anchor(b, base);
    const cy = g.stagger ? Math.min(ya, yb) - 26 : y - lift;
    return { d: `M${x(a)} ${ya} Q ${(x(a) + x(b)) / 2} ${cy} ${x(b)} ${yb}`, mid: (ya + 2 * cy + yb) / 4 };
  };
  return (
    <figure className="fig fig-nl" aria-label={`Tia số từ ${from} đến ${to}`}>
      <div className="fig-nl__scroll" ref={boxRef}>
        <svg viewBox={`0 0 ${g.w} ${g.h}`} width={g.w} height={g.h} style={{ maxWidth: '100%', height: 'auto' }} data-nl-mode={g.mode}>
          <defs>
            <marker id="nl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#26334d" />
            </marker>
            <marker id="nl-arrow-hop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#f2667a" />
            </marker>
          </defs>
          <line x1={pad - 12} y1={y} x2={g.w - 4} y2={y} stroke="#26334d" strokeWidth="2.5" markerEnd="url(#nl-arrow)" />
          {arrows != null && (
            <>
              {g.stagger
                ? [arrows - inc, arrows + inc].map((t) => <path key={t} d={arc(arrows, t, 14).d} fill="none" stroke="#f2667a" strokeWidth="2" markerEnd="url(#nl-arrow-hop)" />)
                : (
                  <>
                    <path d={`M${x(arrows)} ${y - 14} Q ${x(arrows) - step / 2} ${y - 40} ${x(arrows - 1)} ${y - 14}`} fill="none" stroke="#f2667a" strokeWidth="2" markerEnd="url(#nl-arrow-hop)" />
                    <path d={`M${x(arrows)} ${y - 14} Q ${x(arrows) + step / 2} ${y - 40} ${x(arrows + 1)} ${y - 14}`} fill="none" stroke="#f2667a" strokeWidth="2" markerEnd="url(#nl-arrow-hop)" />
                  </>
                )}
            </>
          )}
          {hops &&
            Array.from({ length: hops.count }, (_, k) => {
              const s = hops.start + k * (hops.dir || 1);
              const e = s + (hops.dir || 1);
              const a = arc(s, e, 12, 38);
              return (
                <g key={`hop${k}`}>
                  <path d={a.d} fill="none" stroke="#f2667a" strokeWidth="2" markerEnd="url(#nl-arrow-hop)" />
                  <text x={(x(s) + x(e)) / 2} y={g.stagger ? a.mid - 5 : y - 30} textAnchor="middle" fontSize="11" fontWeight="800" fill="#f2667a">{k + 1}</text>
                </g>
              );
            })}
          {values.map((v, i) => {
            const hl = highlight[v];
            const cy = cyOf(v);
            return (
              <g key={v}>
                <line x1={x(v)} y1={y - 8} x2={x(v)} y2={y + 8} stroke="#26334d" strokeWidth="2.5" />
                {hl && (unit
                  ? <rect x={x(v) - g.rectW(i) / 2} y={cy - g.rectH / 2} width={g.rectW(i)} height={g.rectH} rx={g.rectH / 2} fill={HL_COLORS[hl] || HL_COLORS.main} />
                  : <circle cx={x(v)} cy={cy} r={g.r} fill={HL_COLORS[hl] || HL_COLORS.main} />)}
                {kinds[i] === 'hide' ? (
                  <>
                    <rect x={x(v) - g.boxW / 2} y={cy - g.boxH / 2} width={g.boxW} height={g.boxH} rx="7" fill="#fff" stroke="#FFB547" strokeWidth="2" strokeDasharray="4 3" />
                    <text x={x(v)} y={cy + g.qBase} textAnchor="middle" fontSize={g.qfs} fontWeight="800" fill="#f29d1f">?</text>
                  </>
                ) : (
                  <text x={x(v)} y={cy + g.base} textAnchor="middle" fontSize={fs} fontWeight="800" fill={hl ? '#fff' : '#26334d'} fontFamily="Nunito, sans-serif">
                    {labels[i]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Phép tính có ghi tên thành phần ---------- */
function Parts({ expr }) {
  return (
    <figure className="fig fig-parts">
      {expr.map((e, i) =>
        Array.isArray(e) ? (
          <div key={i} className="fig-parts__item">
            <span className="fig-parts__num">{e[0]}</span>
            <span className="fig-parts__arrow" aria-hidden="true">↑</span>
            <span className="fig-parts__label">{e[1]}</span>
          </div>
        ) : (
          <span key={i} className="fig-parts__op">{e}</span>
        ),
      )}
    </figure>
  );
}

/* ---------- Đặt tính dọc ----------
 * { a, b, op, result, carry? }
 * `carry: true` (chỉ khi phép tính có nhớ):
 *   – Phép cộng: số 1 màu cam trên cột chục = "nhớ 1 sang hàng chục".
 *   – Phép trừ: KHÔNG dùng dấu "1" như phép cộng; thể hiện thao tác lấy 1 chục:
 *     cột chục ghi "−1", cột đơn vị ghi "+10" (màu hồng) kèm chú thích.
 * `carry: 'tens'` (số có ba chữ số, nhớ từ hàng chục sang hàng trăm): đánh dấu lệch sang trái một cột.
 * `carry: 'both'` (chỉ phép cộng): nhớ ở cả hàng đơn vị và hàng chục.
 * `steps`: các bước tính theo lời SGK (thay cho chú thích tự sinh).
 * a, b, result có thể là chuỗi có dấu "?" (bài "Tìm chữ số thích hợp").
 */
function Column({ a, b, op, result, carry, steps }) {
  const width = Math.max(String(a).length, String(b).length, String(result).length);
  const cells = (v) => String(v).padStart(width, ' ').split('');
  const isSub = op === '−';
  const ann = Array(width).fill('');
  const at = carry === 'tens' ? 1 : 0; // lệch thêm 1 cột khi nhớ ở hàng chục
  if (carry) {
    if (isSub) { ann[width - 2 - at] = '−1'; ann[width - 1 - at] = '+10'; }
    else { ann[width - 2 - at] = '1'; if (carry === 'both') ann[width - 3] = '1'; }
  }
  const uA = a % 10, uB = b % 10, tA = Math.floor(a / 10) % 10;
  const caption = steps
    ? steps
    : !carry || carry === 'tens' || carry === 'both'
    ? null
    : isSub
      ? [`${uA} không trừ được ${uB}: lấy 1 chục ở hàng chục sang hàng đơn vị.`, `Hàng đơn vị thành ${uA + 10}, hàng chục còn ${tA} − 1 = ${tA - 1}.`]
      : [`${uA} + ${uB} = ${uA + uB}: viết ${(uA + uB) % 10}, nhớ 1 sang hàng chục.`];
  const row = (v, cls) => cells(v).map((d, i) => <span key={i} className={`fig-col__d ${cls || ''} ${d === '?' ? 'is-q' : ''}`}>{d === ' ' ? '' : d}</span>);
  const label = `${a} ${op} ${b} = ${result}` + (carry ? (isSub ? `, lấy 1 ${at ? 'trăm' : 'chục'} sang hàng ${at ? 'chục' : 'đơn vị'}` : `, nhớ 1 sang hàng ${at ? 'trăm' : 'chục'}`) : '');
  return (
    <figure className={`fig fig-col ${carry ? (isSub ? 'is-borrow' : 'is-carry') : ''}`} aria-label={label}>
      <div className="fig-col__grid" style={{ gridTemplateColumns: `auto repeat(${width}, ${carry && isSub ? "minmax(0.72em, max-content)" : "0.72em"})` }}>
        {carry && (
          <>
            <span />
            {ann.map((t, i) => (
              <span key={i} className={`fig-col__ann ${isSub ? 'is-sub' : 'is-add'}`} title={t ? (isSub ? 'lấy 1 chục' : 'nhớ 1') : undefined}>{t}</span>
            ))}
          </>
        )}
        <span />
        {row(a)}
        <span className="fig-col__op">{op}</span>
        {row(b)}
        <span />
        <span className="fig-col__line" style={{ gridColumn: `2 / span ${width}` }} />
        <span />
        {row(result, 'fig-col__res')}
      </div>
      {caption && <figcaption className="fig-col__cap">{caption.map((c, i) => <span key={i}>{c}</span>)}</figcaption>}
    </figure>
  );
}

/* ---------- So sánh hai hàng đồ vật (ghép đôi) ---------- */
function Compare({ rows, note }) {
  const max = Math.max(...rows.map((r) => r.count));
  const min = Math.min(...rows.map((r) => r.count));
  return (
    <figure className="fig fig-cmp">
      {rows.map((r) => (
        <div key={r.label} className="fig-cmp__row">
          <span className="fig-cmp__label">{r.label} <small>({r.unknown ? '?' : r.count})</small></span>
          <div className="fig-cmp__cells" style={{ gridTemplateColumns: `repeat(${max}, minmax(0, 1fr))` }}>
            {r.unknown ? (
              <span className="fig-cmp__unknown" style={{ gridColumn: `1 / span ${r.count}` }} aria-label="Chưa biết">?</span>
            ) : (
              Array.from({ length: r.count }, (_, i) => (
                <span key={i} className={i >= min ? 'is-extra' : ''}>{r.icon}</span>
              ))
            )}
          </div>
        </div>
      ))}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/* ---------- Các dòng tính toán ---------- */
function MathLines({ lines }) {
  return (
    <figure className="fig fig-math">
      {lines.map((l, i) => <div key={i} className={i === lines.length - 1 ? 'is-last' : ''}>{l}</div>)}
    </figure>
  );
}

/* ---------- Tách số thành chục + đơn vị ---------- */
function Split({ whole, parts }) {
  return (
    <figure className="fig fig-split">
      <svg viewBox="0 0 200 120" width="200" height="120" aria-hidden="true">
        <line x1="100" y1="38" x2="52" y2="86" stroke="#9aa7c2" strokeWidth="3" />
        <line x1="100" y1="38" x2="148" y2="86" stroke="#9aa7c2" strokeWidth="3" />
        <rect x="68" y="6" width="64" height="38" rx="12" fill="#fff" stroke="#4F80FF" strokeWidth="3" />
        <text x="100" y="33" textAnchor="middle" fontSize="22" fontWeight="800" fill="#26334d">{whole}</text>
        {parts.map((p, i) => (
          <g key={i}>
            <circle cx={i ? 148 : 52} cy="94" r="22" fill={i ? '#e6f8f0' : '#fff5e6'} stroke={i ? '#52C99A' : '#FFB547'} strokeWidth="3" />
            <text x={i ? 148 : 52} y="101" textAnchor="middle" fontSize="19" fontWeight="800" fill="#26334d">{p}</text>
          </g>
        ))}
      </svg>
      <figcaption className="fig-split__eq">{whole} = {parts.join(' + ')}</figcaption>
    </figure>
  );
}

/* ---------- Nhóm chục để ước lượng ---------- */
function Groups({ icon, groups }) {
  const total = groups.reduce((s, g) => s + g, 0);
  return (
    <figure className="fig fig-groups" aria-label={`${total} đồ vật`}>
      <div className="fig-groups__wrap">
        {groups.map((g, i) => (
          <div key={i} className={`fig-groups__g ${g === 10 ? 'is-ten' : ''}`}>
            {Array.from({ length: g }, (_, k) => <span key={k}>{icon}</span>)}
          </div>
        ))}
      </div>
    </figure>
  );
}

function Cards({ digits }) {
  return (
    <figure className="fig fig-cards">
      {digits.map((d, i) => <span key={i} className="fig-cards__card">{d}</span>)}
    </figure>
  );
}

const BAR_COLORS = { blue: '#4F80FF', yellow: '#FFB547', pink: '#F06BA8', green: '#52C99A', purple: '#8B6CF6' };
function Bars({ items, unit }) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <figure className="fig fig-bars">
      {items.map((it) => (
        <div key={it.label} className="fig-bars__row">
          <span className="fig-bars__label">{it.label}</span>
          <div className="fig-bars__track">
            <div className="fig-bars__bar" style={{ width: `${(it.value / max) * 100}%`, background: BAR_COLORS[it.color] || BAR_COLORS.blue }}>
              {it.value} {unit}
            </div>
          </div>
        </div>
      ))}
    </figure>
  );
}

/* { head, rows, nowrap? } – nowrap: ô không xuống dòng giữa phép tính (vd. "15 : 5 = 3"); bảng tự cuộn ngang nếu quá rộng */
/* Ô chỉ chứa một số đo ("106 km", "1 000 đồng") hoặc một phép tính ngắn ("759 + 231", "658 kg + 221 kg")
 * không bị ngắt dòng giữa số, đơn vị và dấu phép tính */
const MEASURE_CELL = /^\d{1,3}( \d{3})?(\s?(cm|dm|m|km|kg|l|đồng))?(\s[+−×:]\s\d{1,3}( \d{3})?(\s?(cm|dm|m|km|kg|l|đồng))?)*$/;
function Table({ head, rows, nowrap }) {
  return (
    <figure className={`fig fig-table ${nowrap ? 'is-nowrap' : ''}`}>
      <table>
        {/* key theo vị trí: bảng có thể có hai cột cùng tên (vd. "Thừa số", "Thừa số") */}
        <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={head.length <= 4 && MEASURE_CELL.test(String(c)) ? 'is-measure' : undefined}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}

function Solution({ lines, answer }) {
  return (
    <figure className="fig fig-sol">
      <div className="fig-sol__title">Bài giải</div>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
      <div className="fig-sol__ans">{answer}</div>
    </figure>
  );
}

/* ---------- Khung 10 ô: làm tròn 10 ----------
 * Cộng: { mode:'add', a, b }   (a + b ≥ 10)  → khung 1: a chấm đỏ + (10 − a) chấm vàng lấy từ b.
 * Trừ:  { mode:'sub', whole, take } (11 ≤ whole ≤ 19) → khung 1: 10 chấm, gạch `take` chấm; khung 2: phần lẻ.
 */
function Frame({ cells }) {
  return (
    <div className="fig-tf__frame">
      {Array.from({ length: 10 }, (_, i) => {
        const c = cells[i];
        return <span key={i} className={`fig-tf__cell ${c ? `is-${c}` : ''}`} />;
      })}
    </div>
  );
}
function TenFrame({ mode = 'add', a, b, whole, take }) {
  if (mode === 'sub') {
    const r = whole - 10;
    const f1 = Array.from({ length: 10 }, (_, i) => (i < take ? 'cross' : 'red'));
    const f2 = Array.from({ length: r }, () => 'red');
    return (
      <figure className="fig fig-tf" aria-label={`${whole} trừ ${take}`}>
        <div className="fig-tf__row"><Frame cells={f1} /><Frame cells={f2} /></div>
        <figcaption>
          {whole} = 10 + {r} · 10 − {take} = {10 - take} · {10 - take} + {r} = {whole - take}
        </figcaption>
      </figure>
    );
  }
  const need = 10 - a;
  const rest = b - need;
  const f1 = Array.from({ length: 10 }, (_, i) => (i < a ? 'red' : 'yellow'));
  const f2 = Array.from({ length: rest }, () => 'yellow');
  return (
    <figure className="fig fig-tf" aria-label={`${a} cộng ${b}`}>
      <div className="fig-tf__row"><Frame cells={f1} /><Frame cells={f2} /></div>
      <figcaption>
        {b} = {need} + {rest} · {a} + {need} = 10 · 10 + {rest} = {a + b}
      </figcaption>
    </figure>
  );
}

/* ---------- Bảng cộng / trừ / nhân / chia (kết quả được tính tự động) ----------
 * { op: '+' | '−' | '×' | ':', a, from, to, highlight?, hide?: [k] }
 *   '+': a + k   '−': a − k   '×': a × k   ':': (a × k) : a = k   (bảng chia lập từ bảng nhân)
 *   hide: các dòng có k nằm trong danh sách hiện "?" ở kết quả.
 */
function factRow(op, a, k) {
  if (op === '×') return { left: `${a} × ${k}`, r: a * k };
  if (op === ':') return { left: `${a * k} : ${a}`, r: k };
  return { left: `${a} ${op} ${k}`, r: op === '+' ? a + k : a - k };
}
function FactTable({ op, a, from, to, highlight, hide = [] }) {
  const rows = [];
  for (let k = from; k <= to; k++) rows.push({ k, ...factRow(op, a, k) });
  return (
    <figure className="fig fig-facts">
      <div className="fig-facts__grid">
        {rows.map((row) => (
          <span key={row.k} className={highlight === row.r ? 'is-hl' : ''}>
            {row.left} = {hide.includes(row.k) ? <b className="fig-facts__hide">?</b> : row.r}
          </span>
        ))}
      </div>
    </figure>
  );
}

/* ---------- Nhóm đồ vật bằng nhau (phép nhân, phép chia) ----------
 * { type: 'equalGroups', groups: 3, each: 2, unit: 'đĩa', item: 'quả cam', expr?: '2 × 3 = 6',
 *   color?: 'orange', hideCaption?: true }
 * Vẽ `groups` khay, mỗi khay `each` chấm tròn (SVG, không dùng emoji).
 * Chú thích tự sinh "3 đĩa, mỗi đĩa 2 quả cam"; `hideCaption` khi câu hỏi yêu cầu học sinh tự đếm.
 * Quy ước SGK: phép nhân viết "số trong mỗi nhóm × số nhóm" (bộ kiểm tra xác minh `expr`).
 */
const DOT_COLORS = { orange: '#FFB547', red: '#f2667a', blue: '#4F80FF', green: '#52C99A', purple: '#8B6CF6' };
function EqualGroups({ groups, each, unit = 'nhóm', item = 'chấm tròn', expr, color = 'orange', hideCaption }) {
  const perRow = each <= 5 ? each : Math.ceil(each / 2);
  const rows = Math.ceil(each / perRow);
  const step = 18, pad = 8;
  const w = perRow * step + pad * 2, h = rows * step + pad * 2;
  const caption = `${groups} ${unit}, mỗi ${unit} ${each} ${item}`;
  return (
    <figure className="fig fig-eg" role="img" aria-label={caption}>
      <div className="fig-eg__row">
        {Array.from({ length: groups }, (_, g) => (
          <svg key={g} className="fig-eg__plate" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
            <rect x="1.5" y="1.5" width={w - 3} height={h - 3} rx="12" fill="#f3f6ff" stroke="#9aa7c2" strokeWidth="2" />
            {Array.from({ length: each }, (_, k) => (
              <circle key={k} cx={pad + step / 2 + (k % perRow) * step} cy={pad + step / 2 + Math.floor(k / perRow) * step} r="7"
                fill={DOT_COLORS[color] || DOT_COLORS.orange} stroke="#26334d" strokeWidth="1" />
            ))}
          </svg>
        ))}
      </div>
      {!hideCaption && <figcaption>{caption}</figcaption>}
      {expr && <div className="fig-eg__expr">{expr}</div>}
    </figure>
  );
}

/* ---------- Tóm tắt bài toán ---------- */
function Summary({ rows }) {
  return (
    <figure className="fig fig-sum">
      <div className="fig-sum__title">Tóm tắt</div>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>: {v}</dd></div>
        ))}
      </dl>
    </figure>
  );
}

/* ---------- Bảng Chục | Đơn vị: gộp bó (cộng có nhớ) / tháo bó (trừ có nhớ) ----------
 * Cộng: { mode: 'add', a, b }  – yêu cầu đơn vị(a) + đơn vị(b) ≥ 10
 * Trừ:  { mode: 'sub', a, b }  – yêu cầu đơn vị(a) < đơn vị(b)
 * Dùng lại bó que tính / que lẻ của hình `tens` (thu nhỏ).
 */
const RG = 0.52; // tỉ lệ thu nhỏ bó que
function RgRow({ label, bundles, sticks, hlBundle = -1, crossBundles = 0, crossSticks = 0, note }) {
  return (
    <div className="fig-rg__row">
      <div className="fig-rg__label">{label}</div>
      <div className="fig-rg__cell">
        {Array.from({ length: bundles }, (_, i) => (
          <Bundle key={i} size={RG} className={`${i === hlBundle ? 'is-hl' : ''} ${i >= bundles - crossBundles ? 'is-cross' : ''}`} />
        ))}
        {!bundles && <span className="fig-rg__zero">0</span>}
      </div>
      <div className="fig-rg__cell">
        {Array.from({ length: sticks }, (_, i) => (
          <Stick key={i} size={RG} className={i >= sticks - crossSticks ? 'is-cross' : ''} />
        ))}
        {!sticks && <span className="fig-rg__zero">0</span>}
      </div>
      {note && <div className="fig-rg__note">{note}</div>}
    </div>
  );
}
function Regroup({ mode = 'add', a, b }) {
  const tA = Math.floor(a / 10), uA = a % 10, tB = Math.floor(b / 10), uB = b % 10;
  const head = (
    <div className="fig-rg__row fig-rg__head"><div className="fig-rg__label" /><div>Chục</div><div>Đơn vị</div></div>
  );
  if (mode === 'sub') {
    const r = a - b;
    return (
      <figure className="fig fig-rg" aria-label={`${a} trừ ${b}: tháo 1 bó thành 10 que`}>
        <div className="fig-rg__table">
          {head}
          <RgRow label={a} bundles={tA} sticks={uA} hlBundle={tA - 1} note={`${uA} que không bớt được ${uB} que → tháo 1 bó`} />
          <RgRow label="Tháo bó" bundles={tA - 1} sticks={uA + 10} crossBundles={tB} crossSticks={uB} note={`Bớt ${tB ? `${tB} bó và ` : ''}${uB} que`} />
          <RgRow label="Còn lại" bundles={tA - 1 - tB} sticks={uA + 10 - uB} />
        </div>
        <figcaption>{a} − {b} = {r}</figcaption>
      </figure>
    );
  }
  const s = a + b;
  return (
    <figure className="fig fig-rg" aria-label={`${a} cộng ${b}: gộp 10 que thành 1 bó`}>
      <div className="fig-rg__table">
        {head}
        <RgRow label={a} bundles={tA} sticks={uA} />
        <RgRow label={b} bundles={tB} sticks={uB} />
        <RgRow label="Gộp" bundles={tA + tB + 1} sticks={uA + uB - 10} hlBundle={tA + tB} note={`${uA} que và ${uB} que được ${uA + uB} que → gộp 10 que thành 1 bó`} />
      </div>
      <figcaption>{a} + {b} = {s}</figcaption>
    </figure>
  );
}

/* ---------- Cân đĩa ----------
 * { left: [item], right: [item], tilt: 'left' | 'right' | 'equal', caption? }
 * item: '🍉' (biểu tượng) hoặc { kg: 2 } (quả cân). `tilt: 'left'` = đĩa trái thấp xuống (bên trái nặng hơn).
 */
const PAN_W = 56; // nửa bề rộng đĩa cân
function PanItems({ items, cx, baseY }) {
  const w = items.some((it) => it && it.name) ? 60 : items.length > 2 ? 34 : 40;
  const start = cx - ((items.length - 1) * w) / 2;
  return items.map((it, i) => {
    const x = start + i * w;
    if (typeof it === 'object' && it.kg != null) {
      return (
        <g key={i}>
          <rect x={x - 16} y={baseY - 30} width="32" height="30" rx="7" fill="#8c99b8" />
          <rect x={x - 7} y={baseY - 36} width="14" height="8" rx="3" fill="#8c99b8" />
          <text x={x} y={baseY - 10} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{it.kg} kg</text>
        </g>
      );
    }
    if (typeof it === 'object' && it.name) {
      // Vật cần tìm khối lượng: khung màu cam ghi tên và dấu "?"
      const bw = Math.max(52, it.name.length * 8 + 14);
      return (
        <g key={i}>
          <rect x={x - bw / 2} y={baseY - 44} width={bw} height="44" rx="9" fill="#FFE7C2" stroke="#f29d1f" strokeWidth="2" />
          <text x={x} y={baseY - 26} textAnchor="middle" fontSize="13" fontWeight="800" fill="#7a4a00">{it.name}</text>
          <text x={x} y={baseY - 8} textAnchor="middle" fontSize="15" fontWeight="800" fill="#d6264f">? kg</text>
        </g>
      );
    }
    return <text key={i} x={x} y={baseY - 2} textAnchor="middle" fontSize="36">{it}</text>;
  });
}
function Balance({ left = [], right = [], tilt = 'equal', caption }) {
  const deg = tilt === 'left' ? -8 : tilt === 'right' ? 8 : 0; // xoay thanh ngang
  const rad = (deg * Math.PI) / 180;
  const cx = 190, cy = 92, half = 118;
  const lx = cx - half * Math.cos(rad), ly = cy - half * Math.sin(rad);
  const rx = cx + half * Math.cos(rad), ry = cy + half * Math.sin(rad);
  const pan = (x, y) => `M${x - PAN_W} ${y + 30} Q ${x} ${y + 50} ${x + PAN_W} ${y + 30} Z`;
  return (
    <figure className="fig fig-balance">
      <svg viewBox="0 0 380 200" width="100%" style={{ maxWidth: 420 }} role="img"
        aria-label={tilt === 'equal' ? 'Cân thăng bằng' : `Cân nghiêng, bên ${tilt === 'left' ? 'trái' : 'phải'} nặng hơn`}>
        <path d={`M${cx - 30} 190 L${cx + 30} 190 L${cx + 8} ${cy} L${cx - 8} ${cy} Z`} fill="#4F80FF" />
        <rect x={cx - 64} y="186" width="128" height="9" rx="4" fill="#3a6af0" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#26334d" strokeWidth="6" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="9" fill="#FFB547" stroke="#26334d" strokeWidth="2" />
        {[[lx, ly], [rx, ry]].map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2={x - PAN_W + 6} y2={y + 30} stroke="#9aa7c2" strokeWidth="2" />
            <line x1={x} y1={y} x2={x + PAN_W - 6} y2={y + 30} stroke="#9aa7c2" strokeWidth="2" />
            <path d={pan(x, y)} fill="#e8efff" stroke="#4F80FF" strokeWidth="2.5" />
          </g>
        ))}
        <PanItems items={left} cx={lx} baseY={ly + 32} />
        <PanItems items={right} cx={rx} baseY={ry + 32} />
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Cân đồng hồ ----------
 * { value, max, step = 1, unit = 'kg', label? }  – số 0 ở trên cùng, chia đều cả vòng tròn thành `max` phần.
 */
function Dial({ value, max, step = 1, unit = 'kg', label }) {
  const c = 80, r = 62;
  const ang = (v) => (v / max) * 2 * Math.PI - Math.PI / 2;
  const p = (v, rr) => [c + rr * Math.cos(ang(v)), c + rr * Math.sin(ang(v))];
  const [nx, ny] = p(value, r - 14);
  return (
    <figure className="fig fig-dial">
      <svg viewBox="0 0 160 170" width="170" role="img" aria-label={`Cân đồng hồ chỉ ${value} ${unit}`}>
        <rect x="30" y="150" width="100" height="14" rx="6" fill="#3fbf8a" />
        <circle cx={c} cy={c} r={r + 10} fill="#3fbf8a" />
        <circle cx={c} cy={c} r={r} fill="#fffbe9" stroke="#26334d" strokeWidth="2" />
        {Array.from({ length: max }, (_, v) => {
          const [x1, y1] = p(v, r - 2);
          const [x2, y2] = p(v, v % step === 0 ? r - 9 : r - 5);
          return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#26334d" strokeWidth={v % step === 0 ? 2 : 1} />;
        })}
        {Array.from({ length: Math.floor(max / step) }, (_, k) => {
          const v = k * step;
          const [x, y] = p(v, r - 19);
          return <text key={v} x={x} y={y + 4} textAnchor="middle" fontSize={max > 20 ? 9 : 11} fontWeight="800" fill="#26334d">{v}</text>;
        })}
        <line x1={c} y1={c} x2={nx} y2={ny} stroke="#f2667a" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx={c} cy={c} r="5" fill="#f2667a" />
        <text x={c} y={c + 26} textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b7a99">{unit}</text>
      </svg>
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}

/* ---------- Cân bàn đồng hồ (cân người) ----------
 * { value, unit = 'kg', label? } – mặt cân hình chữ nhật, ô hiển thị một dải số
 * (value − 2 … value + 2), kim đỏ chỉ đúng số ở giữa. Tách riêng, không ảnh hưởng `dial`.
 */
function BathScale({ value, unit = 'kg', label }) {
  const nums = [-2, -1, 0, 1, 2].map((d) => value + d).filter((v) => v >= 0);
  const cx = 130, gap = 34;
  const clipId = `bath-win-${useId().replace(/:/g, '')}`;
  return (
    <figure className="fig fig-bath">
      <svg viewBox="0 0 260 190" width="230" role="img" aria-label={`Cân bàn đồng hồ chỉ ${value} ${unit}`}>
        <rect x="20" y="10" width="220" height="170" rx="26" fill="#7fb0f5" />
        <rect x="30" y="20" width="200" height="150" rx="20" fill="#9cc3fa" />
        {/* ô hiển thị */}
        <rect x="55" y="30" width="150" height="62" rx="14" fill="#fff" stroke="#26334d" strokeWidth="2.5" />
        <clipPath id={clipId}><rect x="57" y="32" width="146" height="58" rx="12" /></clipPath>
        <g clipPath={`url(#${clipId})`}>
          {nums.map((v) => {
            const x = cx + (v - value) * gap;
            return (
              <g key={v}>
                <line x1={x} y1="34" x2={x} y2="46" stroke="#26334d" strokeWidth="2" />
                <line x1={x + gap / 2} y1="34" x2={x + gap / 2} y2="40" stroke="#26334d" strokeWidth="1.5" />
                <text x={x} y="66" textAnchor="middle" fontSize={v === value ? 18 : 14} fontWeight="800" fill="#26334d">{v}</text>
              </g>
            );
          })}
        </g>
        <path d={`M${cx} 74 L${cx - 7} 88 L${cx + 7} 88 Z`} fill="#f2667a" />
        <line x1={cx} y1="32" x2={cx} y2="48" stroke="#f2667a" strokeWidth="3" />
        <text x={cx} y="110" textAnchor="middle" fontSize="12" fontWeight="800" fill="#26334d">{unit}</text>
        {/* chỗ đặt chân */}
        <rect x="62" y="122" width="56" height="38" rx="14" fill="#c9defc" />
        <rect x="142" y="122" width="56" height="38" rx="14" fill="#c9defc" />
      </svg>
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}

/* ---------- Ca đong lít ----------
 * { items: [{ label, jugs: [2, 2, 1] }] } – mỗi ca ghi số lít. Không hiện tổng (để học sinh tự tính).
 */
function Liters({ items }) {
  return (
    <figure className="fig fig-liters">
      {items.map((it) => (
        <div key={it.label} className="fig-liters__row">
          <span className="fig-liters__label">{it.label}</span>
          <span className="fig-liters__eq" aria-hidden="true">←</span>
          <div className="fig-liters__jugs">
            {it.jugs.map((l, i) => (
              <span key={i} className="fig-liters__jug" aria-label={`ca ${l} lít`}>{l} l</span>
            ))}
          </div>
        </div>
      ))}
    </figure>
  );
}

/* ---------- Hình học phẳng ----------
 * { type: 'geo', w, h,
 *   points:   { A: [x, y, 'tl'|'t'|'tr'|'l'|'r'|'bl'|'b'|'br'|'hide'] }, // 'hide': điểm phụ, không vẽ chấm/tên
 *   segments: [['A', 'B', '5 cm'?, side?]],      // đoạn thẳng (nhãn độ dài tuỳ chọn; side = 1 | -1)
 *   lines:    [['A', 'B']],                      // đường thẳng: vẽ kéo dài quá hai điểm
 *   curves:   [{ d: 'M… Q…', name: 'x', at: [x, y] }],
 *   polygons: [{ pts: [[x, y], …], fill: 'blue' }],
 *   dashed:   [['A', 'B']],                      // nét đứt (vd. nếp gấp)
 *   collinear / notCollinear: [['A','B','C']]    // khẳng định để bộ kiểm tra tự xác minh
 * }
 */
const GEO_FILL = { blue: '#cfe0ff', orange: '#ffe0b8', green: '#cdeedd', pink: '#fbd3e3', yellow: '#fff0b8', purple: '#e2d9ff' };
const LBL = { t: [0, -12], b: [0, 20], l: [-14, 5], r: [14, 5], tl: [-11, -9], tr: [11, -9], bl: [-11, 18], br: [11, 18] };
function Geo({ w = 320, h = 170, points = {}, segments = [], lines = [], curves = [], polygons = [], dashed = [], caption }) {
  const P = (n) => points[n];
  const ext = (a, b, k = 34) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    return [x1 - ux * k, y1 - uy * k, x2 + ux * k, y2 + uy * k];
  };
  return (
    <figure className="fig fig-geo">
      {/* Lề 14 đơn vị quanh khung: nhãn điểm sát mép (A, M, N, …) không bị cắt */}
      <svg viewBox={`-14 -14 ${w + 28} ${h + 28}`} width="100%" style={{ maxWidth: Math.max(w + 28, 260) }} role="img" aria-label={caption || 'Hình vẽ'}>
        {polygons.map((pg, i) => (
          <polygon key={`pg${i}`} points={pg.pts.map((p) => p.join(',')).join(' ')} fill={GEO_FILL[pg.fill] || GEO_FILL.blue} stroke="#26334d" strokeWidth="2" strokeLinejoin="round" />
        ))}
        {lines.map(([a, b], i) => {
          const [x1, y1, x2, y2] = ext(a, b);
          return <line key={`ln${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#26334d" strokeWidth="2.5" strokeLinecap="round" />;
        })}
        {curves.map((c, i) => (
          <g key={`cv${i}`}>
            <path d={c.d} fill="none" stroke="#8b6cf6" strokeWidth="3" strokeLinecap="round" />
            {c.name && <text x={c.at[0]} y={c.at[1]} fontSize="16" fontStyle="italic" fontWeight="700" fill="#6a4fd1" textAnchor="middle">{c.name}</text>}
          </g>
        ))}
        {dashed.map(([a, b], i) => (
          <line key={`ds${i}`} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke="#4F80FF" strokeWidth="2" strokeDasharray="6 5" />
        ))}
        {segments.map(([a, b, label, side = 1], i) => {
          const [x1, y1] = P(a), [x2, y2] = P(b);
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const len = Math.hypot(x2 - x1, y2 - y1) || 1;
          let nx = -(y2 - y1) / len, ny = (x2 - x1) / len; // pháp tuyến
          if (ny > 0) { nx = -nx; ny = -ny; } // mặc định đặt nhãn phía trên
          return (
            <g key={`sg${i}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#26334d" strokeWidth="3" strokeLinecap="round" />
              {/* Đoạn gần thẳng đứng: nhãn đặt hẳn sang một bên (không đè lên nét vẽ) */}
              {label && (Math.abs(nx) > 0.8
                ? <text x={mx + nx * 8 * side} y={my + 4} fontSize="13" fontWeight="800" fill="#f29d1f" textAnchor={nx * side > 0 ? 'start' : 'end'}>{label}</text>
                : <text x={mx + nx * 14 * side} y={my + ny * 14 * side + 4} fontSize="13" fontWeight="800" fill="#f29d1f" textAnchor="middle">{label}</text>)}
            </g>
          );
        })}
        {Object.entries(points).filter(([, p]) => p[2] !== 'hide').map(([n, [x, y, pos = 't']]) => (
          <g key={`pt${n}`}>
            <circle cx={x} cy={y} r="4.5" fill="#26334d" />
            <text x={x + LBL[pos][0]} y={y + LBL[pos][1]} fontSize="15" fontWeight="800" fill="#26334d" textAnchor="middle">{n}</text>
          </g>
        ))}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Thước đo độ dài ----------
 * { type: 'ruler', max: 10, from: 0, to: 6, name: 'AB' }  – đoạn thẳng nằm trên thước, đầu trái ở vạch `from`.
 */
function Ruler({ max = 10, from = 0, to, name = 'AB', caption }) {
  const u = 28, x0 = 22, w = x0 * 2 + max * u;
  const X = (v) => x0 + v * u;
  return (
    <figure className="fig fig-ruler">
      <svg viewBox={`0 0 ${w} 104`} width="100%" style={{ maxWidth: w }} role="img" aria-label={`Thước đo: đoạn thẳng ${name} từ vạch ${from} đến vạch ${to}`}>
        <line x1={X(from)} y1="26" x2={X(to)} y2="26" stroke="#26334d" strokeWidth="3" />
        <circle cx={X(from)} cy="26" r="4.5" fill="#26334d" />
        <circle cx={X(to)} cy="26" r="4.5" fill="#26334d" />
        <text x={X(from)} y="16" fontSize="14" fontWeight="800" textAnchor="middle">{name[0]}</text>
        <text x={X(to)} y="16" fontSize="14" fontWeight="800" textAnchor="middle">{name[1]}</text>
        <rect x="4" y="34" width={w - 8} height="60" rx="8" fill="#ffd8e6" stroke="#e8a0bb" />
        {Array.from({ length: max * 10 + 1 }, (_, k) => (
          <line key={k} x1={X(k / 10)} y1="34" x2={X(k / 10)} y2={k % 10 === 0 ? 52 : k % 5 === 0 ? 46 : 41} stroke="#26334d" strokeWidth={k % 10 === 0 ? 1.6 : 0.8} />
        ))}
        {Array.from({ length: max + 1 }, (_, v) => (
          <text key={v} x={X(v)} y="70" fontSize="13" fontWeight="800" textAnchor="middle" fill="#26334d">{v}</text>
        ))}
        <text x={X(0) + 2} y="86" fontSize="10" fontWeight="700" fill="#6b7a99">cm</text>
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Đồng hồ kim, đồng hồ điện tử ----------
 * { type: 'clock', h: 1–12, m: 0|15|30, label? }
 * { type: 'clocks', items: [{ h, m, digital?: true, label? }] }   – digital: h là giờ 0–23
 */
const pad2 = (n) => String(n).padStart(2, '0');
function AnalogClock({ h, m, size = 132 }) {
  const c = 70, r = 62;
  const hourAng = (((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180);
  const minAng = (m * 6 - 90) * (Math.PI / 180);
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={`Đồng hồ kim chỉ ${h} giờ${m ? ` ${m} phút` : ''}`}>
      <circle cx={c} cy={c} r={r + 4} fill="#4F80FF" />
      <circle cx={c} cy={c} r={r} fill="#fff" />
      {Array.from({ length: 60 }, (_, k) => {
        const a = (k * 6 - 90) * (Math.PI / 180);
        const r1 = k % 5 === 0 ? r - 8 : r - 4;
        return <line key={k} x1={c + r1 * Math.cos(a)} y1={c + r1 * Math.sin(a)} x2={c + (r - 1) * Math.cos(a)} y2={c + (r - 1) * Math.sin(a)} stroke="#26334d" strokeWidth={k % 5 === 0 ? 2 : 0.8} />;
      })}
      {Array.from({ length: 12 }, (_, k) => {
        const n = k + 1;
        const a = (n * 30 - 90) * (Math.PI / 180);
        return <text key={n} x={c + (r - 18) * Math.cos(a)} y={c + (r - 18) * Math.sin(a) + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#26334d">{n}</text>;
      })}
      {/* kim ngắn (giờ) */}
      <line x1={c} y1={c} x2={c + 30 * Math.cos(hourAng)} y2={c + 30 * Math.sin(hourAng)} stroke="#f2667a" strokeWidth="6" strokeLinecap="round" />
      {/* kim dài (phút) */}
      <line x1={c} y1={c} x2={c + 48 * Math.cos(minAng)} y2={c + 48 * Math.sin(minAng)} stroke="#26334d" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={c} cy={c} r="5" fill="#26334d" />
    </svg>
  );
}
function DigitalClock({ h, m }) {
  return (
    <div className="fig-dclock" role="img" aria-label={`Đồng hồ điện tử chỉ ${pad2(h)}:${pad2(m)}`}>
      <span>{pad2(h)}:{pad2(m)}</span>
    </div>
  );
}
function Clock({ h, m, label }) {
  return (
    <figure className="fig fig-clocks">
      <div className="fig-clocks__item"><AnalogClock h={h} m={m} />{label && <span className="fig-clocks__label">{label}</span>}</div>
    </figure>
  );
}
function Clocks({ items }) {
  return (
    <figure className="fig fig-clocks">
      {items.map((it, i) => (
        <div key={i} className="fig-clocks__item">
          {it.digital ? <DigitalClock h={it.h} m={it.m} /> : <AnalogClock h={it.h} m={it.m} size={112} />}
          {it.label && <span className="fig-clocks__label">{it.label}</span>}
        </div>
      ))}
    </figure>
  );
}

/* ---------- Tờ lịch tháng ----------
 * { type: 'calendar', month: 1–12, days: 28–31, start: 0–6 (0 = thứ Hai … 6 = Chủ nhật),
 *   hide: [ngày bị che "?"], mark: [ngày được khoanh] }
 */
const WD_SHORT = ['Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'CN'];
function Calendar({ month, days, start = 0, hide = [], mark = [] }) {
  const cells = [...Array(start).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <figure className="fig fig-cal">
      <div className="fig-cal__sheet" role="table" aria-label={`Tờ lịch tháng ${month}`}>
        <div className="fig-cal__title">Tháng {month}</div>
        <div className="fig-cal__grid">
          {WD_SHORT.map((w, i) => (
            <span key={w} className={`fig-cal__head ${i === 6 ? 'is-sun' : ''}`} role="columnheader">{i < 6 ? <><small>Thứ</small>{w}</> : 'Chủ nhật'}</span>
          ))}
          {cells.map((d, i) => (
            <span
              key={i}
              role="cell"
              className={`fig-cal__day ${d == null ? 'is-empty' : ''} ${i % 7 === 6 ? 'is-sun' : ''} ${mark.includes(d) ? 'is-mark' : ''} ${hide.includes(d) ? 'is-hide' : ''}`}
            >
              {d == null ? '' : hide.includes(d) ? '?' : d}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

/* ---------- Chuỗi phép tính (sơ đồ mũi tên) ----------
 * { type: 'chain', start: 8, steps: [['+', 6], ['−', 5]], hide: [1, 2] }
 * Ô thứ k (0 = số bắt đầu) được tính lần lượt từ trái sang phải; ô có chỉ số trong `hide` hiện "?".
 */
const CHAIN_OPS = {
  '+': [(x, n) => x + n, 'cộng'], '−': [(x, n) => x - n, 'trừ'],
  '×': [(x, n) => x * n, 'nhân'], ':': [(x, n) => x / n, 'chia'],
};
function Chain({ start, steps = [], hide = [] }) {
  const vals = steps.reduce((acc, [op, n]) => [...acc, CHAIN_OPS[op][0](acc[acc.length - 1], n)], [start]);
  const label = `Sơ đồ: bắt đầu từ ${start}, ` + steps.map(([op, n]) => `${CHAIN_OPS[op][1]} ${n}`).join(', rồi ');
  return (
    <figure className="fig fig-chain" role="img" aria-label={label}>
      <div className="fig-chain__row">
        {vals.map((v, i) => (
          /* mỗi cụm "mũi tên + ô" xuống dòng cùng nhau trên màn hình hẹp */
          <span key={i} className="fig-chain__pair">
            {i > 0 && (
              <span className="fig-chain__step" aria-hidden="true">
                <span className="fig-chain__op">{steps[i - 1][0]} {steps[i - 1][1]}</span>
                <span className="fig-chain__arrow">→</span>
              </span>
            )}
            <span className={`fig-chain__node ${i === 0 ? 'is-start' : ''} ${hide.includes(i) ? 'is-hide' : ''}`} aria-hidden="true">
              {hide.includes(i) ? '?' : fmtNum(v)}
            </span>
          </span>
        ))}
      </div>
    </figure>
  );
}

/* ---------- Hình khối (vẽ SVG, không dùng emoji) ----------
 * { type: 'solids', items: [{ shape, color?, label?, name? }], caption? }
 *   shape: 'cylinder' | 'cylinderLying' | 'sphere' | 'cube' | 'box' | 'cone' | 'egg' | 'blank'
 *   'cone', 'egg' chỉ dùng làm hình "không phải khối trụ, khối cầu"; 'blank' = ô trống "?" (bài quy luật).
 *   label: A, B, …  name: tên đồ vật (vd. "Lon sữa").
 */
const SOLID_COLORS = { blue: '#7fb4ff', red: '#f2667a', green: '#52C99A', yellow: '#FFD25A', orange: '#FFB547', pink: '#F06BA8', purple: '#a58cf8' };
const SOLID_NAMES = { cylinder: 'khối trụ', cylinderLying: 'khối trụ (đặt nằm)', sphere: 'khối cầu', cube: 'khối lập phương', box: 'khối hộp chữ nhật', cone: 'hình khác', egg: 'hình khác', blank: 'ô trống' };
function SolidShape({ shape, color }) {
  const c = SOLID_COLORS[color] || SOLID_COLORS.blue;
  const st = { stroke: '#26334d', strokeWidth: 1.6, strokeLinejoin: 'round' };
  const light = { fill: '#fff', fillOpacity: 0.4 };
  const cylinder = (
    <g>
      <path d="M22 18 L22 62 A18 6 0 0 0 58 62 L58 18 Z" fill={c} {...st} />
      <ellipse cx="40" cy="18" rx="18" ry="6" fill={c} {...st} />
      <ellipse cx="40" cy="18" rx="18" ry="6" {...light} />
    </g>
  );
  switch (shape) {
    case 'cylinder': return cylinder;
    case 'cylinderLying': return <g transform="rotate(90 40 40)">{cylinder}</g>;
    case 'sphere':
      return (
        <g>
          <circle cx="40" cy="42" r="24" fill={c} {...st} />
          <circle cx="32" cy="34" r="7" fill="#fff" fillOpacity="0.55" />
        </g>
      );
    case 'cube':
      return (
        <g>
          <rect x="20" y="32" width="30" height="30" fill={c} {...st} />
          <path d="M20 32 L30 22 L60 22 L50 32 Z" fill={c} {...st} /><path d="M20 32 L30 22 L60 22 L50 32 Z" {...light} />
          <path d="M50 32 L60 22 L60 52 L50 62 Z" fill={c} {...st} /><path d="M50 32 L60 22 L60 52 L50 62 Z" fill="#26334d" fillOpacity="0.15" />
        </g>
      );
    case 'box':
      return (
        <g>
          <rect x="10" y="38" width="48" height="26" fill={c} {...st} />
          <path d="M10 38 L20 28 L70 28 L58 38 Z" fill={c} {...st} /><path d="M10 38 L20 28 L70 28 L58 38 Z" {...light} />
          <path d="M58 38 L70 28 L70 54 L58 64 Z" fill={c} {...st} /><path d="M58 38 L70 28 L70 54 L58 64 Z" fill="#26334d" fillOpacity="0.15" />
        </g>
      );
    case 'cone':
      return (
        <g>
          <path d="M20 62 L40 14 L60 62 A20 6 0 0 1 20 62 Z" fill={c} {...st} />
        </g>
      );
    case 'egg':
      return <ellipse cx="40" cy="42" rx="32" ry="17" fill={c} {...st} />;
    default: // blank
      return (
        <g>
          <rect x="16" y="16" width="48" height="48" rx="10" fill="#fff8ec" stroke="#FFB547" strokeWidth="2" strokeDasharray="5 4" />
          <text x="40" y="49" textAnchor="middle" fontSize="24" fontWeight="800" fill="#f29d1f">?</text>
        </g>
      );
  }
}
function Solids({ items = [], caption }) {
  // Dãy quy luật (có ô trống): đánh số thứ tự để đọc đúng chiều khi xuống dòng trên màn hình hẹp
  const isPattern = items.some((it) => it.shape === 'blank');
  const size = items.length > 6 ? 48 : 64;
  return (
    <figure className={`fig fig-solids ${isPattern ? 'is-pattern' : ''}`}>
      <div className="fig-solids__row">
        {items.map((it, i) => (
          <div key={i} className="fig-solids__item">
            <svg viewBox="0 0 80 80" width={size} height={size} role="img" aria-label={`${isPattern ? `Vị trí ${i + 1}: ` : ''}${it.label ? `Hình ${it.label}: ` : ''}${it.name || SOLID_NAMES[it.shape] || ''}`}>
              <SolidShape shape={it.shape} color={it.color} />
            </svg>
            {isPattern && <span className="fig-solids__pos">{i + 1}</span>}
            {it.label && <span className="fig-solids__label">{it.label}</span>}
            {it.name && <span className="fig-solids__name">{it.name}</span>}
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Tháp hộp khối trụ ----------
 * { type: 'canStack', rows: 3 } – hàng dưới cùng `rows` hộp, mỗi hàng trên ít hơn 1 hộp, trên cùng 1 hộp.
 */
function CanStack({ rows, color = 'orange', caption }) {
  const w = 36, h = 40, pad = 4;
  const W = rows * w + pad * 2, H = rows * h + pad * 2;
  const c = SOLID_COLORS[color] || SOLID_COLORS.orange;
  const cans = [];
  for (let r = 0; r < rows; r++) { // r = 0: hàng dưới cùng
    const n = rows - r;
    const x0 = pad + (r * w) / 2;
    for (let k = 0; k < n; k++) cans.push([x0 + k * w, H - pad - (r + 1) * h]);
  }
  return (
    <figure className="fig fig-stack">
      <svg viewBox={`0 0 ${W} ${H}`} width={Math.min(W, 300)} role="img" aria-label={`Tháp ${rows} hàng hộp khối trụ`}>
        {cans.map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x + 2} ${y + 6} L${x + 2} ${y + h - 4} A${w / 2 - 2} 4 0 0 0 ${x + w - 2} ${y + h - 4} L${x + w - 2} ${y + 6} Z`} fill={c} stroke="#26334d" strokeWidth="1.4" />
            <ellipse cx={x + w / 2} cy={y + 6} rx={w / 2 - 2} ry="4" fill="#fff4dc" stroke="#26334d" strokeWidth="1.4" />
          </g>
        ))}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Mô hình trăm – chục – đơn vị ----------
 * { type: 'blocks', hundreds, tens, ones, caption? } – tấm 100 ô vuông, thanh 10 ô, khối 1 ô (SVG).
 * Mỗi nhóm (trăm / chục / đơn vị) xuống dòng như một khối, đọc từ trái sang phải: trăm → chục → đơn vị.
 */
function Hundred() {
  return (
    <svg viewBox="0 0 52 52" width="44" height="44" aria-hidden="true">
      <rect x="1" y="1" width="50" height="50" fill="#dfe8ff" stroke="#3a5fd6" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <line x1={1 + (i + 1) * 5} y1="1" x2={1 + (i + 1) * 5} y2="51" stroke="#7d97e8" strokeWidth="0.7" />
          <line x1="1" y1={1 + (i + 1) * 5} x2="51" y2={1 + (i + 1) * 5} stroke="#7d97e8" strokeWidth="0.7" />
        </g>
      ))}
    </svg>
  );
}
function Ten() {
  return (
    <svg viewBox="0 0 8 52" width="7" height="44" aria-hidden="true">
      <rect x="1" y="1" width="6" height="50" fill="#d6f3f6" stroke="#1aa3b0" strokeWidth="1.4" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1="1" y1={1 + (i + 1) * 5} x2="7" y2={1 + (i + 1) * 5} stroke="#1aa3b0" strokeWidth="0.7" />)}
    </svg>
  );
}
function One() {
  return (
    <svg viewBox="0 0 8 8" width="7" height="7" aria-hidden="true">
      <rect x="1" y="1" width="6" height="6" fill="#fff0c7" stroke="#e0a100" strokeWidth="1.2" />
    </svg>
  );
}
/* So sánh: { type: 'blocks', items: [{ hundreds, tens, ones }, { … }], sign: '<' | '>' | '=' } – hai mô hình cạnh nhau */
function BlocksCompare({ items, sign, result }) {
  const NAME = { '<': 'bé hơn', '>': 'lớn hơn', '=': 'bằng', '+': 'cộng', '−': 'trừ' };
  return (
    <figure className="fig fig-blocks is-compare">
      <div className="fig-blocks__cmp">
        {items.map((it, i) => (
          <Fragment key={i}>
            {i > 0 && sign && <span className="fig-blocks__sign" aria-label={NAME[sign]}>{sign}</span>}
            <div className="fig-blocks__box">
              <BlocksRow hundreds={it.hundreds} tens={it.tens} ones={it.ones} />
              <span className="fig-blocks__num">{fmtNum((it.hundreds || 0) * 100 + (it.tens || 0) * 10 + (it.ones || 0))}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {result != null && <figcaption className="fig-blocks__result">{items.map((it) => fmtNum((it.hundreds || 0) * 100 + (it.tens || 0) * 10 + (it.ones || 0))).join(` ${sign} `)} = {fmtNum(result)}</figcaption>}
    </figure>
  );
}
/** Phần vẽ tấm trăm – thanh chục – khối đơn vị (dùng chung cho hình đơn và hình so sánh, không bọc <figure>). */
function BlocksRow({ hundreds = 0, tens = 0, ones = 0 }) {
  const value = hundreds * 100 + tens * 10 + ones;
  const group = (n, C, cls, name) => n > 0 && (
    <div className={`fig-blocks__group ${cls}`} aria-label={`${n} ${name}`}>
      {Array.from({ length: n }, (_, i) => <C key={i} />)}
    </div>
  );
  return (
    <div className="fig-blocks__row" role="img" aria-label={`${hundreds} trăm, ${tens} chục, ${ones} đơn vị`}>
      {group(hundreds, Hundred, 'is-h', 'trăm')}
      {group(tens, Ten, 'is-t', 'chục')}
      {group(ones, One, 'is-o', 'đơn vị')}
      {!value && <span className="fig-blocks__zero">0</span>}
    </div>
  );
}
function Blocks({ hundreds = 0, tens = 0, ones = 0, caption, items, sign, result }) {
  if (items) return <BlocksCompare items={items} sign={sign} result={result} />;
  return (
    <figure className="fig fig-blocks">
      <BlocksRow hundreds={hundreds} tens={tens} ones={ones} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Tiền Việt Nam (minh hoạ đơn giản, không sao chép mẫu tờ tiền thật) ----------
 * { type: 'money', notes: [100, 200, 500, 1000], labels?: ['A', 'B', …], counts?, total?, caption? }
 * Mỗi tờ là hình chữ nhật ghi mệnh giá và chữ "đồng"; màu khác nhau theo mệnh giá (SGK tr.71).
 */
const NOTE_COLORS = { 100: ['#e2f2dc', '#5c9a4a'], 200: ['#f6dcc8', '#a8582c'], 500: ['#fbd9e6', '#c23c74'], 1000: ['#ecebc9', '#7b7a2a'] };
function Money({ notes = [], labels = [], caption }) {
  return (
    <figure className="fig fig-money">
      <div className="fig-money__row">
        {notes.map((v, i) => {
          const [bg, fg] = NOTE_COLORS[v] || ['#eee', '#555'];
          return (
            <div key={i} className="fig-money__item">
              <svg viewBox="0 0 120 60" width="104" height="52" role="img" aria-label={`Tờ tiền ${fmtNum(v)} đồng`}>
                <rect x="1.5" y="1.5" width="117" height="57" rx="6" fill={bg} stroke={fg} strokeWidth="2.5" />
                <rect x="7" y="7" width="106" height="46" rx="4" fill="none" stroke={fg} strokeWidth="1" strokeDasharray="3 3" />
                <text x="60" y="30" textAnchor="middle" fontSize="22" fontWeight="800" fill={fg}>{fmtNum(v)}</text>
                <text x="60" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill={fg}>đồng</text>
              </svg>
              {labels[i] && <span className="fig-money__label">{labels[i]}</span>}
            </div>
          );
        })}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Biểu đồ tranh (SGK tr.102 – 105) ----------
 * { type: 'pictograph', title, dir: 'col' | 'row', icon, unit?: 1 | 10, legend?, items: [{ label, count, color, icon? }] }
 *   dir 'col': mỗi loại một cột, hình xếp từ dưới lên, tên loại ở chân cột (như SGK tr.102, 103, 104, 105 bài 2);
 *   dir 'row': mỗi loại một hàng, tên loại ở đầu hàng (như SGK tr.103 bài 2, tr.105 bài 3).
 *   icon: circle | square | triangle | rect | car | flower | bundle – hình vẽ đơn giản, mỗi hình là 1 (hoặc `unit`) đơn vị.
 */
const PICTO_COLORS = { red: '#f2667a', yellow: '#FFC93C', blue: '#5b9cf5', green: '#3fb97a', orange: '#FF9F43', pink: '#F06BA8', teal: '#2bb3b1', brown: '#b07a4f', purple: '#a58cf8' };
function PictoIcon({ icon, color }) {
  const c = PICTO_COLORS[color] || color || PICTO_COLORS.green;
  const st = { stroke: '#26334d', strokeWidth: 1.2 };
  const body = {
    circle: <circle cx="12" cy="12" r="9.5" fill={c} {...st} />,
    square: <rect x="3" y="3" width="18" height="18" rx="1.5" fill={c} {...st} />,
    triangle: <polygon points="12,2.5 22,21 2,21" fill={c} {...st} strokeLinejoin="round" />,
    rect: <rect x="1" y="6" width="22" height="12" rx="1.5" fill={c} {...st} />,
    car: (
      <g>
        <path d="M2 16 L2 12 Q3 9 6 9 L8 5.5 Q9 4.5 11 4.5 L16 4.5 Q18 4.5 19 6 L21 9 Q23 10 23 12 L23 16 Z" fill={c} {...st} strokeLinejoin="round" />
        <rect x="9.5" y="6" width="6" height="3" rx="0.6" fill="#e8f3ff" />
        <circle cx="7" cy="17" r="3" fill="#26334d" /><circle cx="18" cy="17" r="3" fill="#26334d" />
      </g>
    ),
    flower: (
      <g>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="12" cy="6.5" rx="3.6" ry="5" fill={c} {...st} transform={`rotate(${a} 12 12)`} />)}
        <circle cx="12" cy="12" r="3.4" fill="#ffe08a" {...st} />
      </g>
    ),
    bag: (
      <g>
        <path d="M9 4 Q12 6.5 15 4 L14 7.5 Q20 10 20 16 Q20 22 12 22 Q4 22 4 16 Q4 10 10 7.5 Z" fill={c} {...st} strokeLinejoin="round" />
        <path d="M9.5 7.6 Q12 9 14.5 7.6" fill="none" stroke="#26334d" strokeWidth="1" />
      </g>
    ),
    dot: <circle cx="12" cy="12" r="6.5" fill={c} {...st} />,
    bundle: (
      <g transform="rotate(-35 12 12)">
        {[6, 9, 12, 15, 18].map((x) => <rect key={x} x={x - 1.2} y="1.5" width="2.4" height="21" rx="1" fill="#FFD25A" stroke="#b8860b" strokeWidth="0.8" />)}
        <rect x="4" y="10" width="16" height="4" rx="1" fill="#d6264f" />
      </g>
    ),
  }[icon];
  return <svg viewBox="0 0 24 24" className="fig-picto__icon" aria-hidden="true">{body}</svg>;
}
function Pictograph({ title, dir = 'col', icon = 'circle', unit = 1, legend, items = [] }) {
  const max = Math.max(...items.map((it) => it.count + (it.ones || 0)));
  const desc = items.map((it) => `${it.label}: ${it.count} hình${it.ones ? ` và ${it.ones} chấm` : ''}`).join('; ');
  const icons = (it) => [
    ...Array.from({ length: it.count }, (_, k) => <PictoIcon key={k} icon={it.icon || icon} color={it.color} />),
    ...Array.from({ length: it.ones || 0 }, (_, k) => <PictoIcon key={`o${k}`} icon="dot" color={it.onesColor || 'blue'} />),
  ];
  if (dir === 'mixed') {
    // Thu thập: các hình xếp xen kẽ (lần lượt mỗi loại một hình) – học sinh tự phân loại, kiểm đếm
    const seq = [];
    const left = items.map((it) => it.count);
    while (left.some((n) => n > 0)) items.forEach((it, i) => { if (left[i] > 0) { seq.push(it); left[i]--; } });
    return (
      <figure className="fig fig-picto is-mixed" aria-label={`${title || 'Các hình'}: ${desc}`}>
        {title && <div className="fig-picto__title">{title}</div>}
        <div className="fig-picto__mix">{seq.map((it, k) => <PictoIcon key={k} icon={it.icon || icon} color={it.color} />)}</div>
        {legend && <figcaption>{legend}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className={`fig fig-picto is-${dir}`} aria-label={`Biểu đồ tranh ${title || ''}. ${desc}`}>
      {title && <div className="fig-picto__title">{title}</div>}
      {dir === 'col' ? (
        <div className="fig-picto__cols" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
          {items.map((it, i) => (
            <div key={i} className="fig-picto__col">
              <div className="fig-picto__stack" style={{ minHeight: `${max * 1.65}rem` }}>
                {icons(it)}
              </div>
              <div className="fig-picto__label">{it.label}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="fig-picto__rows">
          {items.map((it, i) => (
            <div key={i} className="fig-picto__row">
              <div className="fig-picto__label">{it.label}</div>
              <div className="fig-picto__line" style={{ gridTemplateColumns: `repeat(${max}, minmax(0, 1.6rem))` }}>
                {icons(it)}
              </div>
            </div>
          ))}
        </div>
      )}
      {legend && <figcaption>{legend}</figcaption>}
    </figure>
  );
}

/* ---------- Xúc xắc (SGK tr.107): { type: 'dice', faces: [1, 2, 3, 4, 5, 6] } ---------- */
const PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
function Dice({ faces = [1, 2, 3, 4, 5, 6], caption }) {
  return (
    <figure className="fig fig-dice">
      <div className="fig-dice__row">
        {faces.map((n) => (
          <svg key={n} viewBox="0 0 40 40" className="fig-dice__face" role="img" aria-label={`Mặt ${n} chấm`}>
            <rect x="2" y="2" width="36" height="36" rx="7" fill="#FFE27A" stroke="#26334d" strokeWidth="2" />
            {PIPS[n].map(([px, py], k) => <circle key={k} cx={px * 10} cy={py * 10} r="3.6" fill="#d6264f" />)}
          </svg>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---------- Hộp bóng (SGK tr.106): { type: 'ballBox', boxes: [{ label, balls: ['xanh', 'đỏ', …] }], claim? } ---------- */
const BALL_COLORS = { xanh: '#3fb97a', đỏ: '#f2667a', vàng: '#FFC93C' };
function BallBox({ boxes = [], caption }) {
  return (
    <figure className="fig fig-ballbox">
      <div className="fig-ballbox__row">
        {boxes.map((b, i) => (
          <div key={i} className="fig-ballbox__item">
            <svg viewBox="0 0 110 70" className="fig-ballbox__svg" role="img" aria-label={`Hộp của ${b.label}: ${b.balls.join(', ')}`}>
              <rect x="4" y="10" width="102" height="56" rx="6" fill="#eaf4ff" fillOpacity="0.7" stroke="#7fa7d6" strokeWidth="2" />
              <ellipse cx="55" cy="14" rx="16" ry="5" fill="#fff" stroke="#7fa7d6" strokeWidth="1.5" />
              {b.balls.map((c, k) => <circle key={k} cx={55 + (k - (b.balls.length - 1) / 2) * 21} cy="51" r="9.5" fill={BALL_COLORS[c] || '#ccc'} stroke="#26334d" strokeWidth="1.2" />)}
            </svg>
            <span className="fig-ballbox__label">{b.label}</span>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const MAP = {
  pictograph: Pictograph,
  dice: Dice,
  ballBox: BallBox,
  money: Money,
  blocks: Blocks,
  solids: Solids, canStack: CanStack,
  chain: Chain, equalGroups: EqualGroups,
  clock: Clock, clocks: Clocks, calendar: Calendar,
  geo: Geo, ruler: Ruler,
  regroup: Regroup, balance: Balance, dial: Dial, bathScale: BathScale, liters: Liters,
  tenFrame: TenFrame, factTable: FactTable, summary: Summary,
  tens: Tens, numberLine: NumberLine, parts: Parts, column: Column, compare: Compare, math: MathLines,
  split: Split, groups: Groups, cards: Cards, bars: Bars, table: Table, solution: Solution,
  emoji: ({ text }) => <figure className="fig fig-emoji" aria-hidden="true">{text}</figure>,
};

export default function LessonFigure({ figure }) {
  if (!figure) return null;
  const C = MAP[figure.type];
  if (!C) return null;
  return <C {...figure} />;
}
