-- MathKids – Trợ lý AI: sổ đếm lượt dùng (Cloudflare D1, gói Free).
-- Chạy trong Cloudflare Dashboard → Storage & Databases → D1 → (cơ sở dữ liệu) → Console.
-- Chạy lại nhiều lần không sao (IF NOT EXISTS). Không lưu UID thô, email hay nội dung câu hỏi.
-- Ý nghĩa từng cột: xem worker/README.md.

CREATE TABLE IF NOT EXISTS ai_user_usage (
  day TEXT NOT NULL,
  user_hash TEXT NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  last_at INTEGER NOT NULL DEFAULT 0,
  inflight_until INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, user_hash)
);

CREATE TABLE IF NOT EXISTS ai_global_usage (
  day TEXT PRIMARY KEY,
  requests INTEGER NOT NULL DEFAULT 0,
  neurons REAL NOT NULL DEFAULT 0,
  reserved REAL NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0,
  estimated INTEGER NOT NULL DEFAULT 0
);
