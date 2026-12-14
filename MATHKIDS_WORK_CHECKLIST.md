# MathKids – Checklist hoàn thiện toàn diện (theo dõi qua nhiều phiên)

Nguồn yêu cầu: "MASTER PROMPT – HOÀN THIỆN TOÀN DIỆN DỰ ÁN MATHKIDS" (13/12/2026).
Nhánh làm việc: `chore/firebase-deployment` (không tạo nhánh mới, không merge/push/deploy).

**Ký hiệu:**
- ⬜ chưa làm
- 🟨 đang làm
- ✅ xong và đã kiểm thử
- ⚠️ xong một phần / còn hạn chế

## 0. Khảo sát (13/12/2026)
- ✅ Git: nhánh `chore/firebase-deployment` @ d4de8b2, sạch; `main` chưa gộp.
- ✅ Firebase thật: `npm run check:firebase` 16/16 (Auth, Firestore, Rules SR1–SR6, xoá tiến độ). Firestore đã được tạo.
- ✅ Hiện trạng:
  - 8 trò chơi chỉ là thẻ `planned` (chưa chơi được).
  - Huy hiệu: 6 huy hiệu đơn giản; chưa có XP, cấp độ, chuỗi ngày, nhiệm vụ.
  - Luyện tập: có theo bài / chủ đề / dạng / số câu; chưa có ôn câu sai, chưa có giải thích.
  - Kiểm tra: 7 loại đề, số câu cố định.

## 1. Nền tảng dữ liệu (hàm thuần + test)
- ✅ Kết quả trò chơi lưu thành `practiceSessions` loại `game` (ID ngẫu nhiên, hợp theo ID, không đổi rules Firestore).
- ✅ `rewards.js`: XP, cấp độ, huy hiệu (kèm ngày đạt), chuỗi ngày học, nhiệm vụ ngày/tuần. Tất cả TÍNH TỪ dữ liệu hoạt động, không cộng dồn → tải lại / đồng bộ không nhân đôi.
- ✅ Hồ sơ: avatar minh hoạ (`profile.avatar`), tương thích ngược.
- ✅ Test Node cho các phần trên.

## 2. Trò chơi (8 trò, cơ chế chơi riêng)
- ✅ Khung chung: giới thiệu, cách chơi, luật, chọn màn (mở khoá theo sao), đếm ngược, tạm dừng, âm thanh tuỳ chọn, màn kết thúc, chơi lại, lưu kết quả.
- ✅ 1 Đường đua tính nhẩm
- ✅ 2 Giải cứu vương quốc số
- ✅ 3 Siêu thị Toán học (tiền Việt Nam 100–1 000 đồng)
- ✅ 4 Đồng hồ kỳ diệu (giờ đúng, 15 phút, 30 phút; kéo kim)
- ✅ 5 Ghép hình thông minh
- ✅ 6 Thám tử tìm số
- ✅ 7 Bắn bóng phép tính
- ✅ 8 Vượt chướng ngại vật
- ✅ Bộ sinh câu hỏi của trò chơi có test (đáp án đúng, không trùng phương án)

## 3. Thành tích & động lực
- ✅ Trang Thành tích: cấp độ, XP, chuỗi ngày, nhiệm vụ, huy hiệu, cúp trò chơi, lịch sử.
- ✅ Thông báo (toast) khi nhận huy hiệu, lên cấp, hoàn thành nhiệm vụ, mở khoá màn; hiệu ứng hoàn thành bài.
- ✅ Chỉ thông báo cho thao tác trên chính máy này. Không thông báo khi dữ liệu đến từ đồng bộ / tab khác / nhập tiến độ khách (`changeOrigin`).
  Kiểm thử E2E: RW-S0, RW-S1.

## 4. Giao diện & hoạt ảnh
- ✅ Design system mới: màu cam là màu nhận diện; xanh dương = học tập; tím = khám phá; vàng = thành tích.
  - Đo tương phản tự động ở 1366 và 360, sáng và tối.
  - Đã sửa các điểm mới: vệt nền, sao, logo, dấu chuỗi ngày, vạch mục đang chọn.
- ✅ Chuyển trang, xuất hiện dần, hover nâng thẻ, nút nhấn, linh vật động, vật trang trí nổi, toast, skeleton, modal mượt.
- ✅ Tôn trọng `prefers-reduced-motion` và tuỳ chọn "Giảm chuyển động".
- ✅ Đồng bộ phong cách mọi trang qua lớp `theme.css` (kể cả 404, đăng nhập/đăng ký, tài khoản).
  - Trang bài học và SGK giữ nguyên bố cục, chỉ đổi màu, để không làm hỏng hành vi đã kiểm thử.

## 5. Tài khoản
- ✅ Nút "Đăng ký" riêng trên thanh trên và trang chủ.
- ✅ Đăng ký: điều khoản & quyền riêng tư (trang riêng + ô đồng ý).
- ✅ Trang chào mừng sau đăng ký (chọn avatar).
- ✅ Hồ sơ: avatar, ngày tham gia, thống kê, lịch sử luyện tập / kiểm tra / trò chơi.
- ✅ Xoá tài khoản (nhập lại mật khẩu).
  - Kiểm thử trên Firebase THẬT: DEL1–DEL4 trong `npm run check:firebase`.
  - Kiểm thử trên trình duyệt: DEL1 trong E2E tài khoản.

