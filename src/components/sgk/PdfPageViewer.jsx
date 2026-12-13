import { useEffect, useRef, useState } from 'react';
import { loadPdf } from '../../services/pdfService.js';
import { LoadingState, ErrorState } from '../ui/StateView.jsx';

/**
 * Vẽ MỘT trang PDF lên canvas, tự co giãn theo chiều rộng khung.
 * `zoom` = tỉ lệ so với chiều rộng "vừa khung" (tối đa `fitMax` px). 1 = vừa khung.
 * @param {{ file: string, pdfPage: number, zoom?: number, fitMax?: number, onNumPages?: (n:number)=>void }} props
 */
const MAX_CANVAS_PX = 4096; // giới hạn kích thước canvas để không tốn bộ nhớ khi phóng to

export default function PdfPageViewer({ file, pdfPage, zoom = 1, fitMax = 900, onNumPages }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);
  const [width, setWidth] = useState(0);
  const [retry, setRetry] = useState(0);

  // Theo dõi chiều rộng khung
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return undefined;
    let cancelled = false;
    let task = null;
    setStatus((s) => (s === 'ready' ? 'ready' : 'loading'));
    setError(null);

    (async () => {
      try {
        const doc = await loadPdf(file);
        if (cancelled) return;
        onNumPages?.(doc.numPages);
        const page = await doc.getPage(Math.min(Math.max(1, pdfPage), doc.numPages));
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const cssWidth = Math.min(width, fitMax) * zoom;
        const scale = cssWidth / base.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2, MAX_CANVAS_PX / cssWidth);
        const viewport = page.getViewport({ scale: scale * dpr });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;
        task = page.render({ canvasContext: canvas.getContext('2d'), canvas, viewport });
        await task.promise;
        if (!cancelled) setStatus('ready');
      } catch (e) {
        // Chỉ bỏ qua khi chính component huỷ lượt vẽ (đổi trang, đổi zoom, rời trang). Lượt vẽ bị huỷ mà component
        // không huỷ (RenderingCancelledException) nghĩa là tài liệu đã bị đóng do lỗi mạng → báo lỗi để hiện "Thử lại".
        if (cancelled) return;
        console.error('[SGK] Lỗi tải PDF:', e);
        setError(e);
        setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [file, pdfPage, width, zoom, fitMax, retry, onNumPages]);

  return (
    <div className="pdf-viewer" ref={wrapRef}>
      {status === 'loading' && <LoadingState text="Đang mở trang sách…" />}
      {status === 'error' && (
        <ErrorState
          title="Không mở được trang sách"
          text={
            error?.name === 'MissingPDFException' || /404|Missing/i.test(String(error?.message))
              ? 'Không tìm thấy file SGK. Hãy kiểm tra thư mục public/sgk.'
              : 'Có lỗi khi tải file PDF. Kiểm tra kết nối rồi thử lại nhé.'
          }
          onRetry={() => setRetry((r) => r + 1)}
        />
      )}
      <div className="pdf-viewer__scroll" style={{ display: status === 'error' ? 'none' : undefined }}>
        <canvas
          ref={canvasRef}
          className="pdf-viewer__canvas"
          style={{ visibility: status === 'ready' ? 'visible' : 'hidden', height: status === 'loading' ? 0 : undefined }}
          aria-label={`Trang ${pdfPage} của sách giáo khoa`}
          role="img"
        />
      </div>
    </div>
  );
}
