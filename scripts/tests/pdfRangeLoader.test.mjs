// Kiểm thử cách mở PDF SGK theo phạm vi byte (src/services/pdfRangeLoader.js) trên CHÍNH 2 file PDF của dự án.
// Dùng pdf.js (bản legacy cho Node) có sẵn trong node_modules và một "máy chủ" giả phục vụ file từ bộ nhớ.
// Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  latin1, parseStartXref, parseClassicXref, planFromHeadTail, chunkRuns, fetchRange, openPdfByRanges, RangeResponseError, RANGE_CHUNK,
} from '../../src/services/pdfRangeLoader.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BOOKS = ['public/sgk/toan2-tap1.pdf', 'public/sgk/toan2-tap2.pdf'].map((rel) => ({ rel, buf: new Uint8Array(fs.readFileSync(path.join(ROOT, rel))) }));
const lib = await import(pathToFileURL(path.join(ROOT, 'node_modules/pdfjs-dist/legacy/build/pdf.mjs')).href);
lib.GlobalWorkerOptions.workerSrc = pathToFileURL(path.join(ROOT, 'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs')).href;

/** "Máy chủ" giả: hỗ trợ Range một khoảng (206 + Content-Range), ghi lại từng request. */
function makeServer(buf, { ignoreRange = false, fail = () => false } = {}) {
  const log = [];
  const fetchImpl = async (url, { headers = {}, signal } = {}) => {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const m = /^bytes=(\d+)-(\d+)$/.exec(headers.Range || '');
    if (fail(m && [Number(m[1]), Number(m[2]) + 1])) { log.push({ range: headers.Range, failed: true }); throw new TypeError('Failed to fetch'); }
    if (!m || ignoreRange) {
      const rec = { range: headers.Range || null, status: 200, cancelled: false, bytes: 0 };
      log.push(rec);
      return { status: 200, headers: new Headers(), body: { cancel: async () => { rec.cancelled = true; } }, arrayBuffer: async () => { rec.bytes = buf.length; return buf.slice().buffer; } };
    }
    const start = Number(m[1]);
    const end = Math.min(Number(m[2]), buf.length - 1);
    const body = buf.slice(start, end + 1);
    log.push({ range: headers.Range, status: 206, bytes: body.length });
    return new Response(body, { status: 206, headers: { 'Content-Range': `bytes ${start}-${end}/${buf.length}` } });
  };
  const bytes = () => log.reduce((s, r) => s + (r.bytes || 0), 0);
  return { fetchImpl, log, bytes };
}

/** Dữ liệu ảnh (đã giải mã) của một trang: chữ ký để so sánh hai cách tải. */
async function pageImageSignature(doc, pageNo) {
  const page = await doc.getPage(pageNo);
  const ops = await page.getOperatorList();
  const sigs = [];
  for (let i = 0; i < ops.fnArray.length; i++) {
    if (ops.fnArray[i] !== lib.OPS.paintImageXObject) continue;
    const img = await new Promise((resolve) => page.objs.get(ops.argsArray[i][0], resolve));
    let h = 2166136261 >>> 0;
    const d = img.data || new Uint8Array(0);
    for (let j = 0; j < d.length; j += 7) h = Math.imul(h ^ d[j], 16777619) >>> 0;
    sigs.push(`${img.width}x${img.height}:${d.length}:${h.toString(16)}`);
  }
  return sigs.join('|');
}

test('R1 Đọc đúng cấu trúc 2 file SGK: xref cổ điển, 142 đối tượng trang, đúng vị trí', () => {
  for (const { rel, buf } of BOOKS) {
    const size = buf.length;
    const tailStart = Math.floor((size - 32768) / RANGE_CHUNK) * RANGE_CHUNK;
    const plan = planFromHeadTail({ size, head: buf.subarray(0, 16384), tail: buf.subarray(tailStart), tailStart });
    assert.ok(plan, `${rel}: không lập được kế hoạch`);
    assert.equal(plan.pageCount, 142, rel);
    assert.equal(plan.pageOffsets.length, 142, rel);
    for (const off of plan.pageOffsets) {
      const text = latin1(buf.subarray(off, off + 400));
      assert.match(text, /^\d+ 0 obj\s*<<[\s\S]*\/Type \/Page\b/, `${rel} @${off}`);
    }
    assert.ok(plan.pageOffsets.every((o, i, a) => i === 0 || o > a[i - 1]), `${rel}: thứ tự trang trong file`);
  }
});

