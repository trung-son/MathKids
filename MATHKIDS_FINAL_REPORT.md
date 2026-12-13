# MathKids – Báo cáo tổng kết: hoàn thiện toàn diện (Giai đoạn 3)

| | |
|---|---|
| Ngày | 13/12/2026 |
| Yêu cầu | "Master prompt – hoàn thiện toàn diện dự án MathKids" |
| Nhánh làm việc | `chore/firebase-deployment` (đúng nhánh hiện tại, không tạo nhánh mới) |
| Git | **Không commit, không push, không merge, không deploy.** Lịch sử Git giữ nguyên. |
| Firebase | Dự án `mathkids-190ad`: không đổi project, không đổi Security Rules, không xoá dữ liệu thật (chỉ tạo rồi xoá tài khoản thử `@example.com`). |

**Ký hiệu:**
- ✅ Đã làm và đã kiểm thử thực tế.
- 📖 Đã làm, mới kiểm tra bằng đọc mã.
- ⚠️ Còn hạn chế.
- ❓ Chưa xác minh được.
- ⬜ Chưa làm.

## Bảng tổng kết

| Hạng mục | Trạng thái | Kết quả |
|---|---|---|
| Giao diện | ✅ | Design system v2 (cam nhận diện, xanh học tập, tím khám phá, vàng thành tích), nhiều hoạt ảnh, tắt hết khi giảm chuyển động. Đo tương phản tự động 1366 / 360 px, sáng / tối: các điểm mới đều đã sửa (mục 2, 10). |
| Responsive | ✅ | Kiểm tự động ở 360, 768, 1024 và 1366 px (26 trang mỗi cấu hình) và quét 17 route ở 360 / 1366 px × sáng / tối: không tràn ngang, 0 lỗi console. Điện thoại có thanh điều hướng dưới, máy tính bảng có thanh biểu tượng. ⚠️ Chưa thử trên thiết bị thật. |
| Đăng ký | ✅ | Nút Đăng ký riêng; biệt danh, email, mật khẩu + nhập lại, hiện/ẩn, kiểm tra hợp lệ, đồng ý điều khoản; sau đăng ký vào trang Chào mừng. E2E tài khoản 40/40 (Firebase Auth thật). |
| Đăng nhập | ✅ | Đăng nhập, quên mật khẩu, giữ phiên khi tải lại, đăng xuất có đồng bộ trước. Kiểm trên Auth thật (AU1–AU6) và trình duyệt. |
| Firebase | ✅ | `npm run check:firebase` 21/21 trên dự án thật (Auth, Firestore, Rules SR1–SR6, xoá tài khoản DEL1–DEL4). Không đổi project, không đổi hay nới lỏng Rules. |
| Học tập | ✅ | Giữ nguyên 75 bài / 825 câu (validator "Không có lỗi"), luật học 8 phần, Học tiếp, tìm kiếm và lọc. Hồi quy C, D, E, O và bộ phím Enter đạt. ⚠️ Không làm lại cấu trúc bài, không thêm kéo-thả (mục 12). |
| Luyện tập | ✅ | Theo bài / chủ đề / dạng, luyện ngẫu nhiên, ôn câu sai, làm lại đúng lượt, giải thích đáp án (có test). Hồi quy G, smoke. ⚠️ Ôn câu sai chỉ lấy từ bài kiểm tra. |
| Kiểm tra | ✅ | Chọn số câu, đồng hồ, điều hướng, hộp xác nhận (43/43 × 4 cấu hình), chấm điểm, trang kết quả có tỉ lệ đúng, thời gian, câu sai kèm giải thích, gợi ý bài cần ôn; lưu vào tiến độ / tài khoản. Hồi quy H đạt. |
| Trò chơi | ✅ | 8 trò, mỗi trò một cơ chế riêng, 3–5 màn, tạm dừng, âm thanh tuỳ chọn, màn kết thúc, chơi lại, lưu kết quả. Chơi tự động cả 8 trò tới 3★ ở 1366 và 360 px, 0 lỗi console; bộ sinh câu hỏi có test. ⚠️ Chưa nghe thử âm thanh. |
| Thành tích | ✅ | XP, 15 cấp độ, 24 huy hiệu, chuỗi ngày, nhiệm vụ ngày/tuần, trang Thành tích, lịch sử. Tính lại từ hoạt động nên không cộng trùng (có test); không thông báo lại khi tải trang hoặc đồng bộ (E2E RW-S0, RW-S1). Không có bảng xếp hạng công khai. |
| SGK | ⚠️ | Giữ trình đọc (zoom, trang, nhập số trang, toàn màn hình, về bài học); thêm chọn Tập 1 / Tập 2. **Chưa thêm tải PDF** vì quyền phân phối chưa được xác minh. |
| Kiểm thử | ✅ | Test Node 172/172, validator, build, Firebase thật 21/21; trình duyệt: hồi quy, Enter, hộp thoại, tương phản, tài khoản, 8 trò chơi, smoke (mục 10). ⚠️ Chưa kiểm thiết bị thật, Safari/Firefox, trình đọc màn hình. |
| Build | ✅ | `npm ci` + `npm run build` thành công, không thêm thư viện. ⚠️ Chunk chính ≈ 1,07 MB (≈ 298 KB gzip). |

