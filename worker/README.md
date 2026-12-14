# MathKids – Worker "Trợ lý AI" (Cloudflare Workers, gói Free)

Worker này đứng giữa website MathKids và **Cloudflare Workers AI**. Website không bao giờ giữ khoá API. Mọi yêu cầu đều qua đây và được kiểm tra trước khi gọi mô hình.

```
Trình duyệt (đã đăng nhập Firebase)
  │  POST /v1/ai   Authorization: Bearer <Firebase ID Token>
  ▼
Worker mathkids-ai-api
  1. Origin có trong ALLOWED_ORIGINS? (CORS)       → không: 403
  2. POST + application/json + thân ≤ 16 KB?       → không: 405 / 415 / 413
  3. Xác minh Firebase ID Token (RS256, khoá công khai của Google)  → không: 401
  4. Kiểm tra nội dung (schema chặt, câu hỏi ≤ 500 kí tự)          → không: 400
  5. Sổ đếm D1: học sinh ≤ 20 lượt/ngày, cách nhau ≥ 3 giây, mỗi lúc 1 lượt;
     cả hệ thống ≤ 8 000 Neurons/ngày và ≤ 400 lượt/ngày             → không: 429
  6. Gọi Workers AI (có hạn giờ), ghi số Neurons đã dùng
  ▼
{ ok, reply, quota, usage }  hoặc  { ok: false, error: { code } }
```

## 1. Tệp

| Tệp | Vai trò |
|---|---|
| `src/index.js` | Điểm vào: thứ tự kiểm tra ở trên, `GET /v1/health`, `POST /v1/ai` |
| `src/http.js` | CORS, trả JSON, đọc thân yêu cầu có giới hạn kích thước |
| `src/auth.js` | Xác minh Firebase ID Token (RS256), lưu tạm khoá công khai của Google theo `Cache-Control` |
| `src/validate.js` | Schema của yêu cầu (7 chế độ), chuẩn hoá chữ, giới hạn độ dài |
| `src/limits.js` | Giới hạn lượt dùng trên D1 (giữ chỗ nguyên tử, ngân sách Neurons) |
| `src/prompts.js` | Lời dặn cho mô hình (gia sư lớp 2, tiếng Việt), dọn câu trả lời |
| `src/ai.js` | Danh sách mô hình được phép + giá Neurons, gọi mô hình có hạn giờ, phân loại lỗi |
| `src/messages.js` | Câu thông báo lỗi tiếng Việt |
| `schema.sql` | Tạo 2 bảng D1 |
| `build.mjs` | Gộp `src/` thành **một tệp** `dashboard/worker.js` để dán vào Dashboard (`node worker/build.mjs`) |
| `dashboard/worker.js` | Tệp đã gộp, dán thẳng vào trình sửa mã của Cloudflare |
| `wrangler.toml` | Chỉ dùng khi triển khai bằng dòng lệnh (tuỳ chọn; dự án không cài Wrangler) |

Test (chạy không cần mạng): `node --test scripts/tests/aiWorker.test.mjs scripts/tests/aiWorkerBundle.test.mjs`.
Sau khi sửa bất kì tệp nào trong `src/`, chạy lại `node worker/build.mjs`. Test `aiWorkerBundle` sẽ báo lỗi nếu `dashboard/worker.js` cũ hơn mã nguồn.

## 2. Chi phí: 0 đồng (gói Free), đã kiểm tra tài liệu Cloudflare ngày 13/12/2026

| Dịch vụ | Mức miễn phí | Khi vượt mức (gói Free) | Worker này dùng tối đa |
|---|---|---|---|
| Workers AI | 10 000 Neurons/ngày, **dùng chung cho mọi Worker của tài khoản**, làm mới 00:00 UTC (7:00 giờ Việt Nam) | Yêu cầu bị từ chối (lỗi 3036). Gói Free không có giá vượt mức (trang giá ghi "N/A") | Ngân sách 8 000 Neurons/ngày (`AI_DAILY_NEURON_BUDGET`, tối đa 9 500) |
| Workers | 100 000 yêu cầu/ngày | Yêu cầu bị từ chối | ≤ 400 lượt gọi AI/ngày |
| D1 | 5 triệu dòng đọc, 100 000 dòng ghi mỗi ngày; 5 GB | Truy vấn bị từ chối | Khoảng 4 dòng ghi mỗi lượt, tức ≤ 1 600 dòng/ngày |

