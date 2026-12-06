/**
 * Mở PDF SGK bằng pdf.js, tự cung cấp dữ liệu theo từng phạm vi byte (API công khai `PDFDataRangeTransport`).
 *
 * VÌ SAO CẦN
 * File SGK là PDF dạng ảnh (mỗi trang là một ảnh khoảng 130 KB), không linearize. Cây trang là cây PHẲNG: 142 trang
 * nằm trực tiếp dưới /Pages, và đối tượng của mỗi trang nằm ngay sau ảnh của trang đó, tức là rải đều khắp file.
 * Khi mở tài liệu, pdf.js luôn kiểm tra trang cuối (`checkLastPage`) bằng cách đọc LẦN LƯỢT cả 142 đối tượng trang.
 * Với cách tải mặc định, mỗi lần đọc chờ một request nối tiếp và kéo theo cả khối 256 KB quanh nó, nên gần như toàn
 * bộ file (~20 MB, 73–77 request nối tiếp) bị tải về trước khi hiện được trang đầu tiên.
 *
 * CÁCH LÀM
 *  1. Tải 16 KB đầu file (biết kích thước file; có /Catalog và /Pages) và 32 KB cuối file (bảng xref, trailer).
 *  2. Đọc bảng xref để biết vị trí 142 đối tượng trang, rồi tải SẴN và SONG SONG các khối 4 KB chứa chúng.
 *  3. pdf.js hỏi phạm vi nào thì đưa đúng byte gốc của phạm vi đó (lấy từ phần đã tải sẵn, thiếu thì tải thêm).
 *     Ảnh của trang nào chỉ được tải khi cần vẽ trang đó.
 * File PDF giữ nguyên, không đổi byte nào. pdf.js vẫn tự đọc và vẽ như trước, nên chất lượng, thứ tự trang và zoom
 * không đổi.
 *
 * AN TOÀN
 * - Mọi phản hồi phải là 206, có Content-Range và độ dài khớp đúng phạm vi đã xin.
 * - Trả về null để pdfService dùng lại cách tải cũ khi: server không hỗ trợ Range, PDF có cấu trúc khác (xref dạng
 *   stream, có cập nhật tăng dần, có mã hoá…), hoặc có bất thường trước khi mở xong.
 * - Lỗi mạng sau khi đã mở: thử lại tối đa 3 lần. Vẫn lỗi thì đóng tài liệu và gọi onFatal, để giao diện hiện
 *   "Thử lại" và lần sau mở lại từ đầu.
 * Hàm thuần (đọc xref, lập kế hoạch tải) được export để kiểm thử bằng Node (scripts/tests/pdfRangeLoader.test.mjs).
 */

export const RANGE_CHUNK = 4096;    // kích thước khối pdf.js dùng cho file này (byte)
const HEAD_BYTES = 16384;           // bội số của RANGE_CHUNK
const TAIL_BYTES = 32768;
const DICT_MARGIN = 1024;           // đối tượng trang + nội dung trang (nằm ngay sau nó) chỉ vài trăm byte
const MAX_PARALLEL = 24;            // số request đồng thời tối đa
const RETRY_DELAYS = [300, 1000];   // tổng cộng 3 lần thử cho mỗi phạm vi

/** Lỗi do phản hồi không đúng dữ liệu range đã xin (không phải lỗi mạng). `retryable`: lỗi tạm thời phía server. */
export class RangeResponseError extends Error {
  constructor(message, retryable = false) {
    super(message);
    this.name = 'RangeResponseError';
    this.retryable = retryable;
  }
}

/** Byte → chuỗi, mỗi byte một ký tự (giữ nguyên vị trí; chỉ cần phần ASCII của PDF). */
export function latin1(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return s;
}

/** Vị trí bảng xref ghi sau từ khoá `startxref` ở cuối file. */
export function parseStartXref(tailText) {
  const m = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(tailText);
  return m ? Number(m[1]) : null;
}

/**
 * Đọc bảng xref CỔ ĐIỂN. `text` phải bắt đầu đúng tại từ khoá `xref`.
 * @returns {{ offsets: Map<number, number>, trailer: string } | null}  null nếu không phải dạng cổ điển hoặc bị hỏng
 */
