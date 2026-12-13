/**
 * ÂM THANH TRÒ CHƠI (tuỳ chọn, mặc định TẮT) – tạo bằng Web Audio, không cần tệp âm thanh.
 * Lựa chọn bật/tắt lưu trên máy: mathkids:sound ('on' | 'off').
 */
const KEY = 'mathkids:sound';
let ctx = null;

export function soundEnabled() {
  try { return globalThis.localStorage?.getItem(KEY) === 'on'; } catch { return false; }
}
export function setSoundEnabled(on) {
  try { globalThis.localStorage?.setItem(KEY, on ? 'on' : 'off'); } catch { /* bỏ qua */ }
}

const TUNES = {
  correct: [[660, 0.09], [880, 0.14]],
  wrong: [[260, 0.12], [196, 0.2]],
  win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.28]],
  pop: [[900, 0.06]],
  step: [[440, 0.05]],
  tick: [[740, 0.05]],
  lose: [[392, 0.15], [330, 0.15], [262, 0.3]],
};

export function playSound(name) {
  if (!soundEnabled()) return;
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime;
    for (const [freq, dur] of TUNES[name] || []) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = name === 'wrong' || name === 'lose' ? 'triangle' : 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur * 0.9;
    }
  } catch { /* trình duyệt chặn âm thanh: bỏ qua */ }
}
