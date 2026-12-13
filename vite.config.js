import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * GitHub Pages không biết các đường dẫn của React Router (vd. /MathKids/kien-thuc/bai-1).
 * Chép index.html thành 404.html: khi mở thẳng một đường dẫn sâu, Pages trả về 404.html,
 * ứng dụng vẫn tải lên và BrowserRouter hiển thị đúng trang.
 */
function spaFallback404() {
  let outDir = 'dist';
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() { copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html')); },
  };
}

export default defineConfig(({ command, isPreview }) => ({
  // Trang được triển khai tại https://trung-son.github.io/MathKids/ → mọi asset, PDF và đường dẫn đều nằm dưới /MathKids/.
  // Khi chạy dev (npm run dev) vẫn dùng '/' để mở http://localhost:5173/ như trước.
  // `npm run preview` phục vụ chính bản build trong dist/ (vốn trỏ tới /MathKids/assets/…) nên phải dùng cùng base với build;
  // Vite gọi lệnh preview với command 'serve' nên cần kiểm tra thêm isPreview → mở http://localhost:4173/MathKids/.
  base: command === 'build' || isPreview ? '/MathKids/' : '/',
  plugins: [react(), spaFallback404()],
  server: { port: 5173, open: false },
}));