export function parseClassicXref(text) {
  if (!/^xref\s/.test(text)) return null;
  const offsets = new Map();
  const header = /\s*(\d+)\s+(\d+)[ \t]*(?:\r\n|\r|\n)/y;
  const entry = /\s*(\d{10})\s(\d{5})\s([nf])/y;
  let i = 4;
  for (;;) {
    header.lastIndex = i;
    const h = header.exec(text);
    if (!h) break;
    i = header.lastIndex;
    const first = Number(h[1]);
    const count = Number(h[2]);
    for (let k = 0; k < count; k++) {
      entry.lastIndex = i;
      const e = entry.exec(text);
      if (!e) return null;
      i = entry.lastIndex;
      if (e[3] === 'n' && !offsets.has(first + k)) offsets.set(first + k, Number(e[1]));
    }
  }
  const t = text.indexOf('trailer', i);
  if (t < 0 || !/^\s*$/.test(text.slice(i, t))) return null;
  const end = text.indexOf('startxref', t);
  return { offsets, trailer: text.slice(t, end < 0 ? undefined : end) };
}

/** Số đối tượng của tham chiếu `/Key n g R` trong một từ điển. */
export function refOf(dictText, key) {
  const m = new RegExp(`/${key}\\s+(\\d+)\\s+\\d+\\s+R`).exec(dictText);
  return m ? Number(m[1]) : null;
}

/** Nội dung đối tượng `n g obj … endobj` bắt đầu tại `offset` của chuỗi; null nếu chưa đủ dữ liệu. */
export function objectText(text, offset, num) {
  if (offset < 0 || offset >= text.length) return null;
  if (!new RegExp(`^\\s*${num}\\s+\\d+\\s+obj\\b`).test(text.slice(offset, offset + 40))) return null;
  const end = text.indexOf('endobj', offset);
  return end < 0 ? null : text.slice(offset, end);
}

/**
 * Lập danh sách vị trí các đối tượng trang từ đầu và cuối file.
 * @param {{ size: number, head: Uint8Array, tail: Uint8Array, tailStart: number }} p
 * @returns {{ pageOffsets: number[], pageCount: number } | null}  null → nên dùng cách tải cũ
 */
export function planFromHeadTail({ size, head, tail, tailStart }) {
  const tailText = latin1(tail);
  const startxref = parseStartXref(tailText);
  if (startxref == null || startxref < tailStart || startxref >= size) return null;
  const xref = parseClassicXref(tailText.slice(startxref - tailStart));
  if (!xref) return null;
  const { offsets, trailer } = xref;
  // Cập nhật tăng dần, xref lai, mã hoá: không tự đọc, để pdf.js lo bằng cách tải cũ
  if (/\/(Prev|XRefStm|Encrypt)\b/.test(trailer)) return null;
  const headText = latin1(head);
  const read = (num) => {
    const off = offsets.get(num);
    if (off == null) return null;
    if (off < head.length) return objectText(headText, off, num);
    if (off >= tailStart) return objectText(tailText, off - tailStart, num);
    return null;
  };
  const rootNum = refOf(trailer, 'Root');
  const catalog = rootNum == null ? null : read(rootNum);
  const pagesNum = catalog ? refOf(catalog, 'Pages') : null;
  const pages = pagesNum == null ? null : read(pagesNum);
  const kidsText = pages && /\/Kids\s*\[([^\]]*)\]/.exec(pages)?.[1];
  if (!kidsText) return null;
  const kids = [...kidsText.matchAll(/(\d+)\s+\d+\s+R/g)].map((m) => Number(m[1]));
  const pageOffsets = kids.map((k) => offsets.get(k));
  if (!kids.length || pageOffsets.some((o) => o == null || o < 0 || o >= size)) return null;
  const count = Number(/\/Count\s+(\d+)/.exec(pages)?.[1]);
  return { pageOffsets, pageCount: Number.isInteger(count) ? count : kids.length };
}

/** Gom các khối (theo chỉ số) cần tải sẵn thành các dải liền nhau [a, b). */
export function chunkRuns(offsets, { size, chunkSize, margin }) {
  const wanted = new Set();
  for (const o of offsets) {
    const a = Math.floor(o / chunkSize);
    const b = Math.ceil(Math.min(size, o + margin) / chunkSize);
    for (let k = a; k < b; k++) wanted.add(k);
  }
  const sorted = [...wanted].sort((x, y) => x - y);
  const runs = [];
  for (const k of sorted) {
    const last = runs[runs.length - 1];
    if (last && last[1] === k) last[1] = k + 1;
    else runs.push([k, k + 1]);
  }
  return runs;
}

/* ------------------------------- tải mạng ------------------------------- */

const sleep = (ms, signal) => new Promise((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); }, { once: true });
});

