# MathKids – Báo cáo hệ thống Trợ lý AI

Ngày 13/12/2026 · nhánh `chore/firebase-deployment` · **chưa commit, chưa push, chưa deploy**

**Trạng thái:**
- Phần làm được trong repository đã xong và đã kiểm thử.
- Trợ lý AI **chưa chạy thật trên website**. Còn chờ chủ dự án làm 7 bước trên Cloudflare và GitHub (mục 12, 13).
- Khi chưa làm 7 bước đó, website chạy y như cũ: không có mục Trợ lý AI, không có nút AI nào.

Hướng dẫn từng bước, kèm cách kiểm tra từng bước: `worker/README.md`.

## Đối chiếu điều kiện hoàn thành

✅ xong và đã kiểm thử · ⏳ code xong, cần deploy mới chạy thật · ⚠️ có giới hạn, đã ghi rõ

| # | Điều kiện | Trạng thái |
|---|---|---|
| 1 | AI Tutor hoạt động | ⏳ Đã chạy trọn luồng: trình duyệt → Worker thật (chạy trong Node) → mô hình giả (E2E 65/65), và tệp Worker sẽ dán lên Cloudflare với token Firebase thật (12/12). **Chưa gọi Workers AI thật**: cần deploy. |
| 2 | Chat hoạt động | ✅ Gửi / nhận, Enter / Shift+Enter, đang trả lời, Dừng, Thử lại, Xoá, thông báo lỗi |
| 3 | Firebase Authentication tích hợp đúng | ✅ Dùng phiên Firebase Auth sẵn có; ID token chỉ nằm trong header; 401 thì làm mới token và thử lại đúng 1 lần |
| 4 | Worker xác thực token | ✅ RS256, chứng chỉ thật của Google, `aud` / `iss` / `exp` / `iat` / `auth_time` / `sub`. ⚠️ Không phát hiện token đã bị thu hồi (mục 15) |
| 5 | Giới hạn sử dụng | ✅ 20 lượt/học sinh/ngày, cách nhau ≥ 3 giây, mỗi lúc 1 lượt, câu hỏi ≤ 500 kí tự |
| 6 | Xử lý quota | ✅ Ngân sách 8 000 / 10 000 Neurons/ngày, ≤ 400 lượt/ngày. Hết quota thì dừng và báo dễ hiểu; không chuyển sang mô hình hay dịch vụ khác |
| 7 | Giao diện thân thiện | ✅ 6 mục, bong bóng trò chuyện, phép tính dễ đọc, sáng / tối, 360–1366 px, tương phản ≥ 4.5:1 |
| 8 | Giải thích câu sai | ✅ Nút "🤖 Hỏi AI vì sao sai" ở bài học, luyện tập, kết quả kiểm tra. Đáp án luôn là của MathKids |
| 9 | Tạo bài tập | ✅ Code tạo đề và đáp án rồi tự kiểm tra; AI chỉ viết câu dẫn (có kiểm tra); không ghi tiến độ |
| 10 | Phân tích tiến độ | ✅ Code tính số liệu; AI chỉ diễn đạt lại; thiếu dữ liệu thì không kết luận |
| 11 | Hỗ trợ nội dung bài học | ✅ Hỏi về bài học (nội dung MathKids tự viết), Hỗ trợ SGK (chỉ số trang và tên mục, không gửi PDF) |
| 12 | Không làm hỏng hệ thống cũ | ✅ 172 test cũ, validator, regression trên trình duyệt, Firebase thật (mục 6) |
| 13 | Không phát sinh dịch vụ tính phí | ✅ Chỉ dùng Workers Free, Workers AI (10 000 Neurons/ngày miễn phí), D1 Free. ⚠️ Tài khoản Cloudflare phải giữ ở gói **Free** (mục 14) |
| 14 | Các test liên quan vượt qua | ✅ 235/235 test Node (63 test AI mới) và các bộ kiểm thử ở mục 6 |
| 15 | Build production thành công | ✅ `npm run build` |
| 16 | Có tài liệu triển khai | ✅ Báo cáo này + `worker/README.md` |

---

## 1. Kiến trúc hệ thống

```
Học sinh – trình duyệt (GitHub Pages)
  Giao diện: trang /tro-ly-ai (6 mục), nút "🤖 Hỏi AI vì sao sai", thẻ ở Trang chủ, nút "🤖 Hỏi AI về bài này"
  AiContext   – trạng thái trò chuyện CHỈ trong bộ nhớ; mỗi lúc 1 yêu cầu; cách nhau ≥ 3 giây; khách không bao giờ gửi
  aiTutor.js  – lấy Firebase ID token → POST → hạn giờ 35 giây, huỷ được, 401 thì làm mới token và thử lại 1 lần
        │  POST /v1/ai   Authorization: Bearer <Firebase ID token>   (không cookie, không referrer)
        ▼
Cloudflare Worker "mathkids-ai-api" (gói Workers Free)
  1. CORS: chỉ 3 nguồn được phép                          → 403
  2. POST + application/json + thân ≤ 16 KB              → 405 / 415 / 413
  3. Xác minh ID token (RS256, khoá công khai Google)    → 401 / 403
  4. Schema chặt cho 7 chế độ, câu hỏi ≤ 500 kí tự       → 400
  5. Sổ đếm D1: lượt của học sinh + ngân sách cả hệ thống → 429
  6. Gọi Workers AI (hạn giờ 25 giây) → dọn câu trả lời → ghi số Neurons đã dùng
        │                                    │
        ▼                                    ▼
  D1 "mathkids-ai" (chỉ sổ đếm)        Workers AI: @cf/google/gemma-4-26b-a4b-it
```

**Nguyên tắc**
- **Code quyết định, AI diễn đạt.** Đáp án, chấm điểm, tiến độ, đề bài tập và số liệu phân tích đều do code MathKids tính. AI chỉ giải thích, gợi ý hoặc viết câu dẫn. Không chỗ nào để AI ghi vào tiến độ.
- **Không có khoá API ở website.** Worker gọi Workers AI qua binding của Cloudflare. Website chỉ biết địa chỉ Worker (công khai).
- **Không lưu hội thoại.** Không lưu vào Firestore hay localStorage; tải lại trang là hết. Đổi tài khoản hoặc đăng xuất thì hội thoại bị xoá và yêu cầu đang chạy bị huỷ.
- **Tắt được hoàn toàn.** Thiếu `VITE_AI_API_URL` (hoặc thiếu cấu hình Firebase) thì `aiConfigured = false` và mọi thành phần AI không hiện.

**7 chế độ của Worker**

