# BÁO CÁO ĐỢT CUỐI GIAI ĐOẠN 1 – HOÀN THIỆN VÀ ỔN ĐỊNH MATHKIDS

| | |
|---|---|
| **Ngày thực hiện** | 05–06/12/2026 |
| **Người thực hiện** | Claude Code (Opus 5.5), theo yêu cầu "MATHKIDS – ĐỢT CUỐI GIAI ĐOẠN 1: HOÀN THIỆN VÀ ỔN ĐỊNH" của chủ dự án |
| **Đầu vào đã đọc** | `PROJECT_STATUS_REPORT.md`, `STABILIZATION_REPORT.md`, `STAGE_1_1_REPORT.md`, `CLAUDE.md`; `git status` và mã nguồn hiện tại |
| **Mốc git** | Nhánh `main` tại `4093182`, cộng các thay đổi chưa commit của các đợt trước (giữ nguyên, xem [mục 7](#sec-7)) |
| **Trạng thái** | Đã xong cả 3 việc: độ tương phản (§2.A), hộp "Nộp bài nhé?" (§2.B), cập nhật `CLAUDE.md` (§2.C). **Chưa commit, chưa push, chưa tích hợp Firebase.** Dừng ở đây để chủ dự án kiểm tra |

Quy ước: ✅ = đã chạy hoặc đo thực tế; 📖 = xác minh bằng đọc mã; 🧮 = tính từ mã màu.

**Tóm tắt:**

- **§2.A Độ tương phản:**
  - Cả 4 nhóm lỗi còn lại của GĐ 1.1 đã đạt WCAG AA ở giao diện sáng và tối, máy tính và 360 px.
  - Quét lại đủ 75 bài × 8 phần: chữ giao diện dưới chuẩn từ **65 nhóm (12.929 lượt đo) xuống 0**. Nút và liên kết chỉ còn chữ "Kids" của logo; logo được miễn.
  - Giữ nguyên tông xanh dương, mint, cam, hồng; chỉ làm đậm màu chữ, viền, vạch.
  - Đợt này cũng tìm ra và sửa **1 lỗi do chính GĐ 1.1 gây ra**: ô "đang chọn" ở giao diện tối chỉ đạt 2,87:1.
- **§2.B Hộp "Nộp bài nhé?":**
  - Esc đóng được hộp. Mở ra thì tiêu điểm vào "Làm tiếp"; đóng thì tiêu điểm về nút đã mở hộp.
  - Tab chỉ đi vòng trong hộp. Phím và bộ gõ không chạm được câu hỏi phía sau.
  - Enter không vô tình nộp bài. Logic nộp bài giữ nguyên.
  - Kiểm thử: **43/43** kiểm tra × 4 cấu hình. Chạy cùng bộ kiểm thử trên bản build cũ chỉ đạt 26/41, chứng tỏ bộ kiểm thử bắt được lỗi.
- **§2.C `CLAUDE.md`:** sửa 3 chỗ: luật phần Ví dụ, phím Enter (kèm hộp xác nhận), số test thật (129 thay cho 89). Mọi thông tin đều lấy từ mã và kết quả chạy.
- **Kiểm thử:**
  - 129/129 test Node đạt. Validator báo "Không có lỗi". Build thành công.
  - Trên trình duyệt, với bản build cuối:
    - phím Enter **38/38** × 2 cấu hình;
    - hộp xác nhận **43/43** × 4 cấu hình;
    - hồi quy **18/18** kịch bản;
    - kiểm tra giao diện GĐ 1, SGK (mở, mất mạng, lỗi khi mở), `npm run preview` / `npm run dev`: đều đạt.
  - Chi tiết ở [mục 4](#sec-4).

---

## Mục lục

1. [Tổng hợp Giai đoạn 1 và 1.1](#sec-1)
2. [Các vấn đề đã xử lý trong đợt cuối](#sec-2)
3. [Các file đã thay đổi](#sec-3)
4. [Kết quả kiểm thử đầy đủ](#sec-4)
5. [Lỗi còn tồn tại và mức độ ảnh hưởng](#sec-5)
6. [Những phần chưa kiểm chứng trên thiết bị thật](#sec-6)
7. [Git, thay đổi chưa commit và bảo toàn dữ liệu](#sec-7)
8. [Đánh giá: đã đủ điều kiện sang Giai đoạn 2 chưa](#sec-8)

---

<a id="sec-1"></a>
## 1. Tổng hợp Giai đoạn 1 và 1.1

### 1.1 Giai đoạn 1 – Stabilization (`STABILIZATION_REPORT.md`)

Sửa đúng 5 vấn đề đã xác nhận trong báo cáo khảo sát:

| # | Vấn đề | Kết quả |
|---|---|---|
| 1 | Nút mint `.btn--accent` ("Kiểm tra", "Tiếp tục →", "Nộp bài") chỉ đạt 2,06:1 | **6,34:1** ở mọi trạng thái bấm được, cả sáng và tối |
| 2 | "Luyện 10 câu" ở Bài 25, 27, 29, 46, 47, 66 chỉ ra 4–7 câu | Đủ **10 câu khác nhau**; đề "Kiểm tra theo bài" đủ 8 câu |
| 3 | Trang Hồ sơ hướng dẫn bấm "Đánh dấu Đã học" (nút đã bị gỡ) | Hướng dẫn đúng luồng học 8 phần |
| 4 | `npm run preview` ra trang trắng | Chạy đúng tại `http://localhost:4173/MathKids/` |
| 5 | Mở SGK lần đầu tải khoảng 19,1 MB | Tải theo từng đoạn: **937.733 byte (giảm 95,1%)**; file PDF giữ nguyên từng byte |

### 1.2 Giai đoạn 1.1 (`STAGE_1_1_REPORT.md`)

| Việc | Kết quả |
|---|---|
| Hệ thống nút bấm | Mọi nút đạt WCAG AA ở 5 trạng thái, sáng/tối, máy tính/360 px. Thêm token `--primary-strong`, `--primary-ink`, `--focus-ring`, `--warn-ink`… |
| Phím Enter | Enter làm đúng việc của nút chính đang hiển thị ở các trang làm bài; không chấm hai lần; không tự nộp bài kiểm tra; bỏ qua khi đang dùng bộ gõ (IME) |
| Bỏ qua xem lời giải | Phần "Ví dụ minh hoạ" không còn bắt buộc mở hết lời giải; bỏ qua thì không ghi "đã xem lời giải" |
| Test | 129 test Node, gồm 7 test mới cho phần Ví dụ |

### 1.3 Việc GĐ 1.1 để lại và cách xử lý trong đợt này

| Mục 8 của báo cáo GĐ 1.1 | Đợt này |
|---|---|
| #1 Chữ thường dưới chuẩn: chữ phụ xám, liên kết, nhãn xanh/cam, chữ trắng trên nền mint/cam | ✅ Đã sửa, xem [2.1](#sec-2-1) |
| #2 Thẻ số đã dùng / nút SGK ở giới hạn bị làm mờ | Giữ nguyên. Đây là phần tử vô hiệu, WCAG miễn; đề xuất cũ là giữ |
| #3 `CLAUDE.md` lỗi thời | ✅ Đã cập nhật, xem [2.3](#sec-2-3) |
| #4 Hộp "Nộp bài nhé?" chưa có Esc, chưa giữ tiêu điểm | ✅ Đã sửa, xem [2.2](#sec-2-2). Cửa sổ SGK vẫn chưa giữ tiêu điểm (ngoài phạm vi, xem [mục 5](#sec-5)) |
| #5 Nút xanh đậm hơn, viền focus cam đậm ở giao diện sáng | Vẫn chờ chủ dự án xem bằng mắt |
| #6 Trang chủ, danh sách Kiểm tra, trang Kết quả không có Enter cấp trang | Giữ nguyên, như đề xuất cũ |
| #7 Vạch và viền màu của câu nối dưới 3:1 | ✅ Đã sửa, xem [2.1](#sec-2-1) |

---

<a id="sec-2"></a>
## 2. Các vấn đề đã xử lý trong đợt cuối

<a id="sec-2-1"></a>
### 2.1 Độ tương phản (§2.A)

**Cách làm:**

1. **Đo trước khi sửa** trên bản build, bằng Chrome headless:
   - 100 màn hình × sáng/tối, gồm cả các màn có dữ liệu giả: bài đã học, lịch sử kiểm tra 9/6/2 điểm, câu nối ở mọi trạng thái, đồng hồ sắp hết giờ, SGK lỗi tải.
   - Mỗi nút và liên kết đo ở các trạng thái bình thường, hover, focus, đang bấm, gồm cả chữ nằm bên trong.
   - Đo mọi chữ thường, chữ trong hình SVG, chữ gợi ý trong ô nhập.
   - Đo cả thành phần không phải chữ: viền ô nhập, công tắc, vạch màu câu nối, ô đang chọn.
2. **Sửa ở token màu dùng chung** (`tokens.css`): đổi sang màu đậm hơn **cùng tông**. Không đổi bố cục, màu nền lớn hay kiểu thiết kế.
3. **Đo lại** ở 1366 px và 360 px, cả hai giao diện. Quét đủ **75 bài × 8 phần** (1.900 màn hình × 2 giao diện).

**Ngưỡng WCAG AA theo từng loại:**
- Chữ thường: 4,5:1.
- Chữ lớn (≥ 24 px, hoặc ≥ 18,66 px đậm): 3:1.
- Biểu tượng, dấu hiệu trạng thái, viền nhận diện thành phần: 3:1 (tiêu chí 1.4.11).
- Logo, hình trang trí thuần tuý và nút vô hiệu được miễn.

#### Bốn nhóm theo yêu cầu (đo thực tế ✅)

| Nhóm | Chỗ xuất hiện | Trước (thấp nhất) | Sau (thấp nhất) | Cách sửa |
|---|---|---|---|---|
| **1. Chữ phụ xám** | Khoảng 340 chữ mỗi giao diện: chú thích, dòng "Chủ đề N: …" ở đầu bài, "0/6 bài", "1/75 bài đã học", nhãn "Lần trước chưa đúng", "Sắp ra mắt", chữ gợi ý trong ô nhập | Sáng: **4,31** (nền trắng), **3,74** (nền chuyển màu đầu bài).<br>Chữ gợi ý ô nhập, giao diện tối: **3,28** | Sáng: **5,35** (nền trắng), **4,64** (nền chuyển màu).<br>Chữ gợi ý: tối **6,93**, sáng **5,35**.<br>Giao diện tối vốn đã đạt (≥ 5,57) | `--text-muted` sáng: `#6b7a99` → `#5d6b88`. Màu này đã có sẵn trong bảng màu (`--text-muted-strong` của GĐ 1.1).<br>`.input::placeholder` dùng `--text-muted` |
| **2. Liên kết chữ** | 99 liên kết × 4 trạng thái mỗi giao diện: "📖 Xem trong SGK trang …", "Xem hồ sơ học tập →", "Tất cả bài →", liên kết trong đường dẫn trang… | Sáng **3,11**; tối **3,84** | Sáng **4,58**; tối **6,44** | `a { color: var(--primary-ink) }`: `#2f63e0` (sáng) / `#8fb0ff` (tối). Đây cũng là màu chữ của nút viền từ GĐ 1.1 |
| **3. Chữ trên nền mint / cam** | Dấu ✓ của bài đã học trong danh sách bài; ô điểm trong lịch sử Kiểm tra; dấu ✓ ở phần Mục tiêu; dấu ✓ câu đúng ở trang Kết quả | ✓ bài đã học **2,06**.<br>Ô điểm 9 (mint) **2,06**.<br>Ô điểm 6 (cam) **1,76**.<br>✓ Mục tiêu **2,06** | **6,34**; **6,34**; **6,84**; **6,34**, ở mọi trạng thái, sáng/tối, 1366/360 px.<br>✓ câu đúng ở trang Kết quả: 🧮 **6,34** (lượt đo không có câu đúng nào để đo; cùng cặp màu với ô điểm 9) | Giữ nền mint / cam, đổi chữ sang màu đậm cùng tông như nút mint / cam của GĐ 1: `--on-accent` `#0a3826`, `--on-secondary` `#4a3200` |
| **4. Câu nối** | Viền và vạch màu của 5 cặp; viền ô đang chọn; viền nét đứt của ô đích. Đo ở mọi trạng thái: đang chọn, đã nối, chọn lại, đã kiểm tra (đúng / sai) | Sáng:<br>• vạch **1,79–2,85** (cam thấp nhất, xanh lá 2,33, hồng 2,85);<br>• viền **2,04**;<br>• ô đang chọn / ô đích **1,76** | Sáng: vạch **≥ 3,49**; viền, ô đang chọn, ô đích **≥ 3,99**.<br>Giao diện tối giữ màu cũ (vốn đạt, ≥ 3,66) | Token `--pair-1…5` khác nhau theo giao diện. Giao diện sáng dùng tông đậm `#2f63e0`, `#b86e00`, `#1f6e50`, `#bc3a76`, `#6a4fd1`, cùng màu với nhãn cặp đã sửa ở GĐ 1.1.<br>`--secondary-strong` `#b86e00` cho viền ô đang chọn và ô đích |

#### Cùng loại lỗi, tìm thấy khi đo toàn bộ, đã sửa luôn (chỉ làm đậm màu chữ cùng tông ✅)

| Chỗ | Trước | Sau | Cách sửa |
|---|---|---|---|
| Số thứ tự bài (chưa học) trong danh sách bài; nhãn "CHỦ ĐỀ N" trên thẻ chủ đề | 1,65 / 1,77 | **5,04 / 5,41** | Màu chủ đề pha với màu chữ chính (`color-mix`, 40%): vẫn giữ tông của từng chủ đề |
| Nhãn xanh dương: "▶ Đang học · phần N/8", "Bước 1…", "Bài N", nhãn kỹ năng, đồng hồ, bảng trong hình (có trong mục 8 #1 của GĐ 1.1) | 4,12 | **4,66** | `--primary-600`: `#3a6af0` → `#2f63e0` |
| Nhãn xanh lá: "✓ Đã hoàn thành", "📘 Có bài giảng", "⭐ Hoàn thành", "✓ Đã xem lời giải", "Thuộc Bài 1" | 2,48 (trong danh sách bài 2,73) | **4,79** (5,29) | `--accent-600`: `#36b083` → `#1f7a55` |
| Nhãn "✅ SGK trang …" | 4,41 | **4,79** | `--ok-text`: `#23805d` → `#1f7a55` |
| Nhãn "🧪 Mẫu" (có trong mục 8 #1 của GĐ 1.1) | 4,36 | **5,75** | `--warn-ink` |
| Chữ cam `#f29d1f`: nhãn dạng câu ("Trắc nghiệm", "Điền số"… ở mọi câu hỏi), dấu phép tính ở câu đặt tính, "Luyện 10 câu ✏️" ở thẻ gợi ý, chữ cam trong hình đặt tính / que tính | 2,02–2,05 | **5,33–6,2** | Mọi chỗ dùng token `--secondary-600` (trừ chữ "Kids" của logo) chuyển sang `--warn-ink` `#8c5407` |
| Đồng hồ sắp hết giờ (giao diện sáng) | 2,65 | **4,67** | `--danger-ink` `#c4344c` |
| "Trang N" trong khung SGK của bài | 2,20 | **5,64** | Pha màu xanh ngọc với màu chữ chính |

#### Lỗi do chính GĐ 1.1 gây ra, phát hiện và sửa trong đợt này

- **Ô "đang chọn" ở giao diện tối** bị ảnh hưởng ở 4 chỗ:
  - bộ lọc `.chip`;
  - nút dấu `.op-btn`;
  - chấm ý ở phần Khám phá;
  - ô số câu của bài Kiểm tra.
- **Nguyên nhân:** GĐ 1.1 đổi nền của các ô này sang `#2f63e0` để chữ trắng đạt 5,27:1. Nhưng ở giao diện tối, nền này chỉ đạt **2,87:1** so với nền thẻ (cần 3:1). Trước GĐ 1.1, với màu `#4f80ff`, tỷ lệ là 4,22:1.
  - Báo cáo GĐ 1.1 không phát hiện ra vì chỉ đo chữ bên trong nút, không đo nền nút so với nền xung quanh.
- **Cách sửa:** viền của 4 loại ô này dùng `--primary-ink`.
  - Giao diện tối: viền `#8fb0ff`, đạt **7,07:1** (ô số câu **8,12:1**).
  - Giao diện sáng: **không thay đổi gì**, vì `--primary-ink` sáng cũng là `#2f63e0`.

#### Kết quả quét toàn bộ (1.900 màn hình × 2 giao diện, 1366 px ✅)

| Loại | Trước khi sửa | Sau khi sửa |
|---|---|---|
| Nút / liên kết dưới chuẩn | 116 dòng: liên kết, chữ trong thẻ liên kết (số bài, "CHỦ ĐỀ N", ô điểm, "Trang N"…) | **Chỉ còn chữ "Kids" của logo** (2,18:1; logo được miễn) |
| Chữ giao diện dưới chuẩn | 65 nhóm / 12.929 lượt đo | **0** |
| Chữ trong hình minh hoạ bài học dưới chuẩn | 107 nhóm / 2.057 lượt | 69 nhóm / 959 lượt: các màu viết cứng trong hình, **chưa sửa**, xem [mục 5](#sec-5) |
| Ô số bài ở đầu trang bài học, banner trang chủ, hình trang trí | 54 nhóm / 4.092 lượt | 44 nhóm / 3.088 lượt: **chưa sửa**, xem [mục 5](#sec-5) |

**Giới hạn phạm vi:** những chỗ còn lại ở hai dòng cuối đều nằm ngoài 4 nhóm. Muốn sửa phải:
- đổi màu nền lớn (banner, ô số bài), hoặc
- đổi màu viết cứng trong hình minh hoạ của nhiều bài.

Đây là thay đổi thị giác chủ dự án nên duyệt trước. Theo §5 của yêu cầu, tôi ghi vào báo cáo kèm đề xuất cụ thể, có số đo, và chưa tự sửa.

<a id="sec-2-2"></a>
### 2.2 Hộp xác nhận "Nộp bài nhé?" (§2.B)

**Cách làm:**
- Thêm hook dùng chung `src/hooks/useModalFocus.js` và gắn vào `TestSessionPage.jsx`.
- **Hàm `submit()` không đổi.** Nút "Nộp bài" trong hộp vẫn gọi đúng hàm đó.
- Mã kiểm thử D1–D12 nằm trong script kiểm thử hộp thoại ([mục 4](#sec-4)).

| Yêu cầu | Cách làm | Kiểm chứng |
|---|---|---|
| Esc đóng hộp | Nghe phím ở pha capture của `document`. Esc = "Làm tiếp" (đóng, không nộp). Bỏ qua Esc khi bộ gõ đang soạn chữ (`isComposing` / `keyCode 229`) | D2.1, D7.1–D7.3 ✅ |
| Mở hộp → tiêu điểm vào trong hộp | Tiêu điểm vào nút "Làm tiếp" (`data-autofocus`), có viền focus khi mở bằng bàn phím | D1.2, D4.2, D8.2, D9.1 ✅ |
| Đóng hộp → tiêu điểm về nút đã mở | Ghi lại nút đã mở **ngay lúc mở**: lấy từ `e.currentTarget`, vì Safari không đặt tiêu điểm lên nút khi bấm chuột. Mở bằng Enter khi chưa có tiêu điểm: trả về nút "Nộp bài 🏁" | D2.2, D3.2, D5.3, D7b.2, D8.5, D9.2 ✅ |
| Điều hướng bàn phím trong hộp | Tab / Shift+Tab đi vòng giữa "Làm tiếp" và "Nộp bài"; không lọt ra ngoài | D4.3–D4.7 ✅ |
| Bàn phím bên ngoài không có tác dụng khi hộp đang mở | Tiêu điểm lọt ra ngoài thì bị kéo lại vào hộp. Ô nhập phía sau mất tiêu điểm hẳn, con trỏ gõ chữ ngoài hộp bị xoá. Nhờ vậy phím chữ, số, mũi tên, bộ gõ, bàn phím ảo đều không đổi được câu trả lời phía sau | D6.1–D6.5, D7b.1, D8.2b ✅ |
| Enter không vô tình nộp bài | Nút được chọn sẵn là "Làm tiếp". Enter ở khung hộp không làm gì. Giữ Enter (lặp phím) không làm gì. Enter cấp trang (`useEnterKey`) tạm nghỉ khi hộp đang mở | D5.1–D5.2, D6.2, D8.3, D8.4 ✅ |
| Không đổi logic nộp bài | Nộp bằng bàn phím (Tab → "Nộp bài" → Enter) hoặc bằng chuột: mỗi lần lưu **đúng một** kết quả rồi sang trang Kết quả | D10.2, D11.1 ✅ |
| Giữ hành vi cũ | Bấm ra nền tối vẫn đóng hộp | D3.1 ✅ |

**Kiểm chứng ngược:** chạy cùng bộ kiểm thử trên bản build *trước khi sửa* chỉ đạt **26/41**. Bộ kiểm thử bắt được đúng các lỗi cũ:
- Esc không đóng hộp;
- tiêu điểm không trở lại nút đã mở;
- Tab ra ngoài hộp;
- gõ phím khi hộp đang mở làm đổi câu trả lời ("Đã làm 0/8" → "1/8").

**Lỗi phát hiện trong lúc kiểm thử và đã sửa:**
- Ở bản sửa đầu tiên, nếu con trỏ gõ chữ còn nằm trong ô nhập đáp án lúc hộp mở, thì đường chèn chữ của bộ gõ / bàn phím ảo (giả lập bằng `Input.insertText`) **vẫn chèn được số vào ô phía sau**. Phím thật thì không chèn được. Lỗi lộ ra không đều giữa các lượt chạy (kiểm tra D6.5 hỏng ở 1366 px sáng trong một lượt).
- Đã sửa trong hook: khi mở hộp, và mỗi khi tiêu điểm lọt ra ngoài, ô phía sau bị bỏ tiêu điểm và vùng chọn ngoài hộp bị xoá.
- Thêm kiểm tra D7b và D8.2b cho trường hợp này. Sau khi sửa: 43/43 ở cả 4 cấu hình.

<a id="sec-2-3"></a>
### 2.3 Cập nhật `CLAUDE.md` (§2.C)

| Chỗ | Trước | Sau | Căn cứ |
|---|---|---|---|
| §3 Lệnh thường dùng | "test logic tiến độ (89 test)" | "129 test: tiến độ + storage 96, đồng bộ 18, sinh câu hỏi 6, tải PDF 9" | ✅ Đã chạy `node --test`: 129/129. Đếm từng file test |
| §6 Luật học – Ví dụ | "Ví dụ: mở hết lời giải." | Tự xong khi mở hết lời giải, **hoặc** khi bấm "Tiếp tục". Nút này luôn bấm được. Bỏ qua thì chỉ ghi `doneAt` của phần; `examplesDone` chỉ chứa ví dụ đã thật sự mở hết lời giải | 📖 `domain/sequence.js`, `LessonPage.jsx`. ✅ Test EX1–EX7 |
| §7 Phím Enter | "Enter trong ô nhập … không có tác dụng khi đang ở trạng thái Làm lại" (đã sai so với hành vi hiện tại) | Quy tắc chung ở `src/hooks/useEnterKey.js`: tầng câu hỏi, tầng trang (bài học, Luyện tập, Kiểm tra, Bài tập), các trường hợp bỏ qua, không tự nộp bài; cách hộp "Nộp bài nhé?" xử lý Enter, Tab, Esc | 📖 `useEnterKey.js`, `QuizItem.jsx`, `LessonPage.jsx`, `PracticeSessionPage.jsx`, `TestSessionPage.jsx`, `ExercisesPage.jsx`. ✅ Kiểm thử Enter và kiểm thử hộp thoại |

Ngoài 3 chỗ trên, `CLAUDE.md` không đổi gì khác. Phần cấu trúc (§4) còn thiếu vài mục; xem đề xuất ở [mục 5](#sec-5), #9.

---

<a id="sec-3"></a>
## 3. Các file đã thay đổi

### 3.1 Trong đợt cuối (so với bản chụp lúc bắt đầu đợt, đối chiếu bằng mã băm SHA-256)

| File | Thay đổi |
|---|---|
| `src/hooks/useModalFocus.js` | **Mới.** Hook giữ tiêu điểm cho hộp thoại đang mở: đưa tiêu điểm vào, Tab đi vòng, Esc, chặn tiêu điểm / chèn chữ ra ngoài hộp, trả tiêu điểm khi đóng |
| `src/pages/TestSessionPage.jsx` | Gắn `useModalFocus` vào hộp "Nộp bài nhé?". Ghi lại nút đã mở hộp. `data-autofocus` thay cho `autoFocus`. Khung hộp có `tabIndex={-1}`. **Hàm `submit()` không đổi** |
| `src/styles/tokens.css` | Sáng: `--text-muted` `#5d6b88`, `--primary-600` `#2f63e0`, `--accent-600` `#1f7a55`, `--ok-text` `#1f7a55`.<br>Token mới `--secondary-strong`, `--danger-ink`, `--pair-1…5` cho cả hai giao diện.<br>Khung hình minh hoạ ở giao diện tối (`.fig`, luôn nền sáng): thêm `--warn-ink`; `--primary-600`, `--accent-600` theo giá trị sáng mới |
| `src/styles/global.css` | Màu liên kết `a` → `--primary-ink` |
| `src/styles/components.css` | Nhãn "Mẫu" → `--warn-ink`; màu chữ gợi ý của ô nhập; viền `.chip` đang chọn → `--primary-ink` |
| `src/styles/exercises.css` | Nhãn dạng câu, dấu phép tính đặt tính → `--warn-ink`; viền ô đang chọn / ô đích của câu nối → `--secondary-strong`; viền `.op-btn` đang chọn → `--primary-ink` |
| `src/styles/pages.css` | "CHỦ ĐỀ N", số bài, dấu ✓ bài đã học, ô điểm, dấu ✓ ở trang Kết quả, đồng hồ sắp hết giờ, "Luyện 10 câu ✏️"; viền ô số câu đang làm → `--primary-ink` |
| `src/styles/lesson.css` | Dấu ✓ ở Mục tiêu; "Trang N"; chữ cam trong hình đặt tính / que tính (4 quy tắc đang dùng token `--secondary-600`) → `--warn-ink`; viền chấm ý đang xem → `--primary-ink` |
| `src/components/exercises/QuestionView.jsx` | `PAIR_COLORS` dùng token `var(--pair-N)` thay cho 5 mã màu viết cứng. Logic câu nối không đổi |
| `CLAUDE.md` | 3 chỗ ở [2.3](#sec-2-3) |
| `STAGE_1_FINAL_REPORT.md` | **Mới.** Báo cáo này |

**Không đổi:**
- logic tiến độ (`src/domain/`), storage, migration, đồng bộ;
- nội dung 75 bài / 825 câu, dữ liệu câu hỏi, logic chấm điểm;
- 2 file PDF SGK; `package.json`, `package-lock.json`; `vite.config.js`;
- các thay đổi chưa commit của đợt trước.

Kiểm chứng ở [mục 7](#sec-7).

### 3.2 Toàn bộ thay đổi chưa commit của Giai đoạn 1 (cộng dồn 3 đợt)

- **22 file đã sửa:** `src/App.jsx`, `QuestionView.jsx`, `DiscoveryStepper.jsx`, `QuizItem.jsx`, `PdfPageViewer.jsx`, `ProgressContext.jsx`, `skills.js`, `sequence.js`, `ExercisesPage.jsx`, `LessonPage.jsx`, `PracticeSessionPage.jsx`, `ProfilePage.jsx`, `TestSessionPage.jsx`, `pdfService.js`, 7 file CSS, `vite.config.js`.
- **File mới chưa theo dõi:**
  - báo cáo: `CLAUDE.md` và 4 file báo cáo;
  - test: `scripts/tests/examplesOptional.test.mjs`, `exerciseGenerator.test.mjs`, `pdfRangeLoader.test.mjs`, `sync.test.mjs`;
  - mã: `src/domain/sync.js`, `src/hooks/` (`useEnterKey.js`, `useModalFocus.js`), `src/services/pdfRangeLoader.js`.

---

<a id="sec-4"></a>
## 4. Kết quả kiểm thử đầy đủ

Tất cả đều chạy thật trên máy (Windows, Node 24, Chrome headless). Không có bước nào hết giờ mà được tính là đạt.

### 4.1 Ba lệnh bắt buộc, chạy lần lượt sau thay đổi cuối cùng ✅

| Lệnh | Kết quả |
|---|---|
| `node --test scripts/tests/*.test.mjs` | **129/129 đạt**, 0 lỗi, 0 bỏ qua (10,7 giây) |
| `npm run validate:lessons` | 75 bài, 825 câu, 3.351 phép tính tự kiểm tra: **"✓ Không có lỗi."** Ngoại lệ duy nhất là `[bai-14] “9 + 5 bằng 13”` (đã duyệt) |
| `npm run build` | **Thành công.** Có `dist/404.html`; hai file PDF trong `dist/sgk/` trùng từng byte với `public/sgk/`. Cảnh báo cũ: chunk JS > 500 kB (xem [mục 5](#sec-5)) |

### 4.2 Kiểm thử trên trình duyệt với bản build cuối (`dist/`) ✅

Chạy **lần lượt** (không song song) trên đúng thư mục `dist/` vừa build. Mỗi script có giới hạn thời gian riêng; **không script nào hết giờ**, tất cả thoát với mã 0.

| Kiểm thử | Cấu hình | Kết quả | Nội dung chính |
|---|---|---|---|
| Phím Enter trong các luồng làm bài | 1366 px sáng; 360 px tối | **38/38** và **38/38**, 0 lỗi console | Học trọn bài bằng Enter: Mục tiêu → … → "Hoàn thành bài" → "Học bài tiếp". Kiểm tra rồi chuyển câu. **Bỏ qua xem lời giải** (phần xong, không ghi ví dụ đã xem). Bài hoàn thành được lưu (nguồn v2), 11 câu × 1 lượt thử. Không chấm khi bộ gõ đang soạn chữ, khi kèm Shift / Ctrl, khi giữ phím. Enter trên "↺ Làm lại" chỉ làm lại. Cửa sổ SGK đang mở thì trang không phản ứng. Luyện tập và Kiểm tra chỉ bằng Enter, không tự nộp |
| Hộp "Nộp bài nhé?" (chuột thật + phím thật) | 1366 / 360 px × sáng / tối | **43/43** × 4 cấu hình, 0 lỗi console | Như bảng ở [2.2](#sec-2-2): Esc, tiêu điểm vào / ra, Tab đi vòng, phím và bộ gõ không lọt ra ngoài, Enter không nộp, nộp thật lưu đúng 1 kết quả. Cả 4 cấu hình đều gặp câu có ô nhập số, nên trường hợp ô nhập phía sau hộp đã được thử |
| Bộ hồi quy 18 kịch bản | máy tính + 360 px, sáng + tối | **18/18** | • Lần đầu mở trang tạo v2.<br>• 17 trang × 4 cấu hình không lỗi.<br>• **Học trọn Bài 1 qua 8 phần** (khoá tuần tự, tự hoàn thành, **lưu 11 lượt thử**).<br>• Cửa sổ SGK trong bài; trang SGK độc lập.<br>• Luyện tập ghi lượt luyện; Kiểm tra: nộp → kết quả → lịch sử.<br>• Chuyển đổi v1 → v2 bằng dữ liệu giả (không ghi v1, sao lưu nguyên văn).<br>• Xoá tiến độ (giữ v1 + backup); đồng bộ 2 tab; bộ nhớ bị chặn.<br>• Liên kết sâu với `404.html`; thông báo câu hỏi mới |
| Kiểm tra giao diện GĐ 1 | 1366 sáng, 360 sáng, 1366 tối, 360 tối | Đạt; 0 tràn ngang, 0 lỗi console | • Nút "Kiểm tra", "Tiếp tục →", "Nộp bài" thấp nhất **6,17** (sáng) / **6,34** (tối) ở mọi trạng thái bấm được.<br>• **"Luyện 10 câu" ở Bài 25, 27, 29, 46, 47, 66: 10/10 câu khác nhau** ở cả 12 lượt.<br>• "Kiểm tra theo bài" đủ 8 câu.<br>• Trang Hồ sơ hướng dẫn đúng |
| SGK: mở lần đầu | 1366 px | Đạt | Trang 7 hiện sau 1,4 giây (localhost). **937.733 byte**, 144 yêu cầu tải theo đoạn, **0** yêu cầu tải cả file. Sang trang 8 thêm 1 yêu cầu. Phóng to / thu nhỏ đúng tỉ lệ. Giống số liệu GĐ 1 |
| SGK: mất mạng khi sang trang | 1366 px | Đạt | Hiện "Không mở được trang sách" + nút "Thử lại". Có mạng lại, bấm "Thử lại" thì vẽ được trang (pixel trùng lượt đo bình thường). Lỗi console ở lượt này là do cố ý cắt mạng |
| SGK: lỗi ngay khi mở | 1366 px | Đạt | Hiện lỗi + "Thử lại". Sau "Thử lại" vẽ đúng trang 7 |
| `npm run preview` và `npm run dev` (chạy thật, rồi dừng) | — | Đạt | • **Preview:** `http://localhost:4173/MathKids/` trả 200; file JS trả 200 đúng kiểu `text/javascript`; trang bài 200; PDF trả 206 (tải theo đoạn); trình duyệt hiện trang chủ và vẽ được trang SGK; 0 lỗi console.<br>• **Dev:** `http://localhost:5173/` tương tự.<br>• Đã dừng cả hai, không còn tiến trình chiếm cổng 4173 / 5173 |

Ghi chú: sau khi dừng `npm run dev`, còn 1 file khoá trong `node_modules/.vite/lock/`. Hiện tượng này đã ghi ở GĐ 1. Thư mục bị gitignore; Vite tự dọn khoá cũ ở lần chạy sau, và lần này đã dọn khoá của lượt preview trước khi chạy dev.

### 4.3 Đo tương phản

| Lượt đo | Phạm vi | Kết quả |
|---|---|---|
| Trên `dist/`, 1366 px | 100 màn hình (50 sáng + 50 tối); 6.543 lượt đo nút / liên kết (gồm 3.152 chữ con, mỗi nút 4–5 trạng thái); 3.038 chữ; 416 thành phần không phải chữ; 0 phần tử không đo được | Nút / liên kết: chỉ chữ "Kids" của logo. 4 nhóm của §2.A: **đạt hết** (số liệu ở 2.1). Còn lại đều là mục ở [mục 5](#sec-5) |
| Trên `dist/`, 360 px | 100 màn hình; 6.148 lượt đo nút / liên kết; 2.709 chữ; 322 thành phần không phải chữ | Như trên |
| Quét 75 bài × 8 phần, 1366 px | 1.900 màn hình × 2 giao diện; 68.022 chữ; 4.656 thành phần không phải chữ | Chữ giao diện dưới chuẩn: **0** (trước khi sửa: 65 nhóm). Phần còn lại ở 2.1 và [mục 5](#sec-5) |

- **Lượt quét 75 bài chạy trên bản build ở thư mục tạm.** Bản này được build từ đúng mã nguồn cuối. Kiểm bằng `diff -r`: **giống hệt từng byte** với `dist/`, nên kết quả áp dụng cho `dist/`.
- **Màn "Kết quả luyện tập" ở 1366 px sáng:** script đo không tới được (chờ quá thời gian), nên màn này chưa được đo ở cấu hình đó.
  - 3 cấu hình còn lại tới được và đã đo; ở đó chỉ còn ngôi sao xám ([mục 5](#sec-5), #7).
  - Trên cùng bản build, kiểm thử Enter (E4.1, E4.3) và hồi quy (G) đều tới được màn này. Không thấy dấu hiệu lỗi ứng dụng, nhưng **chưa xác định** chính xác vì sao script dừng ở lượt đó.

### 4.4 Trục trặc trong quá trình kiểm thử

- **Lỗi của ứng dụng (đã sửa):** chèn chữ kiểu bộ gõ vào ô phía sau hộp xác nhận (xem [2.2](#sec-2-2)).
- **Lỗi của script kiểm thử, không phải của ứng dụng.** Đã sửa script; các lượt chạy lỗi không được tính:
  - Script hộp thoại bị dừng giữa chừng khi một kiểm tra không có dữ liệu kèm theo.
  - Bản đầu của script nhận diện nút "Làm tiếp" qua thuộc tính mới `data-autofocus`, nên chạy trên bản build cũ cho kết quả sai. Đã đổi sang nhận diện theo chữ trên nút.
  - Trang headless không có tiêu điểm cửa sổ, nên kiểu `:focus` của ô nhập không áp dụng khi đo. Đã bật giả lập tiêu điểm (`Emulation.setFocusEmulationEnabled`).
  - Script đo chỉ làm 2 câu luyện tập, nên không tới được màn Kết quả luyện tập. Đã sửa: làm hết số câu thật của lượt.
- **Một số đo cần đọc đúng:** "ô nhập có tiêu điểm 1,65" được đo lúc hộp xác nhận đang mở. Ô phía sau không nhận được tiêu điểm, đúng như thiết kế ở §2.B, nên số đo là trạng thái thường. Khi thật sự có tiêu điểm, viền ô đáp án đổi sang xanh `#4f80ff`, đạt 3,37:1 🧮.

### 4.5 Phần không tự động hoá được hoặc không chạy lại

- Không chạy lại phép quét từng trang của 2 tập PDF (so pixel từng trang). Đợt này không đổi mã PDF.
- Đã chạy lại các bước mở SGK, đo dung lượng, mất mạng rồi "Thử lại" (xem 4.2).
- Mạng 4G giả lập (HTTP/2) không chạy lại, vì mã tải PDF không đổi. Số liệu ở `STABILIZATION_REPORT.md`.

---

<a id="sec-5"></a>
## 5. Lỗi còn tồn tại và mức độ ảnh hưởng

Tất cả đều **có từ trước** đợt này, trừ khi ghi khác. Đều **ngoài phạm vi** 4 nhóm của §2.A, nên chỉ ghi lại và đề xuất. Số đo lấy từ lượt quét 75 bài ✅; tỷ lệ của đề xuất là 🧮.

| # | Vấn đề | Mức ảnh hưởng | Đề xuất |
|---|---|---|---|
| 1 | **Hình minh hoạ bài học dùng màu viết cứng** (`LessonFigure.jsx`, một số quy tắc trong `lesson.css`), còn 69 nhóm / 959 lượt dưới chuẩn:<br>• dấu "?" và nhãn "3 cm" màu cam `#f29d1f` trên nền trắng: 2,02–2,18;<br>• chữ trắng trên nền màu của trục số, thanh độ dài, tờ lịch: 1,76–3,58;<br>• nhãn đỏ `#d6264f`: 4,11–4,46 (sát ngưỡng);<br>• "−1" hồng: 3,37;<br>• chữ trên tờ tiền: 2,91–3,9;<br>• quả cân "1 kg": 2,85 | **Trung bình.** Chữ trong hình mang thông tin của bài (dấu "?", số đo). Hình vẫn đọc được trên màn hình tốt, nhưng khó với trẻ nhìn kém hoặc màn hình chói | • Cam → `#8c5407` (5,33–6,2).<br>• Đỏ → `#b52d45` (≥ 5,1).<br>• Hồng → `#b0336c` (5,08).<br>• Chữ trắng trên nền màu → dùng nền tông đậm như màu cặp câu nối (`#2f63e0`, `#1f6e50`, `#bc3a76`, `#6a4fd1`: 5,24–6,17), hoặc chữ đậm trên nền sáng.<br>Hình luôn nằm trên nền giấy sáng ở cả hai giao diện, nên chỉ cần một bộ màu. Cần duyệt vì đổi hình của nhiều bài |
| 2 | **Ô số bài ở đầu trang bài học:** chữ trắng trên màu chủ đề. Số bài (35 px) 1,77–2,85; chữ "Bài" 1,67–3,37. Ô có `aria-hidden`; số bài đã có trong đường dẫn trang | **Thấp – trung bình.** Thông tin trùng với đường dẫn trang, nhưng đây là chữ to, dễ thấy nhất ở đầu bài | Giữ màu ô, đổi chữ sang màu đậm cùng tông `color-mix(in srgb, var(--tc) 15%, #000)`: **4,92–9,53** trên cả 7 màu chủ đề |
| 3 | **Banner trang chủ:** chữ trắng trên dải xanh nhạt dần `#4f80ff → #8fb0ff`, thấp nhất 2,02 (chữ thường) / 2,14 (tiêu đề 40 px) | **Trung bình.** Đây là màn hình đầu tiên trẻ thấy | Đổi dải màu thành `#2f63e0 → #3a6af0`: chữ trắng **4,67–5,27**. Hoặc thêm lớp phủ tối phía sau chữ |
| 4 | **Viền ô nhập** (tìm kiếm, tên, ô chọn, ô nhập trang SGK) `#e3e9f7`: 1,14–1,22 (tối 1,49).<br>**Ô nhập đáp án** viền cam nét đứt `#ffb547`: 1,65 | **Trung bình** (WCAG 1.4.11: viền dùng để nhận ra ô nhập). Ô đáp án vẫn có nền trắng và nằm cạnh câu hỏi; khi có tiêu điểm thì viền xanh đạt 3,37 | Viền ô nhập `#77849f` (3,54 trên nền trang); tối `#7584a3` (4,02).<br>Ô đáp án dùng `--secondary-strong` `#b86e00` (3,75–3,99), vẫn giữ nét đứt cam |
| 5 | **Công tắc ở trang Cài đặt:** rãnh tắt `#d7deee` 1,35 (tối 1,67); rãnh bật mint 2,06; núm trắng trên rãnh 1,35 / 2,06 | **Thấp – trung bình.** Có chữ nhãn bên cạnh, nhưng khó thấy trạng thái bật / tắt | Rãnh tắt `#8592b0` (3,12); rãnh bật `--accent-600` `#1f7a55` (5,29) |
| 6 | **Mục menu đang mở:** chỉ có nền xanh rất nhạt 1,13 (tối 1,10) và chữ xanh | **Thấp.** Tiêu đề trang cũng cho biết đang ở đâu | Thêm vạch 3 px màu `--primary-strong` ở cạnh mục đang mở |
| 7 | **Ngôi sao chưa đạt** (★ xám) ở màn kết quả: 1,25 (tối 1,59) | **Thấp.** Số câu đúng có ghi bằng chữ, và `aria-label` "N trên 3 sao" | Viền sao màu xám đậm, hoặc giữ nguyên |
| 8 | Chữ "Kids" của logo (2,18) và các số / dấu trang trí trên banner | Không ảnh hưởng (logo và hình trang trí được miễn) | Giữ |
| 9 | **`CLAUDE.md` §4 (cấu trúc)** chưa có `src/hooks/`, `src/domain/sync.js`, `src/services/pdfRangeLoader.js`. Dòng `tests/` vẫn ghi "cho src/domain + storage". `README.md` lỗi thời (đã ghi trong `CLAUDE.md`) | **Thấp** (tài liệu) | Bổ sung 3 mục và sửa mô tả thư mục test khi chủ dự án đồng ý |
| 10 | **Cửa sổ SGK** (`SgkModal`) có Esc và trả tiêu điểm, nhưng chưa giữ tiêu điểm bên trong (Tab đi ra phía sau được) | **Thấp – trung bình** (người dùng bàn phím / trình đọc màn hình) | Dùng lại `useModalFocus`. Cần kiểm thử riêng vì cửa sổ có ô nhập số trang, nút phóng to / thu nhỏ, nút toàn màn hình |
| 11 | Gói JS chính 982 kB (gzip 266 kB): cảnh báo chunk > 500 kB | **Thấp** (tải trang đầu chậm hơn trên mạng yếu) | Tách mã theo trang bằng `import()` động. Nên làm sau, kèm đo lại |
| 12 | Kiểm thử trình duyệt dùng script nằm **ngoài repo** (thư mục tạm) | **Thấp** (khó lặp lại) | Nếu muốn, đưa các script vào `scripts/e2e/`. Không cần cài thêm thư viện (chỉ dùng Chrome + CDP) |
| 13 | Quyền sử dụng 2 file PDF SGK trong repo công khai **chưa được xác minh** (đã ghi trong `CLAUDE.md`) | Pháp lý / bản quyền, không phải lỗi kỹ thuật | Chủ dự án xác minh với nhà xuất bản / giáo viên hướng dẫn |

Những mục chủ dự án cần nhìn bằng mắt trước khi chốt:
- màu chữ phụ, liên kết, nhãn xanh lá, nhãn xanh dương đậm hơn;
- chữ đậm trên ô điểm và dấu ✓;
- màu cặp câu nối ở giao diện sáng;
- viền sáng của ô đang chọn ở giao diện tối.

---

<a id="sec-6"></a>
## 6. Những phần chưa kiểm chứng trên thiết bị thật

Toàn bộ kiểm thử trên trình duyệt dùng **Chrome headless trên Windows**, máy chủ localhost, chuột / phím giả lập qua CDP. Chưa kiểm chứng:

- **Điện thoại, máy tính bảng thật:** iPhone / iPad (Safari iOS), Android (Chrome), thao tác chạm thật.
  - Có một điểm xử lý riêng cho Safari (ghi lại nút đã mở hộp). Điểm này mới được kiểm bằng cách đọc mã 📖, chưa chạy trên Safari.
- **Trình duyệt khác:** Firefox, Safari trên macOS, Edge.
- **Bộ gõ tiếng Việt thật** (Unikey Telex / VNI, bộ gõ của Windows, bàn phím iOS / Android) và **bàn phím ảo**:
  - Kiểm thử chỉ giả lập đường chèn chữ (`Input.insertText`) và sự kiện `isComposing` / `keyCode 229`.
- **Trình đọc màn hình** (NVDA, VoiceOver, TalkBack): mới kiểm bằng đọc mã / DOM.
  - Hộp thoại có `role="dialog"`, `aria-modal`, `aria-labelledby` ✅. Cách đọc thực tế chưa nghe thử.
- **Màu trên màn hình thật:** tỷ lệ tương phản tính theo công thức WCAG, chưa xem trên màn hình độ sáng thấp, máy chiếu lớp học hay ngoài trời. Chưa hỏi ý kiến trẻ / giáo viên về màu mới.
- **Mạng thật và GitHub Pages:** chưa đẩy lên Pages (không push). Bản build được phục vụ bằng máy chủ giả lập Pages (đường dẫn lạ trả `404.html`).

---

<a id="sec-7"></a>
## 7. Git, thay đổi chưa commit và bảo toàn dữ liệu

**Thao tác git:**
- Không dùng `reset`, `checkout`, `restore`, `clean`, `stash`.
- Không commit, không push.
- `git stash list` rỗng. HEAD vẫn là `4093182` trên nhánh `main`. ✅

**Đối chiếu mã băm SHA-256** (41 file, ghi lúc bắt đầu đợt, kiểm lại sau thay đổi cuối cùng bằng `sha256sum -c`) ✅:
- **32 file không đổi**, gồm:
  - 2 file PDF trong `References/`, 2 file PDF trong `public/sgk/`;
  - `package.json`, `package-lock.json`, `index.html`, `vite.config.js`, `README.md`;
  - 3 báo cáo trước;
  - các thay đổi chưa commit của đợt trước: `App.jsx`, `ProgressContext.jsx`, `sync.js`, `sequence.js`, `useEnterKey.js`, `pdfRangeLoader.js`, `pdfService.js`, `PdfPageViewer.jsx`, `QuizItem.jsx`, `LessonPage.jsx`, `PracticeSessionPage.jsx`, `ExercisesPage.jsx`, `ProfilePage.jsx`, `skills.js`, `layout.css`, 4 file test mới.
- **9 file đổi đúng như dự kiến** (bảng 3.1): `CLAUDE.md`, `QuestionView.jsx`, `TestSessionPage.jsx`, 6 file CSS. Thêm 2 file mới: `useModalFocus.js` và báo cáo này.
- Phần sửa của các đợt trước trong các file này **vẫn còn nguyên**. Đối chiếu bằng `diff` với bản chụp lúc bắt đầu đợt: chỉ khác ở các dòng liệt kê trong 3.1.

**Dữ liệu và quyền riêng tư:**
- Không đổi khoá LocalStorage, cấu trúc v1 / v2, migration, backup.
- `mathkids:progress:v1` vẫn chỉ đọc.
- Kiểm thử chạy trong **hồ sơ Chrome tạm**, xoá sau mỗi lượt.
  - Tiến độ giả được dựng bằng chính hàm thuần của dự án; không có dữ liệu của trẻ thật.
  - Không đọc hay ghi LocalStorage của trình duyệt thật trên máy.
- Không cài package. Không tích hợp Firebase. Không có key, token hay `.env`.
- Các script kiểm thử và kết quả đo nằm trong thư mục tạm của phiên làm việc, **không** thêm vào repo.

---

<a id="sec-8"></a>
## 8. Đánh giá: đã đủ điều kiện sang Giai đoạn 2 chưa

**Kết luận: về mặt kỹ thuật, Giai đoạn 1 đã đủ điều kiện để chuyển sang Giai đoạn 2,** với 3 việc chủ dự án nên làm trước khi bắt đầu.

**Căn cứ:**
- Mọi việc của GĐ 1, 1.1 và đợt cuối đã xong và được kiểm lại trên bản build cuối. Không có kiểm thử nào thất bại:
  - 129/129 test Node; validator không lỗi; build thành công;
  - Enter 38/38 × 2 cấu hình; hộp xác nhận 43/43 × 4 cấu hình; hồi quy 18/18; kiểm tra giao diện GĐ 1 đạt;
  - SGK: mở, mất mạng, lỗi khi mở đều đạt; preview / dev đạt.
- Không có lỗi nào làm mất dữ liệu, làm hỏng việc học, làm bài, nộp bài hay đọc SGK.
- Các phần Giai đoạn 2 sẽ dựa vào đều không đổi trong đợt này và vẫn qua test:
  - logic tiến độ v2, chuyển đổi v1 → v2, backup;
  - hàm gộp `merge.js`, hàm đồng bộ `sync.js` (18 test).
- Các mục tồn tại ở [mục 5](#sec-5) đều là giao diện / tài liệu, mức thấp – trung bình. Chúng **không chặn** việc làm tài khoản và Firebase, và có thể sửa song song khi chủ dự án duyệt.

**Việc nên làm trước khi sang Giai đoạn 2:**
1. **Xem bằng mắt các thay đổi màu** trên máy thật, cả sáng và tối (danh sách cuối [mục 5](#sec-5)). Nếu muốn màu khác, chỉ cần đổi token trong `tokens.css`. Quyết định các đề xuất #1–#7 của mục 5: sửa hay giữ.
2. **Commit toàn bộ thay đổi của Giai đoạn 1** (chủ dự án tự làm). Hiện cả 3 đợt đều chưa commit: 22 file đã sửa, 12 mục mới, gồm cả `src/domain/sync.js`, `src/hooks/` và 4 file test. Giai đoạn 2 cần một mốc ổn định để đối chiếu và quay lại khi cần. Nên tách commit theo đợt hoặc theo chủ đề: tương phản, Enter / hộp thoại, SGK, tiến độ / đồng bộ, tài liệu.
3. **Thử trên thiết bị thật** các điểm ở [mục 6](#sec-6). Quan trọng nhất là bộ gõ tiếng Việt và điện thoại / máy tính bảng thật.

Tôi dừng ở đây để chủ dự án kiểm tra. **Chưa chuyển sang Giai đoạn 2, chưa tích hợp Firebase, chưa commit, chưa push.**