## 1. Khảo sát ban đầu (trước khi sửa)

- Git: nhánh `chore/firebase-deployment` @ `d4de8b2`, thư mục sạch; `main` chưa được gộp. Website đang chạy trên GitHub Pages vẫn là **bản cũ**.
- Firebase thật: `npm run check:firebase` **16/16** đạt. Chủ dự án đã tạo Firestore và dán Security Rules sau lần báo cáo trước.
- Chức năng **có giao diện nhưng chưa hoạt động**:
  - 8 thẻ trò chơi đều ở trạng thái `planned` ("Sắp ra mắt"), bấm vào chỉ có trang giới thiệu.
- Chức năng **còn thiếu**:
  - XP, cấp độ, chuỗi ngày, nhiệm vụ; huy hiệu chỉ có 6 cái đơn giản;
  - ảnh đại diện, ngày tham gia, lịch sử luyện tập / trò chơi;
  - giải thích đáp án, ôn câu sai;
  - chọn số câu khi kiểm tra;
  - chọn tập SGK;
  - điều khoản, xoá tài khoản.
- **Đã hoạt động tốt, được giữ nguyên:**
  - 75 bài học 8 phần; luyện tập; kiểm tra; trình đọc SGK;
  - đăng ký / đăng nhập / đồng bộ Firebase;
  - phím Enter; giao diện sáng/tối.

## 2. Giao diện và hoạt ảnh

**Design system v2** (`src/styles/tokens.css` + lớp mới `src/styles/theme.css`, đặt sau các file cũ nên mọi trang dùng chung):
- **Màu:**
  - Cam là màu nhận diện (`--brand*`: logo, nút chính, mục menu đang chọn, nút Đăng ký).
  - Xanh dương = học tập (`--learn`, nút trong bài học giữ nguyên).
  - Tím = khám phá / trò chơi (`--explore*`).
  - Vàng = thành tích (`--reward*`).
  - Chữ trên nền màu dùng token `*-ink` / `--on-brand`, đã tính tương phản ≥ 4.5:1 cho cả giao diện sáng và tối.
- **Chiều sâu:** nền có vệt màu dịu cố định, thẻ bo góc lớn hơn và có bóng nhiều lớp, thẻ nâng nhẹ khi rê chuột, nút nhấn lún xuống.
- **Thành phần mới:**
  - toast (thông báo nổi, đọc được bằng trình đọc màn hình). Cùng lúc chỉ hiện tối đa 3 (điện thoại: 2), số còn lại xếp hàng, để không che màn kết quả;
  - pháo giấy; skeleton (khung chờ khi tải trang);
  - trang 404 mới, hero trang chủ mới, thẻ mời đăng ký.
- **Hoạt ảnh:**
  - chuyển trang (xuất hiện dần + trượt lên);
  - phần tử xuất hiện lần lượt (`.stagger`);
  - linh vật chớp mắt và đung đưa bảng;
  - vật trang trí nổi;
  - thanh tiến độ có vệt sáng chạy;
  - phản hồi đúng (nảy) / sai (lắc) trong bài học và luyện tập;
  - hộp thoại bật mượt;
  - huy hiệu xuất hiện;
  - sao kết quả trò chơi lần lượt hiện;
  - đếm ngược 3-2-1;
  - xe đua, ếch nhảy, bóng bay, người chạy nhảy qua chướng ngại.
- **Giảm chuyển động:** mọi hoạt ảnh tắt khi bật "Giảm chuyển động" trong Cài đặt hoặc khi hệ điều hành đặt `prefers-reduced-motion` (quy tắc chung trong `global.css`; pháo giấy cũng ẩn). Hoạt ảnh chỉ dùng `transform` / `opacity` / CSS keyframes, không thư viện ngoài.
- **Mọi trang dùng chung một phong cách** qua lớp chung. Không đổi cấu trúc các trang học (bài học, SGK) để giữ nguyên hành vi đã kiểm thử.
- **Tương phản:** đo tự động 100 màn hình × sáng/tối × 1366/360 px. Các điểm mới do giao diện mới đều đã sửa:
  - vệt màu nền làm chữ phụ / liên kết chỉ còn 4,34–4,41:1 → làm dịu vệt nền, nay ≥ 4,57:1;
  - sao trên thẻ trò chơi → ☆ / ★ với màu riêng đạt ≥ 3:1;
  - chữ "M" của logo → chữ đậm trên nền cam;
  - dấu ✓ của chuỗi ngày;
  - vạch chỉ mục menu đang chọn.