| Mục trên giao diện | `mode` | Gửi cho mô hình |
|---|---|---|
| Hỏi AI | `tutor` | Câu hỏi + tối đa 6 lượt gần nhất (mỗi lượt ≤ 600 kí tự) |
| Giải bài tập | `solve` | Đề bài. Mặc định chỉ gợi ý; em tự bật "cho em xem lời giải đầy đủ" thì mới có lời giải |
| Hỏi AI vì sao sai | `explain` | Đề, câu trả lời của em, **đáp án của MathKids** (`answerText`), cách làm |
| Hỏi về bài học | `lesson` | Nội dung bài do MathKids tự viết (≤ 4 000 kí tự) |
| Hỗ trợ SGK | `textbook` | Tên bài, số trang, tên các mục. **Không** có nội dung sách, không gửi PDF |
| Phân tích học tập | `analysis` | Số liệu code đã tính (không có câu hỏi hay câu trả lời gốc) |
| Tạo bài tập | `exercise` | Lời của tối đa 3 đề có lời văn, **không có đáp án** |

## 2. Các chức năng AI đã hoàn thành

**Trang `/tro-ly-ai` – 6 mục** (nhớ mục đang mở trên URL `?tab=…&bai=…`; đổi mục bằng chuột hoặc phím ← → Home End)
1. **💬 Hỏi AI** – gia sư Toán lớp 2: xưng "mình – em", câu ngắn, từng bước nhỏ, ưu tiên gợi ý, có câu hỏi gợi ý sẵn.
2. **🧩 Giải bài tập** – em gõ đề, trợ lý chỉ gợi ý bước đầu và hỏi lại. Em đã tự làm thì bật ô "cho em xem lời giải đầy đủ" để so sánh.
3. **🎲 Tạo bài tập** – chọn 1 trong 11 chủ đề (cộng, trừ, nhân, chia, số và so sánh, đo lường, xem giờ – ngày tháng, tiền, hình học, toán có lời văn, kiểm đếm – có thể / chắc chắn), mức độ (Cơ bản / Trung bình / Nâng cao), dạng (Trắc nghiệm / Điền số / Có lời văn).
   - Đề và đáp án lấy từ bộ sinh câu hỏi sẵn có của trang Luyện tập, rồi được code kiểm tra lại.
   - Nút tuỳ chọn "Nhờ AI viết lời dẫn": AI viết 1 câu mở đầu cho tối đa 3 đề có lời văn. Câu dẫn chỉ được dùng khi qua kiểm tra: không chữ số, không từ chỉ số lượng hay phép tính, không câu hỏi, không link, không nhân vật mới. Câu dẫn hiện **riêng**, có nhãn "Lời dẫn AI"; đề gốc không bị sửa.
   - Làm bài ngay trên trang (Enter = Kiểm tra). Điểm chỉ đếm tại chỗ, **không ghi vào tiến độ**.
4. **📊 Phân tích học tập** – code tính từ tiến độ đã lưu: tỉ lệ đúng theo chủ đề, điểm mạnh (≥ 85 %), cần ôn (< 65 %), xu hướng 7 ngày, bài nên học tiếp.
   - Dưới 15 câu trả lời thì ghi "chưa đủ dữ liệu", không kết luận.
   - Nút "Nhờ AI nhận xét" gửi **số liệu đã tính**; AI chỉ viết lời nhận xét. Khi chưa đủ dữ liệu, nút này khoá.
5. **📚 Hỏi về bài học** – chọn 1 trong 75 bài, hỏi về nội dung bài (gửi kèm phần MathKids tự viết: mục tiêu, ghi nhớ, ví dụ…).
6. **📖 Hỗ trợ SGK** – hiện các mục và số trang SGK của bài. Nút "Mở SGK trang …" mở đúng cửa sổ SGK nổi sẵn có. Trợ lý hướng dẫn cách đọc trang sách nhưng **không xem được sách** và không bịa nội dung trang.

**Gắn vào chỗ học sẵn có**
- **"🤖 Hỏi AI vì sao sai"** ở câu làm sai trong bài học (Khởi động, Thực hành, Vận dụng), trang Luyện tập (phản hồi từng câu và bảng tổng kết), trang Kết quả kiểm tra.
  - Mở hộp thoại "Vì sao chưa đúng?". Hộp này luôn ghi **đáp án đúng của MathKids** (✅ MathKids), câu trả lời của em, rồi mới đến lời giải thích của AI, kèm dòng nhắc "Trợ lý AI có thể nhầm. Đáp án đúng, điểm và tiến độ luôn do MathKids tính – AI không thay đổi được."
  - Mở lại cùng câu thì dùng lại câu trả lời cũ, không tốn thêm lượt.
- **Đầu mỗi bài học:** nút "🤖 Hỏi AI về bài này".
- **Trang chủ:** thẻ "Trợ lý AI MathKids".
- **Thanh bên (> 760 px):** mục "Trợ lý AI".
- **Thanh trên của điện thoại:** nút 🤖, chỉ hiện khi vừa chỗ (420–760 px; chữ lớn: 440–760 px). Đo ngày 13/12/2026: ở 360 px thanh trên đã kín, thêm nút sẽ làm tràn. **Thanh điều hướng dưới giữ nguyên 6 cột.**

**Minh bạch với phụ huynh:** trang `/dieu-khoan` có thêm mục "Trợ lý AI" (khi AI bật), nói rõ:
- câu hỏi được gửi tới máy chủ MathKids trên Cloudflare rồi tới Cloudflare Workers AI;
- không gửi email / mật khẩu / mã tài khoản cho AI;
- Cloudflare không lưu, không dùng nội dung để huấn luyện;
- MathKids không lưu cuộc trò chuyện; sổ đếm dùng mã băm, xoá sau 7 ngày;
- AI có thể nhầm.

**Khách (chưa đăng nhập)**
- Xem được phần giới thiệu, Phân tích học tập (phần code), Tạo bài tập (phần code).
- Chỗ cần AI thì hiện lời mời "Đăng nhập để hỏi Trợ lý AI". Đăng nhập xong thì quay lại đúng chỗ.
- **Không bao giờ gửi yêu cầu** tới Worker (E2E A7 đếm 0 yêu cầu).

**Trò chuyện**
- Bong bóng của em và của trợ lý; danh sách, chữ đậm, phép tính hiện nổi bật (`7 + 5 = 12`). Phép tính dài tự xuống dòng ở màn hẹp.
- Enter gửi, Shift+Enter xuống dòng. Enter khi đang gõ bằng bộ gõ tiếng Việt không gửi. Enter liên tiếp chỉ gửi 1 lần.
- Đang chờ: "Trợ lý đang suy nghĩ…" kèm nút ⏹ Dừng. Lỗi thì có nút Thử lại / Hỏi lại.
- Hiện số lượt còn lại "Hôm nay còn N/20 lượt", đếm kí tự "…/500", nút Xoá cuộc trò chuyện.
- Em lỡ gõ email hay số điện thoại: ô nhập hiện ngay lời nhắc "🔒 Em đừng gửi email hay số điện thoại nhé…", và website tự che đi trước khi gửi.