/** Tải đúng [begin, end) bằng một request Range. Trả về { bytes, total }. */
export async function fetchRange(fetchImpl, url, begin, end, signal) {
  const res = await fetchImpl(url, { headers: { Range: `bytes=${begin}-${end - 1}` }, signal });
  const drop = () => res.body?.cancel?.().catch?.(() => {});
  if (res.status !== 206) {
    drop(); // server bỏ qua Range (200) → không tải tiếp cả file
    throw new RangeResponseError(`HTTP ${res.status} cho bytes=${begin}-${end - 1}`, res.status >= 500 || res.status === 429);
  }
  const m = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(res.headers.get('Content-Range') || '');
  const enc = res.headers.get('Content-Encoding');
  const total = m ? Number(m[3]) : NaN;
  if (!m || (enc && enc !== 'identity') || Number(m[1]) !== begin || Number(m[2]) !== Math.min(end, total) - 1) {
    drop();
    throw new RangeResponseError(`Content-Range không khớp bytes=${begin}-${end - 1}`);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length !== Number(m[2]) - begin + 1) {
    throw new RangeResponseError(`Độ dài dữ liệu không khớp bytes=${begin}-${end - 1}`);
  }
  return { bytes, total };
}

async function fetchRangeRetry(ctx, begin, end) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetchRange(ctx.fetchImpl, ctx.url, begin, end, ctx.signal);
    } catch (e) {
      const retryable = !(e instanceof RangeResponseError) || e.retryable;
      if (ctx.signal.aborted || !retryable || attempt >= RETRY_DELAYS.length) throw e;
      await sleep(RETRY_DELAYS[attempt], ctx.signal);
    }
  }
}

/** Giới hạn số request đồng thời. `urgent`: phần pdf.js đang chờ được xếp lên trước các khối tải sẵn. */
function createLimiter(max) {
  let active = 0;
  const queue = [];
  const next = () => {
    if (active >= max || !queue.length) return;
    active++;
    const { fn, resolve, reject } = queue.shift();
    fn().then(resolve, reject).finally(() => { active--; next(); });
  };
  return (fn, urgent = false) => new Promise((resolve, reject) => {
    queue[urgent ? 'unshift' : 'push']({ fn, resolve, reject });
    next();
  });
}

/* ------------------------------- transport cho pdf.js ------------------------------- */

function createTransport(lib, ctx, size, chunkSize) {
  const lastChunk = Math.ceil(size / chunkSize) - 1;
  const chunkEnd = (k) => Math.min((k + 1) * chunkSize, size);

  return new (class SgkRangeTransport extends lib.PDFDataRangeTransport {
    constructor() {
      super(size, null);
      this.store = new Map(); // chỉ số khối → Promise<Uint8Array> (đã tải hoặc đang tải)
      this.onFatal = null;
      this.dead = false;
    }

    /** Ghi dữ liệu đã có (bắt đầu đúng đầu khối); bỏ phần khối cuối chưa trọn (trừ khối cuối file). */
    put(begin, bytes) {
      for (let k = begin / chunkSize; k <= lastChunk; k++) {
        const from = k * chunkSize - begin;
        const to = chunkEnd(k) - begin;
        if (to > bytes.length) break;
        this.store.set(k, Promise.resolve(bytes.subarray(from, to)));
      }
    }

    /** Tải các khối [a, b) bằng một request; mỗi khối có một promise riêng để nơi khác chờ, không tải trùng. */
    fetchRun(a, b, fromPrefetch = false) {
      const begin = a * chunkSize;
      const end = chunkEnd(b - 1);
      const run = ctx.limit(() => fetchRangeRetry(ctx, begin, end), !fromPrefetch).then(({ bytes, total }) => {
        if (total !== size) throw new RangeResponseError('Kích thước file trên máy chủ đã thay đổi');
        return bytes;
      });
      for (let k = a; k < b; k++) {
        const p = run.then((bytes) => bytes.subarray(k * chunkSize - begin, chunkEnd(k) - begin));
        p.catch(() => {}); // lỗi được xử lý ở nơi chờ (serve); tránh cảnh báo promise bị bỏ qua
        p.fromPrefetch = fromPrefetch;
        this.store.set(k, p);
      }
    }

    /** Tải sẵn các khối chứa những vị trí cho trước (song song, có giới hạn). */
    prefetch(offsets, margin) {
      for (const [a, b] of chunkRuns(offsets, { size, chunkSize, margin })) {
        let s = a;
        for (let k = a; k <= b; k++) {
          if (k < b && !this.store.has(k)) continue;
          if (s < k) this.fetchRun(s, k, true);
          s = k + 1;
        }
      }
    }

    async chunk(k) {
      if (!this.store.has(k)) this.fetchRun(k, k + 1);
      const p = this.store.get(k);
      try {
        return await p;
      } catch (e) {
        if (this.dead || !p.fromPrefetch) throw e;
        this.fetchRun(k, k + 1); // khối TẢI SẴN bị lỗi → khi pdf.js thật sự cần thì tải lại riêng khối này (có thử lại)
        return this.store.get(k);
      }
    }

    async serve(begin, end) {
      const first = Math.floor(begin / chunkSize);
      const last = Math.ceil(end / chunkSize);
      let s = -1;
      for (let k = first; k <= last; k++) {
        const missing = k < last && !this.store.has(k);
        if (missing && s < 0) s = k;
        if (!missing && s >= 0) { this.fetchRun(s, k); s = -1; }
      }
      const out = new Uint8Array(end - begin);
      for (let k = first; k < last; k++) {
        const data = await this.chunk(k);
        const start = k * chunkSize;
        const from = Math.max(begin, start);
        const to = Math.min(end, start + data.length);
        out.set(data.subarray(from - start, to - start), from - begin);
      }
      for (let k = first; k < last; k++) this.store.delete(k); // pdf.js đã giữ các byte này
      return out;
    }

    requestDataRange(begin, end) {
      this.serve(begin, end).then(
        (bytes) => { if (!this.dead) this.onDataRange(begin, bytes); },
        (err) => { if (!this.dead) { this.dead = true; this.onFatal?.(err); } },
      );
    }

    abort() {
      this.dead = true;
      this.store.clear();
      ctx.controller.abort();
    }
  })();
}