## 3. Tài khoản

- Nút **Đăng ký** riêng (màu cam) trên thanh trên (máy tính) và thẻ "Lưu tiến độ lên tài khoản" trên trang chủ (mọi màn hình). Điện thoại: nút 🔑 dẫn tới đăng nhập, trong đó có liên kết đăng ký.
- **Đăng ký:**
  - Tên hiển thị / biệt danh (tuỳ chọn), email, mật khẩu, nhập lại mật khẩu, hiện/ẩn mật khẩu, kiểm tra hợp lệ, thông báo lỗi tiếng Việt.
  - **Ô bắt buộc** "Bố mẹ (hoặc thầy cô) đã đọc và đồng ý với Điều khoản & Quyền riêng tư".
  - Theo đúng quy tắc quyền riêng tư của dự án: **không** hỏi họ tên thật.
- Trang **Điều khoản & Quyền riêng tư** (`/dieu-khoan`) mô tả đúng cách website đang lưu dữ liệu (đã đối chiếu với mã).
- Đăng ký xong:
  - Firebase Auth tạo tài khoản; lượt đồng bộ đầu tạo hồ sơ và tiến độ mặc định trên Firestore (không ghi đè dữ liệu có sẵn – gộp như GĐ 2);
  - website chuyển tới trang **Chào mừng** (`/chao-mung`): chọn ảnh đại diện minh hoạ, giới thiệu nhanh, "Bắt đầu học".
- **Hồ sơ:** ảnh đại diện (16 hình minh hoạ, đổi được), ngày tham gia (từ Firebase Auth; khách: ngày bắt đầu học), cấp độ, kỉ lục chuỗi ngày, thống kê, tiến độ theo chủ đề, huy hiệu mới nhất, bảng kết quả kiểm tra, lịch sử luyện tập, lịch sử trò chơi.
- **Xoá tài khoản** (trang Tài khoản):
  - nhập lại mật khẩu + ô xác nhận;
  - xoá Firestore `users/{uid}/…` và bản của tài khoản trên máy, rồi xoá tài khoản Auth;
  - không đụng tiến độ khách, v1, tài khoản khác.
  - Đã kiểm thử bằng **đúng hàm của website** trên Firebase thật (DEL1–DEL4 trong `npm run check:firebase`):
    - sai mật khẩu → không xoá gì;
    - đúng mật khẩu → 5 tài liệu → 0;
    - Auth không đăng nhập lại được.
  - Đã kiểm thử trên trình duyệt (DEL1 của E2E tài khoản).
- **Đồng bộ:** giữ nguyên cơ chế GĐ 2 (lưu trên máy trước, gộp không ghi đè, ghi có điều kiện, chỉ báo "Đã lưu" khi máy chủ xác nhận). Dữ liệu mới (lượt chơi, ảnh đại diện) đi theo đúng cơ chế đó; **Security Rules không phải đổi, không làm lỏng**.

## 4. Học tập

- **Giữ nguyên** 14 chủ đề, 75 bài, 825 câu, luật học 8 phần (validator "Không có lỗi"). **Không sửa nội dung giáo khoa.**
- Trang Kiến thức đã có sẵn tìm kiếm, lọc Chưa học / Đã học, trạng thái từng bài; nay nhận giao diện mới.
- Hoàn thành một bài: thông báo "Hoàn thành bài học! +30 XP" kèm pháo giấy; huy hiệu, cấp độ, nhiệm vụ được cập nhật ngay.
- ⚠️ **Không làm** cấu trúc 8 phần mới như gợi ý trong yêu cầu, vì yêu cầu nói "theo cấu trúc phù hợp với dữ liệu hiện tại" và cấm tự sửa nội dung SGK. Cũng **không thêm** hình minh hoạ mới cho từng bài (bài học đã có hình SVG riêng của GĐ 1). Tương tác kéo-thả chưa có; các trò chơi dùng thao tác chạm/bấm.

## 5. Luyện tập và Kiểm tra

- **Luyện tập:** theo bài, theo chủ đề, theo dạng (đã có), cùng 3 lối tắt mới:
  - **luyện ngẫu nhiên**;
  - **ôn câu sai** (lấy câu đã làm sai trong các bài kiểm tra, bỏ trùng);
  - **luyện qua trò chơi**.