**Thông báo lỗi dễ hiểu** cho mọi trường hợp:
- chưa đăng nhập, phiên hết hạn, tài khoản vừa đổi;
- hỏi nhanh quá, đang trả lời câu trước;
- hết 20 lượt ("Lượt mới bắt đầu lúc 07:00…"), hết quota miễn phí của cả hệ thống;
- mô hình bận / quá giờ, mất mạng, máy chủ lỗi.

## 3. Các chức năng chưa hoàn thành

| Chức năng | Lí do | Việc tiếp theo |
|---|---|---|
| **Chạy thật trên Cloudflare** | Cần chủ dự án sao lưu Worker cũ, tạo D1, gắn binding, dán mã, thêm GitHub Variable | Làm theo mục 12–13. Sau đó Claude chạy thử với tài khoản `@example.com` tạm, đo số Neurons thật mỗi lượt, kiểm tra chất lượng tiếng Việt của mô hình |
| **Chất lượng câu trả lời của mô hình thật** | Mọi kiểm thử dùng mô hình giả, vì gọi mô hình thật cần Worker đã deploy | Như trên. Nếu gemma-4 trả lời tiếng Việt chưa tốt, đổi `AI_MODEL` sang mô hình khác trong danh sách cho phép (đều trong gói Free) |
| **Nhận diện ảnh đề toán** | Đề bài yêu cầu chưa bật ở bản đầu. Đã nghiên cứu (mục dưới) | Chỉ thử khi xác minh được cách gửi ảnh và cách tính Neurons cho ảnh |
| **Lưu lịch sử trò chuyện** | Đề bài yêu cầu không lưu ở bản đầu (quyền riêng tư) | — |
| **Phát hiện token bị thu hồi** | Cần Firebase Admin SDK hoặc gọi thêm dịch vụ Google; Worker hiện chỉ kiểm chữ kí và hạn | Chấp nhận rủi ro (mục 15) |
| **Chữ hiện dần khi trợ lý trả lời (streaming)** | Không bắt buộc; câu trả lời ngắn (40–120 từ) | Có thể làm sau |

**Nghiên cứu nhận diện ảnh** (tài liệu Cloudflare, đọc ngày 13/12/2026)
- `@cf/google/gemma-4-26b-a4b-it` có nhãn "Vision", nhưng trang mô hình **không ghi định dạng gửi ảnh**.
- `@cf/meta/llama-4-scout-17b-16e-instruct` và `@cf/meta/llama-3.2-11b-vision-instruct` cũng có nhãn "Vision". Mô hình llama-3.2-vision còn đòi đồng ý giấy phép Meta trước khi dùng.
- Trang giá **không ghi cách tính Neurons cho ảnh** gửi vào mô hình ngôn ngữ. Vì vậy không thể bảo đảm ảnh nằm trong 10 000 Neurons/ngày.
- Ảnh trẻ tự chụp dễ lộ mặt, tên, trường lớp. Quy tắc của dự án là không yêu cầu trẻ cung cấp ảnh.
- **Kết luận:** chưa bật.
- Nếu làm sau, cần:
  - thử trên một Worker riêng;
  - chỉ cho người lớn chụp đề in sẵn;
  - thu nhỏ ảnh và xoá EXIF ngay trên trình duyệt;
  - không lưu ảnh;
  - đo Neurons của từng ảnh trước khi mở cho học sinh.

## 4. Các file đã tạo

| File | Dòng | Vai trò |
|---|---|---|
| `worker/src/index.js` | 208 | Điểm vào Worker: thứ tự kiểm tra, `GET /v1/health`, `POST /v1/ai` |
| `worker/src/http.js` | 89 | CORS, trả JSON, đọc thân yêu cầu có giới hạn |
| `worker/src/auth.js` | 215 | Xác minh Firebase ID token (RS256, đọc khoá từ chứng chỉ X.509 của Google, lưu tạm theo `Cache-Control`) |
| `worker/src/validate.js` | 135 | Schema 7 chế độ, chuẩn hoá chữ, giới hạn độ dài |
| `worker/src/limits.js` | 128 | Sổ đếm D1: giữ chỗ nguyên tử, ngân sách Neurons, trả lượt khi mô hình lỗi |
| `worker/src/prompts.js` | 190 | Lời nhắc gia sư lớp 2, chống chèn lệnh (`<du_lieu>`, mã canary), dọn câu trả lời |
| `worker/src/ai.js` | 119 | Danh sách mô hình được phép + giá Neurons, gọi mô hình có hạn giờ, phân loại lỗi |
| `worker/src/messages.js` | 34 | Câu báo lỗi tiếng Việt |
| `worker/schema.sql` | 22 | 2 bảng D1 |
| `worker/wrangler.toml` | 28 | Cấu hình mẫu (chỉ dùng nếu deploy bằng dòng lệnh) |
| `worker/build.mjs` | 64 | Gộp `worker/src/` thành 1 tệp |
| `worker/dashboard/worker.js` | 1 121 | Tệp đã gộp (≈ 55 KB) để dán vào Cloudflare Dashboard |
| `worker/README.md` | 194 | Hướng dẫn triển khai, bảo mật, API |
| `src/services/aiTutor.js` | 179 | Gọi Worker: token, hạn giờ, huỷ, thử lại 1 lần khi 401, kiểm tra phản hồi |
| `src/context/AiContext.jsx` | 189 | Trạng thái trò chuyện trong bộ nhớ, chống gửi trùng, chờ 3 giây, chặn khách |
| `src/domain/ai/text.js` | 39 | Giới hạn 500 kí tự, che email / số điện thoại, chọn lịch sử gửi kèm |
| `src/domain/ai/errors.js` | 71 | Mã lỗi → câu thông báo cho trẻ |
| `src/domain/ai/payloads.js` | 125 | Dữ liệu gửi cho từng chế độ (vì sao sai, bài học, SGK) |
| `src/domain/ai/insights.js` | 189 | Phân tích học tập bằng code (ngưỡng, xu hướng, gợi ý) |
| `src/domain/ai/exercises.js` | 160 | Bài tập AI: tạo đề, kiểm tra đáp án, kiểm tra lời dẫn |
| `src/domain/ai/format.js` | 89 | Hiển thị câu trả lời: phép tính, danh sách, chữ đậm (không dùng HTML thô) |
| `src/pages/AiHubPage.jsx` | 235 | Trang `/tro-ly-ai` (6 mục) |
| `src/components/ai/` | 718 | `AiChat`, `AiThread`, `AiRichText`, `AiExplain` (nút + hộp "vì sao sai"), `AiGate` (lời mời đăng nhập), `AiInsightsPanel`, `AiExerciseLab`, `LessonPicker`, `aiConstants` |
| `src/styles/ai.css` | 227 | Giao diện AI (dùng token màu sẵn có, sáng / tối, giảm chuyển động) |
| `scripts/tests/aiWorker.test.mjs` | 559 | 30 test Worker |
| `scripts/tests/aiWorkerBundle.test.mjs` | 34 | 2 test: tệp gộp mới nhất và chạy được |
| `scripts/tests/aiWorkerKit.mjs` | 151 | D1 giả (`node:sqlite`), kí token thử, AI giả |
| `scripts/tests/aiDomain.test.mjs` | 358 | 17 test hàm thuần phía web |
| `scripts/tests/aiTutor.test.mjs` | 270 | 14 test dịch vụ gọi Worker |
| `MATHKIDS_AI_REPORT.md` | — | Báo cáo này |