/**
 * Mở PDF theo cách trên.
 * @param {object} lib  module pdfjs-dist đã nạp
 * @param {string} url  đường dẫn file PDF (cùng origin)
 * @param {{ onFatal?: (err: Error) => void, fetchImpl?: typeof fetch, chunkSize?: number }} [opts]
 *   onFatal: gọi khi tài liệu ĐÃ MỞ bị đóng vì không tải được dữ liệu (để bỏ khỏi cache, lần sau mở lại từ đầu).
 * @returns {Promise<object|null>}  PDFDocumentProxy, hoặc null nếu nên dùng cách tải cũ
 */
export async function openPdfByRanges(lib, url, { onFatal, fetchImpl = globalThis.fetch?.bind(globalThis), chunkSize = RANGE_CHUNK } = {}) {
  if (!lib?.PDFDataRangeTransport || typeof fetchImpl !== 'function' || HEAD_BYTES % chunkSize !== 0) return null;
  const controller = new AbortController();
  const ctx = { url, fetchImpl, signal: controller.signal, controller, limit: createLimiter(MAX_PARALLEL) };

  let head, tail, size, tailStart, plan;
  try {
    head = await fetchRangeRetry(ctx, 0, HEAD_BYTES);
    size = head.total;
    if (size < 2 * (HEAD_BYTES + TAIL_BYTES)) { controller.abort(); return null; } // file nhỏ: cách cũ là đủ
    tailStart = Math.floor((size - TAIL_BYTES) / chunkSize) * chunkSize;
    tail = await fetchRangeRetry(ctx, tailStart, size);
    if (tail.total !== size) { controller.abort(); return null; }
    plan = planFromHeadTail({ size, head: head.bytes, tail: tail.bytes, tailStart });
    if (!plan) { controller.abort(); return null; }
  } catch {
    controller.abort();
    return null; // cách tải cũ sẽ thử lại và báo lỗi rõ ràng nếu đang mất mạng
  }

  const transport = createTransport(lib, ctx, size, chunkSize);
  transport.put(0, head.bytes);
  transport.put(tailStart, tail.bytes);
  transport.prefetch(plan.pageOffsets, DICT_MARGIN);

  const task = lib.getDocument({ range: transport, rangeChunkSize: chunkSize, disableAutoFetch: true, disableStream: true });
  const close = () => { transport.abort(); task.destroy().catch(() => {}); };
  // pdf.js không kết thúc task.promise khi tài liệu bị đóng lúc đang mở → tự báo lỗi để không chờ mãi.
  let failWhileOpening;
  const failed = new Promise((_, reject) => { failWhileOpening = reject; });
  failed.catch(() => {});
  let opened = false;
  transport.onFatal = (err) => {
    console.error('[SGK] Không tải được dữ liệu PDF:', err);
    close();
    if (opened) onFatal?.(err);
    else failWhileOpening(err);
  };
  try {
    const doc = await Promise.race([task.promise, failed]);
    opened = true;
    return doc;
  } catch {
    close();
    return null; // lỗi khi đang mở → pdfService thử cách tải cũ (mất mạng thì cách cũ cũng báo lỗi, hiện "Thử lại")
  }
}