- Có thêm nút **"Làm lại các câu này"** (cùng bộ câu) bên cạnh "Luyện lượt mới".
- **Giải thích đáp án** (tự suy ra từ phép tính, theo cách làm lớp 2):
  - cộng/trừ qua 10: "tách để làm tròn 10";
  - cộng/trừ có nhớ: theo cột;
  - nhân: cộng các số hạng bằng nhau;
  - chia: ngược của nhân;
  - tìm số hạng / số trừ / thừa số chưa biết;
  - so sánh, sắp xếp;
  - toán có lời văn: nêu đáp số.
  - Hiện sau khi chấm, trong phần xem lại và trong kết quả kiểm tra.
- **Kiểm tra:**
  - chọn số câu (10 / 15 / 20 hoặc mặc định); thời gian làm bài tăng/giảm theo số câu;
  - trang kết quả có thêm số câu sai, tỉ lệ đúng, **gợi ý bài cần ôn** (xem bài học / luyện 10 câu), nút "Làm lại các câu sai", giải thích từng câu sai;
  - giữ nguyên các phần cũ: đồng hồ, điều hướng câu, hộp xác nhận nộp bài, tự nộp khi hết giờ.

## 6. Trò chơi (8 trò, chơi được thật)

Khung chung `GameShell`:
- giới thiệu, cách chơi, luật chơi;
- chọn màn: màn sau mở khi màn trước đạt ≥ 1 sao, có thông báo "🔓 Mở khoá màn mới!";
- đếm ngược 3-2-1;
- thanh trạng thái;
- **tạm dừng**: nút, phím Esc, tự dừng khi ẩn tab; hộp thoại giữ tiêu điểm bên trong;
- **âm thanh tuỳ chọn** (Web Audio, mặc định tắt);
- màn kết thúc: sao, điểm, đúng/tổng, thời gian, XP, kỉ lục;
- chơi lại / màn tiếp / chọn màn;
- **lưu kết quả** vào tiến độ và đồng bộ theo tài khoản.

Mỗi trò một chunk riêng (2–8 KB), chỉ tải khi mở.

| Trò chơi | Cơ chế riêng | Màn | Nội dung (Toán 2) |
|---|---|---|---|
| 🏎️ Đường đua tính nhẩm | Đua với bạn Rùa đi đều theo thời gian; đúng → xe tiến 1 chặng, sai → khựng 1 giây | 4 | cộng trừ phạm vi 10, 20 (qua 10), 100; bảng nhân chia 2, 5 |
| 👑 Giải cứu vương quốc số | 5 vùng đất, mỗi vùng một cách chơi: xếp thẻ chục/đơn vị, bắc cầu thứ tự, xếp trăm/chục/đơn vị, ếch nhảy ±10/±1 trên tia số, cân thăng bằng | 5 | cấu tạo số, thứ tự, tia số, phép tính |
| 🛒 Siêu thị Toán học | Bấm tờ tiền vào khay để trả đúng giá; tính tổng hai món; trả tiền thừa từ 1 000 đồng | 3 | tờ 100/200/500/1 000 đồng (đúng các tờ tiền của Bài 56) |
| ⏰ Đồng hồ kỳ diệu | Đọc đồng hồ kim; **kéo kim** (chuột/cảm ứng, làm tròn 15 phút) hoặc nút ±; buổi trong ngày | 4 | giờ đúng, 15 phút, 30 phút; 15 giờ = 3 giờ chiều (Bài 29) |
| 🧩 Ghép hình thông minh | Phân loại hình vào giỏ; khối trụ/khối cầu; **xếp mảnh** vào lưới (chọn, xoay, đặt, nhấc ra) | 3 | tam giác, tứ giác, hình tròn; khối trụ, khối cầu (Bài 46) |
| 🔍 Thám tử tìm số | Tìm quy luật dãy số (có gợi ý); số bí ẩn: mở dần manh mối bằng kính lúp, ít manh mối nhiều điểm | 3 | dãy số đến 100 / 1 000; cấu tạo số |
| 🎈 Bắn bóng phép tính | Bóng mang số bay lên chậm rồi quay lại (không áp lực thời gian); bấm để bắn | 3 | cộng trừ phạm vi 20, 100; nhân chia 2, 5 |
| 🏃 Vượt chướng ngại vật | Hành trình 8 chướng ngại, 3 tim, 2 cờ lưu; hết tim quay về cờ gần nhất (không "thua") | 3 | ôn tổng hợp: số, so sánh, đơn vị đo, giờ, phạm vi 1 000 |

Câu hỏi trò chơi là câu **tự sinh** theo phạm vi kiến thức, không phải câu hỏi trong SGK. Bộ sinh có test: đáp án tự tính lại, phương án không trùng, ghép hình có lời giải, số bí ẩn có duy nhất một đáp án. Không có bảng xếp hạng công khai.