test('R2 Đọc bảng xref cổ điển: nhiều đoạn, nhiều kiểu xuống dòng; từ chối dữ liệu hỏng', () => {
  const xref = 'xref\r\n0 3\r\n0000000000 65535 f\r\n0000000015 00000 n\r\n0000000099 00000 n\r\n7 1\n0000001234 00000 n \ntrailer\n<< /Root 1 0 R /Size 8 >>\nstartxref\n500\n%%EOF\n';
  const r = parseClassicXref(xref);
  assert.deepEqual([...r.offsets.entries()], [[1, 15], [2, 99], [7, 1234]]);
  assert.match(r.trailer, /\/Root 1 0 R/);
  assert.equal(parseStartXref('...\nstartxref\n500\n%%EOF\n'), 500);
  assert.equal(parseClassicXref('xref\n0 2\n0000000000 65535 f \n00000BAD15 00000 n \ntrailer\n<<>>'), null);
  assert.equal(parseClassicXref('12 0 obj << /Type /XRef >>'), null, 'xref dạng stream → không tự đọc');
});

test('R3 PDF có cập nhật tăng dần / mã hoá / thiếu /Kids → null (dùng cách tải cũ)', () => {
  const make = (trailerExtra, pagesBody = '/Kids [3 0 R] /Count 1') => {
    const head = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages ${pagesBody} >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R >> endobj\n`;
    const o1 = head.indexOf('1 0 obj'); const o2 = head.indexOf('2 0 obj'); const o3 = head.indexOf('3 0 obj');
    const pad = (n) => String(n).padStart(10, '0');
    const xrefPos = head.length;
    const tail = `xref\n0 4\n0000000000 65535 f \n${pad(o1)} 00000 n \n${pad(o2)} 00000 n \n${pad(o3)} 00000 n \ntrailer\n<< /Root 1 0 R /Size 4 ${trailerExtra} >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const bytes = Uint8Array.from(head + tail, (c) => c.charCodeAt(0));
    return planFromHeadTail({ size: bytes.length, head: bytes, tail: bytes, tailStart: 0 });
  };
  assert.deepEqual(make(''), { pageOffsets: [make('').pageOffsets[0]], pageCount: 1 });
  assert.equal(make('/Prev 10'), null);
  assert.equal(make('/Encrypt 9 0 R'), null);
  assert.equal(make('', '/Kids 5 0 R /Count 1'), null);
});

test('R4 Gom khối cần tải sẵn thành dải liền nhau', () => {
  // 10 → khối 0; 4000 (+1024 vắt sang khối 1) → khối 0, 1; 9000 → khối 2: liền nhau nên gộp một dải
  assert.deepEqual(chunkRuns([10, 4000, 9000], { size: 20000, chunkSize: 4096, margin: 1024 }), [[0, 3]]);
  assert.deepEqual(chunkRuns([10, 13000], { size: 20000, chunkSize: 4096, margin: 1024 }), [[0, 1], [3, 4]]);
  assert.deepEqual(chunkRuns([19990], { size: 20000, chunkSize: 4096, margin: 1024 }), [[4, 5]]);
});