Không thêm thư viện. `package.json` và `package-lock.json` không đổi.

## 5. Các file đã sửa

| File | Thay đổi |
|---|---|
| `src/App.jsx` | `AiProvider` bọc trong phiên (đổi phiên thì tạo lại); route lazy `/tro-ly-ai` |
| `src/main.jsx` | Nạp `styles/ai.css` |
| `src/data/navigation.js` | `AI_NAV` (chỉ thanh bên; không thêm vào thanh dưới) |
| `src/components/layout/AppLayout.jsx` | Mục "Trợ lý AI" ở thanh bên, nút 🤖 ở thanh trên – đều chỉ khi AI bật |
| `src/components/lesson/QuizItem.jsx` | Prop tuỳ chọn `ai`: câu sai có nút "Hỏi AI vì sao sai". Chấm điểm và phím Enter không đổi |
| `src/pages/LessonPage.jsx` | Nút "Hỏi AI về bài này"; truyền `ai` cho câu hỏi trong bài |
| `src/pages/PracticeSessionPage.jsx` | Nút "Hỏi AI vì sao sai" ở phản hồi câu sai và bảng tổng kết |
| `src/pages/TestResultPage.jsx` | Nút "Hỏi AI vì sao sai" ở câu sai |
| `src/pages/HomePage.jsx` | Thẻ "Trợ lý AI MathKids" |
| `src/pages/TermsPage.jsx` | Mục "5. Trợ lý AI" trên trang Điều khoản & Quyền riêng tư, **chỉ hiện khi AI bật**; các mục sau tự đánh số lại. Lí do: mục "Thay đổi" của trang hứa cập nhật **trước** khi cách xử lí dữ liệu đổi. **Chủ dự án nên đọc lại câu chữ.** |
| `.github/workflows/deploy.yml` | Truyền `VITE_AI_API_URL` từ repository Variables lúc build |
| `.env.example` | Mẫu `VITE_AI_API_URL=` (bỏ trống = AI tắt) |
| `README.md`, `CLAUDE.md`, `MATHKIDS_WORK_CHECKLIST.md` | Tài liệu cho phần AI |

**Không đổi:**
- nội dung 75 bài / 825 câu, logic chấm điểm, cấu trúc tiến độ v1 / v2;
- khoá LocalStorage, `firestore.rules`, cấu hình Firebase;
- `vite.config.js`, `package.json`, `.gitignore`.

## 6. Kết quả test

Chạy lần lượt trên máy (Windows 11, Node 24, Chrome headless). Chỉ ghi những gì đã thật sự chạy.

| Kiểm thử | Kết quả |
|---|---|
| `node --test scripts/tests/*.test.mjs` | **235/235 đạt** (172 cũ + 63 mới: Worker 30, tệp gộp 2, hàm thuần AI 17, dịch vụ gọi Worker 14) |
| `npm run validate:lessons` | "✓ Không có lỗi" (75 bài, 825 câu; ngoại lệ đã duyệt `[bai-14]`) |
| `npm run build` | Thành công (mục 7) |
| E2E Trợ lý AI trên trình duyệt (bản build có AI bật, Worker thật chạy trong Node, D1 giả, mô hình giả) | **65/65 đạt** |
| Tệp `worker/dashboard/worker.js` + **token Firebase thật** + chứng chỉ thật của Google (tài khoản thử `@example.com`, đã xoá) | **12/12 đạt** |
| Hồi quy khi AI **tắt** (bản build không có `VITE_AI_API_URL`, giống GitHub Pages hiện nay) | Bộ hồi quy chung 18/18; phím Enter 38/38 (1366 px sáng, 360 px tối); hộp "Nộp bài nhé?" 43/43 (4 cấu hình); tài khoản + đồng bộ (Firebase giả) 40/40; 8 trò chơi đều chơi tới 3★ (360 px tối, 1366 px sáng); 26 trang × 2 cấu hình mở được, 0 lỗi console. Tương phản: giống mốc GĐ 3 |
| Hồi quy khi AI **bật** | Bộ hồi quy chung 18/18; Enter 38/38 × 2; hộp "Nộp bài nhé?" 44/44 (1366 px sáng), 43/43 (360 px tối); 26 trang × 2 cấu hình, 0 lỗi console |
| `npm run check:firebase` (Firebase thật; tài khoản thử `@example.com`, tự xoá) | **21/21 đạt**: Auth, Firestore, Security Rules, xoá tài khoản – như GĐ 3 |
| Ước lượng CPU của Worker (chạy trong Node, 500 yêu cầu × 3 loại × 3 lần) | Trung bình 1,2–1,9 ms/yêu cầu; 99 % yêu cầu ≤ 6,3 ms (giới hạn gói Free: 10 ms). Chi tiết và giới hạn của phép đo: mục 15 |

Ghi chú về hồi quy:
- Script đo trạng thái nút (`ui-check`) báo cờ hover / active của một nút lệch giữa các lần chạy. Nguyên nhân: script rê chuột tới nút khi nút chưa được cuộn vào khung nhìn, mà đề luyện tập là ngẫu nhiên. Mọi số đo tương phản giống hệt mốc GĐ 3; không phải lỗi website.
- Viền ô nhập số (`num-input`) có tương phản 1,65:1. Lỗi này đã có trong mốc GĐ 3; lần đo này chỉ có thêm 1 dòng của cùng ô ở trạng thái khác (do đề ngẫu nhiên). Không do phần AI, nên chưa sửa (ngoài phạm vi).