## 6. Luyện tập & kiểm tra
- ✅ Ôn câu sai (từ bài kiểm tra đã làm); làm lại đúng lượt vừa làm.
- ✅ Giải thích đáp án cho câu hỏi tự sinh (khi suy ra được).
- ✅ Kiểm tra: chọn số câu; trang kết quả có câu cần ôn và gợi ý bài học.

## 7. SGK
- ⚠️ Chọn tập 1/2 ✅; quay lại bài học (đã có) ✅; tải PDF: CHƯA thêm – chờ chủ dự án xác minh quyền phân phối SGK.

## 8. Hiệu năng
- ✅ Lazy load trang ít dùng và từng trò chơi.

## 9. Kiểm thử
- ✅ `npm ci` (lockfile không đổi), test Node 172/172, validator "Không có lỗi", build thành công.
- ✅ `npm run check:firebase` trên Firebase thật: 21/21 (thêm DEL1–DEL4 xoá tài khoản).
- ✅ Trình duyệt (Chrome headless, script ngoài repo):
  - hồi quy 18/18 ở cả 3 lượt chạy cuối;
  - phím Enter 38/38 × 2; hộp xác nhận nộp bài 43/43 × 4;
  - nút và tiêu điểm (thấp nhất 6,17:1); đo tương phản 1366/360 × sáng/tối (không còn điểm mới);
  - E2E tài khoản 40/40; chơi cả 8 trò tới 3★ ở 1366 và 360 px; smoke 26 trang × 2 cấu hình, 0 lỗi console.
  - máy tính bảng (768 px sáng, 1024 px tối): smoke 26/26 mỗi cấu hình, 0 lỗi console, không tràn ngang.
- ✅ Kịch bản hồi quy C và D chạy chập chờn: đã tìm ra nguyên nhân (kịch bản bấm nhanh hơn quy tắc của website, không phải lỗi website) và sửa kịch bản.
- ⚠️ Chưa kiểm: thiết bị thật, Safari/Firefox, trình đọc màn hình thật, nghe âm thanh trò chơi.

## 10. Tài liệu
- ✅ README.md, CLAUDE.md (thông báo theo nguồn thay đổi, hàng đợi toast, `check:firebase` có xoá tài khoản).
- ✅ `MATHKIDS_FINAL_REPORT.md`: bảng tổng kết, kết quả kiểm thử, hạn chế, việc chủ dự án cần làm.

## 11. Trợ lý AI (GĐ 4 – xem `MATHKIDS_AI_REPORT.md`)
- ✅ Worker `worker/` (Cloudflare Workers Free): CORS, kiểm tra token RS256, schema 7 chế độ, sổ đếm D1, ngân sách Neurons, lời nhắc gia sư lớp 2; tệp gộp `worker/dashboard/worker.js`.
- ✅ Web:
  - `aiTutor.js`, `AiContext`, `domain/ai/`;
  - trang `/tro-ly-ai` (6 mục);
  - nút "Hỏi AI vì sao sai" (bài học, luyện tập, kết quả kiểm tra), nút trong bài học, thẻ Trang chủ, mục thanh bên, nút 🤖 thanh trên (420–760 px);
  - mục "Trợ lý AI" ở trang Điều khoản (khi AI bật).
- ✅ Kiểm thử:
  - test Node 235/235 (63 test AI);
  - E2E AI trên trình duyệt (Worker thật trong Node, mô hình giả);
  - tệp Worker với token Firebase thật 12/12;
  - regression trình duyệt khi AI tắt và khi AI bật.
- ⏳ Chủ dự án làm trên Cloudflare / GitHub: sao lưu Worker cũ → D1 + `schema.sql` → binding `DB`, `AI` → biến + Secret `USAGE_SALT` → dán `worker/dashboard/worker.js` → `/v1/health` → Variable `VITE_AI_API_URL`.
- ⏳ Sau khi deploy: thử thật với tài khoản `@example.com` tạm, đo Neurons/lượt, đánh giá tiếng Việt của mô hình.
- ⚠️ Chưa bật: nhận diện ảnh (chưa xác minh cách tính Neurons cho ảnh), lưu lịch sử trò chuyện (không làm ở bản đầu).

## Nhật kí
- 13/12: xong nền tảng dữ liệu, 8 trò chơi (logic + giao diện), thành tích, design system v2 (theme.css), trang chủ/hồ sơ/chào mừng/điều khoản/xoá tài khoản, luyện tập (giải thích, ôn câu sai, làm lại), kiểm tra (số câu, gợi ý ôn), SGK (chọn tập). Đang kiểm thử.
- 13/12 (soát lại + kiểm thử cuối):
  - sửa lỗi thật: thông báo thành tích bật khi dữ liệu đến từ đồng bộ / tab khác / nhập tiến độ khách (`changeOrigin`);
  - sửa tương phản do giao diện mới; thêm hàng đợi toast (không che màn kết quả trên điện thoại);
  - `deleteAccount` nhận `deps` để `check:firebase` kiểm đúng hàm của website trên Firebase thật;
  - chạy đủ các bộ kiểm thử (mục 9), viết báo cáo cuối. Không commit / push.
- 13/12 (GĐ 4 – Trợ lý AI):
  - xong Worker + web + tài liệu (mục 11);
  - sửa sau E2E: thanh trên tràn ở 360 px (nút 🤖 chỉ hiện khi vừa chỗ), phép tính dài tràn bong bóng, phím mũi tên trên thanh mục, Enter khi ô trống, dấu cách không ngắt bị mất khi ghi tệp.
  - Không commit / push / deploy.