- Mô hình mặc định là `@cf/google/gemma-4-26b-a4b-it`, giá 9 091 / 27 273 Neurons cho 1 triệu token vào / ra. Theo ước tính, mỗi lượt hỏi tốn khoảng **18–20 Neurons**, nên 8 000 Neurons đủ cho khoảng 400 lượt/ngày.
- Worker **không bao giờ** tự đổi sang mô hình trả phí hay dịch vụ khác. `AI_MODEL` chỉ nhận các mô hình trong danh sách ở `src/ai.js`; giá trị lạ thì dùng mô hình mặc định.
- Khi hết ngân sách: Worker dừng ngay, trả lời "Hôm nay Trợ lý AI đã hết lượt miễn phí…". Hôm sau lượt tự mở lại.
- **Không** bật Workers Paid, **không** thêm thẻ thanh toán. Mức miễn phí có giới hạn, không phải vô hạn. Nguồn:
  - https://developers.cloudflare.com/workers-ai/platform/pricing/
  - https://developers.cloudflare.com/workers/platform/pricing/
  - https://developers.cloudflare.com/d1/platform/pricing/

## 3. Triển khai trên Cloudflare Dashboard (không cần dòng lệnh)

Tên trên giao diện Cloudflare có thể khác đôi chút theo thời gian. Mỗi bước đều có cách kiểm tra kết quả.

### Bước 1 – Sao lưu Worker hiện tại (`mathkids-ai-api`)
1. Vào https://dash.cloudflare.com → **Compute (Workers)** → **Workers & Pages** → bấm **mathkids-ai-api**.
2. Bấm **Edit code** (biểu tượng `</>`).
3. Với **từng tệp** ở danh sách bên trái: bấm vào tệp, chọn hết (Ctrl+A), chép (Ctrl+C), dán vào một tệp trên máy, ví dụ `mathkids-ai-api-backup-2026-12-13.js`.
   - Để tệp sao lưu **ngoài** thư mục dự án và không đưa lên GitHub.
   - Nếu mã cũ có ghi sẵn khoá hay mật khẩu thì phải giữ kín.
4. Quay lại trang của Worker → tab **Settings** → **Variables and Secrets** và **Bindings**: chụp màn hình để nhớ cấu hình cũ. Giá trị của Secret không xem được, chỉ cần nhớ **tên**.
5. Tab **Deployments** (hoặc **Versions**) lưu các phiên bản cũ. Nếu cần, có thể **Rollback** về bản trước. Đây là đường lui thứ hai, sau tệp sao lưu.

> Nếu Worker cũ đang được dùng cho việc khác, đừng ghi đè. Hãy tạo Worker **mới**: **Create** → **Start with Hello World!** → đặt tên, ví dụ `mathkids-ai`. Sau đó làm các bước dưới đây với Worker mới. Địa chỉ ở Bước 6 cũng đổi theo tên mới.

### Bước 2 – Tạo cơ sở dữ liệu D1 `mathkids-ai`
1. **Storage & Databases** → **D1 SQL Database** → **Create** → tên `mathkids-ai` → **Create**.
2. Mở cơ sở dữ liệu vừa tạo → tab **Console**.
3. Dán toàn bộ nội dung `worker/schema.sql` → **Execute**.
   - Nếu Console báo lỗi khi chạy nhiều lệnh một lúc, dán và chạy **từng** câu `CREATE TABLE … ;` một.
4. Kiểm tra: chạy `SELECT name FROM sqlite_master WHERE type='table';`. Kết quả phải có `ai_user_usage` và `ai_global_usage`.

### Bước 3 – Gắn binding cho Worker
Trang Worker → **Settings** → **Bindings** → **Add**:

| Loại | Tên biến (Variable name) | Giá trị |
|---|---|---|
| **D1 database** | `DB` | chọn `mathkids-ai` |
| **Workers AI** | `AI` | Giữ nguyên nếu đã có. Nếu chưa có thì thêm, tên phải đúng `AI` |

### Bước 4 – Biến và Secret
Trang Worker → **Settings** → **Variables and Secrets** → **Add**:

| Tên | Loại | Giá trị | Bắt buộc |
|---|---|---|---|
| `ALLOWED_ORIGINS` | Text | `https://trung-son.github.io,http://localhost:5173,http://localhost:4173` | Có |
| `FIREBASE_PROJECT_ID` | Text | `mathkids-190ad` | Có (mặc định cũng là giá trị này) |
| `USAGE_SALT` | **Secret** | Một chuỗi ngẫu nhiên dài, tự tạo | Nên có |
| `AI_MODEL` | Text | `@cf/google/gemma-4-26b-a4b-it` | Không |
| `AI_USER_DAILY_LIMIT` | Text | `20` (1–200) | Không |
| `AI_MIN_INTERVAL_MS` | Text | `3000` | Không |
| `AI_MAX_QUESTION_CHARS` | Text | `500` (tối đa 500) | Không |
| `AI_DAILY_NEURON_BUDGET` | Text | `8000` (tối đa 9 500) | Không |
| `AI_DAILY_GLOBAL_MAX_REQUESTS` | Text | `400` | Không |
| `AI_TIMEOUT_MS` | Text | `25000` | Không |
| `AI_REQUIRE_VERIFIED_EMAIL` | Text | `1` = chỉ tài khoản đã xác minh email mới được hỏi | Không (mặc định tắt) |

`USAGE_SALT` dùng để băm mã tài khoản trước khi lưu vào D1. Tự tạo trên máy, ví dụ chạy trong PowerShell: `[guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()`. Đừng gửi giá trị này cho ai, kể cả Claude. Sau khi đã dùng thì **đừng đổi**: đổi giữa ngày sẽ làm sổ đếm lượt của học sinh bắt đầu lại.

### Bước 5 – Dán mã và Deploy
1. Trên máy, mở `worker/dashboard/worker.js` (khoảng 55 KB) → chọn hết → chép.
2. Trang Worker → **Edit code** → mở tệp chính (thường là `worker.js`) → chọn hết → dán đè → **Deploy**.
   - Nếu Worker cũ có nhiều tệp: tệp mới đã gồm đủ mọi thứ. Các tệp cũ không còn được dùng tới.

### Bước 6 – Kiểm tra
Mở trên trình duyệt: `https://mathkids-ai-api.<tên-miền-con>.workers.dev/v1/health`. Tên miền con có trong trang Worker, mục **Domains & Routes**.

Kết quả đúng:
```json
{"ok":true,"service":"mathkids-ai","version":"1.0.0","model":"gemma-4-26b-a4b","bindings":{"ai":true,"db":true}}
```
- `"db":false` → xem lại Bước 3 (tên phải đúng `DB`).
- `"ai":false` → thiếu binding Workers AI tên `AI`.

Địa chỉ website cần dùng là địa chỉ trên, thay `/v1/health` bằng **`/v1/ai`**.

### Bước 7 – Bật Trợ lý AI trên website
- **GitHub Pages:** repository → **Settings** → **Secrets and variables** → **Actions** → tab **Variables** → **New repository variable**:
  - Name: `VITE_AI_API_URL`
  - Value: `https://mathkids-ai-api.<tên-miền-con>.workers.dev/v1/ai`
  - Lần build sau (`deploy.yml`, khi có push lên `main`) sẽ bật Trợ lý AI. Đây là địa chỉ công khai, không phải bí mật.
- **Máy cá nhân (tuỳ chọn):** thêm dòng `VITE_AI_API_URL=…/v1/ai` vào `.env.local`, rồi chạy lại `npm run dev`.

Khi chưa có `VITE_AI_API_URL`, website chạy như cũ: không có mục Trợ lý AI và không có nút "Hỏi AI".

## 4. Quay lui nếu có sự cố
- Gỡ biến `VITE_AI_API_URL` trên GitHub, rồi build lại: website tắt AI ngay, mọi chức năng khác vẫn chạy.
- Worker: tab **Deployments** → **Rollback**, hoặc dán lại mã từ tệp sao lưu ở Bước 1.
- D1 chỉ chứa sổ đếm. Xoá cơ sở dữ liệu không ảnh hưởng tiến độ học (tiến độ nằm ở Firestore và trên máy học sinh).

## 5. Bảo mật và quyền riêng tư

