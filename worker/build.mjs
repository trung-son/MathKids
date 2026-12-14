// GỘP WORKER THÀNH MỘT TỆP để dán vào Cloudflare Dashboard (Edit code) – không cần cài thêm thư viện.
//   node worker/build.mjs          → ghi worker/dashboard/worker.js
// Quy ước để gộp đơn giản và an toàn (vi phạm → dừng với lỗi):
//   – chỉ import theo dạng `import { a, b } from './tep.js';` giữa các tệp trong worker/src (không đổi tên bằng `as`);
//   – chỉ export bằng `export const|let|function|async function|class`; riêng src/index.js có thêm `export default`.
// Trùng tên giữa các tệp sẽ làm tệp gộp lỗi cú pháp – test aiWorkerBundle.test.mjs nạp thử tệp gộp để bắt lỗi này.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const SRC_DIR = path.join(here, 'src');
export const ENTRY = path.join(SRC_DIR, 'index.js');
export const OUT_FILE = path.join(here, 'dashboard', 'worker.js');

const IMPORT_RE = /^import\s*\{([^}]*)\}\s*from\s*'(\.\/[^']+)';?[ \t]*\r?\n?/gm;
const EXPORT_DECL_RE = /^export (?=(?:async function|function|const|let|class)\b)/gm;

function readSource(file) {
  return readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

function collect(file, ordered, visiting, seen) {
  if (seen.has(file)) return;
  if (visiting.has(file)) throw new Error(`Vòng import: ${path.relative(SRC_DIR, file)}`);
  visiting.add(file);
  const src = readSource(file);
  for (const m of src.matchAll(IMPORT_RE)) {
    if (/\bas\b/.test(m[1])) throw new Error(`Không hỗ trợ đổi tên khi import (${path.relative(SRC_DIR, file)})`);
    collect(path.join(path.dirname(file), m[2]), ordered, visiting, seen);
  }
  visiting.delete(file);
  seen.add(file);
  ordered.push({ file, src });
}

export function buildBundle() {
  const ordered = [];
  collect(ENTRY, ordered, new Set(), new Set());
  const parts = ordered.map(({ file, src }) => {
    const rel = path.relative(SRC_DIR, file).replace(/\\/g, '/');
    let code = src.replace(IMPORT_RE, '');
    if (/^import\s/m.test(code)) throw new Error(`Dạng import không hỗ trợ trong ${rel}`);
    code = code.replace(EXPORT_DECL_RE, '');
    const isEntry = file === ENTRY;
    const rest = code.match(/^export\s.*$/gm) || [];
    const allowed = isEntry ? rest.filter((l) => !/^export default\s*\{/.test(l)) : rest;
    if (allowed.length) throw new Error(`Dạng export không hỗ trợ trong ${rel}: ${allowed[0]}`);
    return `// ===================== src/${rel} =====================\n${code.trim()}\n`;
  });
  return [
    '// MathKids – API Trợ lý AI (Cloudflare Worker) – TỆP GỘP TỰ ĐỘNG, KHÔNG SỬA TAY.',
    '// Tạo bằng: node worker/build.mjs (nguồn: worker/src/*.js). Dán toàn bộ tệp này vào Cloudflare Dashboard → Edit code.',
    '',
    ...parts,
  ].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildBundle();
  mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, out, 'utf8');
  console.log(`Đã ghi ${path.relative(process.cwd(), OUT_FILE)} (${Buffer.byteLength(out)} byte)`);
}
