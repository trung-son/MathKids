# BÁO CÁO GIAI ĐOẠN 1 – STABILIZATION: ỔN ĐỊNH VÀ SỬA LỖI MATHKIDS

| | |
|---|---|
| **Ngày thực hiện** | 05/12/2026 |
| **Người thực hiện** | Claude Code (Opus 5.5), theo yêu cầu "GIAI ĐOẠN 1 – STABILIZATION" của chủ dự án |
| **Mốc git** | Nhánh `main` tại commit `4093182`, cộng các thay đổi chưa commit có sẵn từ trước (được giữ nguyên, xem [mục 9](#sec-9)) |
| **Phạm vi** | Đúng 5 vấn đề đã xác nhận trong `PROJECT_STATUS_REPORT.md`. Không làm gì ngoài phạm vi |
| **Trạng thái** | Đã sửa xong 5/5 vấn đề. **Chưa commit, chưa push.** Dừng ở đây để chủ dự án kiểm tra, **chưa** chuyển sang Giai đoạn 2 |

Quy ước: ✅ = đã chạy hoặc đo thực tế; 📖 = xác minh bằng đọc mã nguồn.
Đường dẫn file tính từ thư mục gốc của repo.

---

## Mục lục

1. [Tổng quan kết quả](#sec-1)
2. [Nguyên nhân của từng vấn đề](#sec-2)
3. [Cách đã sửa](#sec-3)
4. [Danh sách file được thay đổi](#sec-4)
5. [Kết quả từng lệnh kiểm thử](#sec-5)
6. [Kết quả kiểm tra 6 bài học "Luyện 10 câu"](#sec-6)
7. [Dung lượng SGK trước và sau tối ưu](#sec-7)
8. [Các vấn đề chưa giải quyết và lý do](#sec-8)
9. [Xác nhận các thay đổi chưa commit ban đầu vẫn được bảo toàn](#sec-9)
10. [Xác nhận chưa tích hợp Firebase](#sec-10)
- [Phụ lục A. Các mẫu câu luyện tập mới (để giáo viên soát)](#sec-pa)
- [Phụ lục B. Cách kiểm tra lại](#sec-pb)

---

<a id="sec-1"></a>
## 1. Tổng quan kết quả

| # | Vấn đề | Trước | Sau | Kết quả |
|---|---|---|---|---|
| 1 | Độ tương phản nút `.btn--accent` ("Kiểm tra" ở Luyện tập, "Tiếp tục →" trong bài, "Nộp bài"…) | **2,06:1** ở mọi trạng thái | **6,34:1** ở mọi trạng thái bấm được (bình thường, hover, focus, đang bấm), cả sáng và tối | ✅ Đạt WCAG AA (≥ 4,5:1) |
| 2 | "Luyện 10 câu" ở 6 bài | Bài 25, 27, 29, 46, 47, 66 chỉ ra **4, 4, 7, 6, 6, 5** câu | **10 câu khác nhau** ở cả 6 bài; đề "Kiểm tra theo bài" đủ **8 câu** | ✅ |
| 3 | Trang Hồ sơ hướng dẫn "Đánh dấu “Đã học”" (nút đã bị gỡ) | Hướng dẫn sai | Hướng dẫn đúng luồng học 8 phần | ✅ |
| 4 | `npm run preview` không chạy | Trang trắng: file JS bị trả về dạng HTML | Chạy đúng tại `http://localhost:4173/MathKids/` | ✅ |
| 5 | Mở SGK lần đầu tải khoảng 20 MB | **19.137.944 byte**, 74 request. Mạng 4G giả lập (HTTP/2): **15,9 giây** | **937.733 byte** (giảm 95,1%), không còn request tải cả file. Mạng 4G giả lập (HTTP/2): **khoảng 2,5 giây** | ✅ PDF giữ nguyên từng byte |

**Kiểm thử đã chạy thật** (chi tiết ở [mục 5](#sec-5)):

- **Kiểm thử tự động:**
  - `node --test scripts/tests/*.test.mjs`: **122/122 đạt**. Gồm 107 test có sẵn (trong đó 18 test `sync`) và 15 test mới.
  - `npm run validate:lessons`: **không có lỗi**.
  - `npm run build`: **thành công**.
- **Lệnh preview và dev:**
  - `npm run preview`: **chạy được** (kiểm tra bằng HTTP và Chrome).
  - `npm run dev`: không bị ảnh hưởng.
- **Trên trình duyệt**, chạy trên chính bản `dist/` vừa build (Chrome headless, desktop 1366 px và 360 px, giao diện sáng và tối):
  - 18/18 kịch bản E2E hồi quy đạt.
  - Đo tương phản và kiểm tra trang Hồ sơ.
  - Làm trọn "Luyện 10 câu" ở 6 bài.
  - Quét pixel **284/284 trang SGK** giống hệt bản trước khi sửa.

---

<a id="sec-2"></a>
## 2. Nguyên nhân của từng vấn đề

### 2.1 Vấn đề 1 – Tương phản nút

- Lớp `.btn--accent` (`src/styles/components.css:19`) dùng nền `--accent` `#52c99a` và kế thừa chữ trắng `#fff` từ `.btn`. Tương phản chỉ đạt **2,06:1**. 📖 ✅
- Hover chỉ nhấc nút lên (`transform`), đang bấm chỉ đổi bóng, focus chỉ thêm viền ngoài. Không trạng thái nào đổi màu chữ hay màu nền, nên cả 4 trạng thái đều 2,06:1. ✅
- **Đính chính vị trí:** báo cáo audit ghi "Tiếp tục →" và "Kiểm tra" cùng chỉ số 2,06:1. Thực tế:
  - nút "Kiểm tra" nằm ở trang **Luyện tập**;
  - nút "Tiếp tục →" (và "✓ Hoàn thành bài", "Học bài tiếp") nằm ở trang **bài học**.

  Cả hai đều dùng chung lớp `.btn--accent`. Nút "Nộp bài" ở trang Kiểm tra cũng vậy. Vì vậy sửa một lớp này là sửa được tất cả (`QuizItem.jsx:75`, `LessonPage.jsx:305, 323`, `PracticeSessionPage.jsx:160`, `TestSessionPage.jsx:157, 192, 206`).

### 2.2 Vấn đề 2 – "Luyện 10 câu" chỉ ra 4–7 câu

- **Logic lấy câu** (`src/services/exerciseGenerator.js:19-61`):
  - Lấy các kĩ năng của bài trong `LESSON_SKILLS` (`src/data/sample/skills.js`).
  - Sinh ngẫu nhiên từng câu, loại câu trùng theo "chữ ký" (đề, biểu thức, số…).
  - Dừng khi đủ số câu hoặc sau `count × 25` lần thử (250 lần với 10 câu).
- **Nguyên nhân thật: thiếu dữ liệu nguồn.** Bốn kĩ năng mà 6 bài này dùng chỉ có một **danh sách câu cố định rất ngắn**:

| Kĩ năng | Bài dùng | Số câu khác nhau có thể sinh (trước) |
|---|---|---|
| `hinh-phang` | 25, 27 | 4 câu trắc nghiệm cố định |
| `gio-phut` | 29 | 7 (2 câu điền số + 5 câu "13–17 giờ còn gọi là") |
| `hinh-khoi` | 46, 47 | 6 đồ vật |
| `chac-chan-co-the` | 66 | 5 câu cố định |

- **Không phải** do điều kiện lọc, giới hạn số lần thử hay lỗi thuật toán. Bằng chứng: thử 120 seed, seed nào cũng cho đúng 4/4/7/6/6/5 câu, trong khi 250 lần thử là thừa để vét hết các câu khác nhau. ✅
- **Ảnh hưởng thêm** (cùng nguyên nhân): đề "Kiểm tra theo bài" (8 câu) của 6 bài này, và đề "Kiểm tra theo chủ đề" của **chủ đề 9** (12 câu, chỉ có `hinh-khoi`) cũng thiếu câu. ✅

### 2.3 Vấn đề 3 – Hồ sơ

- `src/pages/ProfilePage.jsx:77` còn câu "Đánh dấu “Đã học” ở trang bài học để ghi lại tiến độ.", từ thời có nút đánh dấu thủ công. 📖 ✅
- Theo luật học hiện tại (`src/domain/sequence.js`), bài **tự** được ghi hoàn thành khi xong đủ 8 phần. Phần 8 xong khi bấm "✓ Hoàn thành bài".

### 2.4 Vấn đề 4 – `npm run preview`

- `vite.config.js` chọn `base` bằng `command === 'build' ? '/MathKids/' : '/'`.
- Vite chạy lệnh `preview` với `command = 'serve'` (đã kiểm tra trong `node_modules/vite/dist/node/chunks/node.js`: preview gọi `resolveConfig(…, "serve", …, isPreview = true)`). Vì vậy preview dùng `base = '/'`.
- Trong khi đó, `dist/index.html` trỏ tới `/MathKids/assets/…`. Máy chủ preview không tìm thấy file nên trả `index.html` (HTML) cho cả yêu cầu lấy file JS, và trang bị trắng. ✅ (đã đo lại trên bản trước khi sửa)

### 2.5 Vấn đề 5 – Mở SGK tải khoảng 20 MB

Phân tích trực tiếp 2 file PDF (chỉ đọc) ✅:

- **Cấu trúc file:**
  - PDF 1.4, dạng ảnh quét: mỗi trang là **một ảnh** khoảng 130 KB.
  - Bảng xref cổ điển, **không linearize**, không có object stream.
- **Cây trang PHẲNG:** đối tượng `/Pages` (ở byte 91) có **142 trang con trực tiếp**, không có nút trung gian.
- **Đối tượng trang rải khắp file:** mỗi đối tượng trang nằm **ngay sau ảnh của nó**. Ở tập 1, vị trí các đối tượng trang trải từ byte 130.840 đến byte 19.109.227.

Đọc mã pdf.js 6.5.438 ✅:

- Khi mở tài liệu, `initDocument` **luôn** chạy `checkLastPage` → `getPage(141)` → `Catalog.getPageDict` (`node_modules/pdfjs-dist/build/pdf.worker.mjs`).
- Hàm này đọc **lần lượt từng trang con** (`await` từng đối tượng), vì với cây phẳng nó không biết trước trang con nào chứa trang cần tìm.

Kết quả:

- Với cách tải range khối 256 KB, 142 đối tượng trang "chạm" vào **73/73 khối** của tập 1 (77/77 của tập 2), tức là cả file.
- Cộng thêm một request tải cả file bị huỷ giữa chừng (khoảng 0,79 MB).
- Mở trang nào cũng tốn như nhau. Mô phỏng trang 1, 8, 48, 142 đều ra 19,12 MB và 73 request nối tiếp.
- Chú thích cũ trong `pdfService.js` ("không tải toàn bộ ~20MB") không đúng với file này.

---

<a id="sec-3"></a>
## 3. Cách đã sửa

### 3.1 Vấn đề 1

**Thay đổi:**

- **Token mới** `--on-accent: #0a3826` (xanh lá đậm cùng tông) trong `src/styles/tokens.css`.
- **Lớp nút:** `.btn--accent { …; color: var(--on-accent); }` trong `src/styles/components.css`.
- **Nền giữ nguyên** `#52c99a` ở cả hai giao diện, nên phong cách không đổi. Cách làm giống mẫu có sẵn của `.btn--secondary`: chữ nâu đậm `--on-secondary` trên nền cam.
- **Không đổi:**
  - hiệu ứng hover, focus, đang bấm;
  - kiểu disabled dùng chung (opacity 0,5);
  - nút "Kiểm tra"/"Làm lại" trong khung câu hỏi của bài học (`.quiz__check`, CSS riêng ở `lesson.css` có độ ưu tiên cao hơn).

**Tương phản đo trên trình duyệt** ✅ (màu tính sau khi trộn opacity lên nền phía sau, đo khi hiệu ứng chuyển trang đã chạy xong; giống nhau ở 1366 px và 360 px):

| Nút | Trạng thái | Sáng: trước → sau | Tối: trước → sau |
|---|---|---|---|
| "Kiểm tra" (Luyện tập) | Bình thường | 2,06 → **6,34** | 2,06 → **6,34** |
| | Hover | 2,06 → **6,34** | 2,06 → **6,34** |
| | Đang bấm | 2,06 → **6,34** | 2,06 → **6,34** |
| | Focus bằng phím Tab (`:focus-visible`) | 2,06 → **6,34** | 2,06 → **6,34** |
| | Disabled (chưa trả lời) | 1,43 → 2,05 | 1,68 → 2,73 |
| "Tiếp tục →" (bài học) | Bình thường | 2,06 → **6,34** | 2,06 → **6,34** |
| | Disabled (chưa xong phần) | 1,44 → 2,08 | 1,70 → 2,71 |
| "Nộp bài" (Kiểm tra) | Bình thường | 2,06 → **6,34** | 2,06 → **6,34** |
| "Kiểm tra" trong khung câu hỏi (không sửa) | Bật / tắt | 6,17 / 11,16 (giữ nguyên) | 10,44 / 10,17 (giữ nguyên) |

**Về trạng thái disabled:** WCAG 1.4.3 không yêu cầu tương phản cho nút đang bị vô hiệu hoá. Dù vậy, tương phản vẫn tăng nhờ chữ đậm màu hơn.

### 3.2 Vấn đề 2

**Cách bổ sung:**

- Thêm mẫu câu cho đúng **4 kĩ năng thiếu dữ liệu** trong `src/data/sample/skills.js`.
- Mỗi mẫu dựa trên phần **Ghi nhớ / Khám phá đã xác minh** của bài tương ứng. Danh sách đầy đủ ở [Phụ lục A](#sec-pa).
- Phần lớn là mẫu có tham số (số, tên đoạn thẳng, màu…), nên số câu khác nhau đủ lớn mà không phải lặp câu.

**Số câu khác nhau sau khi bổ sung:**

| Kĩ năng | Dạng câu | Số câu khác nhau (trước → sau) |
|---|---|---|
| `hinh-phang` | thêm điền số, điền dấu, toán lời văn | 4 → khoảng 8.000 |
| `gio-phut` | | 7 → 36 |
| `hinh-khoi` | thêm điền số (đếm) | 6 → 15 câu "có dạng khối gì" + hàng nghìn câu đếm |
| `chac-chan-co-the` | | 5 → 515 |

Cả 6 bài giờ sinh được đủ cả 20 câu (mức tối đa cho phép qua URL).

**Không sửa:**

- thuật toán sinh và loại trùng;
- logic chấm điểm;
- cấu trúc câu hỏi;
- 825 câu của 75 bài học;
- bảng `LESSON_SKILLS`.

**Không sao chép câu hỏi:**

- Test G6 xác nhận không câu mới nào trùng nguyên văn (đề + biểu thức + đáp án) một câu trong 75 bài.
- Một mẫu tôi viết lúc đầu ("Nối hai điểm bằng thước, ta được:") trùng câu khởi động Bài 34, nên **đã bỏ**.

**Test mới** `scripts/tests/exerciseGenerator.test.mjs` (6 test):

| Test | Nội dung |
|---|---|
| G1 | 75 bài × 30 seed đều đủ 10 câu khác nhau |
| G2 | 6 bài × 300 seed: đủ 10 câu luyện tập và 8 câu kiểm tra theo bài |
| G3 | Đề theo chủ đề (12 câu) và các đề định kì (15/20 câu) đủ số câu |
| G4 | Mọi câu của mọi kĩ năng hợp lệ và được chấm đúng (đáp án có trong lựa chọn, nhập được, `checkAnswer` chấm đúng, lựa chọn sai bị chấm sai) |
| G5 | Đáp án của 4 kĩ năng mới được **tính lại độc lập**. Ví dụ: buổi trong ngày theo Bài 29 (chiều 13–18 giờ, tối 19–21 giờ, đêm 22–24 giờ), bảng dạng khối của từng đồ vật, luật chắc chắn / có thể / không thể |
| G6 | Không chép nguyên văn câu hỏi trong bài học |

**Kiểm chứng ngược** ✅: chạy chính file test này trên bản sao mã nguồn dùng `skills.js` cũ (lấy từ HEAD, trong thư mục tạm):

- G1, G2, G3 **thất bại đúng như lỗi cũ** (4/4/7/6/6/5 câu, đề chủ đề 9 thiếu câu).
- Trên mã mới, cả 6 test đạt.

### 3.3 Vấn đề 3

Thay câu ở `src/pages/ProfilePage.jsx:77` thành:

> "Em vào mục Kiến thức và học lần lượt 8 phần của một bài. Đến phần cuối, em bấm “Hoàn thành bài”. Bài đã học xong sẽ hiện ở đây."

Không khôi phục nút "Đánh dấu Đã học". ✅ Đã kiểm tra hiển thị ở desktop và 360 px, sáng và tối; trang không còn chữ "Đánh dấu".

### 3.4 Vấn đề 4

Sửa ở gốc vấn đề, trong `vite.config.js`:

```js
base: command === 'build' || isPreview ? '/MathKids/' : '/',
```

- **Preview** phục vụ chính bản build nên giờ dùng cùng `base` với build.
- **Dev** (`command = 'serve'`, `isPreview = false`) vẫn dùng `/`.
- **Build** vẫn dùng `/MathKids/`.
- **Deploy** không đổi: `deploy.yml` chỉ chạy `npm run build`.
- **Script `preview`** trong `package.json` **giữ nguyên** là `vite preview`. Sửa ở cấu hình thì `base` của build và preview không bao giờ lệch nhau (một chỗ khai báo duy nhất).
- Cách gọi lệnh không đổi: vẫn `npm run preview`, mở `http://localhost:4173/MathKids/`. Vào `/` sẽ tự chuyển hướng 302 tới `/MathKids/`.

### 3.5 Vấn đề 5

**Không sửa, không nén, không thay file PDF nào.** SHA-256 của 4 file PDF trước và sau giống hệt nhau (mục 9). Không cài thư viện hay công cụ mới.

**Thay đổi trong mã:**

- **Module mới `src/services/pdfRangeLoader.js`:** mở PDF bằng pdf.js và tự cung cấp dữ liệu theo từng phạm vi byte, qua API công khai `PDFDataRangeTransport` của pdf.js.
  1. Tải 16 KB đầu file (biết kích thước file, có `/Catalog` và `/Pages`) và 32 KB cuối file (bảng xref, trailer).
  2. Đọc bảng xref để biết vị trí 142 đối tượng trang. Sau đó tải **sẵn và song song** (tối đa 24 request cùng lúc) các khối 4 KB chứa chúng, tổng khoảng 0,7 MB.
  3. pdf.js hỏi phạm vi nào thì nhận **đúng byte gốc** của phạm vi đó. Ảnh của trang nào chỉ được tải khi cần vẽ trang đó (khoảng 130 KB một trang).
- **`src/services/pdfService.js`:** dùng cách mới trước. Cách cũ (giữ nguyên tham số) chỉ còn là **phương án dự phòng**, dùng khi:
  - máy chủ không hỗ trợ Range;
  - PDF có cấu trúc khác (xref dạng stream, có cập nhật tăng dần, có mã hoá);
  - có bất thường trước khi mở xong.
- **`src/components/sgk/PdfPageViewer.jsx`:** sửa 1 điều kiện bắt lỗi. Trước đây `RenderingCancelledException` luôn bị bỏ qua. Giờ chỉ bỏ qua khi chính component huỷ lượt vẽ. Nhờ vậy, nếu tài liệu bị đóng vì lỗi mạng thì giao diện hiện "Không mở được trang sách… Thử lại" thay vì để trang trắng.

**Các lớp an toàn:**

- Mọi phản hồi phải là 206, có `Content-Range` và độ dài khớp đúng phạm vi đã xin. Máy chủ trả 200 (bỏ qua Range) thì huỷ ngay, không tải cả file.
- Lỗi mạng được thử lại tối đa 3 lần. Nếu vẫn lỗi:
  - **Tài liệu đã mở:** đóng tài liệu, bỏ khỏi cache, giao diện hiện "Thử lại"; bấm "Thử lại" sẽ mở lại từ đầu.
  - **Đang mở:** không chờ mãi. Trả `null` để dùng cách tải cũ; nếu đang mất mạng thì cách cũ cũng báo lỗi và hiện "Thử lại".
- Kích thước file đổi giữa chừng (ví dụ vừa deploy bản mới) được coi là lỗi, không trộn dữ liệu hai phiên bản.

**Test mới** `scripts/tests/pdfRangeLoader.test.mjs` (9 test): chạy pdf.js thật (bản legacy cho Node, có sẵn trong `node_modules`) trên **chính 2 file PDF của dự án**.

| Test | Nội dung |
|---|---|
| R1 | Đọc đúng 142 đối tượng trang của mỗi tập |
| R2–R5 | Đọc xref, từ chối dữ liệu hỏng, kiểm tra phản hồi Range |
| R6 | Lần đầu tải dưới 1,5 MB. Dữ liệu ảnh đã giải mã của các trang 1, 2, 8, 71, 141, 142 **giống hệt** khi đọc cả file |
| R7 | Máy chủ không hỗ trợ Range thì dùng cách cũ |
| R8 | Mất mạng sau khi mở: thử 3 lần, rồi đóng tài liệu và báo lỗi |
| R9 | Mất mạng lúc đang mở: không treo |

**Đánh đổi đã biết:**

- Trước đây, sau lần mở đầu (tải 20 MB), cả quyển nằm trong bộ nhớ nên sang trang không tốn mạng và vẫn xem được khi mất mạng.
- Giờ mỗi trang chưa xem tốn khoảng 130 KB, và cần mạng để xem trang mới. Khi mất mạng, giao diện báo lỗi có nút "Thử lại" (đã kiểm tra, [mục 7](#sec-7)).

---

<a id="sec-4"></a>
## 4. Danh sách file được thay đổi

Số dòng lấy từ `git diff --numstat` và `wc -l`. ✅

| File | Loại | Thay đổi | Vấn đề |
|---|---|---|---|
| `src/styles/tokens.css` | Sửa | +1 dòng: token `--on-accent` | 1 |
| `src/styles/components.css` | Sửa | 1 dòng: `.btn--accent` thêm `color` | 1 |
| `src/data/sample/skills.js` | Sửa | +120/−23: bổ sung mẫu câu cho 4 kĩ năng | 2 |
| `src/pages/ProfilePage.jsx` | Sửa | 1 dòng: câu hướng dẫn | 3 |
| `vite.config.js` | Sửa | +4/−2: `isPreview` và chú thích | 4 |
| `src/services/pdfService.js` | Sửa | +19/−7: dùng cách mới, giữ cách cũ làm dự phòng | 5 |
| `src/components/sgk/PdfPageViewer.jsx` | Sửa | +3/−1: điều kiện bắt lỗi | 5 |
| `src/services/pdfRangeLoader.js` | **Mới** | 366 dòng | 5 |
| `scripts/tests/exerciseGenerator.test.mjs` | **Mới** | 204 dòng, 6 test | 2 |
| `scripts/tests/pdfRangeLoader.test.mjs` | **Mới** | 229 dòng, 9 test | 5 |
| `STABILIZATION_REPORT.md` | **Mới** | Báo cáo này | — |
| `dist/` | Build lại | Do `npm run build`; thư mục bị gitignore | — |

**Không thay đổi:**

- **Cấu hình và triển khai:** `package.json`, `package-lock.json` (không cài gói nào), `.gitignore`, `.github/workflows/deploy.yml`.
- **File PDF:** `public/sgk/*.pdf`, `References/*.pdf`.
- **Nội dung học tập:** `src/data/lessons/*`, `lessonContent.js`, `curriculum.js`, `sgk.js`.
- **Hệ thống tiến độ:** toàn bộ `src/domain/*`, `src/services/storage.js`.
- **Các thay đổi chưa commit có từ trước:** `src/App.jsx`, `src/context/ProgressContext.jsx`, `src/domain/sync.js`, `scripts/tests/sync.test.mjs`, `CLAUDE.md`, `PROJECT_STATUS_REPORT.md`.

---

<a id="sec-5"></a>
## 5. Kết quả từng lệnh kiểm thử

Các lệnh được chạy lần lượt, không song song, trên Node v24.15.0. ✅

### 5.1 Các lệnh bắt buộc

| # | Lệnh | Kết quả |
|---|---|---|
| 1 | `node --test scripts/tests/*.test.mjs` | ✅ **122 pass / 0 fail**, khoảng 8,8 giây |
| 1b | `node --test scripts/tests/sync.test.mjs` (chạy riêng) | ✅ **18/18** test đồng bộ đạt |
| 2 | `npm run validate:lessons` | ✅ `Bài đã xác minh: 75 \| Câu hỏi: 825 \| Phép tính đã tự kiểm tra: 3351` → `✓ Không có lỗi.` Ngoại lệ đã duyệt `[bai-14] “9 + 5 bằng 13”` vẫn như cũ |
| 3 | `npm run build` | ✅ Thành công (xem chi tiết bên dưới) |
| 4 | `npm run preview` (chạy thật lệnh này, sau khi build) | ✅ Thành công (xem 5.2) |
| 5 | `npm run dev` (kiểm tra không bị ảnh hưởng) | ✅ Không bị ảnh hưởng (xem 5.2) |

**Chi tiết lệnh build:**

- `dist/` có `index.html` và `404.html` giống hệt nhau (1.768 byte), cùng 2 file PDF.
- Bundle chính 977,08 kB, gzip 264,56 kB; trước khi sửa là 966,73 kB.
- Cảnh báo "chunk > 500 kB" là cảnh báo có từ trước.

**Số test theo file:**

| File | Số test |
|---|---|
| exerciseGenerator (mới) | 6 |
| localAdapter | 17 |
| merge | 6 |
| migrate | 19 |
| model | 4 |
| pdfRangeLoader (mới) | 9 |
| recentLessons | 7 |
| sectionProgress | 14 |
| sequence | 10 |
| sequential | 12 |
| sync | 18 |

### 5.2 Chi tiết `npm run preview` và `npm run dev`

Một script ngoài repo chạy đúng lệnh `npm run preview` (và `npm run dev`), kiểm tra bằng HTTP và Chrome headless, rồi dừng server. ✅

| Kiểm tra | `npm run preview` | `npm run dev` |
|---|---|---|
| Địa chỉ in ra | `Local: http://localhost:4173/MathKids/` | `Local: http://localhost:5199/` (base `/` như cũ) |
| Trang chủ | 200, HTML | 200, HTML |
| File JS của bundle | 200, **`text/javascript`** (trước khi sửa: HTML) | — |
| Liên kết sâu `kien-thuc/bai-1` | 200, HTML (SPA fallback) | 200, HTML |
| PDF với Range `bytes=0-16383` | 206, `Content-Range: bytes 0-16383/19118323` | 206, như bên trái |
| Truy cập `/` | 302 → `/MathKids/` | — |
| Chrome: trang chủ | Hiện "Chào bạn nhỏ! Cùng học Toán lớp 2 nhé!", không lỗi console | Như bên trái |
| Chrome: SGK `sgk/bai-1?trang=7` | Vẽ đúng trang 7: 144 request Range, 950.837 byte, không lỗi | Như bên trái |

### 5.3 Kiểm tra trên trình duyệt

Chrome headless điều khiển bằng DevTools Protocol, không cài thêm thư viện. Script nằm **ngoài repo**, trong thư mục tạm của phiên làm việc.

Đợt kiểm tra cuối chạy trên **chính `dist/`** do `npm run build` tạo ra, phục vụ dưới `/MathKids/` bằng máy chủ giả lập GitHub Pages. Trong lúc sửa, các đợt trước chạy trên bản build thử trong thư mục tạm. ✅

| Kiểm tra | Phạm vi | Kết quả trên `dist/` |
|---|---|---|
| E2E hồi quy (18 kịch bản của buổi audit) | Lần đầu mở trang, 17 route × 2 kích thước × 2 giao diện, học trọn Bài 1, Enter = Kiểm tra, SGK dạng cửa sổ nổi và trang riêng, Luyện tập, Kiểm tra, chuyển đổi v1→v2, Cài đặt, đồng bộ 2 tab, bộ nhớ bị chặn, liên kết sâu, câu hỏi mới | ✅ **18/18 đạt**. Không tràn ngang, không lỗi console |
| Giao diện các phần đã sửa | Desktop 1366 px và 360 px × sáng/tối | ✅ Tương phản như bảng 3.1. Hồ sơ đúng câu mới. 12 lượt luyện tập đủ 10 câu. Không tràn ngang, không lỗi console |
| SGK: đo tải, sang trang, zoom | localhost; mạng 4G giả lập qua HTTP/1.1 và HTTP/2 | ✅ Xem [mục 7](#sec-7) |
| SGK: quét toàn bộ trang | 142 trang × 2 tập: so mã băm pixel canvas với bản trước khi sửa | ✅ **284/284 trang giống hệt** |
| SGK: mất mạng sau khi đã mở, rồi sang trang chưa xem | Ngắt mạng (giả lập), bấm "Trang sau" | ✅ Sau 1,4 s hiện "Không mở được trang sách… Thử lại". Có mạng lại và bấm "Thử lại" thì trang 8 vẽ lại sau 0,5 s, mã băm đúng |
| SGK: mạng hỏng đúng lúc đang mở | Máy chủ chỉ trả 2 request đầu (đầu file, cuối file), sau đó cắt mọi kết nối PDF | ✅ Không treo: sau 3,4 s hiện "Không mở được trang sách… Thử lại". Có mạng lại và bấm "Thử lại" thì trang 7 vẽ sau 0,6 s, mã băm đúng. Console chỉ có 2 dòng log lỗi mong đợi của app |

**Lưu ý về lỗi trong script kiểm thử** (đã sửa script, không phải lỗi app):

- Lần đo đầu chụp canvas khi trang mới đang vẽ dở. Đã đổi sang chờ lệnh vẽ ảnh hoàn tất.
- Kịch bản mất mạng ban đầu nhận nhầm "đã vẽ" cùng lý do trên.
- Lần đo tương phản đầu bắt đúng lúc hiệu ứng mờ dần khi vào trang (opacity 0,87–0,97). Đã chờ hiệu ứng xong rồi mới đo.
- Hai lần Chrome không khởi động được do truyền đường dẫn hồ sơ tương đối.

---

<a id="sec-6"></a>
## 6. Kết quả kiểm tra 6 bài học "Luyện 10 câu"

Số câu "trước" đo trên bản build **trước khi sửa**, bằng **cùng một script** trình duyệt với số câu "sau". ✅

| Bài | Tên bài | Kĩ năng | Trước: Luyện 10 câu / Kiểm tra theo bài | Sau: unit test (300 seed) | Sau: trình duyệt (desktop sáng; 360 px tối) |
|---|---|---|---|---|---|
| 25 | Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng | `hinh-phang` | 4 / 4 | 10 / 8 | "Câu 1/10", 10 câu khác nhau, làm trọn đến màn kết quả; đề theo bài 8 câu |
| 27 | Thực hành gấp, cắt, ghép, xếp hình. Vẽ đoạn thẳng | `hinh-phang` | 4 / 4 | 10 / 8 | Như trên |
| 29 | Ngày – giờ, giờ – phút | `gio-phut` | 7 / 7 | 10 / 8 | Như trên |
| 46 | Khối trụ, khối cầu | `hinh-khoi` | 6 / 6 | 10 / 8 | Như trên |
| 47 | Luyện tập chung (chủ đề 9) | `hinh-khoi` | 6 / 6 | 10 / 8 | Như trên |
| 66 | Chắc chắn, có thể, không thể | `chac-chan-co-the` | 5 / 5 | 10 / 8 | Như trên |

- **Các dạng câu xuất hiện trong lượt luyện tập trên trình duyệt:**
  - Bài 25, 27: trắc nghiệm, điền số, điền dấu, toán lời văn.
  - Bài 29, 46, 47: trắc nghiệm và điền số.
  - Bài 66: trắc nghiệm.
- **Đề "Kiểm tra theo chủ đề" của chủ đề 9:** trước 6 câu, sau 12 câu (G3).
- **Cả 75 bài:** đều sinh đủ 10 câu khác nhau (G1). Không bài nào còn thiếu câu cho "Luyện 10 câu".

---

<a id="sec-7"></a>
## 7. Dung lượng SGK trước và sau tối ưu

**Điều kiện đo:**

- Mở `sgk/bai-1?trang=7` (Tập một, file 19.118.323 byte) bằng Chrome headless, hồ sơ trình duyệt mới, tắt cache.
- Đếm số byte trình duyệt **thật sự nhận** cho các request PDF (theo DevTools Protocol).
- "Thời gian" tính từ request PDF đầu tiên đến khi trang hiện ra (đồng hồ trong trang).
- Bản "trước" và "sau" được build từ cùng mã nguồn, chỉ khác phần sửa ở giai đoạn này. ✅

| Chỉ số | Trước | Sau | Thay đổi |
|---|---|---|---|
| Byte tải khi mở lần đầu | **19.137.944** | **937.733** | **−95,1%** |
| Số request PDF | 74 (73 Range 256 KB, 1 GET cả file bị huỷ) | 144 Range (khối 4 KB), **0 GET cả file** | Request nhỏ, chạy song song |
| Thời gian, localhost | 0,82–0,90 s | 0,68–0,78 s | Tương đương |
| Thời gian, mạng 4G giả lập (RTT 100 ms, 10 Mbit/s), **HTTP/2** như GitHub Pages | **15,9 s** | **2,4–2,5 s** (2 lần đo) | Nhanh hơn khoảng 6 lần |
| Thời gian, mạng 4G giả lập, HTTP/1.1 (tối đa 6 kết nối, giống `npm run preview`) | 16,6 s | 3,8–4,7 s ở 4 lần đo; 1 lần đo lệch cao 9,1 s | Nhanh hơn khoảng 3,5–4 lần |
| Sang trang kế tiếp | 0 byte (cả file đã tải) | 131.339 byte, 1 request (0,19–0,24 s localhost; khoảng 0,4 s trên 4G giả lập) | Tải theo trang |
| 6 trang khác nhau (unit test R6, cả 2 tập) | khoảng 19–20 MB | dưới 3 MB | |
| Nội dung trang | — | **284/284 trang giống hệt từng pixel** | Không đổi |
| Ánh xạ trang | Trang in 7 = trang PDF 8, mã băm `4f292c25`; trang in 8 có mã `54f565b7` | Trùng cả hai mã | Không đổi |
| Zoom 80% (mặc định) / 90% / đặt lại 80% | Canvas rộng 720 / 810 / 720 px | 720 / 810 / 720 px | Không đổi |
| Mất mạng sau khi đã mở, rồi sang trang chưa xem | Vẫn xem được (cả quyển đã nằm trong bộ nhớ) | Sau khoảng 1,4 s hiện "Không mở được trang sách… Thử lại". Có mạng lại và bấm "Thử lại" thì vẽ được trang 8 (mã băm trùng) | Đánh đổi đã nêu ở 3.5 |

Mạng 4G giả lập là giả lập bằng Chrome trên localhost, không phải mạng thật (xem mục 8).

**Tập hai** (file 20.075.728 byte), mô phỏng trong Node với pdf.js thật: trước 20,08 MB và 77 request nối tiếp; sau khoảng 0,89 MB. ✅

---

<a id="sec-8"></a>
## 8. Các vấn đề chưa giải quyết và lý do

| # | Vấn đề | Lý do chưa làm | Đề xuất |
|---|---|---|---|
| 1 | Nút xanh dương thường `.btn` (ví dụ "Bắt đầu", "Câu tiếp theo →") chỉ đạt **3,58:1** (chữ trắng trên `#4f80ff`) | Không thuộc 2 nút được giao. Đổi sẽ thay màu thương hiệu của gần như mọi nút chính, cần chủ dự án quyết định thiết kế | Nền `#2f63e0` (5,27:1) hoặc `#2a5bd0` (5,99:1), giữ chữ trắng |
| 2 | Viền focus dùng chung `#ffb547` chỉ đạt 1,76:1 so với nền trắng (8,6:1 trên nền tối). WCAG 1.4.11 yêu cầu 3:1 cho chỉ báo focus | Style toàn cục, có từ trước, ngoài phạm vi. Chữ của nút khi focus vẫn đạt 6,34:1 | Viền `#c77700` (3,46:1 trên nền trắng, 5,02:1 trên nền tối), hoặc viền hai màu |
| 3 | Nút disabled (opacity 0,5) vẫn mờ: 2,05–2,73:1 | WCAG không yêu cầu với nút disabled. Giữ kiểu disabled chung để không đổi phong cách | Nếu muốn trẻ đọc rõ hơn, làm như nút "Kiểm tra" trong khung câu hỏi: nền xám, viền đứt, chữ đậm (đạt 11:1) |
| 4 | Bài 48 "Đơn vị, chục, trăm, nghìn" chỉ có 12 câu khác nhau: chọn "15 câu" thì được 12 | Không thuộc 6 bài được giao; "Luyện 10 câu" vẫn đủ | Bổ sung mẫu câu cho kĩ năng `don-vi-chuc-tram` nếu cần |
| 5 | Các mẫu câu mới **chưa được giáo viên duyệt** | Câu luyện tập vẫn là dữ liệu mẫu 🧪 (có nhãn "Mẫu" trên giao diện). Mẫu đã bám nội dung bài đã xác minh và có test kiểm đáp án | Nhờ giáo viên soát danh sách ở [Phụ lục A](#sec-pa) |
| 6 | Một mẫu câu **có từ trước** ("Ba điểm cùng nằm trên một đường thẳng được gọi là:") trùng nguyên văn câu khởi động Bài 28 | Không phải câu mới thêm; không tự sửa câu cũ ngoài phạm vi. Test G6 ghi rõ đây là ngoại lệ có sẵn | Quyết định giữ hay đổi |
| 7 | SGK: mỗi trang chưa xem cần khoảng 130 KB. Mất mạng thì không xem được trang mới (trước đây xem được vì đã tải cả quyển) | Hệ quả tất yếu của tải theo trang. Lỗi được báo rõ, có "Thử lại" | Có thể tải nền sẵn các trang của bài đang học (vài trang, khoảng 0,5 MB) |
| 8 | Có thể giảm hơn nữa (khoảng 0,15 MB, 2–3 request) nếu sửa cấu trúc PDF: linearize, cây trang cân bằng, hoặc tách theo bài | Yêu cầu giữ nguyên file PDF; cần công cụ ngoài (ví dụ qpdf) chưa được cho phép | Chỉ làm nếu chủ dự án cho phép tạo thêm file PDF đã tối ưu |
| 9 | Thời gian chỉ đo trên **mạng giả lập** ở localhost (HTTP/1.1, và HTTP/2 với chứng chỉ tự ký) | Chưa đo trên GitHub Pages thật và thiết bị thật (iPhone/Safari, Android); phiên làm việc không truy cập website thật | Kiểm tra trên website sau khi deploy (tab Network) |
| 10 | Trường hợp hiếm "mạng hỏng đúng lúc đang mở": worker của pdf.js có thể ghi thông báo nội bộ "Worker was terminated" trong console của worker | Phản ứng nội bộ của pdf.js khi tài liệu bị đóng giữa chừng; không ảnh hưởng chức năng. Trong Node, test R9 được tách ra tiến trình riêng vì lý do này | Không cần làm gì |
| 11 | `npm run preview` (HTTP/1.1) mở SGK chậm hơn GitHub Pages (HTTP/2) | Trình duyệt chỉ mở 6 kết nối song song với máy chủ HTTP/1.1 | Không cần làm gì |
| 12 | File khoá còn lại trong `node_modules/.vite/lock/` (`873ee539418fb713.json`) sau khi dừng `npm run dev` bằng `taskkill /F` | Nằm trong `node_modules` (bị gitignore), vô hại; Vite tự dọn khoá cũ ở lần chạy sau (đã quan sát: khoá cũ từ buổi audit và khoá của lần preview đều được tự dọn). Không xoá theo quy tắc "không xoá file" | Có thể xoá tay nếu muốn |
| 13 | Tài liệu lỗi thời:<br>• `CLAUDE.md` vẫn ghi "89 test" (nay là 122) và chưa nói về cách tải SGK mới.<br>• `README.md:23` vẫn ghi `lessonContent.js` "để trống". | `CLAUDE.md` là thay đổi chưa commit cần bảo toàn nên không sửa. README là BUG-06, ngoài phạm vi | Cập nhật khi commit |
| 14 | Trang Luyện tập chưa hỗ trợ phím Enter để "Kiểm tra" | Có từ trước, ngoài phạm vi | — |

---

<a id="sec-9"></a>
## 9. Xác nhận các thay đổi chưa commit ban đầu vẫn được bảo toàn

**Các thao tác đã tránh** ✅:

- Không dùng `git reset`, `checkout`, `restore`, `clean`, `stash` hay `commit`.
- `git stash list` rỗng. Không có commit mới; nhánh vẫn ở `4093182`.

**Đối chiếu mã băm SHA-256** của các file ghi lúc bắt đầu với lúc kết thúc (`sha256sum -c`): **tất cả OK, không đổi**.

| File | SHA-256 (16 ký tự đầu) | Kết quả |
|---|---|---|
| `src/App.jsx` (adapter cho `ProgressProvider`) | `2ec22098ffc26480` | ✅ Giữ nguyên |
| `src/context/ProgressContext.jsx` (nhận adapter qua props) | `b55e55c5a8a9819b` | ✅ Giữ nguyên |
| `src/domain/sync.js` | `18f20a37fd82928a` | ✅ Giữ nguyên |
| `scripts/tests/sync.test.mjs` (18 test) | `568508f17a003c0b` | ✅ Giữ nguyên, 18/18 đạt |
| `CLAUDE.md` | `a1b3ce73c2531a08` | ✅ Giữ nguyên |
| `PROJECT_STATUS_REPORT.md` | `97939bbcc63ef8c0` | ✅ Giữ nguyên |
| `public/sgk/toan2-tap1.pdf`, `References/…Tập 1….pdf` | `4ecd55ba537c56df` | ✅ Giữ nguyên |
| `public/sgk/toan2-tap2.pdf`, `References/…Tập 2….pdf` | `044142f31fa94769` | ✅ Giữ nguyên |

`git status` lúc kết thúc:

- Vẫn có đủ các mục chưa commit ban đầu: `M src/App.jsx`, `M src/context/ProgressContext.jsx`, `?? CLAUDE.md`, `?? PROJECT_STATUS_REPORT.md`, `?? scripts/tests/sync.test.mjs`, `?? src/domain/sync.js`.
- Thêm các file của giai đoạn này, liệt kê ở mục 4.

---

<a id="sec-10"></a>
## 10. Xác nhận chưa tích hợp Firebase

✅ Giai đoạn này **không** làm các việc sau:

- tích hợp Firebase;
- thêm đăng ký, đăng nhập hay xác thực;
- đổi cấu trúc dữ liệu đồng bộ hay hệ thống lưu tiến độ.

Bằng chứng:

- `package.json` và `package-lock.json` không đổi, không có SDK Firebase.
- Không có file `.env`.
- Tìm `firebase|firestore|initializeApp|getAuth|signInWith` trong `src/`, `scripts/` và `package.json` chỉ thấy chú thích, cùng phần ước lượng dung lượng thuần có sẵn trong `src/domain/sync.js` và test của nó. Không có mã gọi Firebase.

---

<a id="sec-pa"></a>
## Phụ lục A. Các mẫu câu luyện tập mới (để giáo viên soát)

Tất cả vẫn là **câu mẫu 🧪**. Các phần trong ngoặc nhọn `{…}` là phần thay đổi ngẫu nhiên. Nguồn kiến thức là phần đã xác minh của bài.

**`hinh-phang` (Bài 25, 27; cũng dùng ở Bài 26, 28, 34, 72)**

Các mẫu có tham số:

| Dạng | Mẫu câu | Đáp án |
|---|---|---|
| Điền số | "Đặt vạch 0 của thước trùng với điểm {P}. Điểm {Q} ở đúng vạch {n} của thước. Đoạn thẳng {PQ} dài bao nhiêu xăng-ti-mét?" `{PQ} = ? cm` | n (2–12) |
| Điền dấu | "So sánh độ dài hai đoạn thẳng: {AB} dài {a} cm, {CD} dài {b} cm. Chọn dấu thích hợp (>, <, =)." | a, b trong 2–15 |
| Lời văn | "Đoạn thẳng {AB} dài {a} cm. Đoạn thẳng {CD} dài hơn / ngắn hơn đoạn thẳng {AB} {b} cm. Hỏi đoạn thẳng {CD} dài bao nhiêu xăng-ti-mét?" | a ± b (a 6–15, b 2–5) |
| Trắc nghiệm | "Em vẽ đoạn thẳng {AB} dài {n} cm: chấm điểm {A}, đặt vạch 0 của thước trùng với điểm {A}. Em chấm điểm {B} ở vạch nào của thước?" | Vạch n |

Tên đoạn thẳng chỉ dùng chữ cái có trong bảng chữ cái tiếng Việt: AB, CD, EG, HK, MN, PQ.

Trắc nghiệm cố định mới:

- "Ta dùng gì để đặt tên điểm?" → Chữ cái in hoa
- "Muốn kiểm tra ba điểm có thẳng hàng hay không, em có thể dùng:" → Thước thẳng
- "Khi đo độ dài đoạn thẳng, vạch 0 của thước phải đặt trùng với:" → Một đầu của đoạn thẳng
- "Đường nào được vẽ kéo dài qua hai điểm, không dừng lại ở hai điểm đó?" → Đường thẳng
- "Chiếc cầu vồng trên bầu trời có dạng đường gì?" → Đường cong
- "Gấp tờ giấy hình vuông theo hai đường chéo rồi cắt ra, em được các hình gì?" → Hình tam giác

**`gio-phut` (Bài 29; cũng dùng ở Bài 31, 32, 35, 73)**

Buổi trong ngày theo Bài 29: chiều 13–18 giờ, tối 19–21 giờ, đêm 22–24 giờ.

| Dạng | Mẫu câu | Đáp án |
|---|---|---|
| Trắc nghiệm | "{h} giờ còn gọi là:" với h từ 13 đến 23 | "{h−12} giờ chiều/tối/đêm" |
| Điền số | `{k} giờ chiều/tối/đêm` còn gọi là `?` giờ | k + 12 |
| Điền số | "Kim ngắn chỉ số {h}, kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?" `? giờ` | h (1–12) |

- Phương án nhiễu của câu trắc nghiệm là cùng giờ nhưng "sáng", hoặc giờ bên cạnh cùng buổi. Mở rộng từ mẫu cũ chỉ có 13–17 giờ.

**`hinh-khoi` (Bài 46, 47; cũng dùng ở Bài 72)**

- **Đồ vật thêm vào câu "{Đồ vật} có dạng khối gì?":**
  - Khối cầu: quả bóng chày, quả bóng chuyền, viên bi, quả bóng bàn.
  - Khối trụ: khúc gỗ, ống tre, ống đựng bút, ống nhựa, lon nước ngọt.
- **Dạng đếm mới:** "Có các đồ vật: {4–5 đồ vật}. Có bao nhiêu đồ vật có dạng khối cầu/khối trụ?" Tên đồ vật nằm ngay trong đề, nên trẻ không phải đoán hình từ biểu tượng.

**`chac-chan-co-the` (Bài 66; cũng dùng ở Bài 74)**

| Tình huống | Đáp án |
|---|---|
| "{Hộp/Túi} chỉ có {bi/bóng} {màu}. Lấy ra 1 …, … đó ___ là {bi/bóng} {màu đó}" | chắc chắn |
| Như trên nhưng hỏi màu không có | không thể |
| "{Hộp/Túi} có {bi/bóng} {màu 1} và {bi/bóng} {màu 2}. …", hỏi một trong hai màu | có thể |
| Như trên, hỏi màu thứ ba | không thể |
| "Gieo một con xúc xắc 6 mặt (có từ 1 đến 6 chấm). Mặt trên ___ có {n} chấm." | n từ 1–6: có thể; n từ 7–9: không thể |
| "… Mặt trên ___ có ít hơn {7–10} chấm." | chắc chắn |

---

<a id="sec-pb"></a>
## Phụ lục B. Cách kiểm tra lại

**Kiểm thử tự động:**

```bash
node --test scripts/tests/*.test.mjs   # mong đợi: 122 pass, 0 fail
npm run validate:lessons               # mong đợi: ✓ Không có lỗi.
npm run build
npm run preview                        # mở http://localhost:4173/MathKids/
```

**Kiểm tra bằng tay trên bản preview** (nên thử cả giao diện sáng và tối, và màn hình hẹp):

1. **Bài tập:**
   - Mở Bài 25 (hoặc 27, 29, 46, 47, 66): đầu trang ghi "Câu 1/10".
   - Nút "Kiểm tra" có chữ xanh đậm trên nền xanh bạc hà.
2. **Hồ sơ:** khi chưa hoàn thành bài nào, trang hiện câu hướng dẫn mới.
3. **Sách giáo khoa:**
   - Mở một bài bất kỳ, rồi mở DevTools, tab **Network**, lọc "pdf".
   - Lần mở đầu chỉ có các request nhỏ, tổng khoảng 0,9 MB.
   - Zoom 80% và các nút trang trước/sau hoạt động bình thường.

**Kiểm thử trình duyệt tự động:** các script dùng trong giai đoạn này **không nằm trong repo**. Việc có đưa kiểm thử E2E vào repo hay không vẫn chờ chủ dự án quyết định (mục K.6 của báo cáo audit).
