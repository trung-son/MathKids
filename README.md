# MathKids – Website học Toán lớp 2

Website học Toán lớp 2 theo Chương trình GDPT 2018, bám sát SGK **Toán 2 – Kết nối tri thức với cuộc sống** (NXB Giáo dục Việt Nam).
Giao diện và nội dung hoàn toàn bằng tiếng Việt, dành cho học sinh lớp 2 (có phụ huynh, thầy cô hỗ trợ).

**Website:** https://trung-son.github.io/MathKids/ (GitHub Pages, triển khai từ nhánh `main`)

## Chức năng

| Khu vực | Nội dung |
|---|---|
| 📚 **Kiến thức** | 14 chủ đề, 75 bài học có nội dung đã xác minh. Mỗi bài có 8 phần học lần lượt: Mục tiêu → Khởi động → Khám phá → Ghi nhớ → Ví dụ → Thực hành → Vận dụng → Sách giáo khoa. 825 câu hỏi trong bài. |
| ✏️ **Bài tập** | Luyện tập theo bài, chủ đề, dạng bài, ngẫu nhiên, ôn câu sai, làm lại lượt vừa làm. Câu hỏi tự sinh (nhãn 🧪 Mẫu), có giải thích cách làm. |
| 📝 **Kiểm tra** | 7 loại đề, chọn số câu, đồng hồ đếm ngược, xác nhận nộp bài, chấm điểm, xem lại từng câu kèm giải thích, gợi ý bài cần ôn. |
| 🎮 **Trò chơi** | 8 trò chơi có cơ chế riêng, nhiều màn, mở khoá theo sao: Đường đua tính nhẩm, Giải cứu vương quốc số, Siêu thị Toán học, Đồng hồ kỳ diệu, Ghép hình thông minh, Thám tử tìm số, Bắn bóng phép tính, Vượt chướng ngại vật. |
| 🏆 **Thành tích** | XP, 15 cấp độ, 24 huy hiệu, chuỗi ngày học, nhiệm vụ ngày/tuần, cúp trò chơi, lịch sử hoạt động. Tất cả tính lại từ dữ liệu học thật, không cộng trùng. |
| 📖 **SGK** | Đọc PDF đúng trang của từng bài (zoom, chuyển trang, nhập số trang, toàn màn hình), chọn Tập 1/Tập 2. |
| 🔐 **Tài khoản** | Đăng ký (chỉ email, mật khẩu, biệt danh tuỳ chọn), đăng nhập, đăng xuất, quên mật khẩu, xác minh email, xoá tài khoản. Ảnh đại diện minh hoạ. Tiến độ lưu trên máy trước rồi đồng bộ Firebase (Firestore) giữa nhiều thiết bị. |
| 🤖 **Trợ lý AI** | Gia sư Toán lớp 2 (`/tro-ly-ai`): Hỏi AI, Giải bài tập (gợi ý từng bước), Tạo bài tập, Phân tích học tập, Hỏi về bài học, Hỗ trợ SGK; nút "Hỏi AI vì sao sai" ở câu làm sai. Cần đăng nhập; 20 lượt/ngày. Đáp án, điểm và tiến độ luôn do MathKids tính. Chạy trên Cloudflare Workers AI gói miễn phí (có giới hạn mỗi ngày). Chỉ bật khi đã cấu hình Worker. |
| 🌗 Khác | Giao diện sáng/tối, chữ to, giảm chuyển động, phím Enter = nút chính, chơi bằng bàn phím và cảm ứng. |

Không có quảng cáo, không dùng công cụ thống kê (analytics), không có bảng xếp hạng công khai. Không hỏi họ tên thật, ngày sinh, trường học, địa chỉ hay ảnh của trẻ. Trợ lý AI không lưu cuộc trò chuyện. Xem trang `/dieu-khoan`.

## Chạy dự án

Cần Node.js 22+.

```bash
npm ci                               # cài đúng phiên bản trong package-lock.json
npm run dev                          # http://localhost:5173
npm run build                        # bản production trong dist/ (base /MathKids/, kèm 404.html)
npm run preview                      # xem bản build: http://localhost:4173/MathKids/
npm run validate:lessons             # kiểm tra 75 bài / 825 câu (phải báo "Không có lỗi")
node --test scripts/tests/*.test.mjs # toàn bộ test Node (không cần mạng)
npm run check:firebase               # kiểm tra Firebase THẬT (Auth + Firestore + Rules + xoá tài khoản); tài khoản thử @example.com, tự xoá
node worker/build.mjs                # gộp mã Worker của Trợ lý AI thành worker/dashboard/worker.js (sau khi sửa worker/src/)
```

Không cấu hình Firebase thì website vẫn chạy đầy đủ ở **chế độ khách** (tiến độ lưu trong trình duyệt). Khi đó trang tài khoản báo "chưa cài đặt".

## Cấu hình Firebase

1. Tạo file `.env.local` ở thư mục gốc theo mẫu `.env.example`, gồm 6 biến `VITE_FIREBASE_*` lấy từ Firebase Console → Project settings → Your apps. File này đã bị `.gitignore` chặn, **không commit**.
2. Firebase Console:
   - **Authentication** → bật Email/Password.
   - **Firestore Database** → tạo cơ sở dữ liệu ở *production mode*, rồi dán toàn bộ `firestore.rules` vào tab Rules và bấm **Publish**.
3. GitHub → Settings → Secrets and variables → Actions → **Variables**: tạo 6 biến `VITE_FIREBASE_*` cùng giá trị. `deploy.yml` truyền chúng vào lúc build.
4. Chạy `npm run check:firebase` để kiểm tra trên máy chủ thật.

