import { openPdfByRanges } from './pdfRangeLoader.js';

/**
 * Tải PDF bằng pdf.js (import động để không làm nặng trang đầu).
 * - Cách chính: openPdfByRanges (pdfRangeLoader.js). Lần mở đầu chỉ tải khoảng 0,9 MB thay vì gần cả file ~20 MB;
 *   ảnh của trang nào chỉ tải khi cần vẽ trang đó.
 * - Cách cũ (dự phòng, giữ nguyên tham số như trước): dùng khi máy chủ không hỗ trợ Range hoặc PDF có cấu trúc khác.
 *   Với file SGK hiện tại, cách này vẫn tải gần cả file vì pdf.js duyệt toàn bộ cây trang phẳng khi mở.
 * - Cache theo URL để chuyển trang/bài không phải mở lại file. Tài liệu bị đóng giữa chừng vì lỗi mạng sẽ bị bỏ khỏi
 *   cache, để nút "Thử lại" mở lại từ đầu.
 */
const cache = new Map();
let libPromise = null;

function getLib() {
  if (!libPromise) {
    libPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, worker]) => {
      lib.GlobalWorkerOptions.workerSrc = worker.default;
      return lib;
    }).catch((e) => {
      libPromise = null;
      throw e;
    });
  }
  return libPromise;
}

export function loadPdf(url) {
  if (!cache.has(url)) {
    const p = getLib()
      .then(async (lib) => {
        const doc = await openPdfByRanges(lib, url, {
          onFatal: () => { if (cache.get(url) === p) cache.delete(url); },
        }).catch((e) => {
          console.error('[SGK] Lỗi ngoài dự kiến khi mở PDF theo phạm vi, dùng cách tải cũ:', e);
          return null;
        });
        if (doc) return doc;
        return lib.getDocument({
          url,
          disableAutoFetch: true,
          disableStream: true,
          rangeChunkSize: 262144,
        }).promise;
      })
      .catch((e) => {
        cache.delete(url);
        throw e;
      });
    cache.set(url, p);
  }
  return cache.get(url);
}