**Xác minh đăng nhập**
- Worker tự kiểm tra Firebase ID Token theo tài liệu Firebase:
  - chữ kí RS256, dùng khoá công khai của `securetoken@system.gserviceaccount.com`;
  - `kid`, `aud = mathkids-190ad`, `iss`, `exp`, `iat`, `auth_time`, `sub`.
- **Giới hạn (khác Admin SDK):**
  - Worker không phát hiện được token đã bị **thu hồi**: token vẫn dùng được tới khi hết hạn, tối đa khoảng 1 giờ sau khi đăng xuất hoặc đổi mật khẩu.
  - Vì vậy không nói Worker "an toàn ngang Admin SDK". Hậu quả lớn nhất trong khoảng thời gian đó là tốn lượt hỏi AI của chính tài khoản ấy. Worker không đọc hay ghi dữ liệu học tập.

**Không lưu, không ghi log**
- Worker không lưu token, email, UID thô hay nội dung câu hỏi / câu trả lời.
- Log chỉ có: chế độ, mô hình, thành công hay lỗi, mã lỗi, thời gian xử lý, số Neurons.

**D1 chỉ lưu**
- ngày;
- `SHA-256(USAGE_SALT + ":" + uid)`;
- số lượt;
- các mốc thời gian;
- tổng Neurons trong ngày.
- Dữ liệu cũ hơn 7 ngày tự được xoá.

**Mô hình chỉ nhận**
- câu hỏi đã che email / số điện thoại;
- vài lượt trò chuyện gần nhất;
- dữ liệu MathKids của câu / bài đang hỏi.

Mô hình **không** nhận token, email hay mã tài khoản.

**CORS**
- Chỉ các origin trong `ALLOWED_ORIGINS` được gọi từ trình duyệt. Origin lạ bị trả 403 và Worker không gọi mô hình.
- CORS chỉ có tác dụng với trình duyệt. Lớp chặn thật sự là token đăng nhập và sổ đếm D1.

## 6. Giao tiếp (API v1)
`POST /v1/ai` (giữ `POST /` để tương thích), `Content-Type: application/json`, `Authorization: Bearer <Firebase ID Token>`.

```json
{ "v": 1, "mode": "tutor", "message": "Vì sao 9 + 6 = 15?", "history": [{ "role": "user", "text": "…" }], "context": {} }
```

| `mode` | `message` | `context` |
|---|---|---|
| `tutor` (hỏi AI) | bắt buộc | `lessonTitle?` |
| `solve` (giải bài) | bắt buộc | `reveal?` (true = cho xem lời giải đầy đủ) |
| `explain` (vì sao sai) | tuỳ chọn | `question`, `correctAnswer` (đáp án của MathKids), `studentAnswer?`, `hint?`, `lessonTitle?`, `source?` |
| `lesson` (hỏi về bài học) | bắt buộc | `title`, `text` (nội dung MathKids tự viết), `topic?` |
| `textbook` (hỗ trợ SGK) | bắt buộc | `title`, `pages`, `book?`, `focus?`, `text?`, `topic?` (chỉ số trang và tên mục, không có nội dung sách) |
| `analysis` (nhận xét học tập) | tuỳ chọn | `facts` (số liệu MathKids đã tính) |
| `exercise` (lời dẫn bài tập) | không có | `topic`, `level`, `items: [{ id, text }]` (1–3 đề) |

- Thành công: `{ ok: true, reply, data?, quota: { userRemaining, userLimit, resetAt }, usage: { neurons, estimated }, model }`. Ở chế độ `exercise`, `data.items = [{ id, intro }]`.
- Lỗi: `{ ok: false, error: { code, message } }`. Lỗi 429 / 503 có thêm `retryAfter` (giây) và header `Retry-After`.
- Mã lỗi:
  - `unauthenticated`, `invalid_token`, `token_expired`, `email_unverified`
  - `forbidden_origin`, `bad_request`, `bad_json`, `too_long`, `empty`, `too_large`, `unsupported_media_type`
  - `too_fast`, `busy`, `user_daily_limit`, `global_daily_limit`
  - `ai_quota_exhausted`, `ai_busy`, `ai_timeout`, `ai_unavailable`, `ai_error`
  - `limits_unavailable`, `auth_unavailable`, `not_found`, `method_not_allowed`, `internal`