**E2E Trợ lý AI – 65 mục**
- **Khách:** 6 mục, lời mời đăng nhập, Phân tích và Tạo bài tập bằng code vẫn dùng được, nút "vì sao sai" mở lời mời đăng nhập, **0 yêu cầu tới Worker**.
- **Trò chuyện:**
  - gửi / nhận; CORS thật (preflight 204 rồi POST 200 kèm Bearer);
  - mô hình không nhận token / uid / email;
  - Shift+Enter; bộ gõ tiếng Việt; Enter đúp chỉ gửi 1 lần; chờ 3 giây;
  - đang suy nghĩ, Dừng, Hỏi lại, máy chủ "busy", Thử lại;
  - mô hình quá tải (3040), mất mạng rồi có mạng lại.
- **Tài khoản:** đổi tài khoản khi đang chờ (hội thoại cũ bị xoá, câu trả lời cũ không hiện cho tài khoản mới), Firebase đổi tài khoản ở tab khác (không gửi), đăng xuất (xoá hội thoại), localStorage / sessionStorage không có token hay nội dung trò chuyện.
- **Vì sao sai:**
  - hộp thoại có tiêu điểm ở tiêu đề;
  - gửi kèm đáp án `answerText` của MathKids;
  - Enter khi hộp mở không chấm lại hay chuyển câu; Esc đóng và trả tiêu điểm;
  - mở lại không tốn lượt; đóng rồi Enter vẫn "Câu tiếp theo" như cũ.
- **Bài học, SGK, bài tập, phân tích:**
  - bài học gửi nội dung MathKids, không gửi PDF; SGK mở cửa sổ nổi;
  - lời dẫn có chữ số bị loại; chỉ gửi lời đề, không gửi đáp án;
  - bài tập AI không ghi tiến độ; phân tích thiếu dữ liệu thì không kết luận.
- **Giao diện:**
  - 360 / 768 / 1366 px × sáng / tối không tràn ngang (cả phép tính dài);
  - thanh trên 360 px không tràn; nút 🤖 chỉ hiện khi vừa chỗ; thanh dưới đúng 6 mục;
  - tương phản ≥ 4.5:1 ở 69 lần đo (khoảng 2 150 dòng chữ);
  - 0 lỗi JavaScript.
- **Điều khoản:** khi AI bật, trang Điều khoản có mục "5. Trợ lý AI" (nhắc Cloudflare Workers AI, không lưu hội thoại, mã băm); các mục đánh số liên tục 1–8; 360 px không tràn.
- **Quota:** hết 20 lượt ("Lượt mới bắt đầu lúc 07:00"), Workers AI hết 10 000 Neurons (3036) thì Worker chặn trước khi gọi mô hình. D1 chỉ có mã băm; log của Worker không có nội dung.

**Token thật (12 mục):**
- Tệp gộp trả `/v1/health` đúng; token thật được chấp nhận (RS256, `kid`, chứng chỉ thật).
- D1 chỉ có mã băm 64 kí tự hex; mô hình và log không có token / uid / email; khoá công khai được dùng lại, không tải lại.
- Sửa 1 kí tự chữ kí hoặc nội dung → 401; dự án khác → 401; bật `AI_REQUIRE_VERIFIED_EMAIL=1` với tài khoản chưa xác minh → 403; không có token → 401.
- Ghi nhận thêm: sau khi **xoá** tài khoản, token cũ vẫn được Worker chấp nhận. Đúng với giới hạn đã ghi ở mục 15.

**Chưa kiểm thử được:**
- Workers AI thật, D1 thật, Worker trên Cloudflare: cần deploy.
- Thiết bị thật, Safari / Firefox, trình đọc màn hình thật.
- Các script kiểm thử trình duyệt nằm **ngoài repo** (giống các giai đoạn trước); repo chỉ có test Node.

## 7. Kết quả build

- `npm run build`: thành công.
  - Trang Trợ lý AI là chunk lazy riêng `AiHubPage-*.js` **33,65 kB** (gzip 11,78 kB theo Vite), chỉ tải khi mở `/tro-ly-ai`. Bundle chính `index-*.js` 1 098,15 kB (gzip 306,05 kB theo Vite).
  - So với HEAD (trước khi có AI), cùng cấu hình Firebase, AI tắt (gzip đo bằng zlib mức 9):

    | Phần | HEAD | Hiện tại | Chênh |
    |---|---|---|---|
    | Bundle chính `index-*.js` | 1 072,94 kB (gzip 294,68) | 1 098,15 kB (gzip 302,69) | **+25,21 kB** (gzip +8,01) |
    | CSS `index-*.css` | 112,64 kB (gzip 21,94) | 122,92 kB (gzip 23,82) | +10,27 kB (gzip +1,87) |
    | Tổng JS (mọi chunk) | 2 341,23 kB (gzip 679,07) | 2 401,88 kB (gzip 699,39) | +60,66 kB (gzip +20,33), trong đó 33,65 kB là chunk lazy của trang AI |

  - Phần tăng ở bundle chính là mã AI dùng chung (`AiContext`, nút "Hỏi AI vì sao sai", hàm thuần). Mã này **vẫn được tải khi AI tắt** (thêm khoảng 8 kB gzip) nhưng không chạy.
  - Cảnh báo "chunk > 500 kB" đã có từ trước, không do phần AI.
- `node worker/build.mjs`: tạo `worker/dashboard/worker.js` (55 730 byte, 1 121 dòng). Test AB1 báo lỗi nếu tệp này cũ hơn mã nguồn; AB2 nạp tệp và trả lời đúng một yêu cầu.
- Bản build hiện tại **không có** `VITE_AI_API_URL`, nên AI tắt: không có mục, thẻ hay nút AI nào. Khác biệt duy nhất: ai gõ thẳng địa chỉ `/tro-ly-ai` sẽ thấy trang Trợ lý AI với dòng "Trợ lý AI chưa được bật trên trang này…" (Phân tích học tập và Tạo bài tập bằng code vẫn dùng được, không gửi gì đi). Trước đây địa chỉ đó là trang "không tìm thấy".

## 8. Kết quả kiểm tra bảo mật