## 7. Thành tích và động lực

`src/domain/rewards.js` là hàm thuần: **mọi số liệu được tính lại từ hoạt động đã lưu**, không có bộ đếm riêng. Vì vậy tải lại trang, đồng bộ nhiều lần hay gộp nhiều thiết bị không cộng trùng (đã có test); mở trang không cộng điểm.

- **XP:**
  - phần bài +5; bài học +30; câu đúng lần đầu +3;
  - lượt luyện tập +5 (+2 mỗi câu đúng);
  - kiểm tra +10 (+2 mỗi điểm);
  - trò chơi: xong màn +5 (+5 mỗi sao), chơi dở +2;
  - nhiệm vụ ngày +20, tuần +50.
- **15 cấp độ** (Hạt mầm → Siêu sao Toán học); ngưỡng 0, 100, 300, 600, 1 000…
- **24 huy hiệu** trong 6 nhóm: học bài, luyện tập, kiểm tra, trò chơi, chuỗi ngày, cấp độ. Mỗi huy hiệu kèm **ngày đạt**.
- **Chuỗi ngày học:** ngày hiện tại và kỉ lục, 7 ngày gần nhất. Dữ liệu chuyển từ v1 được tính XP và huy hiệu nhưng không tạo chuỗi ngày giả.
- **Nhiệm vụ:** 3 nhiệm vụ mỗi ngày và 3 mỗi tuần, chọn cố định theo ngày/tuần nên giống nhau trên mọi thiết bị.
- **Trang Thành tích** (`/thanh-tich`) gồm cúp trò chơi (sao từng màn) và lịch sử hoạt động. Trang chủ và trang Hồ sơ có bản tóm tắt.
- **Thông báo** khi nhận huy hiệu, lên cấp, hoàn thành bài, hoàn thành nhiệm vụ, mở khoá màn, kèm pháo giấy.
  - Chỉ thông báo khi thay đổi do **chính thao tác trên máy này** (`ProgressContext` ghi nguồn thay đổi: `changeOrigin`).
  - Không thông báo lại khi:
    - tải trang;
    - đồng bộ kéo về tiến độ đã làm ở máy khác;
    - tab khác vừa lưu;
    - nhập tiến độ khách.
  - Lỗi này tìm ra trong lúc soát lại và đã sửa. Trước đó có thể bật hàng loạt thông báo khi nhập tiến độ khách, hoặc khi đồng bộ kéo về nhiều bài đã học ở máy khác. Kiểm thử E2E RW-S0, RW-S1.

## 8. Sách giáo khoa

- Giữ nguyên trình đọc PDF: zoom, chuyển trang, nhập số trang, toàn màn hình, nút "Về trang bài học", đường dẫn PDF cũ.
- Thêm **chọn Tập 1 / Tập 2** ở trang SGK.
- ⚠️ **Chưa thêm nút "Tải PDF"**: quyền phân phối SGK chưa được xác minh (CLAUDE.md). Nếu chủ dự án xác nhận được phép, việc thêm chỉ mất vài dòng.

## 9. Kiến trúc và hiệu năng

- Giữ React 19 + Vite 8; **không cài thêm thư viện nào** (hoạt ảnh bằng CSS, âm thanh bằng Web Audio).
- Logic tách khỏi giao diện:
  - `domain/games.js`, `domain/rewards.js`, `games/logic/games.js`, `services/explanations.js`, `services/review.js` là hàm thuần, có test;
  - giao diện dùng lại component có sẵn (`useModalFocus`, `PageHeader`, `ProgressBar`…).
- **Lazy load:**
  - từng trò chơi;
  - các trang Thành tích, SGK, Đăng nhập, Đăng ký, Quên mật khẩu, Tài khoản, Chào mừng, Điều khoản, Kết quả kiểm tra;
  - có skeleton khi chờ.
  - Trang học chính (Trang chủ, Kiến thức, Bài học, Bài tập, Kiểm tra) tải ngay, để giữ nguyên hành vi đã kiểm thử.
- ⚠️ Chunk chính vẫn khoảng 1,07 MB (≈ 298 KB gzip), chủ yếu do nội dung 75 bài cần cho bộ đếm tiến độ lúc khởi động. Có thể tách thêm bằng cách sinh sẵn `lessonSpecs` lúc build (để lần sau).

## 10. Kiểm thử

Mọi lệnh dưới đây đã chạy thật ở cuối giai đoạn, lần lượt từng lệnh, trên mã hiện tại.

**Lệnh của dự án:**

