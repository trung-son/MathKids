import { BLANK, EXERCISE_TYPE_MAP } from '../../data/sample/exerciseTypes.js';
import { formatNumber } from '../../utils/text.js';

/* Ô nhập số dùng chung */
function NumberInput({ value, onChange, disabled, label, wide }) {
  return (
    <input
      className={`num-input ${wide ? 'num-input--wide' : ''}`}
      inputMode="numeric"
      autoComplete="off"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value.replace(/[^\d\s]/g, '').slice(0, 7))}
      disabled={disabled}
      aria-label={label}
    />
  );
}

function Tokens({ tokens, renderBlank }) {
  return (
    <div className="expr" aria-label="Biểu thức">
      {tokens.map((t, i) => (t === BLANK ? <span key={i}>{renderBlank()}</span> : <span key={i} className="expr__tok">{t}</span>))}
    </div>
  );
}

/* ---------- Trắc nghiệm ---------- */
function Mcq({ q, value, onChange, locked }) {
  return (
    <div className="options" role="radiogroup" aria-label="Các lựa chọn">
      {q.options.map((opt, i) => {
        const selected = value === opt;
        let state = '';
        if (locked && opt === q.answer) state = 'is-correct';
        else if (locked && selected) state = 'is-wrong';
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`option ${selected ? 'is-selected' : ''} ${state}`}
            onClick={() => !locked && onChange(opt)}
            disabled={locked}
          >
            <span className="option__key">{String.fromCharCode(65 + i)}</span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Điền số ---------- */
function Fill({ q, value, onChange, locked }) {
  return <Tokens tokens={q.tokens} renderBlank={() => <NumberInput value={value} onChange={onChange} disabled={locked} label="Số cần điền" />} />;
}

/* ---------- Điền phép tính / dấu ---------- */
function Operator({ q, value, onChange, locked }) {
  return (
    <>
      <Tokens tokens={q.tokens} renderBlank={() => <span className={`op-slot ${value ? 'is-filled' : ''}`}>{value || '?'}</span>} />
      <div className="op-choices" role="radiogroup" aria-label="Chọn dấu">
        {q.options.map((op) => (
          <button
            key={op}
            type="button"
            role="radio"
            aria-checked={value === op}
            className={`op-btn ${value === op ? 'is-selected' : ''}`}
            onClick={() => !locked && onChange(op)}
            disabled={locked}
          >
            {op}
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- Nối đáp án ---------- */
// Viền + vạch màu của ô đã nối: token --pair-1…5 (tokens.css) theo từng giao diện – sáng dùng tông đậm (≥ 3.49:1 trên
// nền nút ở mọi trạng thái), tối giữ màu cũ (đã đạt). Màu cũ ở giao diện sáng: cam 2.04, xanh lá 2.33, hồng 2.85:1.
const PAIR_COLORS = [1, 2, 3, 4, 5].map((n) => `var(--pair-${n})`);
// Nhãn số đã nối (chữ 15 px): cùng tông với màu cặp, đạt ≥ 4.5:1 ở cả hai giao diện
// (chữ trắng trên màu cặp cũ chỉ 2.04–3.77:1).
const PAIR_TAGS = [
  { background: '#2F63E0', color: '#FFFFFF' }, // xanh dương đậm (như nút chính): 5.27:1
  { background: '#FF9F43', color: '#4A3200' }, // cam giữ nguyên, chữ nâu đậm (như nút cam): 5.89:1
  { background: '#1F6E50', color: '#FFFFFF' }, // xanh lá đậm: 6.17:1
  { background: '#BC3A76', color: '#FFFFFF' }, // hồng đậm: 5.24:1
  { background: '#6A4FD1', color: '#FFFFFF' }, // tím đậm: 5.75:1
];
function Match({ q, value = {}, onChange, locked, active, setActive }) {
  const pairedLeftOf = (right) => Object.keys(value).find((k) => value[k] === right);
  const choose = (right) => {
    if (locked || active == null) return;
    const next = { ...value };
    const prevLeft = pairedLeftOf(right);
    if (prevLeft != null) delete next[prevLeft];
    next[active] = right;
    onChange(next);
    setActive(null);
  };
  return (
    <div className="match">
      <p className="small muted" style={{ gridColumn: '1 / -1', margin: 0 }}>
        Bấm một ô bên trái, rồi bấm kết quả bên phải để nối.
      </p>
      <div className="match__col">
        {q.items.map((it, i) => {
          const paired = value[i] != null;
          const wrong = locked && value[i] !== it.right;
          return (
            <button
              key={i}
              type="button"
              className={`match__item ${active === i ? 'is-active' : ''} ${locked ? (wrong ? 'is-wrong' : 'is-correct') : ''}`}
              style={paired ? { borderColor: PAIR_COLORS[i], boxShadow: `inset 6px 0 0 ${PAIR_COLORS[i]}` } : undefined}
              onClick={() => !locked && setActive(active === i ? null : i)}
              disabled={locked}
              aria-pressed={active === i}
            >
              {it.left}
              {paired && <span className="match__tag" style={PAIR_TAGS[i]}>{value[i]}</span>}
            </button>
          );
        })}
      </div>
      <div className="match__col">
        {q.rightOptions.map((r) => {
          const left = pairedLeftOf(r);
          return (
            <button
              key={r}
              type="button"
              className={`match__item match__item--right ${active != null ? 'is-target' : ''}`}
              style={left != null ? { borderColor: PAIR_COLORS[left], boxShadow: `inset -6px 0 0 ${PAIR_COLORS[left]}` } : undefined}
              onClick={() => choose(r)}
              disabled={locked || active == null}
            >
              {r}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Sắp xếp số ---------- */
function Order({ q, value = [], onChange, locked }) {
  const used = new Set(value);
  return (
    <div className="order">
      <div className="order__slots" aria-label="Thứ tự em chọn">
        {q.numbers.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`order__slot ${value[i] ? 'is-filled' : ''}`}
            onClick={() => !locked && value[i] && onChange(value.filter((_, j) => j !== i))}
            disabled={locked || !value[i]}
            aria-label={value[i] ? `Vị trí ${i + 1}: ${value[i]} – bấm để bỏ` : `Vị trí ${i + 1} trống`}
          >
            {value[i] || ''}
          </button>
        ))}
      </div>
      <div className="order__pool">
        {q.numbers.map((n) => (
          <button key={n} type="button" className="num-tile" onClick={() => !locked && onChange([...value, n])} disabled={locked || used.has(n)}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Đặt tính và tính ---------- */
function Column({ q, value, onChange, locked }) {
  return (
    <div className="column-calc" aria-label={`Đặt tính: ${q.a} ${q.op} ${q.b}`}>
      <div className="column-calc__op">{q.op}</div>
      <div className="column-calc__nums">
        <div>{formatNumber(q.a)}</div>
        <div>{formatNumber(q.b)}</div>
        <div className="column-calc__line" />
        <NumberInput value={value} onChange={onChange} disabled={locked} label="Kết quả" wide />
      </div>
    </div>
  );
}

/* ---------- Toán có lời văn ---------- */
function Word({ q, value, onChange, locked }) {
  return (
    <div className="word">
      <div className="word__answer">
        <span>Đáp số:</span>
        <NumberInput value={value} onChange={onChange} disabled={locked} label="Đáp số" wide />
        {q.unit && <span>{q.unit}</span>}
      </div>
    </div>
  );
}

const RENDERERS = { mcq: Mcq, fill: Fill, operator: Operator, match: Match, order: Order, column: Column, word: Word };

/**
 * Hiển thị một câu hỏi.
 * `locked` = đã chấm, không cho sửa.
 */
export default function QuestionView({ question, value, onChange, locked, matchActive, setMatchActive }) {
  const R = RENDERERS[question.type];
  const type = EXERCISE_TYPE_MAP[question.type];
  return (
    <div className="question">
      <div className="question__type">
        <span aria-hidden="true">{type?.icon}</span> {type?.label}
      </div>
      <p className="question__prompt">{question.prompt}</p>
      {question.visual && <div className="question__visual" aria-hidden="true">{question.visual}</div>}
      {R ? (
        <R q={question} value={value} onChange={onChange} locked={locked} active={matchActive} setActive={setMatchActive} />
      ) : (
        <p className="muted">Dạng câu hỏi chưa được hỗ trợ.</p>
      )}
    </div>
  );
}