| Yêu cầu | Cách làm | Bằng chứng |
|---|---|---|
| Không lưu Firebase ID token vào localStorage | Token lấy mỗi lần gửi, chỉ nằm trong header | AT2, AT14; E2E B21, B22; rà mã: không có `localStorage` / `sessionStorage` trong mã AI |
| Không đưa API key vào frontend | Website chỉ có địa chỉ Worker; Worker gọi Workers AI bằng binding | Rà mã: không có khoá nào trong tệp mới |
| Không ghi log token | Web không có `console.*` trong mã AI; Worker log 1 dòng JSON gồm chế độ, mô hình, đạt/lỗi, mã lỗi, thời gian, Neurons | AW30; E2E Z3; token thật R9 |
| Không gửi email / mật khẩu / định danh cho mô hình | Mô hình chỉ nhận câu hỏi (đã che email, số điện thoại) và dữ liệu MathKids | AW24; E2E B5; token thật R1c |
| Không gửi token cho mô hình | Như trên | AW24, R1c |
| Không lưu hội thoại vào Firestore | `AiContext` chỉ giữ trong bộ nhớ | E2E B20, B21 |
| Không đổi Security Rules | AI không đọc / ghi Firestore | `firestore.rules` không đổi |
| Không ghi đè dữ liệu học tập | AI không gọi hàm ghi tiến độ nào | E2E C15 |
| Worker xác minh token | RS256, `kid`, `aud`, `iss`, `exp`, `iat`, `auth_time`, `sub`; khoá Google lưu tạm theo `max-age` | AW6–AW11; token thật R1–R7 |
| Kiểm tra Origin, method, Content-Type, kích thước | 403 / 405 / 415 / 413; CORS chỉ 3 nguồn | AW1–AW4; E2E B4 |
| Kiểm tra schema, độ dài | 7 chế độ, trường lạ bị từ chối, câu hỏi ≤ 500 kí tự, bỏ kí tự ẩn / đảo chiều | AW12, AW13 |
| Chống spam, chạy đồng thời | 3 giây, 20 lượt/ngày, mỗi lúc 1 lượt (giữ chỗ nguyên tử trên D1) | AW14–AW16, AW18; E2E B8–B10, B13 |
| Quota, timeout | Ngân sách kiểm tra **trước** khi gọi mô hình; 3036 → khoá ngân sách hôm nay; hạn giờ 25 giây (Worker) / 35 giây (web) | AW19–AW21; AT10; E2E E0–E2 |
| Chèn lệnh (prompt injection) | Quy tắc ở lời nhắc hệ thống; dữ liệu trong `<du_lieu>` (thẻ do người dùng gõ bị xoá); mã canary chặn việc chép lời nhắc; bỏ link, LaTeX, `<think>` | AW24, AW26 |
| Hiển thị câu trả lời an toàn | Chỉ hiện chữ (React text node), **không** dùng `dangerouslySetInnerHTML` | Rà mã |
| UID không lưu thô | `SHA-256(USAGE_SALT + ":" + uid)`; số liệu cũ hơn 7 ngày tự xoá | AW17, AW23; E2E Z2; R1b |

**Giới hạn (không tuyên bố quá mức)**
- Worker tự xác minh token, **không an toàn ngang Firebase Admin SDK**. Worker không phát hiện token đã bị thu hồi hay tài khoản đã bị xoá / vô hiệu: token cũ vẫn dùng được tới khi hết hạn, tối đa khoảng 1 giờ (đã thấy thật ở R8).
  - Hậu quả lớn nhất: tốn lượt hỏi AI của chính tài khoản đó (≤ 20 lượt/ngày).
  - Worker không đọc hay ghi dữ liệu học tập.
- CORS chỉ có tác dụng với trình duyệt. Lớp chặn thật sự là token và sổ đếm D1.
- Chống chèn lệnh giảm rủi ro nhưng không thể bảo đảm 100 %. Vì vậy đáp án và điểm không bao giờ lấy từ AI.

## 9. Cấu hình Worker

**Binding** (Settings → Bindings)

| Loại | Tên | Giá trị |
|---|---|---|
| D1 database | `DB` | `mathkids-ai` |
| Workers AI | `AI` | — |

**Biến và Secret** (Settings → Variables and Secrets)

| Tên | Loại | Mặc định / giá trị | Ghi chú |
|---|---|---|---|
| `ALLOWED_ORIGINS` | Text | `https://trung-son.github.io,http://localhost:5173,http://localhost:4173` | Bắt buộc |
| `FIREBASE_PROJECT_ID` | Text | `mathkids-190ad` | Bắt buộc (mặc định đã đúng) |
| `USAGE_SALT` | **Secret** | Chuỗi ngẫu nhiên tự tạo | Nên có. Không gửi cho ai, không đổi |
| `AI_MODEL` | Text | `@cf/google/gemma-4-26b-a4b-it` | Chỉ nhận mô hình trong danh sách cho phép |
| `AI_USER_DAILY_LIMIT` | Text | `20` | 1–200 |
| `AI_MIN_INTERVAL_MS` | Text | `3000` | ≥ 1 000 |
| `AI_MAX_QUESTION_CHARS` | Text | `500` | 50–500 |
| `AI_DAILY_NEURON_BUDGET` | Text | `8000` | 100–9 500 (không thể đặt quá 9 500) |
| `AI_DAILY_GLOBAL_MAX_REQUESTS` | Text | `400` | 1–5 000 (ngân sách Neurons vẫn chặn trước) |
| `AI_TIMEOUT_MS` | Text | `25000` | ≤ 60 000 |
| `AI_REQUIRE_VERIFIED_EMAIL` | Text | (trống) | `1` = chỉ tài khoản đã xác minh email mới được hỏi |

**Mô hình được phép** (đều chạy trong 10 000 Neurons miễn phí; không có mô hình nào cần gói trả phí)

| Mô hình | Neurons / 1 triệu token (vào / ra) |
|---|---|
| `@cf/google/gemma-4-26b-a4b-it` (mặc định) | 9 091 / 27 273 |
| `@cf/aisingapore/gemma-sea-lion-v4-27b-it` | 31 876 / 50 488 |
| `@cf/meta/llama-3.1-8b-instruct-fp8` | 13 778 / 26 128 |
| `@cf/meta/llama-4-scout-17b-16e-instruct` | 24 545 / 77 273 |

Đường dẫn: `GET /v1/health` (kiểm tra binding), `POST /v1/ai` (giữ `POST /` để tương thích). Chi tiết API và mã lỗi: `worker/README.md` mục 6.

## 10. Cấu hình D1

Cơ sở dữ liệu `mathkids-ai`, tạo bằng `worker/schema.sql` (chạy lại nhiều lần không sao).

| Bảng | Khoá | Cột | Ý nghĩa |
|---|---|---|---|
| `ai_user_usage` | (`day`, `user_hash`) | `requests`, `last_at`, `inflight_until` | Số lượt trong ngày của mỗi học sinh, lần hỏi gần nhất, lượt đang chạy |
| `ai_global_usage` | `day` | `requests`, `neurons`, `reserved`, `failures`, `estimated` | Tổng của cả hệ thống trong ngày: lượt, Neurons đã dùng, Neurons đang giữ chỗ, số lỗi, số lượt phải ước lượng |

- **Chỉ lưu:** ngày (UTC), mã băm tài khoản, các con số trên. Không lưu UID thô, email, câu hỏi hay câu trả lời.
- Dữ liệu cũ hơn 7 ngày tự xoá (mỗi ngày một lần).
- Mỗi lượt hỏi chỉ ghi vài dòng (tối đa khoảng 1 600 dòng/ngày), rất xa mức 100 000 dòng ghi/ngày.
- Xoá cơ sở dữ liệu không ảnh hưởng tiến độ học; chỉ làm sổ đếm bắt đầu lại.