| Lệnh | Kết quả |
|---|---|
| `npm ci` | Thành công; `package.json` và `package-lock.json` không đổi |
| `node --test scripts/tests/*.test.mjs` | **172/172** đạt (GĐ 3 thêm 17 test: trò chơi 8, thành tích 6, giải thích / ôn câu sai 3) |
| `npm run validate:lessons` | 75 bài, 825 câu, "Không có lỗi" (chỉ còn ngoại lệ đã duyệt `[bai-14]`) |
| `npm run build` | Thành công. Chunk chính 1 072,94 kB (gzip 297,90 kB); Vite cảnh báo chunk > 500 kB |
| `npm run check:firebase` (Firebase **thật**) | **21/21**: Auth AU1–AU6, Firestore FS1–FS4 + FS2b, Security Rules SR1–SR6, xoá tài khoản DEL1–DEL4. Tài khoản thử `@example.com` đã tự xoá |
| `npm audit` | 4 mức cao trong `@grpc/grpc-js` (không có trong bản web, xem mục 12) |

**Kiểm thử trên trình duyệt** (Chrome headless, chạy trên bản build `dist/`; script nằm ngoài repo):

| Bộ kiểm thử | Phạm vi | Kết quả |
|---|---|---|
| Hồi quy | 18 kịch bản: 17 route × (1366 / 360 px) × (sáng / tối), học trọn 8 phần, phím Enter, SGK cửa sổ nổi và trang riêng, luyện tập, kiểm tra, chuyển đổi v1 → v2, cài đặt, 2 tab, bộ nhớ bị chặn, tương phản nút, liên kết sâu, câu hỏi bổ sung | **18/18** ở cả 3 lượt chạy cuối (sau khi sửa kịch bản C, D – xem dưới bảng) |
| Phím Enter | 1366 px sáng, 360 px tối | **38/38** mỗi cấu hình |
| Hộp xác nhận nộp bài | 4 cấu hình (1366 / 360 × sáng / tối) | **43/43** mỗi cấu hình |
| Nút và tiêu điểm | nút Kiểm tra / Làm lại / Tiếp tục / Nộp bài | Chữ trên nút thấp nhất 6,17:1; viền tiêu điểm so với nền 3,99:1 (sáng), 8,6:1 (tối); không tràn ngang; 0 lỗi console |
| Đo tương phản tự động | 100 màn hình × sáng / tối × 1366 / 360 px | Không còn điểm mới do giai đoạn này (các điểm còn lại ở mục 12) |
| Tài khoản (E2E) | Firebase Auth **thật** + Firestore **giả lập**: đăng ký, chào mừng, đăng nhập, sai mật khẩu, quên mật khẩu, giữ phiên, đồng bộ, mất mạng, nhiều thiết bị, nhập tiến độ khách, xoá tài khoản, thông báo thành tích RW-S0 / RW-S1, ARIA | **40/40** |
| Chơi cả 8 trò | mỗi trò chơi 1 màn tới hết, 1366 px sáng và 360 px tối | **8/8** đạt 3★, lưu đủ 8 lượt, XP / huy hiệu / nhiệm vụ cập nhật, thông báo đúng; 0 lỗi console |
| Smoke (mọi trang) | 26 trang và trò chơi, 1366 px sáng và 360 px tối | **26/26** mỗi cấu hình; 0 lỗi console; không tràn ngang |
| Smoke máy tính bảng | 26 trang và trò chơi, 768 px sáng và 1024 px tối (giả lập cảm ứng) | **26/26** mỗi cấu hình; 0 lỗi console; không tràn ngang |

**Hai kịch bản hồi quy chạy chập chờn: lỗi ở kịch bản kiểm thử, không phải lỗi website.** Đã tìm ra nguyên nhân và sửa kịch bản:
- **C (học trọn Bài 1):** từ GĐ 3, một ý Khám phá chỉ được tính "đã xem" khi thực sự hiện trên màn hình. Kịch bản bấm "Ý tiếp" ngay khi trang còn đang cuộn mượt lên đầu bài, nên đôi khi ý 1 chưa kịp được ghi nhận. Trẻ thật không bấm nhanh như vậy. Nay kịch bản chờ từng ý được ghi "đã xem" rồi mới bấm tiếp. Nếu một ý đang hiện mà không bao giờ được ghi nhận, kịch bản vẫn báo lỗi.
- **D (phím Enter):** sau khi bấm "Kiểm tra", ô nhập bị khoá. Theo quy tắc đã ghi trong CLAUDE.md, một lần Enter **sau** 350 ms chống bấm đúp có nghĩa là "Tiếp tục". Kịch bản cũ bấm Enter lần thứ ba sát mốc 350 ms, nên đôi khi trang chuyển sang phần 3 đúng như quy tắc.
  - Đã chứng minh bằng thử nghiệm: cố ý bấm Enter muộn thì lỗi xuất hiện y hệt, và trang đang ở "Bước 3/8".
  - Kịch bản mới kiểm cả hai quy tắc một cách xác định: bấm Enter 3 lần liền (trong 350 ms) chỉ chấm một lần; Enter sau 350 ms thì sang phần 3 và không tạo thêm lượt làm.

