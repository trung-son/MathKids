import { useEffect, useMemo, useState } from 'react';
import { createRng } from '../logic/common.js';
import { MARKET_ROUNDS, NOTES, marketRound, noteSum, fmtMoney, starsByMistakes } from '../logic/games.js';
import { ChoiceGrid, Feedback, useLater } from '../kit.jsx';

/**
 * SIÊU THỊ TOÁN HỌC – tờ tiền 100, 200, 500, 1 000 đồng (đúng các tờ tiền trong SGK Toán 2; hình vẽ cách điệu, KHÔNG
 * mô phỏng tiền thật). Màn 1: trả đúng giá. Màn 2: tính tổng hai món rồi trả. Màn 3: đưa 1 000 đồng, tính và nhận tiền thừa.
 */
const NOTE_COLOR = { 100: 'note--100', 200: 'note--200', 500: 'note--500', 1000: 'note--1000' };

function Note({ value, onClick, disabled, small }) {
  return (
    <button type="button" className={`note ${NOTE_COLOR[value]} ${small ? 'note--small' : ''}`} onClick={onClick} disabled={disabled} aria-label={`Tờ ${fmtMoney(value)}`}>
      <span className="note__value">{value.toLocaleString('vi-VN').replace(/\./g, ' ')}</span>
      <span className="note__unit">đồng</span>
    </button>
  );
}

export default function MarketGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 17), [level.id]);
  const [round, setRound] = useState(0);
  const [r, setR] = useState(() => marketRound(rng, level.type));
  const [step, setStep] = useState(level.type === 'pay' ? 'pay' : 'think'); // think: tính tổng / tiền thừa trước
  const [tray, setTray] = useState([]);
  const [picked, setPicked] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const later = useLater();
  const sum = noteSum(tray);

  useEffect(() => { onHud({ progress: `🛍️ Khách ${Math.min(round + 1, MARKET_ROUNDS)}/${MARKET_ROUNDS}`, score: Math.max(0, round * 20 - mistakes * 5), extra: mistakes ? `✗ ${mistakes}` : null }); }, [round, mistakes, onHud]);

  const wrong = (msg) => { setMistakes((m) => m + 1); sound('wrong'); setFb('wrong'); later(() => setFb(null), 1200); return msg; };
  const nextRound = () => {
    const n = round + 1;
    if (n >= MARKET_ROUNDS) {
      onFinish({ stars: starsByMistakes(mistakes), score: Math.max(0, MARKET_ROUNDS * 20 - mistakes * 5), correct: MARKET_ROUNDS, total: MARKET_ROUNDS + mistakes, completed: true, message: 'Siêu thị cảm ơn em đã tính tiền thật giỏi! 🛒' });
      return;
    }
    setRound(n); setR(marketRound(rng, level.type)); setTray([]); setPicked(null); setStep(level.type === 'pay' ? 'pay' : 'think'); setFb(null); setBusy(false);
  };

  const think = (c) => {
    if (busy || paused) return;
    setPicked(c);
    if (c === r.target && level.type === 'change') { sound('correct'); setFb('right'); setBusy(true); later(() => { setFb(null); setBusy(false); setStep('pay'); }, 800); }
    else if (c === r.total && level.type === 'total') { sound('correct'); setFb('right'); setBusy(true); later(() => { setFb(null); setBusy(false); setStep('pay'); }, 800); }
    else { wrong(); later(() => setPicked(null), 1000); }
  };
  const pay = () => {
    if (busy || paused) return;
    if (sum === r.target) { sound('win'); setFb('right'); setBusy(true); later(nextRound, 1100); }
    else wrong();
  };
  const addNote = (v) => { if (!busy && !paused && sum + v <= 2000) { sound('pop'); setTray((t) => [...t, v]); } };
  const removeNote = (i) => { if (!busy && !paused) setTray((t) => t.filter((_, k) => k !== i)); };

  const isChange = level.type === 'change';
  return (
    <div className="market">
      <div className="market__shelf">
        {r.items.map((it) => (
          <div key={it.id} className="product">
            <span className="product__icon" aria-hidden="true">{it.icon}</span>
            <span className="product__name">{it.name}</span>
            <span className="product__price">{fmtMoney(it.price)}</span>
          </div>
        ))}
        <div className="market__cashier" aria-hidden="true">🧑‍💼</div>
      </div>

      {step === 'think' && (
        <div className="market__think">
          <p className="game-question__text game-question__text--sm">
            {isChange ? `Em mua hết ${fmtMoney(r.total)} và đưa cô bán hàng tờ ${fmtMoney(1000)}. Cô trả lại em bao nhiêu tiền?` : 'Hai món này hết tất cả bao nhiêu tiền?'}
          </p>
          <ChoiceGrid choices={r.choices} picked={picked} answer={picked != null ? (isChange ? r.target : r.total) : null} onPick={think} disabled={busy || paused} render={fmtMoney} label="Chọn số tiền" columns={3} />
        </div>
      )}

      {step === 'pay' && (
        <div className="market__pay">
          <p className="game-question__text game-question__text--sm">
            {isChange ? <>Em là cô bán hàng: lấy đúng <strong>{fmtMoney(r.target)}</strong> tiền thừa trả khách.</> : <>Lấy tiền trả đúng <strong>{fmtMoney(r.target)}</strong>.</>}
          </p>
          <div className="wallet" role="group" aria-label="Các tờ tiền – bấm để đặt vào khay">
            {NOTES.map((v) => <Note key={v} value={v} onClick={() => addNote(v)} disabled={busy || paused} />)}
          </div>
          <div className="tray" aria-label={`Khay tiền: ${fmtMoney(sum)}`}>
            <span className="tray__label">Khay: <strong>{fmtMoney(sum)}</strong></span>
            <div className="tray__notes">
              {tray.length ? tray.map((v, i) => <Note key={`${v}-${i}`} value={v} small onClick={() => removeNote(i)} disabled={busy || paused} />) : <span className="muted small">Chưa có tờ tiền nào – bấm vào tờ tiền ở trên.</span>}
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn--ghost" onClick={() => setTray([])} disabled={busy || paused || !tray.length}>Lấy lại hết</button>
            <button type="button" className="btn btn--brand" onClick={pay} disabled={busy || paused || !tray.length}>💵 {isChange ? 'Trả tiền thừa' : 'Trả tiền'}</button>
          </div>
        </div>
      )}
      <Feedback state={fb} right={step === 'pay' && fb === 'right' ? 'Đúng số tiền rồi! Cảm ơn em! 🛍️' : 'Đúng rồi! 🎉'} wrong={step === 'pay' ? `Chưa đúng: khay đang có ${fmtMoney(sum)}. Em kiểm tra lại nhé!` : 'Chưa đúng, em tính lại nhé! 💪'} />
    </div>
  );
}
