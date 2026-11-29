/**
 * Tải PDF bằng pdf.js (import động để không làm nặng trang đầu).
 * - disableAutoFetch + disableStream: chỉ tải những đoạn (range) cần để vẽ trang đang xem,
 *   không tải toàn bộ ~20MB của quyển sách.
 * - Cache theo URL để chuyển trang/bài không phải mở lại file.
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
      .then((lib) =>
        lib.getDocument({
          url,
          disableAutoFetch: true,
          disableStream: true,
          rangeChunkSize: 262144,
        }).promise,
      )
      .catch((e) => {
        cache.delete(url);
        throw e;
      });
    cache.set(url, p);
  }
  return cache.get(url);
}