**Chưa kiểm được:** điện thoại / máy tính bảng thật, Safari và Firefox, trình đọc màn hình thật, âm thanh trò chơi (chỉ kiểm bật / tắt không lỗi). Chi tiết ở mục 12.

## 11. Biến môi trường

| Biến | Dùng cho |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Cấu hình Firebase Web. Máy cá nhân: `.env.local` (đã bị `.gitignore` chặn; mẫu `.env.example`). GitHub Pages: repository Variables, `deploy.yml` truyền vào lúc build. Thiếu thì website chạy ở chế độ khách. |

Không có biến bí mật nào khác. Không dùng Admin SDK hay service account.

## 12. Chưa hoàn thiện, hạn chế, lỗi còn tồn tại

**Chưa làm hoặc mới làm một phần:**
- ⚠️ **SGK:** chưa có nút tải PDF, chờ chủ dự án xác minh quyền phân phối. Toàn văn PDF SGK vẫn nằm trong repo công khai; vấn đề này có từ trước và quyền sử dụng chưa được xác minh.
- ⚠️ **Bài học:** không làm lại cấu trúc 8 phần, không vẽ thêm hình minh hoạ cho từng bài, để giữ nguyên nội dung đã kiểm duyệt.
- ⚠️ **Kéo-thả:** chưa có kéo-thả trong bài học. Trò chơi dùng chạm/bấm; riêng kim đồng hồ kéo được.
- ⚠️ **Khám phá:** một ý chỉ được tính "đã xem" khi khung Khám phá nằm trong khoảng 70% phía trên màn hình (cách làm từ GĐ 3, không đổi ở đây). Nếu em bấm "Ý tiếp" khi cả khung đang nằm sát mép dưới màn hình, ý vừa lướt qua có thể chưa được tính. Khi đó nút "Tiếp tục" chưa mở, và các chấm chưa xem vẫn hiện để em bấm xem lại (đang ở ý cuối thì Enter đưa tới ý chưa xem đầu tiên).
- ⚠️ **"Ôn câu sai"** chỉ lấy câu sai trong **bài kiểm tra**. Lượt luyện tập chỉ lưu đúng/sai theo bài, không lưu nội dung câu, nên không dựng lại được câu sai của luyện tập. Muốn có thì phải đổi cấu trúc dữ liệu, việc này chưa được phép.
- ⚠️ **Nội dung tự sinh theo quy tắc:** câu hỏi trò chơi, câu luyện tập (nhãn 🧪) và lời giải thích. Đã có test tự tính lại đáp án, nhưng nên nhờ giáo viên xem lại độ khó và cách diễn đạt.
- ⚠️ **Kích thước:** chunk JS chính ≈ 1,07 MB (≈ 298 KB gzip); Vite cảnh báo vì vượt 500 KB.
- ⚠️ **Website thật** (GitHub Pages) vẫn là bản cũ cho tới khi nhánh được gộp vào `main`.

**Giới hạn của kiểm thử:**
- **E2E tài khoản** dùng Firebase Auth thật nhưng Firestore **giả lập**, để chạy được các kịch bản mất mạng / nhiều thiết bị. Firestore thật được kiểm bằng `npm run check:firebase` (21/21).
- **Chưa kiểm** trên điện thoại/máy tính bảng thật, Safari/Firefox, hay trình đọc màn hình thật (NVDA/VoiceOver). Chỉ kiểm bằng Chrome headless (360, 768, 1024 và 1366 px) và các thuộc tính ARIA.
- **Âm thanh trò chơi:** không nghe được trong môi trường tự động; chỉ kiểm việc bật/tắt chạy không lỗi.
- **Công cụ đo tương phản** đôi khi không tới được màn "Kết quả luyện tập", vì câu hỏi ngẫu nhiên (giới hạn có từ trước). Màn này được kiểm ở hồi quy G và smoke.

**Tương phản còn lại** (đã xem xét; không có lỗi mới do giai đoạn này):
- 18 mục trùng y hệt bản đo trước giai đoạn này, ví dụ viền ô nhập, công tắc, số trong hình minh hoạ.
- Ký hiệu toán trang trí nổi trên nền: `aria-hidden`, chỉ để trang trí.
- Ô số đã dùng trong câu "sắp xếp": đang bị vô hiệu hoá (`opacity: .25`, có từ trước). WCAG không yêu cầu tương phản cho thành phần vô hiệu hoá.
- Mục menu đang chọn: công cụ chỉ đo nền và viền (1,08:1). Thực tế mục này có vạch `--brand-ink` (≥ 6:1), chữ đổi màu và `aria-current`.