test('R5 fetchRange chỉ nhận phản hồi 206 đúng phạm vi, đúng độ dài', async () => {
  const buf = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
  const ok = makeServer(buf);
  const r = await fetchRange(ok.fetchImpl, 'x.pdf', 100, 200);
  assert.equal(r.total, 1000);
  assert.deepEqual([...r.bytes], [...buf.subarray(100, 200)]);
  const r2 = await fetchRange(ok.fetchImpl, 'x.pdf', 900, 1200); // xin quá cuối file → máy chủ cắt ở cuối file
  assert.equal(r2.bytes.length, 100);

  const noRange = makeServer(buf, { ignoreRange: true });
  await assert.rejects(fetchRange(noRange.fetchImpl, 'x.pdf', 0, 10), RangeResponseError);
  assert.equal(noRange.log[0].cancelled, true, 'phản hồi 200 phải bị huỷ, không tải cả file');
  assert.equal(noRange.log[0].bytes, 0);

  const wrong = async () => new Response(new Uint8Array(10), { status: 206, headers: { 'Content-Range': 'bytes 5-14/1000' } });
  await assert.rejects(fetchRange(wrong, 'x.pdf', 0, 10), RangeResponseError);
  const short = async () => new Response(new Uint8Array(4), { status: 206, headers: { 'Content-Range': 'bytes 0-9/1000' } });
  await assert.rejects(fetchRange(short, 'x.pdf', 0, 10), RangeResponseError);
});

test('R6 Mở SGK theo phạm vi: lần đầu tải < 1,5 MB (cách cũ ~19–20 MB), ảnh trang giống hệt cách đọc cả file', async () => {
  for (const { rel, buf } of BOOKS) {
    const srv = makeServer(buf);
    const doc = await openPdfByRanges(lib, rel, { fetchImpl: srv.fetchImpl });
    assert.ok(doc, `${rel}: phải mở được theo phạm vi`);
    assert.equal(doc.numPages, 142);
    assert.ok(srv.log.every((r) => r.status === 206), 'mọi request đều là Range');

    const full = await lib.getDocument({ data: buf.slice(), verbosity: 0 }).promise;
    const firstPage = 8; // trang in 7 = trang PDF 8
    const sig = await pageImageSignature(doc, firstPage);
    const firstOpenBytes = srv.bytes();
    assert.ok(firstOpenBytes < 1.5e6, `${rel}: lần đầu tải ${firstOpenBytes} byte`);
    assert.equal(sig, await pageImageSignature(full, firstPage), `${rel}: ảnh trang ${firstPage}`);
    for (const p of [1, 2, 71, 141, 142]) assert.equal(await pageImageSignature(doc, p), await pageImageSignature(full, p), `${rel}: ảnh trang ${p}`);
    assert.ok(srv.bytes() < 3e6, `${rel}: sau 6 trang chỉ tải ${srv.bytes()} byte`);
    await doc.loadingTask.destroy();
    await full.loadingTask.destroy();
  }
});

test('R7 Máy chủ không hỗ trợ Range → null (pdfService dùng cách tải cũ), không tải cả file', async () => {
  const { buf } = BOOKS[0];
  const srv = makeServer(buf, { ignoreRange: true });
  assert.equal(await openPdfByRanges(lib, 'x.pdf', { fetchImpl: srv.fetchImpl }), null);
  assert.equal(srv.log.length, 1);
  assert.equal(srv.log[0].cancelled, true);
});

test('R8 Mất mạng sau khi đã mở: thử lại, rồi đóng tài liệu và báo onFatal (để hiện "Thử lại")', async () => {
  const { buf } = BOOKS[0];
  let offline = false;
  const srv = makeServer(buf, { fail: () => offline });
  let fatal = 0;
  const doc = await openPdfByRanges(lib, 'x.pdf', { fetchImpl: srv.fetchImpl, onFatal: () => { fatal++; } });
  assert.ok(doc);
  offline = true;
  const page = await doc.getPage(50); // đối tượng trang đã có sẵn → không cần mạng
  // Cần tải ảnh của trang. (Sau khi tài liệu bị đóng, pdf.js cố ý không trả kết quả cho getOperatorList; còn render() –
  // cách giao diện dùng – kết thúc bằng RenderingCancelledException, PdfPageViewer coi đó là lỗi và hiện "Thử lại".)
  const logged = [];
  const origError = console.error;
  console.error = (...a) => logged.push(a.join(' '));
  try {
    page.getOperatorList().catch(() => {});
    for (let i = 0; i < 100 && fatal === 0; i++) await new Promise((r) => setTimeout(r, 100));
  } finally {
    console.error = origError;
  }
  assert.ok(logged.some((l) => l.startsWith('[SGK] Không tải được dữ liệu PDF')), 'có ghi log lỗi');
  assert.equal(fatal, 1, 'phải báo onFatal');
  assert.equal(srv.log.filter((r) => r.failed).length, 3, 'thử đúng 3 lần rồi mới báo lỗi');
  assert.equal(doc.loadingTask.destroyed, true, 'tài liệu hỏng phải bị đóng (không dùng lại)');
});

