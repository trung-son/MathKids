# BÁO CÁO GIAI ĐOẠN 1.1 – HOÀN THIỆN GIAO DIỆN VÀ TRẢI NGHIỆM LÀM BÀI MATHKIDS

| | |
|---|---|
| **Ngày thực hiện** | 05/12/2026 |
| **Người thực hiện** | Claude Code (Opus 5.5), theo yêu cầu "GIAI ĐOẠN 1.1" của chủ dự án |
| **Đầu vào đã đọc** | `PROJECT_STATUS_REPORT.md`, `STABILIZATION_REPORT.md`, `CLAUDE.md`; `git status` và mã nguồn hiện tại |
| **Mốc git** | Nhánh `main` tại `4093182`, cộng các thay đổi chưa commit của các giai đoạn trước (giữ nguyên, xem [mục 9](#sec-9)) |
| **Trạng thái** | Xong cả 3 nhóm việc: nút bấm, phím Enter, bỏ qua phần xem lời giải. **Chưa commit, chưa push.** Dừng ở đây để chủ dự án kiểm tra |

Quy ước: ✅ = đã chạy hoặc đo thực tế; 📖 = xác minh bằng đọc mã; 🧮 = tính từ mã màu.

---

## Mục lục

1. [Tóm tắt](#sec-1)
2. [Những vấn đề đã phát hiện](#sec-2)
3. [Những file đã chỉnh sửa](#sec-3)
4. [Thay đổi giao diện nút bấm](#sec-4)
5. [Các vị trí hỗ trợ phím Enter](#sec-5)
6. [Luồng xem đáp án và bỏ qua đáp án sau khi sửa](#sec-6)
7. [Kết quả kiểm thử](#sec-7)
8. [Những vấn đề còn tồn tại](#sec-8)
9. [Bảo toàn thay đổi cũ, Firebase, commit](#sec-9)
10. [Những thay đổi chưa được kiểm chứng trên thiết bị thực tế](#sec-10)

---

<a id="sec-1"></a>
## 1. Tóm tắt

| Việc | Kết quả |
|---|---|
| Hệ thống nút bấm | Đo **toàn bộ nút** trên 37 màn hình (2 giao diện × 2 độ rộng), mỗi nút ở 5 trạng thái, **gồm cả chữ nằm bên trong nút**. Trước khi sửa: nút xanh dương 3,58:1, nút viền 3,58–4,22:1, nút "Xoá hết" 3,02:1, nút đang chọn 2,48–3,58:1, nhãn cặp của câu nối 2,04–3,58:1, nhãn "Chủ đề N" 1,77–3,77:1, viền focus ở giao diện sáng 1,54–1,76:1. **Sau khi sửa: không còn nút nào dưới chuẩn WCAG AA** ở cả sáng/tối, desktop/360 px. Giữ tông xanh dương, mint, cam của MathKids. Lần soát cuối tìm và sửa thêm chữ dưới chuẩn bên trong nút, trong đó có **1 lỗi do chính giai đoạn này gây ra** (xem mục 7.3) |
| Phím Enter | Enter làm đúng việc của nút chính đang hiển thị: Kiểm tra → câu tiếp theo / phần tiếp theo → Hoàn thành bài → Học bài tiếp. Hoạt động ở trang bài học, Luyện tập, Kiểm tra, Bài tập. Không chấm hai lần, không tự nộp bài kiểm tra, bỏ qua khi đang gõ bằng bộ gõ (IME) |
| Bỏ qua phần xem lời giải | Phần 5 "Ví dụ minh hoạ" không còn bắt buộc mở hết lời giải. "Tiếp tục" luôn bấm được. Bỏ qua thì **không** ghi "đã xem lời giải". Bài vẫn hoàn thành đúng khi đủ 8 phần |
| Kiểm thử | **129/129** test Node đạt, gồm 7 test mới. Validator **không có lỗi**. Build thành công. Trên trình duyệt, chạy trên bản build cuối cùng: **38/38** kiểm tra phím Enter × 2 cấu hình, **18/18** kịch bản hồi quy, đo tương phản (1.860 lượt desktop + 1.705 lượt 360 px) **không còn lỗi** |

---

<a id="sec-2"></a>
## 2. Những vấn đề đã phát hiện

### 2.1 Độ tương phản nút bấm (đo trên trình duyệt) ✅

**Cách đo:**

- Script tự viết điều khiển Chrome headless (ngoài repo). Dữ liệu tiến độ giả được dựng bằng chính các hàm thuần trong `src/domain`.
- Script đi qua 37 màn hình × 2 giao diện, gồm cả các trạng thái hiếm: câu nối đang chọn / đã nối / đã kiểm tra; bài đã hoàn thành nhưng còn câu hỏi bổ sung chưa làm.
- Mỗi nút đang hiển thị được đo ở trạng thái bình thường, rồi **ép** từng trạng thái hover, focus-visible, active bằng `CSS.forcePseudoState`.
- Đo cả **chữ nằm bên trong nút** có nền hoặc màu riêng (ký hiệu A/B/C, nhãn cặp, nhãn chủ đề…), theo từng trạng thái của nút. Phần tử nào không đo được thì được đếm và báo ra; lượt cuối: 0.
- Màu được tính sau khi trộn opacity lên nền phía sau.
- Ngưỡng: chữ thường 4,5:1; chữ lớn và biểu tượng 3:1; viền focus so với nền xung quanh 3:1.
- Số "trước khi sửa" đo trên bản build ngay trước giai đoạn 1.1 (1366 px; thanh điều hướng dưới đo ở 360 px).

| Nút (trước khi sửa) | Sáng | Tối | Ví dụ |
|---|---|---|---|
| Nút xanh dương `.btn` (mọi cỡ) | **3,58** | **3,58** | "Câu sau →", "Ý tiếp →", "Đi", "Bắt đầu", "Mở Bài 1", "Làm đề mới 🔁", "📖 Mở sách giáo khoa" |
| Nút viền `.btn--ghost` | **3,58** | **4,22** | "← Quay lại", "📖 Xem SGK", "💡 Gợi ý", "Xem hết", "← Ý trước", "↺ Xem lại bài" |
| Nút nguy hiểm `.btn--danger` | **3,02** | **3,02** | "Xoá hết" (Cài đặt) |
| Bộ lọc đang chọn `.chip` | **3,58** | **3,58** | "Tất cả", "Chưa học", "10 câu" |
| Ô câu hiện tại / câu đã làm (bài kiểm tra) | **3,58** / **2,48** | **3,58** / đạt | Thanh số câu 1, 2, 3… |
| Chấm ý đang xem / chấm ý chưa xem (Khám phá) | **3,58** / **4,31** | **3,58** / đạt | Chấm 1–5 |
| Mục menu bên trái đang chọn | **4,12** | đạt | "🏠 Trang chủ"… |
| Thanh điều hướng dưới (360 px): mục thường / mục đang chọn | **4,31** / **3,58** | đạt / **4,22** | "Bài tập", "Kiểm tra"… |
| Chữ ký hiệu A/B/C của phương án: thường / đang chọn / đúng / sai | **4,12** / **3,58** / **2,06** / **3,02** | đạt / **3,58** / **2,06** / **3,02** | Câu trắc nghiệm |
| Nhãn cặp của câu nối (chữ trắng trên màu cặp): xanh dương / cam / xanh lá / hồng | **3,58** / **2,04** / **2,33** / **2,85** | như sáng | Câu nối, sau khi nối |
| Nhãn "Chủ đề N" trong nút mở chủ đề (chữ màu chủ đề) | **1,77–3,77** | 4,01–8,53 (xanh dương **4,22**, tím **4,01**) | Trang Kiến thức |
| Chữ phụ trong nút: số bài "0/6" (nút chủ đề), dòng mô tả thẻ dạng bài | **4,31** | đạt (6,93) | Kiến thức, Bài tập |
| Nút "🆕 Có N câu hỏi mới chưa làm" | **4,36** | đạt (9,06) | Bài đã hoàn thành còn câu hỏi bổ sung |
| **Viền focus** (mọi phần tử, cam `#ffb547`) | **1,54–1,76** | 8,4–9,9 | Cần ≥ 3:1 so với nền |

**Nhận xét thêm:**

- Hover, focus, active **không đổi màu** (chỉ nhấc nút hoặc thêm viền). Vì vậy mọi trạng thái mang cùng con số với trạng thái bình thường.
- Bốn dòng nhãn cặp, nhãn chủ đề, chữ phụ và nút 🆕 được thêm sau lần soát cuối, khi script đo được mở rộng (xem 7.3).
- Nút **disabled** (opacity 0,5) chỉ đạt 1,43–2,73:1. WCAG miễn yêu cầu với nút disabled, nhưng chữ rất mờ, khó đọc với trẻ. Kiểu disabled cũng **không thống nhất**: nút "Kiểm tra" trong khung câu hỏi dùng nền xám, viền đứt, chữ rõ; các nút khác chỉ làm mờ.

### 2.2 Phím Enter 📖 ✅

- Chỉ có ở **ô nhập số trong trang bài học** (Enter = "Kiểm tra"). Sau khi kiểm tra, Enter không làm gì.
- Câu chọn đáp án (trắc nghiệm, điền dấu): không dùng Enter để kiểm tra được.
- Trang Luyện tập, Kiểm tra, Bài tập: **không** hỗ trợ Enter.
- Các nút "Tiếp tục", "Hoàn thành bài", "Câu tiếp theo", "Bắt đầu" chỉ bấm được bằng chuột, hoặc bằng phím Tab rồi Enter.

### 2.3 Phần xem lời giải 📖 ✅

**Chỗ duy nhất trong ứng dụng bắt buộc xem lời giải mới đi tiếp được** là phần 5 "Ví dụ minh hoạ" của bài học:

- Luật `examples` trong `src/domain/sequence.js` thuộc nhóm tự động: phần chỉ xong khi **mọi** ví dụ đã mở hết lời giải.
- Nút "Tiếp tục" bị khoá, kèm câu nhắc "Em hãy xem cách giải của cả N ví dụ…".
- Gọi `confirmSection(…, 'examples')` bị từ chối với lý do `not-confirmable`.

**Các chỗ khác không bắt buộc xem đáp án:**

- Câu hỏi trong bài hiện đáp án và giải thích ngay sau khi kiểm tra.
- Luyện tập, Kiểm tra có màn kết quả và phần "Xem lại" nhưng không chặn đường đi.

---

<a id="sec-3"></a>
## 3. Những file đã chỉnh sửa

Chỉ tính thay đổi của giai đoạn 1.1. Số dòng lấy từ `git diff --numstat`. ✅

| File | Loại | Thay đổi | Nhóm việc |
|---|---|---|---|
| `src/styles/tokens.css` | Sửa | +13 dòng: các token màu cho nút (sáng và tối) | Nút |
| `src/styles/components.css` | Sửa | `.btn` nền xanh đậm; kiểu disabled chung; `.btn--ghost` chữ xanh đậm; `.btn--danger` đỏ đậm và trạng thái active riêng; `.chip` đang chọn | Nút |
| `src/styles/global.css` | Sửa | 1 dòng: viền focus dùng `--focus-ring` | Nút |
| `src/styles/exercises.css` | Sửa | Chữ ký hiệu A/B/C (thường, đang chọn, đúng, sai), nút dấu đang chọn, ô xếp số đã điền | Nút |
| `src/styles/lesson.css` | Sửa | Chấm ý Khám phá, nút "↺ Làm lại", nút nhãn "🆕 Có N câu hỏi mới" (token `--warn-ink`) | Nút |
| `src/styles/layout.css` | Sửa | Mục menu đang chọn, thanh điều hướng dưới (mobile) | Nút |
| `src/styles/pages.css` | Sửa | Ô câu hiện tại và câu đã làm của bài kiểm tra; nhãn "Chủ đề N" và số bài "0/6" trong nút chủ đề (Kiến thức); dòng mô tả trong thẻ chọn dạng bài (Bài tập) | Nút |
| `src/components/exercises/QuestionView.jsx` | Sửa | +10/−1: màu nhãn cặp của câu nối (`PAIR_TAGS`). Viền và vạch màu cặp, cách nối, cách chấm giữ nguyên | Nút |
| `src/hooks/useEnterKey.js` | **Mới** | 98 dòng: quy tắc Enter dùng chung (`useEnterKey`, `isPlainEnter`, `isAnswerSubmitTarget`, `focusFirstAnswer`, `noteEnterAction`) | Enter |
| `src/components/lesson/QuizItem.jsx` | Sửa | +8/−5: Enter trong ô nhập **hoặc trên phương án đã chọn** = "Kiểm tra" (vẫn cùng hàm `check()`) | Enter |
| `src/pages/LessonPage.jsx` | Sửa | +39/−7: Enter cấp trang; phần Ví dụ thêm vào nhóm "xác nhận bằng Tiếp tục"; lời dẫn mới | Enter, Bỏ qua |
| `src/pages/PracticeSessionPage.jsx` | Sửa | +34/−2: Enter: Kiểm tra → Câu tiếp theo → Xem kết quả → Luyện lượt mới | Enter |
| `src/pages/TestSessionPage.jsx` | Sửa | +44/−6: Enter: Bắt đầu → Câu sau → (câu cuối) mở hộp xác nhận. Tách hàm `start()` | Enter |
| `src/pages/ExercisesPage.jsx` | Sửa | +7: Enter = "Bắt đầu luyện tập" | Enter |
| `src/components/lesson/DiscoveryStepper.jsx` | Sửa | 1 dòng: thêm lớp `stepper__next` cho nút "Ý tiếp →" (để Enter tìm đúng nút) | Enter |
| `src/domain/sequence.js` | Sửa | +6/−2: phần `examples` vẫn tự hoàn thành **hoặc** được xác nhận bằng "Tiếp tục" | Bỏ qua |
| `scripts/tests/examplesOptional.test.mjs` | **Mới** | 120 dòng, 7 test (EX1–EX7) | Bỏ qua |
| `STAGE_1_1_REPORT.md` | **Mới** | Báo cáo này | — |
| `dist/` | Build lại | Do `npm run build`; thư mục bị gitignore | — |

**Không thay đổi:**

- **Cấu hình và gói:** `package.json`, `package-lock.json` (không cài gói nào), `.gitignore`, `.github/`, `vite.config.js`.
- **Nội dung học tập:** dữ liệu SGK và PDF, nội dung 75 bài và 825 câu, bộ câu luyện tập mẫu (`skills.js`), logic chấm điểm (`exerciseGenerator.js`).
- **Lưu trữ và tiến độ:** cấu trúc dữ liệu v1/v2, migration, `storage.js`, `merge.js`, `sync.js`, `ProgressContext.jsx`, `App.jsx`.
- **Tài liệu:** `CLAUDE.md`.

---

<a id="sec-4"></a>
## 4. Thay đổi giao diện nút bấm

### 4.1 Nguyên tắc

- **Giữ nhận diện MathKids:**
  - Nền xanh dương, mint, cam vẫn là các màu đó.
  - Chỉ những màu **dùng cho nút** được đẩy đậm hơn một bậc trong cùng tông.
  - Màu thương hiệu `--primary #4f80ff` vẫn dùng cho khung chào, liên kết, biểu tượng, thanh tiến độ…
- **Không đổi bảng màu chung:** chỉ thêm token mới trong `tokens.css` và dùng cho nút.
- **Hành vi không đổi:** hover vẫn nhấc nút, active vẫn ấn xuống, nên tương phản ở mọi trạng thái bằng trạng thái bình thường.
- **Nút cùng chức năng hiển thị giống nhau.**
  - Mọi nút xanh chính dùng cùng màu.
  - Mọi nút viền dùng cùng màu chữ.
  - Mọi "trạng thái đang chọn" (bộ lọc, ô câu, chấm ý, phương án, dấu) dùng cùng màu xanh đậm.
  - Mọi nút đang khoá dùng **một kiểu chung**, đúng kiểu nút "Kiểm tra" trong khung câu hỏi đã có từ trước.

### 4.2 Token mới

| Token | Sáng | Tối | Dùng cho | Tương phản |
|---|---|---|---|---|
| `--primary-strong` | `#2f63e0` | `#2f63e0` | Nền nút xanh, trạng thái "đang chọn" | Chữ trắng **5,27:1** (trước 3,58) |
| `--primary-strong-edge` | `#234aa8` | `#234aa8` | Cạnh nổi dưới nút xanh | — |
| `--primary-ink` | `#2f63e0` | `#8fb0ff` | Chữ xanh của nút viền, phương án, menu đang chọn | Sáng 5,27 (nền trắng), 4,66 (nền xanh nhạt); tối 6,44–7,07 |
| `--danger-strong` / `-edge` | `#c4344c` / `#9a2539` | như sáng | Nút "Xoá hết", ký hiệu phương án sai | Chữ trắng **5,33:1** (trước 3,02) |
| `--focus-ring` | `#b86e00` (cam đậm) | `#ffb547` (giữ) | Viền focus mọi phần tử | Sáng **3,49–3,99:1**, tối 7,1–9,9:1 (trước sáng 1,54–1,76) |
| `--text-muted-strong` | `#5d6b88` | `#a3b0cb` | Chữ phụ trong nút: mục thường của thanh điều hướng dưới, số bài "0/6" trong nút chủ đề, dòng mô tả thẻ dạng bài | 5,35:1 (trước 4,31). Màu `#5d6b88` đã có sẵn trong bảng màu (chữ phụ trong hình minh hoạ) |
| `--warn-ink` | `#8c5407` | `#ffcf85` (= `--warn-text` tối, giữ như cũ) | Chữ nút "🆕 Có N câu hỏi mới" trên nền cam nhạt | Sáng **5,75:1** (trước 4,36); tối 9,06 |

### 4.3 Thay đổi theo từng loại nút

| Nút | Trước | Sau |
|---|---|---|
| `.btn` (xanh) | Nền `#4f80ff`, chữ trắng, 3,58 | Nền `--primary-strong`, **5,27** |
| `.btn--ghost` (viền) | Chữ `#4f80ff`, 3,58 / 4,22 | Chữ `--primary-ink`, **5,27 / 7,07** |
| `.btn--accent` (mint) | Giai đoạn 1 đã sửa, 6,34 | Không đổi, **6,34** |
| `.btn--secondary` (cam) | 6,84 | Không đổi, **6,84** |
| `.btn--danger` | Nền `#f2667a`, 3,02 | Nền `--danger-strong`, **5,33**; có thêm trạng thái active riêng |
| **Mọi nút đang khoá** (`.btn:disabled`) | Mờ 50%: 1,43–2,73 | Nền xám, viền nét đứt, chữ rõ: **11,16 (sáng) / 10,17 (tối)**, như nút "Kiểm tra" trong khung câu hỏi |
| Bộ lọc `.chip` đang chọn | 3,58 | **5,27** |
| Ô câu bài kiểm tra: hiện tại / đã làm | 3,58 / 2,48 | **5,27 / 5,60** (tối 8,63) |
| Chấm ý Khám phá: đang xem / chưa xem / đã qua | 3,58 / 4,31 / 4,12 | **5,27 / 12,6 / 4,66** |
| Chữ ký hiệu A/B/C: thường / đang chọn / đúng / sai | 4,12 / 3,58 / 2,06 / 3,02 | **4,66 / 5,27 / 6,17 (tối 10,44) / 5,33** |
| Nhãn cặp của câu nối: xanh dương / cam / xanh lá / hồng | 3,58 / 2,04 / 2,33 / 2,85 | Nền cùng tông, đậm hơn, chữ trắng (`#2F63E0`, `#1F6E50`, `#BC3A76`); riêng cam giữ nền, chữ nâu đậm `#4A3200` như nút cam: **5,27 / 5,89 / 6,17 / 5,24**. Viền và vạch màu cặp giữ nguyên |
| Nhãn "Chủ đề N" (7 màu chủ đề) | 1,77–3,77 (tối 4,01–8,53) | Pha 40% màu chủ đề với màu chữ chính (`color-mix`), vẫn mang tông từng chủ đề: **5,41–7,76** (tối 8,26–10,66). Tính cả đầu dải nền chuyển màu `--tc-soft`: ≥ 5,04 (tối ≥ 7,62) 🧮 |
| Số bài "0/6" trong nút chủ đề, dòng mô tả thẻ dạng bài | 4,31 | `--text-muted-strong`: **5,35** (thẻ đang chọn, nền cam nhạt: 4,96 🧮) |
| Nút dấu đang chọn (`.op-btn`) | 3,58 (chữ lớn, đã đạt 3:1) | **5,27**, cho đồng bộ |
| Mục menu đang chọn | 4,12 | **4,66** |
| Thanh điều hướng dưới: thường / đang chọn | 4,31 / 3,58 (tối 4,22) | **5,35 / 5,27** (tối đạt / 7,07) |
| Nút "↺ Làm lại" trong câu hỏi | 4,67 | **5,27**, cùng màu mọi nút viền |
| Nút "🆕 Có N câu hỏi mới" | 4,36 (tối 9,06) | Chữ cam đậm `--warn-ink`: **5,75**; tối giữ màu cũ **9,06** |
| Viền focus | 1,54–1,76 (sáng) | **3,49 trở lên** (sáng); tối giữ nguyên |

**Kết quả đo lại trên bản đã sửa** ✅:

- Lượt cuối, bằng script đo mở rộng, trên chính `dist/` của lần build cuối: **1.860 lượt** ở desktop (1.690 nút + 170 chữ bên trong nút) và **1.705 lượt** ở 360 px (1.535 + 170). Không phần tử nào bị bỏ sót khi đo.
- **Không còn nút nào dưới ngưỡng**, ở mọi trạng thái, cả sáng và tối, kể cả chữ bên trong nút.
- Ngoại lệ duy nhất: thẻ số đã dùng trong câu "Sắp xếp số" (phần tử vô hiệu, được miễn – xem mục 8). Thẻ này chỉ xuất hiện khi Luyện tập sinh ra câu sắp xếp số.
- Số lượt khác nhau giữa các lần đo vì Luyện tập và Kiểm tra sinh câu hỏi ngẫu nhiên.

| Mục | Sáng | Tối |
|---|---|---|
| Chữ nút (ngưỡng 4,5): thấp nhất | 4,66 (mục menu đang chọn, ký hiệu phương án) | 5,27 |
| Chữ bên trong nút: thấp nhất | 5,24 (nhãn cặp màu hồng) | 5,24 |
| Biểu tượng (ngưỡng 3): thấp nhất | 3,58 (nút ✕, ⚙️) | 4,22 |
| Viền focus: thấp nhất | 3,49 | 7,11 |

**Soát bằng mắt:**

- Lượt chụp đầu: 66 ảnh (33 màn × sáng/tối, desktop). Tôi xem trực tiếp **7 ảnh tiêu biểu**: trang chủ, bài học (Khởi động, Khám phá), Luyện tập 360 px, bài kiểm tra (tối), Cài đặt (tối), nút đang khoá. Màu nhận diện và phong cách giữ nguyên.
- Lượt chụp cuối: 74 ảnh (37 màn × sáng/tối, desktop) trên bản build cuối. Tôi xem thêm 4 ảnh: trang Kiến thức (sáng và tối), câu nối đã nối 4 cặp (sáng), nút 🆕 (tối). Nhãn chủ đề vẫn mang tông màu của chủ đề; nhãn cặp vẫn cùng tông với vạch màu cặp; nút 🆕 đọc rõ.
- Các ảnh còn lại **chưa** được xem từng ảnh. Chúng chỉ được kiểm tra tự động (đo tương phản; bộ hồi quy kiểm tra không tràn ngang, không lỗi).

---

<a id="sec-5"></a>
## 5. Các vị trí hỗ trợ phím Enter

### 5.1 Enter làm gì ở từng màn hình ✅

| Màn hình | Trạng thái | Enter |
|---|---|---|
| **Bài học**, câu hỏi (Khởi động / Thực hành / Vận dụng) | Con trỏ ở ô nhập đáp án, hoặc trên phương án **đã chọn** | "Kiểm tra" câu đó (cùng hàm `check()`, không chấm hai lần) |
| | Vừa kiểm tra xong (ô nhập đã khoá) | Còn câu chưa làm: đưa con trỏ tới câu đó. Làm hết rồi: "Tiếp tục" |
| | Đã chọn hoặc điền đáp án nhưng con trỏ ở ngoài | "Kiểm tra" câu đã trả lời |
| **Bài học**, các phần | Mục tiêu / Ghi nhớ / Ví dụ | "Tiếp tục" / "Em đã hiểu, tiếp tục" |
| | Khám phá chưa xem đủ | "Ý tiếp →", tới khi xem đủ thì "Tiếp tục" |
| | Phần SGK | "✓ Hoàn thành bài" |
| | Đã hoàn thành bài | "Học bài tiếp: Bài N →" |
| **Luyện tập** | Đang làm câu | Đã trả lời: "Kiểm tra". Chưa trả lời: đưa con trỏ tới chỗ trả lời |
| | Đã kiểm tra | "Câu tiếp theo →", ở câu cuối là "Xem kết quả 🏁". Con trỏ tự tới ô nhập của câu mới |
| | Màn tổng kết | "Luyện lượt mới 🔁" |
| **Kiểm tra** | Màn giới thiệu | "Bắt đầu làm bài ⏱️" |
| | Đang làm, câu **đã** trả lời | "Câu sau →". Ở **câu cuối**: chỉ **mở hộp "Nộp bài nhé?"** (giống bấm "Nộp bài 🏁"), **không** nộp |
| | Đang làm, câu **chưa** trả lời | Không bỏ qua câu; chỉ đưa con trỏ tới chỗ trả lời |
| | Hộp xác nhận nộp bài | Bấm nút đang được chọn. Mặc định vẫn là "**Làm tiếp**" như trước. Muốn nộp: chọn "Nộp bài" (chuột, hoặc Tab rồi Enter) |
| **Bài tập** | — | "Bắt đầu luyện tập 🚀" (chỉ khi nút đang bấm được) |
| **Cài đặt** | Ô tên | "Lưu" (form sẵn có, không đổi) |
| **SGK** | Ô số trang | "Đi" (form sẵn có, không đổi). Phím ← → + − Esc giữ nguyên |
| Mọi nơi | Con trỏ ở một nút / liên kết | Trình duyệt bấm **đúng nút đó**; trang không làm thêm gì |

**Cố ý không gán Enter chung cho cả trang** ở Trang chủ, danh sách Kiểm tra, trang Kết quả kiểm tra, Kiến thức, Hồ sơ. Các màn này có nhiều nút chính ngang hàng, Enter dễ làm sai ý. Mọi nút ở đó vẫn bấm được bằng Tab + Enter như trước.

### 5.2 Quy tắc an toàn (chung cho mọi màn hình, `src/hooks/useEnterKey.js`)

- **Một lần Enter chỉ một hành động:**
  - Tầng câu hỏi xử lý xong thì chặn sự kiện; tầng trang bỏ qua sự kiện đã xử lý.
  - Con trỏ ở nút / liên kết thì chỉ trình duyệt bấm nút đó.
- **Chống bấm đúp:** bỏ qua Enter ở tầng trang trong 350 ms sau một hành động bằng Enter.
- **Giữ phím Enter (lặp lại):** không làm gì, và không để trình duyệt bấm liên tục vào nút đang chọn.
- **Bộ gõ tiếng Việt (IME):** bỏ qua Enter khi `isComposing` hoặc `keyCode 229`.
- **Phím bổ trợ:** không xử lý Shift / Ctrl / Alt / Meta + Enter.
- **Ô nhập còn sửa được, ô nhiều dòng, ô chọn, vùng soạn thảo:** không đụng tới, giữ khả năng xuống dòng. Hiện website không có ô nhiều dòng.
- **Hộp thoại đang mở** (cửa sổ SGK, hộp nộp bài): tầng trang không làm gì; Enter thuộc về nút đang chọn trong hộp.
- **Không bao giờ tự nộp bài kiểm tra.**
- **Không tự đặt con trỏ lên phương án A** của câu trắc nghiệm mới. Nếu làm vậy, một lần Enter theo thói quen sẽ vô tình chọn A. Thay vào đó, con trỏ được đặt vào khung câu hỏi (có viền focus); ô nhập số thì vẫn được focus để gõ ngay.

---

<a id="sec-6"></a>
## 6. Luồng xem đáp án và bỏ qua đáp án sau khi sửa

| | Trước | Sau |
|---|---|---|
| Nút "Tiếp tục" ở phần 5 "Ví dụ minh hoạ" | Khoá đến khi mở hết lời giải của **mọi** ví dụ | **Luôn bấm được** |
| Lời dẫn của phần | "Em bấm “Xem cách giải” ở từng ví dụ…" | "Em có thể bấm “Xem cách giải” để xem lời giải của từng ví dụ, hoặc bấm “Tiếp tục” để sang phần sau." |
| Xem lời giải | Bắt buộc | **Tuỳ chọn**: các nút "Xem cách giải", "Bước tiếp theo", "Xem hết", "↺ Xem lại từ đầu" giữ nguyên |
| Mở hết lời giải mọi ví dụ | Phần tự hoàn thành | Vẫn tự hoàn thành **như cũ**, tương thích dữ liệu cũ |
| Bấm "Tiếp tục" khi chưa xem | Không được | Ghi `sections.examples.doneAt`, sang Thực hành |

**Dữ liệu được ghi khi bỏ qua (không đổi cấu trúc v1/v2):**

- Chỉ ghi `sections.examples.doneAt`.
- `examplesDone` **chỉ chứa ví dụ đã thật sự mở hết lời giải**. Bỏ qua thì để trống, nên nhãn "✓ Đã xem lời giải" không hiện.
- Xem lời giải sau khi đã bỏ qua: chỉ thêm vào `examplesDone`; `doneAt` của phần giữ nguyên (không bao giờ đổi hay xoá).
- Đủ 8 phần thì bài tự ghi `completedAt` (`source: 'v2'`) như trước.

**Các phần khác không đổi:**

- Khởi động, Thực hành, Vận dụng vẫn cần mọi câu đã có lượt thử (sai vẫn tính).
- Khám phá vẫn cần xem đủ các ý.
- Phần chưa mở thì không bỏ qua được (`section-locked`).

**Bằng chứng:**

- **7 test mới (EX1–EX7)** ✅: bỏ qua, xem một phần, tương thích cũ, phần bị khoá, học trọn bài khi bỏ qua (cùng "Học tiếp", đối chiếu, lưu và đọc lại), xem sau khi bỏ qua, gộp hai thiết bị.
- **Kiểm chứng ngược** ✅: chạy các test này trên `sequence.js` cũ (từ HEAD) thì 6/7 thất bại đúng như luật cũ. EX3 (tương thích) đạt ở cả hai bản.
- **Trình duyệt** ✅: kiểm tra E1.9 và E1.10; học trọn Bài 2 chỉ bằng Enter và bỏ qua mọi lời giải: bài hoàn thành, 11 câu × đúng 1 lượt thử, `examplesDone` rỗng (E1.13).

---

<a id="sec-7"></a>
## 7. Kết quả kiểm thử

### 7.1 Các lệnh bắt buộc (chạy lần lượt, Node v24.15.0) ✅

Chạy lại sau thay đổi cuối cùng (màu chữ bên trong nút):

| # | Lệnh | Kết quả |
|---|---|---|
| 1 | `node --test scripts/tests/*.test.mjs` | **129 pass / 0 fail**: 122 test cũ (trong đó `sync` 18/18) + 7 test mới `examplesOptional` |
| 2 | `npm run validate:lessons` | `Bài đã xác minh: 75 \| Câu hỏi: 825 \| Phép tính đã tự kiểm tra: 3351` → **`✓ Không có lỗi.`** Ngoại lệ đã duyệt `[bai-14]` như cũ |
| 3 | `npm run build` | **Thành công.** `dist/assets/index-*.js` 980,30 kB (gzip 265,65 kB), CSS 69,17 kB. Cảnh báo "chunk > 500 kB" có từ trước |

### 7.2 Kiểm tra trên trình duyệt (Chrome headless, bản build, phím thật qua DevTools Protocol) ✅

Các script nằm **ngoài repo**. Mọi kết quả dưới đây chạy trên chính `dist/` của lần build cuối cùng, sau mọi thay đổi.

| Bộ kiểm tra | Cấu hình | Kết quả |
|---|---|---|
| **Phím Enter + bỏ qua lời giải** (38 kiểm tra) | Desktop 1366 px · sáng; 360 px · tối | **38/38** và **38/38**, không lỗi console |
| **Đo tương phản toàn bộ nút** (script mở rộng) | 37 màn hình × 1366 và 360 px × sáng/tối × 5 trạng thái, gồm chữ bên trong nút | **Không còn nút nào dưới ngưỡng**; 0 phần tử không đo được |
| **Hồi quy 18 kịch bản** (audit trước) | 17 route × desktop/360 × sáng/tối, học trọn bài, SGK, Luyện tập, Kiểm tra, chuyển đổi v1, Cài đặt, 2 tab, bộ nhớ bị chặn, bài đã hoàn thành có câu hỏi mới… | **18/18 đạt**. Kịch bản C nay ghi "phần Ví dụ khoá trước khi xem lời giải = false", đúng thay đổi đã yêu cầu |
| **Giao diện các nút chính** (script của Giai đoạn 1) | Desktop / 360 × sáng / tối | Không lỗi console, không tràn ngang; nút đang khoá 11,16 / 10,17; Luyện tập và Kiểm tra của bài 25/27/29/46/47/66 vẫn đủ câu |

**Chi tiết 38 kiểm tra phím Enter:**

- **E1 – học trọn Bài 2 chỉ bằng Enter:**
  - Mục tiêu → Khởi động: chưa trả lời thì không đi tiếp; Enter kiểm tra; bấm đúp không làm thêm.
  - Khám phá: "Ý tiếp" tới khi đủ ý.
  - Ghi nhớ.
  - Ví dụ: bỏ qua lời giải.
  - Thực hành 8 câu, Vận dụng 2 câu: mỗi câu đúng 1 lượt; có thử Enter trên phương án đã chọn.
  - Hoàn thành bài → Học bài tiếp.
  - E1.15: câu trắc nghiệm đầu tiên trong bài, con trỏ ở phương án **đã** chọn + Enter = "Kiểm tra" ngay câu đó (không chọn lại, không chuyển phần).
- **E2 – các tình huống bàn phím đặc biệt:**
  - Bộ gõ đang soạn (`keyCode 229` và `isComposing`), Shift+Enter, Ctrl+Enter, phím giữ lặp lại: không chấm.
  - Giữ Enter 6 lần lặp: không làm thêm gì.
  - Enter trên nút "↺ Làm lại": chỉ làm lại, không chuyển phần.
- **E3 – cửa sổ SGK đang mở:**
  - Enter chỉ bấm nút "×" đang được chọn trong cửa sổ.
  - Khi con trỏ không ở nút nào: không làm gì.
  - Esc vẫn đóng.
- **E4 – Luyện tập 3 câu chỉ bằng Enter:** ghi đúng 1 lượt luyện tập; con trỏ tự tới câu mới; màn tổng kết → Luyện lượt mới, không ghi thêm.
- **E5 – Kiểm tra:**
  - Bắt đầu; câu chưa trả lời thì không bỏ qua; đã trả lời → Câu sau.
  - Câu cuối: chỉ mở hộp xác nhận, nút được chọn sẵn là "Làm tiếp".
  - Enter trong hộp = Làm tiếp, **không nộp**.
  - Chỉ chọn "Nộp bài" mới lưu đúng 1 bài.
- **E6 – Bài tập:** Enter = Bắt đầu luyện tập.
- **E7 – Cài đặt:** Enter trong ô tên = Lưu.
- **E8 – Bài 66 (mọi câu đều trắc nghiệm):**
  - E8.1 Luyện tập: con trỏ ở phương án đã chọn + Enter = "Kiểm tra", không chọn lại phương án.
  - E8.2 Sang câu mới bằng Enter: con trỏ ở **khung câu hỏi**, không đặt lên và không chọn phương án A.
  - E8.3 Câu chưa chọn: Enter không tự chọn phương án, không chuyển câu.
  - E8.4 Kiểm tra: con trỏ ở phương án đã chọn + Enter = "Câu sau →", con trỏ sang khung câu mới.
  - E8.5 Rời trang khi bài kiểm tra đang làm: trình duyệt vẫn hỏi xác nhận "Rời trang?" (có từ trước).

### 7.3 Lưu ý trung thực về quá trình kiểm thử

- Hai lần đầu chạy kiểm tra **trong script** có lỗi của chính script, không phải lỗi ứng dụng:
  - Một dòng chọn ô câu cuối viết rối, đã viết lại.
  - Kỳ vọng ở E3 cũ sai: cửa sổ SGK vốn focus sẵn nút "×", nên Enter đóng cửa sổ là đúng.
- Trong lúc viết, tôi tự phát hiện và sửa một bẫy thiết kế (trước khi chạy kiểm thử): nếu tự đặt con trỏ lên phương án A khi sang câu mới, một lần Enter theo thói quen sẽ chọn nhầm A. Cách xử lý đã nêu ở 5.2.
- **Các lượt chạy đầu (32 kiểm tra) chưa thật sự kiểm tra đường "con trỏ ở phương án đã chọn + Enter".** Câu thứ 2 của phần Thực hành Bài 2 là câu điền số, nên chỗ thử đó không được dùng tới. Tôi đã thêm kiểm tra xác định:
  - **E1.15:** câu trắc nghiệm đầu tiên trong bài học.
  - **E8.1–E8.4:** Luyện tập và Kiểm tra của Bài 66, nơi mọi câu đều là trắc nghiệm.
- **Một lượt chạy bị treo khoảng 20 phút do lỗi của script:**
  - Kịch bản E8 để một bài kiểm tra đang làm rồi chuyển trang. Trang Kiểm tra (đúng thiết kế có sẵn) bật hộp "Rời trang?", script không xử lý nên đứng chờ.
  - Tôi đã dừng tác vụ. Chỉ dừng tiến trình của script; không còn tiến trình nào sót lại, Chrome của người dùng không bị đụng tới.
  - Sau đó tôi sửa script để tự chấp nhận hộp thoại và ghi lại, thêm đồng hồ canh giờ 15 phút, và thêm kiểm tra **E8.5** xác nhận hộp "Rời trang?" vẫn xuất hiện.
- **Lần soát cuối phát hiện một lỗi do chính giai đoạn này gây ra:**
  - Nút "🆕 Có N câu hỏi mới chưa làm" đã được đổi sang chữ nâu đậm `--on-secondary`. Token này chỉ đúng trên nền cam đậm, mà nền của nút này là cam nhạt `--secondary-50`, chuyển sang nâu tối ở giao diện tối. Kết quả: giao diện sáng 11,13:1 nhưng **giao diện tối chỉ 1,09:1**, gần như không đọc được.
  - Lượt đo trước không có màn hình nào hiện nút này (chỉ hiện khi bài đã hoàn thành mà còn câu hỏi bổ sung chưa làm), nên không phát hiện. Báo cáo bản trước ghi "≥ 10:1" là sai.
  - Đã sửa bằng token riêng `--warn-ink` (sáng 5,75; tối giữ đúng màu cũ 9,06) và thêm màn hình này vào script đo.
- **Script đo ban đầu chỉ đo màu chữ của chính nút** (cộng ký hiệu A/B/C), không đo phần tử con có nền hoặc màu riêng nằm trong nút.
  - Bản mở rộng (v2) đo cả các phần tử đó, ở mọi trạng thái của nút. Nó tìm thêm 3 chỗ dưới chuẩn **có từ trước**: nhãn cặp của câu nối (2,04–3,58), nhãn "Chủ đề N" (sáng 1,77–3,77; tối 4,01–4,22 với xanh dương, tím), chữ phụ "0/6" và dòng mô tả thẻ dạng bài (4,31).
  - Đã sửa cả 4 chỗ (cùng nút 🆕). Mọi số liệu đo cuối trong báo cáo lấy từ bản v2.
- **Lượt chạy lại đầu tiên sau lần sửa cuối có 2 lỗi của script** (không phải của ứng dụng); kết quả lượt đó **không được tính**:
  - Bộ hồi quy không khởi động được Chrome vì tôi truyền đường dẫn tương đối cho thư mục kết quả (0/0 kịch bản).
  - Script đo không đọc được màu dạng `color(srgb …)` mà Chrome trả về cho `color-mix()`, nên **bỏ qua lặng lẽ** 56 nhãn "Chủ đề". Tôi phát hiện nhờ số chữ con đo được giảm từ 170 xuống 114.
  - Tôi đã sửa script: đọc được dạng màu này; phần tử nào không đo được thì đếm và báo ra. Sau đó chạy lại toàn bộ; số liệu trong báo cáo lấy từ lượt chạy lại.
- "Thiết bị" ở đây là Chrome headless trên Windows, mạng localhost. Xem [mục 10](#sec-10).

---

<a id="sec-8"></a>
## 8. Những vấn đề còn tồn tại

| # | Vấn đề | Lý do chưa làm | Đề xuất |
|---|---|---|---|
| 1 | **Chữ thường (không phải nút) còn dưới chuẩn ở giao diện sáng:**<br>• `--text-muted` `#6b7a99` trên nền trắng 4,31:1 (chú thích nhỏ ở nhiều nơi);<br>• liên kết chữ màu `#4f80ff` 3,58:1 ("Xem hồ sơ học tập →", "Tất cả bài →");<br>• nhãn `.badge--info`, `.example-card__step`, bảng trong hình minh hoạ (`#3a6af0` trên nền xanh nhạt) 4,12:1;<br>• nhãn "Mẫu" 4,36:1;<br>• chữ trắng trên nền mint `#52c99a` (2,06:1) hoặc cam `#ffb547` (1,76:1): số thứ tự bài đã học trong danh sách bài (thẻ liên kết), ô điểm ở danh sách Kiểm tra (chữ lớn, cần 3:1; ô điểm thấp nền đỏ 3,02 đạt), dấu ✓ ở phần xem lại kết quả 🧮. | Ngoài phạm vi "nút bấm"; sửa sẽ đổi màu chữ toàn site | Nếu đồng ý: đổi `--text-muted` sáng thành `#5d6b88` (5,35:1), liên kết dùng `--primary-ink`, `--primary-600` sáng thành `#2f63e0`; chữ trên nền mint/cam dùng chữ đậm `--on-accent` / `--on-secondary` như nút |
| 2 | Thẻ số **đã dùng** trong câu "Sắp xếp số" mờ 25% (1,4–1,7:1); nút biểu tượng của SGK ở giới hạn (←, →, −, +) mờ 40% | Phần tử đang vô hiệu, WCAG miễn. Độ mờ là tín hiệu "đã dùng / hết trang"; con số vẫn hiện trong ô xếp | Giữ |
| 3 | **`CLAUDE.md` có chỗ lỗi thời so với hành vi mới:**<br>• §6 "Ví dụ: mở hết lời giải";<br>• §7 mô tả Enter "không có tác dụng khi đang ở trạng thái Làm lại";<br>• §3 "89 test" (nay 129). | `CLAUDE.md` là file chưa commit cần bảo toàn; không tự sửa | Đề xuất câu mới:<br>• §6: "Ví dụ: tự xong khi mở hết lời giải, hoặc bấm Tiếp tục (xem lời giải không bắt buộc; bỏ qua không ghi examplesDone)."<br>• §7: "Phím Enter = nút chính đang hiển thị (hooks/useEnterKey.js): Kiểm tra → câu/phần tiếp theo; không chấm hai lần; không tự nộp bài kiểm tra; bỏ qua khi đang dùng bộ gõ (IME)." |
| 4 | Hộp "Nộp bài nhé?" chưa đóng được bằng Esc và chưa giữ focus bên trong (focus trap); cửa sổ SGK cũng chưa có focus trap | Có từ trước (audit), không nằm trong yêu cầu lần này | Bổ sung khi làm phần trợ năng |
| 5 | Màu nút xanh chính đậm hơn (`#2f63e0` thay `#4f80ff`); viền focus ở giao diện sáng chuyển sang cam đậm `#b86e00` | Cần thiết để đạt chuẩn; đã giữ cùng tông. Đây là thay đổi thị giác chủ dự án nên xem | Xem lại bằng mắt; nếu muốn sáng hơn, `#3a6af0` đạt 4,67:1 (sát ngưỡng) |
| 6 | Trang chủ, danh sách Kiểm tra, trang Kết quả kiểm tra không có Enter cấp trang | Có nhiều nút chính ngang hàng (xem 5.1); vẫn dùng được Tab + Enter | Giữ |
| 7 | Vạch và viền màu của câu nối (dấu hiệu "đã nối", không phải chữ) ở giao diện sáng: cam 2,04, xanh lá 2,33, hồng 2,85:1 so với nền nút; dấu hiệu trạng thái cần 3:1 🧮. Giao diện tối đạt (≥ 4,22) | Cột trái đã có nhãn cặp bằng chữ (nay ≥ 5,24:1). Đổi màu vạch là đổi bảng màu cặp, nên chưa làm | Nếu muốn: dùng màu đậm của nhãn cặp cho cả vạch và viền |

---

<a id="sec-9"></a>
## 9. Bảo toàn thay đổi cũ, Firebase, commit

**Thao tác git:**

- Không dùng `reset`, `checkout`, `restore`, `clean`, `stash`.
- Không commit, không push.
- `git stash list` rỗng; HEAD vẫn là `4093182`. ✅

**Đối chiếu mã băm SHA-256** (ghi lúc bắt đầu giai đoạn 1.1 cho 19 file, kiểm lại sau thay đổi cuối cùng bằng `sha256sum -c`: 17 khớp, 2 đổi đúng dự kiến) ✅:

- **Không đổi:**
  - Các thay đổi chưa commit ban đầu: `src/App.jsx`, `src/context/ProgressContext.jsx`, `src/domain/sync.js`, `scripts/tests/sync.test.mjs`, `CLAUDE.md`.
  - Hai báo cáo: `PROJECT_STATUS_REPORT.md`, `STABILIZATION_REPORT.md`.
  - Mã của Giai đoạn 1: `skills.js`, `pdfRangeLoader.js`, `pdfService.js`, `PdfPageViewer.jsx`, `ProfilePage.jsx`, `vite.config.js`, hai file test.
  - Hai file PDF SGK.
- **Có sửa thêm:** `tokens.css`, `components.css`. Phần sửa của Giai đoạn 1 trong hai file này **vẫn còn nguyên** (token `--on-accent`, màu chữ của `.btn--accent`).

**Firebase:** **không** tích hợp; không thêm đăng nhập hay xác thực; không đổi cấu trúc dữ liệu đồng bộ. `package.json` không đổi. ✅

---

<a id="sec-10"></a>
## 10. Những thay đổi chưa được kiểm chứng trên thiết bị thực tế

Mọi kiểm thử trình duyệt ở trên chạy trên **Chrome headless (Windows)**, giả lập màn hình 360 px. Phím được gửi qua DevTools Protocol. **Chưa** thử trên:

1. **Bộ gõ tiếng Việt thật:**
   - Chưa thử Telex/VNI của Windows, macOS, iOS, Android, Unikey, EVKey.
   - Mới mô phỏng `keyCode 229` và sự kiện `isComposing`.
   - Unikey/EVKey trên Windows thường không dùng cơ chế "soạn" (composition); với ô nhập chỉ nhận số thì không ảnh hưởng.
2. **Bàn phím ảo trên điện thoại / máy tính bảng:** chưa thử phím "Enter / Đi" của bàn phím số trên Android và iOS. Một số bàn phím Android gửi `keyCode 229` cho mọi phím; khi đó Enter **không** kiểm tra, nhưng em vẫn bấm được nút như cũ.
3. **Safari (macOS, iOS):** Safari không đặt con trỏ lên nút khi bấm chuột. Ứng dụng đã có Enter cấp trang cho trường hợp này, nhưng chưa thử trên Safari thật.
4. **Firefox, Edge** và trình đọc màn hình (NVDA, VoiceOver).
5. **Cảm nhận màu trên màn hình thật:** nút xanh đậm hơn, viền focus cam đậm, nút đang khoá nền xám, nhãn chủ đề và nhãn cặp đậm hơn. Tương phản đã đo, nhưng **chưa** có người dùng (học sinh lớp 2) xem thử.
   - Nhãn "Chủ đề N" dùng `color-mix()` (Chrome/Edge 111+, Safari 16.2+, Firefox 113+; dự án đã dùng hàm này từ trước cho bóng nút "Kiểm tra"). Trên trình duyệt cũ hơn, nhãn lấy màu chữ chính của nút (`button { color: inherit }`): vẫn đọc rõ ở cả hai giao diện, chỉ mất tông màu chủ đề. Điều này suy ra từ mã, **chưa** thử trên trình duyệt cũ.
6. **Website thật trên GitHub Pages:** các thay đổi chưa được deploy (chưa commit, chưa push).