## 11. Các biến môi trường

| Nơi | Biến | Vai trò |
|---|---|---|
| Website – GitHub repository **Variables** | `VITE_AI_API_URL` | Địa chỉ `https://…workers.dev/v1/ai`. Công khai, **không phải bí mật**. Trống thì AI tắt |
| Website – máy cá nhân `.env.local` (tuỳ chọn) | `VITE_AI_API_URL` | Như trên, khi chạy `npm run dev` |
| Website (đã có) | `VITE_FIREBASE_*` | Không đổi. Thiếu thì AI cũng tắt (vì cần đăng nhập) |
| Worker | Xem mục 9 | `USAGE_SALT` là Secret; các biến khác là Text |

- `aiTutor.js` chỉ nhận địa chỉ `https://`, hoặc `http://localhost` khi chạy thử. Địa chỉ có tài khoản / query trong URL bị từ chối.
- Website không có biến bí mật nào cho AI.

## 12. Cách deploy bằng Cloudflare Dashboard

Làm theo `worker/README.md` mục 3 (có cách kiểm tra từng bước). Tóm tắt:

1. **Sao lưu Worker hiện tại `mathkids-ai-api`:**
   - Edit code → chép từng tệp ra một tệp trên máy, **ngoài** thư mục dự án;
   - chụp màn hình Settings (Variables, Bindings);
   - nhớ rằng tab Deployments cho phép Rollback.
   - Nếu Worker cũ đang dùng cho việc khác, tạo Worker **mới** thay vì ghi đè.
2. **Tạo D1:** Storage & Databases → D1 → Create `mathkids-ai` → Console → dán `worker/schema.sql` → Execute. Kiểm tra bằng `SELECT name FROM sqlite_master WHERE type='table';`.
3. **Binding:** `DB` → `mathkids-ai`; `AI` → Workers AI.
4. **Biến và Secret:** `ALLOWED_ORIGINS`, `FIREBASE_PROJECT_ID`, Secret `USAGE_SALT` (tự tạo, ví dụ bằng PowerShell `[guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()`).
5. **Dán mã:** mở `worker/dashboard/worker.js` → chép toàn bộ → Edit code → dán đè tệp chính → **Deploy**.
6. **Kiểm tra:** mở `https://mathkids-ai-api.<tên-miền-con>.workers.dev/v1/health`, phải thấy `"bindings":{"ai":true,"db":true}`.
7. **Bật trên website:** mục 13.

**Quay lui:**
- Gỡ biến `VITE_AI_API_URL` rồi build lại: AI tắt ngay.
- Worker: Deployments → Rollback, hoặc dán lại mã đã sao lưu.

## 13. Cách cấu hình GitHub Pages

1. GitHub → repository `trung-son/MathKids` → **Settings** → **Secrets and variables** → **Actions** → tab **Variables** → **New repository variable**.
   - Name: `VITE_AI_API_URL`
   - Value: `https://mathkids-ai-api.<tên-miền-con>.workers.dev/v1/ai`
2. Lần push tiếp theo lên `main`, `deploy.yml` sẽ truyền biến này vào `npm run build`, và Trợ lý AI xuất hiện trên website.
3. Muốn tắt: xoá biến này rồi chạy lại workflow (hoặc push lần nữa).

- Không cần Secret nào cho AI trên GitHub.
- `base '/MathKids/'`, `basename`, đường dẫn PDF và `404.html` không đổi.
- Origin `https://trung-son.github.io` đã có trong `ALLOWED_ORIGINS`.

## 14. Hạn mức miễn phí đã xác minh

Đọc tài liệu chính thức của Cloudflare ngày **13/12/2026**:
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/platform/limits/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers-ai/platform/data-usage/

| Dịch vụ | Miễn phí | Khi vượt (gói Free) | MathKids dùng tối đa |
|---|---|---|---|
| Workers AI | 10 000 Neurons/ngày, **dùng chung cho cả tài khoản Cloudflare**, làm mới 00:00 UTC (7:00 giờ Việt Nam) | "further operations will fail with an error" (lỗi 3036). Cột gói Free ghi "N/A – Upgrade to Workers Paid" | 8 000 Neurons/ngày (ngân sách tự đặt), ≤ 400 lượt/ngày |
| Workers AI – tốc độ | 300 yêu cầu/phút (sinh văn bản) | Lỗi tạm thời | Mỗi học sinh 1 lượt / 3 giây |
| Workers | 100 000 yêu cầu/ngày; 10 ms CPU mỗi yêu cầu; 128 MB bộ nhớ | Yêu cầu bị từ chối | ≤ 400 lượt hỏi + vài lần mở `/v1/health` |
| D1 | 5 triệu dòng đọc, 100 000 dòng ghi mỗi ngày; 5 GB | Truy vấn bị từ chối | Khoảng 1 600 dòng ghi/ngày; vài KB dữ liệu |
| Firebase (gói Spark hiện có) | — | — | AI **không** dùng thêm Firestore. ID token do Firebase Auth cấp như khi đăng nhập |

- Mỗi lượt hỏi tốn khoảng **18–20 Neurons** (ước tính theo giá của gemma-4 và giới hạn độ dài). Số thật sẽ được đo sau khi deploy.
- Sau mỗi lượt, Worker ghi số Neurons thật từ `usage` của mô hình; thiếu thì dùng số ước lượng, có đánh dấu.
- **Không vô hạn:** tối đa khoảng 400 lượt/ngày cho cả website, mỗi học sinh 20 lượt.
- **Trang giá không nói thẳng** rằng tài khoản Free không bao giờ bị tính tiền; điều đó chỉ được suy ra từ việc gói Free không có giá vượt mức (ghi "N/A").
  - Giá vượt mức chỉ áp dụng cho Workers **Paid**: $0,011 / 1 000 Neurons.
  - Vì vậy: **giữ tài khoản ở gói Workers Free, không thêm thẻ thanh toán.**
- Một số mô hình chỉ chạy với gói trả phí (ví dụ kimi-k2.6, glm-5.3). Worker **không** cho chọn các mô hình này.
- Chính sách dữ liệu của Workers AI (trang cập nhật 16/10/2026):
  - không dùng nội dung để huấn luyện mô hình;
  - không giữ đầu vào / đầu ra của yêu cầu thường sau khi trả lời;
  - chỉ giữ siêu dữ liệu vận hành (thời gian, số Neurons…).