**npm audit:** 4 lỗ hổng mức cao trong `@grpc/grpc-js` ≤ 1.13.5.
- Đây là gói phụ của `@firebase/firestore`, chỉ dùng khi chạy bằng Node (`scripts/firebase-check.mjs`).
- Đã kiểm `dist/`: bản web dùng `WebChannelConnection`, không chứa `grpc-js`.
- `npm audit fix` sẽ đổi `package-lock.json`. Tôi chưa chạy, vì yêu cầu không nâng cấp hàng loạt; chủ dự án quyết định.

## 13. Việc chủ dự án cần làm

1. **Xem thử trên máy:** `npm ci` → `npm run dev` → mở http://localhost:5173. Thử trò chơi, Thành tích, Đăng ký (dùng email thật), Hồ sơ.
2. **Gộp và triển khai** (khi hài lòng):
   - commit thay đổi trên nhánh `chore/firebase-deployment` (tôi không commit);
   - mở Pull Request vào `main` rồi gộp;
   - **trước đó** kiểm tra 6 biến `VITE_FIREBASE_*` trong GitHub Variables.
   - Workflow sẽ build và đưa lên GitHub Pages.
3. **Không cần** đổi Firestore Security Rules: dữ liệu mới đi theo đúng nhóm cũ, và rules hiện tại đã cho phép chủ tài khoản xoá dữ liệu của mình. `npm run check:firebase` **21/21** trên máy chủ thật.
4. Quyết định về **quyền phân phối SGK** (PDF trong repo công khai, nút tải PDF).
5. (Tuỳ chọn) Firebase Console → Authentication → Templates: đặt tên người gửi "MathKids" cho thư đặt lại mật khẩu / xác minh.

## 14. File đã tạo và chỉnh sửa (GĐ 3)

Chưa commit. So với commit `d4de8b2`:
- **33 file có sẵn được sửa** (+≈730 / −≈257 dòng);
- **36 file mới** (≈4 200 dòng).

**Mới – logic (hàm thuần, có test):**
- `src/domain/games.js`, `src/domain/rewards.js`
- `src/games/logic/common.js`, `src/games/logic/games.js`
- `src/services/explanations.js`, `src/services/review.js`, `src/services/accountDeletion.js`

**Mới – giao diện:**
- `src/games/` (`catalog.js`, `GameShell.jsx`, `kit.jsx`, `sound.js`, 8 thư mục trò chơi)
- `src/components/rewards/RewardWidgets.jsx`, `src/components/account/AvatarPicker.jsx`, `src/components/ui/PageSkeleton.jsx`
- `src/context/ToastContext.jsx`, `src/hooks/useRewards.js`, `src/data/avatars.js`
- `src/pages/AchievementsPage.jsx`, `WelcomePage.jsx`, `TermsPage.jsx`
- `src/styles/theme.css`, `games.css`, `rewards.css`

**Mới – test và tài liệu:**
- `scripts/tests/games.test.mjs`, `rewards.test.mjs`, `explanations.test.mjs`
- `MATHKIDS_FINAL_REPORT.md`, `MATHKIDS_WORK_CHECKLIST.md`

**Sửa:**
- `src/App.jsx`, `src/main.jsx`
- `src/context/ProgressContext.jsx`, `src/context/AuthContext.jsx`
- `src/domain/progressModel.js`, `legacyActions.js`, `cloudDocs.js`, `sync.js` – chỉ **thêm** trường tuỳ chọn `profile.avatar` và đếm lượt chơi; tương thích ngược.
- `src/components/layout/AppLayout.jsx`, `account/AccountWidgets.jsx`, `games/GameCard.jsx`, `illustrations/Mascot.jsx`
- `src/data/navigation.js`, `src/data/sample/games.js`
- 13 trang trong `src/pages/`
- `src/styles/tokens.css`, `src/styles/account.css`
- `scripts/firebase-check.mjs`: thêm FS2b và DEL1–DEL4.
- `scripts/tests/sync.test.mjs`: SY15 thêm trường `games: 0`.
- `README.md`, `CLAUDE.md`

**Không đụng tới:**
- `firestore.rules`, `vite.config.js`, `.github/workflows/deploy.yml`, `package.json`, `package-lock.json`, `.gitignore`;
- `src/data/lessons/*` (nội dung 75 bài);
- `src/data/curriculum.js`, `src/data/sgk.js`, `public/sgk/*`, `References/*`.