// R9 chạy trong một tiến trình Node RIÊNG: khi tài liệu bị đóng lúc đang mở, pdf.js huỷ các yêu cầu còn chờ trong
// "worker giả" (cùng tiến trình khi chạy bằng Node) bằng lỗi "Worker was terminated" mà không bắt lại. Trên trình duyệt
// worker là luồng riêng, bị dừng hẳn, nên không ảnh hưởng ứng dụng. Tiến trình con đếm riêng đúng loại lỗi này (phát
// sinh từ pdf.worker.mjs); mọi lỗi khác vẫn làm tiến trình con thất bại.
const R9_CHILD = `
import fs from 'node:fs';
const [root] = process.argv.slice(1);
const u = (p) => new URL(p, 'file:///' + root.replace(/\\\\/g, '/') + '/').href;
const workerAborts = { n: 0 };
process.on('unhandledRejection', (r) => {
  const fromWorker = /Worker was terminated\\.?$/.test(r?.message || '') && /pdf\\.worker\\.mjs/.test(String(r?.stack));
  if (fromWorker) { workerAborts.n++; return; }
  console.log(JSON.stringify({ unexpected: String(r?.stack || r) })); process.exit(2);
});
const { openPdfByRanges } = await import(u('src/services/pdfRangeLoader.js'));
const lib = await import(u('node_modules/pdfjs-dist/legacy/build/pdf.mjs'));
lib.GlobalWorkerOptions.workerSrc = u('node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs');
const buf = new Uint8Array(fs.readFileSync(root + '/public/sgk/toan2-tap2.pdf'));
let calls = 0; const log = [];
const fetchImpl = async (url, { headers = {}, signal } = {}) => {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  log.push(headers.Range);
  if (++calls > 2) throw new TypeError('Failed to fetch'); // chỉ 2 request đầu (đầu file, cuối file) thành công
  const m = /^bytes=(\\d+)-(\\d+)$/.exec(headers.Range); const s = +m[1], e = Math.min(+m[2], buf.length - 1);
  return new Response(buf.slice(s, e + 1), { status: 206, headers: { 'Content-Range': 'bytes ' + s + '-' + e + '/' + buf.length } });
};
const logged = []; console.error = (...a) => logged.push(a.join(' '));
let fatalAfterOpen = 0;
const t0 = Date.now();
const doc = await Promise.race([
  openPdfByRanges(lib, 'x.pdf', { fetchImpl, onFatal: () => { fatalAfterOpen++; } }),
  new Promise((resolve) => setTimeout(() => resolve('TREO'), 20000)),
]);
const ms = Date.now() - t0; const n = log.length;
await new Promise((r) => setTimeout(r, 1500));
console.log(JSON.stringify({ isNull: doc === null, ms, fatalAfterOpen, extraRequests: log.length - n, loggedFatal: logged.some((l) => l.startsWith('[SGK] Không tải được dữ liệu PDF')), workerAborts: workerAborts.n }));
process.exit(0);
`;

test('R9 Mất mạng ngay lúc đang mở (đã có đầu/cuối file): không treo, trả null để dùng cách tải cũ', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', R9_CHILD, ROOT], { encoding: 'utf8', timeout: 60000 });
  const r = JSON.parse(out.trim().split('\n').pop());
  assert.equal(r.unexpected, undefined, r.unexpected);
  assert.equal(r.isNull, true, 'phải trả null (không treo, không trả tài liệu hỏng)');
  assert.ok(r.ms < 10000, `mất ${r.ms} ms`);
  assert.equal(r.fatalAfterOpen, 0, 'onFatal chỉ dành cho tài liệu đã mở');
  assert.equal(r.loggedFatal, true, 'có ghi log lỗi');
  assert.equal(r.extraRequests, 0, 'sau khi bỏ cuộc thì không còn request tải sẵn nào chạy tiếp');
});