## 15. Những rủi ro còn lại

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Tài khoản Cloudflare chuyển sang Workers Paid (hoặc đã là Paid) thì phần vượt 10 000 Neurons bị tính tiền | Thấp nếu giữ Free | Giữ gói Free, không thêm thẻ. Ngân sách 8 000 Neurons/ngày của Worker vẫn chặn trước mức 10 000 |
| Worker khác trong cùng tài khoản dùng Workers AI thì 10 000 Neurons bị chia sẻ | Trung bình | Khi Cloudflare báo hết (3036), Worker dừng và báo "hết lượt miễn phí hôm nay"; không tính tiền ở gói Free |
| Một người tạo nhiều tài khoản để dùng hết quota chung trong ngày | Trung bình | Giới hạn chung 400 lượt / 8 000 Neurons bảo vệ chi phí, nhưng các học sinh khác có thể hết lượt sớm. Có thể bật `AI_REQUIRE_VERIFIED_EMAIL=1` |
| Token đã thu hồi / tài khoản đã xoá vẫn dùng được tối đa khoảng 1 giờ | Thấp | Chỉ tốn lượt của chính tài khoản đó; không truy cập được dữ liệu học tập |
| Mô hình trả lời sai, lạc đề hoặc tiếng Việt chưa tốt | Trung bình | Đáp án luôn của MathKids; lời nhắc giới hạn phạm vi; câu trả lời được dọn; có dòng "AI có thể nhầm". Cần đánh giá lại với mô hình thật |
| Trẻ gõ thông tin cá nhân (tên, trường) vào câu hỏi | Thấp | Email / số điện thoại bị che; lời nhắc dặn mô hình không hỏi, không nhắc lại; Workers AI không lưu nội dung |
| Chèn lệnh làm mô hình nói điều không phù hợp | Thấp | Quy tắc an toàn trẻ em, `<du_lieu>`, canary, bỏ link. Không bảo đảm 100 % |
| Cloudflare đổi giá, đổi mô hình hoặc ngừng mô hình | Trung bình | Bảng giá nằm trong `worker/src/ai.js` (sửa rồi build lại). Mô hình lỗi thì Worker báo "Trợ lý AI đang bảo trì…" / "đang gặp lỗi…", **không** tự chuyển mô hình; đổi `AI_MODEL` trên Dashboard. Mức chặn cuối cùng vẫn là 10 000 Neurons của gói Free |
| Giới hạn 10 ms CPU mỗi yêu cầu (gói Free) chưa đo trên Cloudflare thật | Thấp | Đã ước lượng trong Node. Đây là cận trên, vì D1 giả và mô hình giả chạy cùng tiến trình; trên Cloudflare, D1 và Workers AI là lời gọi ra ngoài, không tính CPU.<br>• Yêu cầu thường: trung bình 1,2–1,9 ms; 99 % ≤ 6,3 ms.<br>• Yêu cầu phải nạp lại khoá Google: trung vị 1,6–2,0 ms.<br>• Có thể vượt 10 ms: yêu cầu đầu tiên của một tiến trình mới mất khoảng 18 ms thời gian thực (gồm cả khởi tạo WebCrypto / SQLite của Node, nên không so thẳng được với Cloudflare); vài yêu cầu lẻ 10–27 ms (dọn bộ nhớ, máy bận).<br>Nếu một yêu cầu bị Cloudflare dừng giữa chừng: học sinh mất 1 lượt; khoá "đang trả lời" tự mở sau 60 giây; Neurons đã giữ chỗ vẫn bị tính (tính dư, không tính thiếu). Sau khi deploy: xem biểu đồ CPU time trong tab Metrics của Worker |
| Chưa thử trên thiết bị thật / Safari / Firefox | Thấp | Giao diện dùng chung design system đã kiểm ở các giai đoạn trước |

## 16. Hướng dẫn sử dụng AI

**Cho học sinh và phụ huynh**
1. **Đăng nhập** tài khoản MathKids (bố mẹ giúp tạo bằng email). Khách vẫn xem được Phân tích học tập và Tạo bài tập, nhưng muốn hỏi AI thì phải đăng nhập.
2. Mở **Trợ lý AI**:
   - máy tính: thanh bên;
   - điện thoại: thẻ ở Trang chủ, hoặc nút 🤖 trên thanh trên nếu màn hình đủ rộng.
3. Chọn mục:
   - **Hỏi AI:** hỏi bất cứ điều gì về Toán lớp 2.
   - **Giải bài tập:** gõ đề, trợ lý gợi ý từng bước. Tự làm xong mới bật "cho em xem lời giải đầy đủ".
   - **Tạo bài tập:** chọn chủ đề, mức độ, dạng → Tạo bài → làm ngay. Có thể nhờ AI viết lời dẫn cho vui.
   - **Phân tích học tập:** xem chủ đề làm tốt / cần ôn; bấm "Nhờ AI nhận xét" để nghe lời nhận xét.
   - **Hỏi về bài học / Hỗ trợ SGK:** chọn bài, hỏi về bài hoặc nhờ hướng dẫn đọc trang sách.
4. Làm sai một câu thì bấm **"🤖 Hỏi AI vì sao sai"** ngay dưới câu đó.
5. Gõ câu hỏi, bấm **Gửi** (hoặc Enter; Shift+Enter để xuống dòng). Muốn dừng thì bấm ⏹ **Dừng**.

**Cần nhớ**
- Mỗi ngày **20 lượt hỏi**; hỏi cách nhau ít nhất 3 giây; mỗi câu tối đa 500 kí tự. Lượt mới bắt đầu lúc **7:00 sáng** (giờ Việt Nam).
- Cả website dùng chung một lượng miễn phí mỗi ngày. Khi hết, trang báo "Hôm nay Trợ lý AI đã hết lượt miễn phí…", hôm sau dùng lại được.
- **Đáp án đúng luôn là của MathKids.** AI chỉ giải thích và có thể nhầm. Không chắc thì hỏi thầy cô, bố mẹ.
- Trợ lý **không** chấm điểm, **không** đổi kết quả kiểm tra hay tiến độ học.
- Đừng gõ họ tên thật, trường, địa chỉ, số điện thoại hay email vào câu hỏi.
- Cuộc trò chuyện **không được lưu**: tải lại trang, đổi tài khoản hay đăng xuất là mất.

**Cho người quản lí website**
- Theo dõi lượt dùng trong D1 Console:
  ```sql
  SELECT * FROM ai_global_usage ORDER BY day DESC LIMIT 7;
  ```
- Muốn chặt hơn: bật `AI_REQUIRE_VERIFIED_EMAIL=1`, hoặc giảm `AI_USER_DAILY_LIMIT` / `AI_DAILY_NEURON_BUDGET`.
- Muốn tắt AI ngay: xoá biến `VITE_AI_API_URL` trên GitHub rồi build lại.
- Sau khi sửa `worker/src/`: chạy `node worker/build.mjs` rồi `node --test scripts/tests/aiWorker*.test.mjs`, sau đó dán lại `worker/dashboard/worker.js`.
