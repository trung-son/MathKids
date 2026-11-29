/** Bộ sinh số ngẫu nhiên có seed (mulberry32) – để một lượt luyện tập ổn định khi render lại. */
export function createRng(seed = Date.now()) {
  let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const randInt = (rng, min, max) => Math.floor(rng() * (max - min + 1)) + min;
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Lấy n phần tử khác nhau, sinh bởi hàm `make`, so sánh theo `key`. */
export function uniqueSample(rng, n, make, key = (x) => String(x), maxTries = 200) {
  const seen = new Set();
  const out = [];
  let tries = 0;
  while (out.length < n && tries < maxTries) {
    tries++;
    const v = make(rng);
    const k = key(v);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(v);
    }
  }
  return out;
}