Không đưa Firebase Admin SDK hay service account vào frontend. Cấu hình Web của Firebase không phải mật khẩu; dữ liệu được bảo vệ bằng Firebase Auth và Security Rules: mỗi tài khoản chỉ đọc/ghi `users/{uid}` của chính mình.

## Cấu hình Trợ lý AI (tuỳ chọn, miễn phí)

Trợ lý AI chạy trên một Cloudflare Worker (gói Free) gọi Workers AI. Website không giữ khoá API nào.

1. Triển khai Worker trên Cloudflare Dashboard theo `worker/README.md`:
   - sao lưu Worker cũ;
   - tạo D1 `mathkids-ai` + chạy `worker/schema.sql`;
   - gắn binding `DB`, `AI`;
   - đặt biến, Secret `USAGE_SALT`;
   - dán `worker/dashboard/worker.js`;
   - kiểm tra `/v1/health`.
2. GitHub → Settings → Secrets and variables → Actions → **Variables**: tạo `VITE_AI_API_URL` = `https://<tên-worker>.<tên-miền-con>.workers.dev/v1/ai`. Đây là địa chỉ công khai, không phải bí mật. Máy cá nhân: thêm cùng dòng vào `.env.local`.

Không có `VITE_AI_API_URL` thì website chạy như cũ, không có nút AI nào.
Gói miễn phí có giới hạn: 10 000 Neurons/ngày cho cả tài khoản Cloudflare. Worker tự dừng ở 8 000 Neurons, mỗi học sinh 20 lượt/ngày.
**Giữ tài khoản Cloudflare ở gói Workers Free, không thêm thẻ thanh toán.**

## Cấu trúc thư mục

```
References/            PDF SGK gốc (không chỉnh sửa)
public/sgk/            PDF SGK dùng cho trình đọc
firestore.rules        Security Rules của Firestore
worker/                Cloudflare Worker của Trợ lý AI: src/ (kiểm tra token, giới hạn lượt, lời nhắc), schema.sql (D1),
                       dashboard/worker.js (tệp dán vào Cloudflare), README.md (hướng dẫn triển khai)
scripts/
  validate-lessons.mjs   kiểm tra nội dung 75 bài
  firebase-check.mjs     kiểm tra Firebase thật
  tests/                 test Node: tiến độ, đồng bộ, trò chơi, thành tích, giải thích đáp án…
src/
  data/                curriculum.js, sgk.js (CHÍNH THỨC), lessons/ (nội dung 75 bài), avatars.js, sample/ (dữ liệu mẫu 🧪)
  domain/              HÀM THUẦN: mô hình tiến độ, luật học 8 phần, gộp/đồng bộ, trò chơi (games.js), phần thưởng (rewards.js),
                       ai/ (Trợ lý AI: phân tích học tập, bài tập AI, dữ liệu gửi đi, thông báo lỗi)
  games/               8 trò chơi: catalog.js, logic/ (sinh câu hỏi, chấm, có test), GameShell.jsx (khung chung), mỗi trò một thư mục
  services/            lưu trữ (khách/tài khoản), bộ máy đồng bộ, Firebase (tải theo nhu cầu), sinh câu hỏi, giải thích đáp án,
                       aiTutor.js (gọi Worker AI)
  context/             Progress, Auth, Session (khách/tài khoản), Theme, Toast, Ai (hội thoại chỉ trong bộ nhớ)
  components/          layout/, account/, rewards/, lesson/, exercises/, sgk/, games/, ai/, ui/, illustrations/
  pages/               mỗi trang một file (trang ít dùng được tải khi mở)
  styles/              tokens.css (màu, chữ, khoảng cách…), theme.css (design system v2 + hoạt ảnh), games.css, rewards.css, …
```

## Nguyên tắc dữ liệu

- `curriculum.js`, `sgk.js` và nội dung 75 bài trong `src/data/lessons/` là dữ liệu đã đối chiếu với SGK.
- Câu hỏi trong Bài tập, Kiểm tra và Trò chơi được máy **tự sinh** theo phạm vi kiến thức. Chúng có nhãn 🧪, không phải câu hỏi trong sách.
- Tiến độ học được lưu trong LocalStorage (khách) hoặc trên máy + Firestore (tài khoản).
  - Dữ liệu cũ (v1) được sao lưu và chuyển đổi, không bao giờ bị xoá.
  - Xem `CLAUDE.md` (mục 6) và `FIREBASE_COMPLETE_REPORT.md`.
- XP, cấp độ, huy hiệu, chuỗi ngày được **tính lại** từ hoạt động đã lưu. Tải lại trang hay đồng bộ nhiều thiết bị không làm cộng trùng.

## Tài liệu

- `CLAUDE.md` – hướng dẫn kĩ thuật cho người (và trợ lí AI) phát triển tiếp.
- `MATHKIDS_FINAL_REPORT.md` – báo cáo tổng kết giai đoạn hoàn thiện toàn diện.
- `FIREBASE_COMPLETE_REPORT.md` – kiến trúc tài khoản, đồng bộ, Security Rules.
- `MATHKIDS_AI_REPORT.md` – Trợ lý AI: kiến trúc, bảo mật, hạn mức miễn phí, kết quả kiểm thử, rủi ro, hướng dẫn sử dụng.
- `worker/README.md` – triển khai Worker của Trợ lý AI trên Cloudflare Dashboard.
- `MATHKIDS_WORK_CHECKLIST.md` – checklist công việc theo dõi qua nhiều phiên.

Bản quyền sách giáo khoa thuộc nhà xuất bản. Quyền sử dụng và phân phối các file PDF trong `References/` và `public/sgk/` **chưa được xác minh**: cần kiểm tra trước khi phát hành công khai rộng rãi.
