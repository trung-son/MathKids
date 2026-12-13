# BÁO CÁO TRẠNG THÁI DỰ ÁN – MATHKIDS

| | |
|---|---|
| **Ngày thực hiện** | 05/12/2026 |
| **Người thực hiện** | Claude Code (Opus 5.5), audit tự động theo yêu cầu của chủ dự án |
| **Phạm vi** | Toàn bộ thư mục dự án, **gồm cả các thay đổi chưa commit** trong working tree |
| **Mốc git** | Nhánh `main` tại commit `4093182` (02/12/2026), trùng `origin/main` theo lần fetch gần nhất (audit **không** fetch lại) |
| **Loại công việc** | Audit và viết tài liệu. **Không** sửa mã nguồn, cấu hình, dữ liệu hay `dist/` |

> Tài liệu này dùng để bàn giao cho một AI hoặc kỹ sư khác. Mỗi nhận định đều kèm bằng chứng: đường dẫn file, lệnh đã chạy hoặc số đo.
> Đường dẫn file tính từ thư mục gốc của repo.

### Quy ước mức độ chắc chắn

| Ký hiệu | Ý nghĩa |
|---|---|
| ✅ | **Đã xác minh bằng cách chạy thực tế**: test, validator, build, trình duyệt headless, script đo |
| 📖 | **Xác minh bằng cách đọc mã nguồn**. Hành vi đó chưa được chạy riêng |
| ⚠️ | **Suy luận hoặc mới xác minh một phần**, ví dụ chỉ chạy trên môi trường giả lập |
| ❓ | **Chưa xác định**: không đủ bằng chứng |

---

## Mục lục

- [0. Tóm tắt nhanh](#sec-0)
- [1. Phương pháp audit và các lệnh đã chạy](#sec-1)
- [A. Tổng quan dự án](#sec-a)
- [B. Công nghệ và kiến trúc](#sec-b)
- [C. Kiểm kê chức năng](#sec-c)
- [D. Hệ thống dữ liệu](#sec-d)
- [E. Nội dung giáo dục](#sec-e)
- [F. Giao diện và trải nghiệm người dùng](#sec-f)
- [G. Kiểm thử và triển khai](#sec-g)
- [H. Tiến độ phát triển (bảng tổng hợp)](#sec-h)
- [I. Các vấn đề và rủi ro](#sec-i)
- [J. Đề xuất lộ trình tiếp theo](#sec-j)
- [K. Các quyết định cần chủ dự án đưa ra](#sec-k)
- [Phụ lục](#sec-pl)

---

<a id="sec-0"></a>
## 0. Tóm tắt nhanh

Đọc phần này trước.

1. **Kiến trúc.** MathKids là ứng dụng một trang (SPA) dùng React 19 và Vite 8. **Không có backend, không có tài khoản, không dùng Firebase.** Tiến độ học lưu trong LocalStorage của từng trình duyệt. ✅ 📖
2. **Nội dung.** Có 14 chủ đề, 75 bài, 825 câu hỏi. Cả 75 bài đều có đủ 8 phần và mang cờ `verified: true`. Validator không báo lỗi và đã tự tính lại 3.351 phép tính. ✅
3. **Học tập.** Trong mỗi bài, 8 phần mở lần lượt. Cả 75 bài đều mở tự do. Bài tự được ghi hoàn thành khi xong đủ 8 phần. Đã chạy trọn luồng Bài 1 trên Chrome headless. ✅
4. **Luyện tập và Kiểm tra.** Câu hỏi ở hai khu này do máy **tự sinh (dữ liệu mẫu 🧪)** và chưa được giáo viên duyệt. Đã sinh thử 28.880 câu, tất cả đều được chấm đúng với đáp án của chính nó. ✅
5. **Trò chơi.** Mới có danh sách 8 trò và trang giới thiệu, chưa có trò nào chơi được. ✅
6. **Kiểm thử.** 107/107 test Node đạt (89 test đã commit và 18 test `sync` chưa commit). Build thành công. 18 kịch bản E2E chạy trên Chrome headless đều đạt. Ba lần thất bại ban đầu do lỗi trong chính script kiểm thử, đã sửa script và chạy lại. ✅
7. **Còn thay đổi chưa commit.** Working tree đang có hai phần việc chưa commit, đều là bước chuẩn bị cho hệ thống tài khoản:
   - Truyền adapter lưu trữ vào `ProgressProvider` qua props (`src/App.jsx`, `src/context/ProgressContext.jsx`).
   - Module mới `src/domain/sync.js` cùng test. Website chưa dùng module này.

   Bản thân `CLAUDE.md` cũng chưa được commit. ✅
8. **Lỗi đã xác nhận:**
   - Nút `.btn--accent` chỉ đạt tương phản 2,06:1, nút `.btn` chỉ đạt 3,58:1.
   - Mở SGK lần đầu tải khoảng 20 MB.
   - `npm run preview` không hoạt động vì `base` của build và preview không khớp.
   - Trang Hồ sơ còn một dòng hướng dẫn lỗi thời.
   - Ở 6 bài, "Luyện 10 câu" chỉ sinh được 4–7 câu và đề "Kiểm tra theo bài" (8 câu) cũng thiếu câu.

   Tất cả đã được kiểm chứng (✅). Chi tiết ở [mục I.1](#sec-i).
9. **Rủi ro lớn nhất không nằm ở mã nguồn.** Toàn văn PDF SGK (khoảng 39 MB, lưu hai bản giống hệt nhau) nằm trong repo (CLAUDE.md ghi đây là repo công khai) và được đưa lên GitHub Pages khi deploy. Quyền sử dụng tài liệu này **chưa được xác minh**. ⚠️
10. **Website đang chạy thật.** Trạng thái GitHub Actions và GitHub Pages **chưa xác minh**, vì audit không truy cập mạng. ❓

---

<a id="sec-1"></a>
## 1. Phương pháp audit và các lệnh đã chạy

### 1.1 Khu vực đã kiểm tra

- **Cấu hình:** `package.json`, phiên bản thực tế trong `node_modules`, `vite.config.js`, `index.html`, `.gitignore`, `.github/workflows/deploy.yml`, `README.md`, `CLAUDE.md`.
- **Mã nguồn:**
  - Đọc toàn bộ: `src/App.jsx`, `src/main.jsx`, `src/context/*`, `src/domain/*`, `src/services/*`, `src/data/*` (trừ 14 file nội dung bài: chỉ đọc mẫu, phần còn lại thống kê bằng script), `src/pages/*`, `src/components/*`.
  - Đọc phần cần thiết: `src/styles/*`, `scripts/*`.
- **Git:** lịch sử 3 commit, trạng thái, diff của phần chưa commit.
- **Chạy thực tế:**
  - Test Node, validator, build vào thư mục tạm.
  - Thử `vite preview`.
  - Kiểm thử E2E trên Chrome headless.
  - Đo lượng dữ liệu PDF tải về.
  - Script thống kê nội dung và kiểm tra khả năng nhập đáp án.

### 1.2 Các lệnh đã chạy và kết quả

| # | Lệnh / thao tác | Kết quả |
|---|---|---|
| 1 | `node --test scripts/tests/*.test.mjs` | ✅ **107 pass / 0 fail**, khoảng 5,1 s (Node v24.15.0, npm 11.12.1) |
| 2 | `npm run validate:lessons` | ✅ `Bài đã xác minh: 75 \| Câu hỏi: 825 \| Phép tính đã tự kiểm tra: 3351`. Ngoại lệ đã duyệt: `[bai-14] “9 + 5 bằng 13”`. Kết luận: `✓ Không có lỗi.` |
| 3 | `vite build --outDir <thư mục tạm>`, tương đương `npm run build` | ✅ Xong trong 1,47 s, 109 module. Có cảnh báo chunk lớn hơn 500 kB. Hash file đầu ra **trùng** với `dist/` hiện có (build lúc 05/12/2026 12:45). Nghĩa là `dist/` đang phản ánh đúng working tree hiện tại, kể cả phần chưa commit. |
| 4 | `vite preview` rồi dùng `curl` thử | ✅ Phát hiện lỗi `base`, xem BUG-03 |
| 5 | Script thống kê nội dung (chỉ đọc, đặt ngoài repo) | ✅ Số liệu ở mục E |
| 6 | Script kiểm tra mọi câu có nhập được đáp án qua giao diện không | ✅ 825 câu trong bài và 84.240 câu tự sinh: **không có câu nào lỗi** |
| 7 | E2E: Chrome headless điều khiển qua CDP, server tự viết giả lập GitHub Pages | ✅ 18 kịch bản đạt (bảng ở G.5) |
| 8 | Đo lượng PDF tải về khi mở 1 trang SGK | ✅ Khoảng 19,97 MB, xem G.6 |

Tôi **không** chạy `npm run build` trực tiếp vì lệnh đó ghi đè `dist/`. Thay vào đó tôi build vào thư mục tạm của phiên làm việc, nằm ngoài repo.

### 1.3 Những việc không làm hoặc không kiểm được

- Không truy cập mạng. Vì vậy chưa kiểm tra website live, các lần chạy GitHub Actions hay `npm audit`.
- Không thử trên thiết bị thật, Safari/iOS hay Firefox. Không thử với trình đọc màn hình.
- Không thẩm định sư phạm từng câu hỏi. Audit chỉ kiểm tra cấu trúc, chạy validator và thống kê.
- Trong E2E, request tới Google Fonts bị chặn để không gọi dịch vụ bên thứ ba. Ảnh chụp màn hình vì thế có thể dùng font dự phòng.

---

<a id="sec-a"></a>
## A. Tổng quan dự án

### A.1 Thông tin chung

- **Tên:** MathKids. Trong `package.json`: `"name": "mathkids"`, `"version": "0.1.0"`, `"private": true`.
- **Mục đích:** website học Toán **lớp 2**, bám sát SGK *Toán 2 – Kết nối tri thức với cuộc sống* (NXB Giáo dục Việt Nam, CT GDPT 2018). Giao diện và nội dung hoàn toàn bằng tiếng Việt.
- **Người dùng:** học sinh lớp 2, khoảng 7–8 tuổi. Ứng dụng **không có** vai trò giáo viên hay phụ huynh. 📖

### A.2 Website hoạt động thế nào

📖 ✅

1. Website là ứng dụng tĩnh trên GitHub Pages: `https://trung-son.github.io/MathKids/`. Địa chỉ này lấy từ cấu hình, trạng thái live ❓. Nội dung cả 75 bài được đóng gói sẵn trong bundle JS.
2. Không cần đăng nhập. Mọi người dùng là "khách", tiến độ lưu trong LocalStorage của trình duyệt đang dùng.
3. Luồng chính: Trang chủ → "Bắt đầu học / Học tiếp" → trang bài học, học từng phần trong 8 phần → hoàn thành bài → "Học bài tiếp".
4. Các khu phụ:
   - **Bài tập:** lượt luyện tập tự sinh 5, 10 hoặc 15 câu.
   - **Kiểm tra:** đề tự sinh, có đồng hồ đếm giờ.
   - **Trò chơi:** chỉ có trang giới thiệu.
   - **SGK:** đọc PDF gốc bằng pdf.js.
   - **Hồ sơ** và **Cài đặt**.

### A.3 Mục tiêu ban đầu và tình trạng hiện tại

Mục tiêu lấy từ `README.md` và `CLAUDE.md`. Tình trạng lấy từ mã nguồn.

| Mục tiêu | Tình trạng |
|---|---|
| Chương trình 14 chủ đề / 75 bài đúng mục lục SGK | ✅ Hoàn thành |
| Bài giảng 8 phần cho mọi bài | ✅ Hoàn thành (75/75) |
| Học tuần tự 8 phần, tự hoàn thành bài | ✅ Hoàn thành |
| Luyện tập, Kiểm tra | ✅ Chạy được, nhưng câu hỏi là dữ liệu mẫu tự sinh 🧪 |
| Trò chơi | ⏳ Chưa phát triển, chỉ có giới thiệu |
| Trình xem SGK (cửa sổ nổi và trang riêng) | ✅ Chạy được. Lưu ý lượng dữ liệu tải về |
| Lưu tiến độ (v2) và chuyển đổi dữ liệu cũ (v1) | ✅ Hoàn thành |
| Tài khoản, đồng bộ đám mây (Firebase) | 🟡 Đang chuẩn bị: có hàm thuần và adapter, chưa commit. Chưa có Firebase |

---

<a id="sec-b"></a>
## B. Công nghệ và kiến trúc

### B.1 Bộ công nghệ

Phiên bản đọc từ `node_modules/*/package.json` (✅).

| Thành phần | Công nghệ | Phiên bản | Ghi chú |
|---|---|---|---|
| Giao diện | React, ReactDOM | 19.3.1 | Bọc trong `StrictMode` (`src/main.jsx`) |
| Định tuyến | react-router-dom | 7.18.7 | `BrowserRouter basename={import.meta.env.BASE_URL}` (`src/App.jsx:41`) |
| Build / dev | Vite, @vitejs/plugin-react | 8.4.0 / 6.3.0 | Vite yêu cầu Node `^20.19.0` hoặc `>=22.12.0` |
| Đọc PDF | pdfjs-dist | 6.5.438 | Nạp động, chỉ khi mở SGK (`src/services/pdfService.js`) |
| Style | CSS thuần và design token | — | `src/styles/tokens.css`. Không dùng Tailwind hay thư viện UI |
| Ngôn ngữ | JavaScript ESM và JSX | — | Không có TypeScript, ESLint hay Prettier |
| Test | `node:test` có sẵn của Node | — | Không có script `npm test` |
| **Backend** | **Không có** | — | |
| **Cơ sở dữ liệu** | **Không có**, chỉ LocalStorage | — | |
| **Xác thực** | **Không có** | — | Tìm "firebase", "firestore", "VITE_", `fetch(` trong `src/`: không có kết quả nào là mã thực thi |
| Hosting | GitHub Pages qua GitHub Actions | — | CI dùng Node 22 |
| Tài nguyên bên thứ ba | Google Fonts (Baloo 2, Nunito) | — | `index.html:25-27` |

### B.2 Cấu trúc thư mục thực tế

Số dòng đếm bằng `wc -l` (✅).

```
References/                      2 PDF SGK gốc (19,1 MB và 20,1 MB). Giống từng byte với public/sgk/*.pdf (SHA-1 trùng)
public/
  favicon.svg
  sgk/toan2-tap1.pdf, toan2-tap2.pdf   PDF website dùng (được chép vào dist/ khi build)
scripts/
  validate-lessons.mjs           (1.732 dòng) validator nội dung
  tests/                         9 file test và fixtures.mjs (dữ liệu giả "HS mẫu")
    sync.test.mjs                (426 dòng) CHƯA COMMIT
src/
  main.jsx, App.jsx              App.jsx ĐÃ SỬA, CHƯA COMMIT (tạo guestAdapter)
  context/
    ProgressContext.jsx          (196 dòng) ĐÃ SỬA, CHƯA COMMIT (nhận adapter qua props)
    ThemeContext.jsx
  domain/                        hàm thuần, không phụ thuộc React hay LocalStorage
    progressModel.js  migrate.js  sequence.js  progression.js
    sectionProgress.js  legacyActions.js  merge.js
    sync.js                      (209 dòng) CHƯA COMMIT, website chưa import
  services/  storage.js  lessonSpecs.js  exerciseGenerator.js  pdfService.js
  data/
    curriculum.js  sgk.js  lessonContent.js  questionUpdates.js  navigation.js  achievements.js
    lessons/chu-de-01.js … chu-de-14.js   (tổng khoảng 10.142 dòng nội dung bài)
    sample/  skills.js  tests.js  games.js  exerciseTypes.js   (dữ liệu mẫu 🧪)
  pages/                         15 trang (mỗi trang một file)
  components/
    lesson/                      LessonFigure.jsx (1.323 dòng, 35 loại hình), QuizItem, DiscoveryStepper, ExampleCard, AssumedBadge
    sgk/                         SgkReader, SgkModal, PdfPageViewer
    exercises/QuestionView.jsx   giao diện 7 dạng câu hỏi
    curriculum/ games/ layout/ ui/ illustrations/  ErrorBoundary.jsx
  hooks/                         THƯ MỤC RỖNG
  utils/  random.js  text.js
  styles/  tokens.css (được @import trong global.css)  global  components  layout  pages  exercises  lesson
vite.config.js                   base '/MathKids/' khi build, '/' khi dev. Plugin chép index.html thành 404.html
.github/workflows/deploy.yml     build và triển khai lên GitHub Pages
dist/                            bản build có sẵn (bị gitignore), build lúc 05/12/2026 12:45
```

Repo theo dõi 109 file. Mã JS, JSX, MJS và CSS trong `src/` và `scripts/` có khoảng 23.000 dòng.

### B.3 Sơ đồ kiến trúc

```mermaid
flowchart TB
  IDX["index.html<br/>script đặt theme trước khi React chạy"] --> M["src/main.jsx"]
  IDX -.-> GF(["Google Fonts<br/>bên thứ ba"])

  subgraph Client["Trình duyệt – SPA React 19"]
    direction TB
    M --> APP["src/App.jsx<br/>BrowserRouter basename = BASE_URL<br/>tạo guestAdapter"]
    APP --> TP["ThemeProvider<br/>context/ThemeContext.jsx"]
    TP --> PP["ProgressProvider adapter = guestAdapter<br/>context/ProgressContext.jsx"]
    PP --> EB["ErrorBoundary + Routes"]
    EB --> AL["AppLayout<br/>sidebar, topbar, bottom-nav"]
    AL --> PG["pages/*.jsx<br/>14 route + trang 404"]
    PG --> CP["components/*<br/>lesson, sgk, exercises, ui"]
  end

  subgraph Static["Dữ liệu tĩnh trong bundle"]
    CUR["data/curriculum.js<br/>14 chủ đề, 75 bài, số trang"]
    LC["data/lessonContent.js<br/>+ lessons/chu-de-01..14.js"]
    QU["data/questionUpdates.js"]
    SMP["data/sample/* mẫu 🧪<br/>skills, tests, games"]
    SG["data/sgk.js"]
  end

  subgraph Logic["domain/ – hàm thuần"]
    DOM["progressModel, migrate, sequence,<br/>progression, sectionProgress, legacyActions"]
    MRG["merge.js<br/>có test, web chưa dùng"]
    SYN["sync.js<br/>chưa commit, web chưa dùng"]
  end

  subgraph Svc["services/"]
    ST["storage.js – LocalAdapter"]
    SPEC["lessonSpecs.js"]
    GEN["exerciseGenerator.js"]
    PDFS["pdfService.js – pdf.js lazy"]
  end

  LS[("LocalStorage<br/>mathkids:*")]
  PDF[("public/sgk/*.pdf<br/>19–20 MB mỗi tập")]

  APP --> ST
  ST --> DOM
  ST <--> LS
  PP --> DOM
  PP --> SPEC
  SPEC --> LC
  SPEC --> QU
  PG --> CUR
  PG --> LC
  PG --> GEN
  GEN --> SMP
  CP --> PDFS
  CP --> SG
  PDFS --> PDF
  SYN -.-> MRG
  MRG -.-> DOM
```

### B.4 Định tuyến

Nguồn: `src/App.jsx:46-62`, 📖 và ✅ đã quét E2E.

| Đường dẫn (sau `/MathKids/`) | Trang | Ghi chú |
|---|---|---|
| `/` | `HomePage.jsx` | |
| `/kien-thuc` | `KnowledgePage.jsx` | Hỗ trợ `#chu-de-N` |
| `/kien-thuc/:lessonId` | `LessonPage.jsx` | Học 8 phần, có SGK dạng cửa sổ nổi |
| `/bai-tap` | `ExercisesPage.jsx` | |
| `/bai-tap/luyen-tap?bai=&chuDe=&dang=&so=` | `PracticeSessionPage.jsx` | Bọc `Keyed`: đổi URL thì tạo phiên mới |
| `/kiem-tra` | `TestsPage.jsx` | |
| `/kiem-tra/lam-bai?loai=&bai=&chuDe=` | `TestSessionPage.jsx` | Bọc `Keyed` |
| `/kiem-tra/ket-qua/:resultId` | `TestResultPage.jsx` | |
| `/tro-choi`, `/tro-choi/:gameId` | `GamesPage.jsx`, `GameDetailPage.jsx` | |
| `/sgk`, `/sgk/:lessonId?trang=` | `SgkPage.jsx`, `SgkViewerPage.jsx` | |
| `/ho-so`, `/cai-dat` | `ProfilePage.jsx`, `SettingsPage.jsx` | |
| `*` | `NotFoundPage.jsx` | Bài không tồn tại cũng hiện trang này |

Khi mở thẳng một đường dẫn sâu trên GitHub Pages, máy chủ trả về `404.html`. File này là bản sao của `index.html` do plugin trong `vite.config.js` tạo ra.

### B.5 Quản lý state và dữ liệu

📖, và ✅ ở những chỗ ghi rõ.

- **Không dùng thư viện quản lý state.** Dự án chỉ dùng React Context và state cục bộ của component.
- **`ThemeContext`:** lưu theme ở khóa riêng `mathkids:theme`. Nếu người dùng chưa chọn, theme theo hệ điều hành. Đồng bộ giữa các tab qua sự kiện `storage`.
- **`ProgressContext`:**
  - Giữ `box = { progress (v2), loadError, readOnly, status }`.
  - Mỗi lần `progress` đổi, một `useEffect` gọi `adapter.save()` (bỏ qua lần render đầu).
  - Ngay sau khi tải, chạy `reconcileAll` một lần.
  - Nghe sự kiện `storage` trên khóa do adapter cung cấp để đồng bộ giữa các tab.
  - Cung cấp cho giao diện:
    - `state` dạng v1, tạo bằng `toLegacyView` để giao diện cũ không phải đổi.
    - Các giá trị dẫn xuất: `completedCount`, `percent`, `lessonStatus`, `lessonCursor`, `resumeLessonId`, `lessonSections`.
    - Các action: `visitLesson`, `recordLessonAnswer`, `confirmSection`, `markDiscoveryStepSeen`, `markExampleDone`, `markTextbookOpened`, `recordPractice`, `saveTestResult`, `setProfileName`, `setSetting`, `resetAll`.
  - Mọi thay đổi tiến độ đều đi qua hàm thuần trong `domain/`. ID lượt thử và thời điểm được tạo **bên ngoài** hàm cập nhật, để StrictMode gọi hàm cập nhật hai lần vẫn không sinh hai lượt.
- **Thay đổi chưa commit (hợp đồng adapter):**
  - `ProgressProvider` bắt buộc nhận prop `adapter` dạng `{ load(), save(progress) → boolean, newId() → string, storageKey? }`. Thiếu hàm nào thì ném lỗi (`checkAdapter`).
  - Adapter được giữ cố định suốt vòng đời Provider. Muốn đổi nguồn dữ liệu thì phải đổi `key` của Provider.
  - `App.jsx` tạo `guestAdapter` một lần khi tải module (`src/App.jsx:28-31`).
  - Hành vi ngoài giao diện không đổi: bản build từ working tree chạy đủ 18 kịch bản E2E. ✅
- **Phiên Luyện tập và Kiểm tra** chỉ dùng state cục bộ. Kết quả chỉ được ghi vào tiến độ khi làm xong hoặc nộp bài.

---

<a id="sec-c"></a>
## C. Kiểm kê chức năng

Mỗi chức năng được mô tả theo 6 ý: (1) chức năng làm gì, (2) trạng thái, (3) file chịu trách nhiệm, (4) dữ liệu dùng, (5) chạy thật hay chỉ có giao diện, (6) lỗi và hạn chế.

### C.1 Trang chủ (`/`)

1. **Làm gì:**
   - Lời chào theo giờ và tên học sinh.
   - Nút "Bắt đầu học / Học tiếp" (theo `resumeLessonId`) và nút "Luyện tập".
   - Thẻ tiến độ: vòng phần trăm, số bài đã học, tỉ lệ trả lời đúng, số bài kiểm tra.
   - "Bài học gần đây" (tối đa 4 bài) và 14 thẻ chủ đề.
   - "Bài tập được đề xuất" (3 bài, có nhãn 🧪), 3 trò chơi nổi bật, 6 huy hiệu.
2. **Trạng thái:** Hoàn thành.
3. **File:** `src/pages/HomePage.jsx`, `components/curriculum/TopicCard.jsx`, `LessonItem.jsx`, `components/games/GameCard.jsx`, `components/ui/ProgressRing.jsx`, `components/illustrations/*`, `data/achievements.js`.
4. **Dữ liệu:** `curriculum.js`, `sample/games.js`, `achievements.js`, tiến độ.
5. **Chạy thật:** ✅ Đã kiểm qua E2E A và B. Sau khi học xong Bài 1, thanh bên hiện "1/75 bài đã học".
6. **Hạn chế:**
   - Chỉ số "trả lời đúng" và huy hiệu "Thiện xạ" chỉ đếm câu ở khu **Luyện tập**. Câu làm trong bài học và trong kiểm tra không được tính (`HomePage.jsx:36`, `achievements.js:6`). 📖
   - Thẻ đề xuất ghi "Luyện 10 câu", nhưng 6 bài chỉ sinh được 4–7 câu (BUG-05). ✅

### C.2 Kiến thức: danh sách chủ đề và bài học (`/kien-thuc`)

1. **Làm gì:**
   - Hiện 14 chủ đề, mỗi chủ đề thu gọn hoặc mở ra được, tổng 75 bài.
   - Tìm kiếm không cần gõ dấu (`utils/text.js`).
   - Lọc theo Tất cả / Chưa học / Đã học. Mỗi chủ đề có thanh tiến độ.
   - Địa chỉ `#chu-de-N` tự mở và cuộn tới chủ đề đó.
   - Mỗi bài hiện nhãn "✓ Đã hoàn thành" hoặc "▶ Đang học · phần N/8".
2. **Trạng thái:** Hoàn thành.
3. **File:** `src/pages/KnowledgePage.jsx`, `components/curriculum/LessonItem.jsx`.
4. **Dữ liệu:** `curriculum.js`, `lessonContent.js` (để đếm số bài có bài giảng), tiến độ.
5. **Chạy thật:** ✅ Sau khi chuyển đổi dữ liệu v1 mẫu, trang hiện đúng 5 bài "Đã hoàn thành" (E2E I).
6. **Hạn chế:** bộ lọc "Chưa học" nghĩa là "chưa hoàn thành", nên gồm cả bài đang học dở. 📖

### C.3 Nội dung từng bài học (`/kien-thuc/:lessonId`)

1. **Làm gì:**
   - Mỗi lúc chỉ hiện một phần trong 8 phần. Có nút "← Quay lại" và "Tiếp tục →". Ở phần cuối, nút đổi thành "✓ Hoàn thành bài".
   - Thanh tiến độ "Bước N/8 · … %" và nhãn trạng thái bài.
   - **Câu hỏi tương tác** (`QuizItem`): nút Kiểm tra và Làm lại, gợi ý, giải thích, nhãn "Lần trước làm đúng".
   - **Khám phá** (`DiscoveryStepper`): một ý chỉ được tính là đã xem khi thật sự hiện trên màn hình (dùng IntersectionObserver).
   - **Ví dụ** (`ExampleCard`): mở lời giải từng bước.
   - 35 loại hình minh họa vẽ bằng SVG hoặc HTML (`LessonFigure`).
   - Thông báo "🆕 Có N câu hỏi mới chưa làm" cho bài đã hoàn thành.
   - Thẻ "Em đã hoàn thành bài học!" kèm nút "Học bài tiếp", và nút chuyển bài trước / bài sau.
2. **Trạng thái:** Hoàn thành.
3. **File:** `src/pages/LessonPage.jsx`, `components/lesson/*`, `components/exercises/QuestionView.jsx`, `domain/sequence.js`, `domain/progression.js`, `domain/sectionProgress.js` (chỉ dùng `lessonSectionView`), `context/ProgressContext.jsx`.
4. **Dữ liệu:** `data/lessons/chu-de-XX.js` (qua `lessonContent.js`), `questionUpdates.js`, tiến độ v2.
5. **Chạy thật:** ✅
   - **E2E C:** học trọn Bài 1. Nút "Tiếp tục" bị khóa đúng ở Khởi động, Khám phá và Ví dụ. Bài tự hoàn thành với `completedAt`, `source: 'v2'`, đủ 8 `sections`, 11 câu đã thử.
   - **E2E D:** phím Enter hoạt động như nút Kiểm tra.
   - **E2E O:** thông báo câu hỏi mới hiện đúng.
6. **Hạn chế:**
   - Nút "Tiếp tục →" và "✓ Hoàn thành bài" chỉ đạt tương phản **2,06:1** (BUG-01). ✅
   - Nhánh `PendingLesson` cho bài chưa xác minh không còn được dùng vì cả 75/75 bài đã xác minh. 📖
   - Dòng chú thích dưới mọi bài ghi "ví dụ và bài tập là bài mới, không chép từ SGK" (`LessonPage.jsx:328`). Nhưng có khoảng 20 chỗ (bình luận code hoặc lời giải thích) dẫn nguồn từ một bài tập cụ thể trong SGK, chủ yếu ở các câu bổ sung trong các đợt chuẩn hóa. Hai điều này không khớp nhau hoàn toàn. 📖

### C.4 SGK dạng cửa sổ nổi trong bài

1. **Làm gì:**
   - Mọi chỗ mở SGK trong bài đều mở cùng một `SgkModal` (render qua portal): nút "📖 Xem SGK" ở đầu bài, liên kết trong Khám phá, và phần 8.
   - Mở đúng sách và đúng trang. Có nút chuyển trang, ô nhập số trang và zoom.
   - Đóng bằng nút ×, phím Esc hoặc bấm ra nền. Khi mở thì khóa cuộn trang nền, khi đóng thì trả focus về nút đã mở.
   - URL không đổi. Liên kết vẫn giữ `href` tới `/MathKids/sgk/...`.
   - Ctrl+bấm hoặc bấm chuột giữa thì để trình duyệt tự xử lý (`LessonPage.jsx:358-363`).
2. **Trạng thái:** Hoàn thành.
3. **File:** `components/sgk/SgkModal.jsx`, `SgkReader.jsx`, `PdfPageViewer.jsx`, `services/pdfService.js`, `data/sgk.js`.
4. **Dữ liệu:** `public/sgk/*.pdf` và khóa `mathkids:sgk-zoom`.
5. **Chạy thật:** ✅ E2E E. Bài 12 mở ở trang 47, URL giữ nguyên, trang nền bị khóa cuộn, chuyển được sang trang 48, đóng được bằng cả 3 cách, sau khi đóng trang cuộn lại bình thường. Thời gian vẽ trang đầu khoảng 1,2 s trên máy local.
6. **Hạn chế:**
   - Lần mở đầu tải khoảng **20 MB** (BUG-02). ✅
   - Cửa sổ chưa giữ focus bên trong (focus trap). 📖
   - Hành vi Ctrl+bấm mới chỉ xác minh bằng đọc mã. 📖

### C.5 Trang SGK độc lập (`/sgk`, `/sgk/:lessonId?trang=`)

1. **Làm gì:**
   - `/sgk` là danh sách bài để chọn, có tìm kiếm.
   - Trình xem có các nút trang của bài và nút "↩ Về đầu bài".
   - Nút toàn màn hình, có phương án dự phòng khi trình duyệt không hỗ trợ.
   - Phím tắt ← → để chuyển trang, + − để zoom. Zoom từ 50% đến 200%, được nhớ lại.
   - Ô nhập số trang có kiểm tra phạm vi. Có nút sang bài trước / bài sau.
2. **Trạng thái:** Hoàn thành.
3. **File:** `src/pages/SgkPage.jsx`, `src/pages/SgkViewerPage.jsx`, `components/sgk/*`.
4. **Dữ liệu:** giống C.4.
5. **Chạy thật:** ✅ E2E F. `?trang=7` mở đúng trang 7. Bấm trang 8 thì URL đổi thành `trang=8`. Nhập 999 thì báo "Hãy nhập số từ 1 đến 141."
6. **Hạn chế:**
   - Dung lượng tải về giống BUG-02.
   - Chế độ toàn màn hình thật chưa thử được, vì Chrome headless không hỗ trợ. ⚠️

### C.6 Bài tập và Luyện tập (`/bai-tap`, `/bai-tap/luyen-tap`)

1. **Làm gì:**
   - Chọn chủ đề, rồi bài, số câu (5, 10 hoặc 15) và dạng bài (7 dạng; dạng không có trong phạm vi đã chọn bị tắt).
   - Từng câu: bấm Kiểm tra, xem phản hồi, sang câu tiếp.
   - Màn hình kết quả có sao và phần xem lại. Khi xong, ghi một bản `practiceSessions`.
2. **Trạng thái:** Hoàn thành, nhưng câu hỏi là **dữ liệu mẫu 🧪**.
3. **File:** `src/pages/ExercisesPage.jsx`, `PracticeSessionPage.jsx`, `services/exerciseGenerator.js`, `data/sample/skills.js` (37 kỹ năng), `exerciseTypes.js`, `utils/random.js`.
4. **Dữ liệu:** câu hỏi sinh tự động từ seed. Đây **không phải** 825 câu trong bài học.
5. **Chạy thật:** ✅ E2E G. Lượt 5 câu của Bài 1 ghi đúng 1 phiên gồm 5 mục.
6. **Hạn chế:**
   - Câu hỏi chưa được giáo viên duyệt.
   - Bài 25, 27, 29, 46, 47 và 66 chỉ sinh được 4–7 câu, dù yêu cầu 10 (BUG-05).
   - Số câu tối đa 20, giới hạn qua URL.
   - Nút "Kiểm tra" chỉ đạt tương phản 2,06:1.
   - Không hỗ trợ phím Enter.
   - Thoát giữa chừng thì không lưu gì. Đây là hành vi có chủ ý.

### C.7 Kiểm tra (`/kiem-tra`, `/kiem-tra/lam-bai`, `/kiem-tra/ket-qua/:id`)

1. **Làm gì:**
   - 7 loại đề:

     | Loại đề | Số câu | Thời gian |
     |---|---|---|
     | Theo bài | 8 | 10 phút |
     | Theo chủ đề | 12 | 15 phút |
     | Giữa học kì 1 (chủ đề 1–3) | 15 | 25 phút |
     | Cuối học kì 1 (chủ đề 1–7) | 20 | 35 phút |
     | Giữa học kì 2 (chủ đề 8–11) | 15 | 25 phút |
     | Cuối học kì 2 (chủ đề 8–14) | 20 | 35 phút |
     | Tổng hợp | 20 | 35 phút |

   - Có trang giới thiệu đề. Khi làm bài: đồng hồ đếm ngược, chuyển câu tự do, hộp xác nhận nộp bài.
   - Tự nộp khi hết giờ. Cảnh báo `beforeunload` khi tải lại hoặc đóng tab.
   - Trang kết quả chấm thang 10, có chi tiết từng câu, nút "Làm đề mới" và "Ôn lại phần làm sai". Có lịch sử các lần làm.
2. **Trạng thái:** Hoàn thành, nhưng đề là **mẫu 🧪**.
3. **File:** `src/pages/TestsPage.jsx`, `TestSessionPage.jsx`, `TestResultPage.jsx`, `data/sample/tests.js`.
4. **Dữ liệu:** câu tự sinh. Kết quả lưu trong `progress.tests`, tối đa 30 bản (`legacyActions.js:10`).
5. **Chạy thật:** ✅ E2E H: bắt đầu, nộp, mở trang kết quả, thấy trong lịch sử. Riêng việc tự nộp khi hết giờ mới xác minh bằng đọc mã (📖), chưa chạy hết thời gian thật.
6. **Hạn chế:**
   - Phạm vi các đề học kì chỉ là ước lượng.
   - Chỉ giữ 30 kết quả. Kết quả cũ hơn bị bỏ mà không báo.
   - Nếu bấm sang mục khác trong app khi đang làm bài, không có cảnh báo và bài làm bị mất (không có `useBlocker`). 📖
   - Hộp xác nhận nộp bài không đóng được bằng Esc và không giữ focus bên trong. 📖
   - Đề "theo bài" của 6 bài nói ở C.6 chỉ có 4–7 câu thay vì 8. ✅

### C.8 Trò chơi (`/tro-choi`, `/tro-choi/:gameId`)

1. **Làm gì:** danh sách 8 trò, lọc được theo chủ đề. Trang chi tiết có nhãn "🛠️ Đang phát triển" và nút luyện tập chủ đề liên quan.
2. **Trạng thái:** **Chưa triển khai.** Mọi trò trong `data/sample/games.js` đều có `status: 'planned'`.
3. **File:** `src/pages/GamesPage.jsx`, `GameDetailPage.jsx`, `components/games/GameCard.jsx`, `data/sample/games.js`.
4. **Dữ liệu:** `games.js`.
5. **Chạy thật:** **chỉ có giao diện.** Đã kiểm hiển thị qua E2E B. ✅
6. **Hạn chế:** chưa có trò nào chơi được.

### C.9 Hồ sơ người học (`/ho-so`)

1. **Làm gì:** vòng tiến độ, số lượt luyện tập, tỉ lệ trả lời đúng, điểm kiểm tra trung bình, tiến độ từng chủ đề, 6 bài hoàn thành gần nhất và huy hiệu.
2. **Trạng thái:** Hoàn thành, còn **một lỗi chữ**.
3. **File:** `src/pages/ProfilePage.jsx`, `data/achievements.js`.
4. **Dữ liệu:** tiến độ, đọc qua dạng v1 (`state`).
5. **Chạy thật:** ✅ Đã kiểm qua E2E B.
6. **Lỗi:**
   - Khi chưa hoàn thành bài nào, trang ghi "Đánh dấu “Đã học” ở trang bài học để ghi lại tiến độ." (`ProfilePage.jsx:77`). Nút "Đánh dấu đã học" đã bị gỡ (BUG-04). 📖
   - Thống kê tỉ lệ đúng chỉ dựa trên khu Luyện tập.

### C.10 Cài đặt (`/cai-dat`)

1. **Làm gì:**
   - Đặt tên hiển thị (tối đa 30 ký tự, chỉ lưu trên máy).
   - Bật/tắt giao diện tối, chữ to, giảm chuyển động.
   - Xóa toàn bộ tiến độ, có bước xác nhận.
2. **Trạng thái:** Hoàn thành.
3. **File:** `src/pages/SettingsPage.jsx`, `context/ThemeContext.jsx`, `context/ProgressContext.jsx`, `domain/legacyActions.js`.
4. **Dữ liệu:** `mathkids:theme`, phần `settings` và `profile` trong tiến độ v2.
5. **Chạy thật:** ✅
   - **E2E J:** các công tắc đổi đúng trạng thái. Xóa tiến độ đưa v2 về rỗng nhưng **giữ nguyên v1 và bản sao lưu**. Tải lại trang không chạy chuyển đổi lần nữa.
   - **E2E K:** thay đổi cài đặt ở tab này được đồng bộ sang tab khác.
6. **Hạn chế:**
   - "Xóa" cũng xóa luôn tên và cài đặt. Đây là hành vi có chủ ý.
   - Không có chức năng xuất hoặc nhập dữ liệu để sao lưu thủ công. 📖

### C.11 Lưu tiến độ

Chi tiết ở [mục D](#sec-d).

- **Trạng thái:** Hoàn thành ✅.
- **Đã kiểm qua E2E:**
  - **A:** lần đầu mở trang chỉ tạo `v2:guest` và `device-id`.
  - **I:** chuyển đổi v1 sang v2.
  - **J:** xóa tiến độ.
  - **K:** đồng bộ giữa hai tab, mỗi tab ghi đúng 1 lần, không ghi qua lại vô hạn.
  - **L:** khi LocalStorage bị chặn, app vẫn chạy và hiện cảnh báo.
- **Hạn chế:** tiến độ chỉ nằm trên một trình duyệt. Xóa dữ liệu trình duyệt là mất. Không đồng bộ được giữa các thiết bị.

### C.12 Đăng ký và đăng nhập

- **Trạng thái:** **Chưa triển khai.** Không có route, giao diện, cấu hình hay SDK Firebase nào. ✅ (tìm bằng grep)
- **Phần chuẩn bị đã có:**
  - `domain/merge.js`: gộp tiến độ có tính giao hoán, kết hợp và lũy đẳng. Hàm `mergeGuestIntoAccount(…, { confirmed: true })` chỉ gộp khi người dùng đã xác nhận. Đã commit, có test, website chưa dùng.
  - `domain/sync.js` (**chưa commit**):
    - `planSync(local, remote, opts)`: lập kế hoạch đồng bộ. Gặp bản hỏng hoặc phiên bản mới hơn thì trả về `blocked`. Không tạo tài liệu rỗng trên cloud.
    - `hasMeaningfulData`, `guestSummary`: dùng cho hộp thoại hỏi có gộp dữ liệu khách không.
    - `estimateSize`: ước lượng dung lượng so với giới hạn 1 MiB mỗi tài liệu Firestore.
    - Có 18 test đều đạt ✅.
  - Adapter truyền qua props cho `ProgressProvider` (**chưa commit**), xem B.5.

### C.13 Chức năng khác

- **Giao diện sáng/tối:**
  - Script trong `index.html` đặt theme trước khi React chạy, để không bị nháy nền sáng.
  - Nếu người dùng chưa chọn, theme theo hệ điều hành.
  - ✅ E2E B: cả 17 route đều nhận đúng `data-theme` ở cả hai giao diện.
- **Phím Enter = "Kiểm tra"** (chỉ trong trang bài học), ✅ E2E D:
  - Bài 52, câu `b52-w1` dạng `fill`: nhập đúng rồi bấm Enter thì hiện "Đúng rồi! Giỏi quá! 🎉".
  - Bấm Enter thêm nhiều lần vẫn chỉ ghi **1** lượt thử.
  - Bấm Làm lại rồi nhập sai thì có 2 lượt.
- **ErrorBoundary hai lớp:** một lớp quanh toàn bộ Routes, một lớp quanh nội dung trang (đặt `key` theo pathname). Không route nào bị crash trong E2E. ✅
- **Trang 404** cho đường dẫn hoặc bài không tồn tại. ✅
- **Cảnh báo LocalStorage bị chặn:** "Trình duyệt đang chặn bộ nhớ…". ✅ E2E L
- **Huy hiệu:** 6 huy hiệu, tính từ tiến độ (`data/achievements.js`). 📖

---

<a id="sec-d"></a>
## D. Hệ thống dữ liệu

### D.1 Nguồn dữ liệu

| Nguồn | Vai trò | Mức chính thức |
|---|---|---|
| `src/data/curriculum.js` | 14 chủ đề, 75 bài, trang in bắt đầu và kết thúc, tập 1 hay 2 | "CHÍNH THỨC": đối chiếu mục lục SGK theo ghi chú trong file |
| `src/data/sgk.js` | File PDF, `pageOffset = 1` (trang PDF = trang in + 1), `totalPdfPages = 142` | Chính thức theo ghi chú trong file |
| `src/data/lessons/chu-de-01..14.js` qua `lessonContent.js` | Nội dung 8 phần của 75 bài, 825 câu | `verified: true`, kèm `verifiedNote` từng bài |
| `src/data/questionUpdates.js` | 17 ID câu bổ sung trong 3 đợt (29/11/2026), giúp dữ liệu tiến độ cũ vẫn dùng được | Siêu dữ liệu |
| `src/data/sample/*` | Bộ sinh câu hỏi (37 kỹ năng), cấu hình 7 loại đề, 8 trò chơi | **Dữ liệu mẫu 🧪** |
| `src/data/achievements.js`, `navigation.js` | Huy hiệu, menu | Dữ liệu của giao diện |
| `public/sgk/*.pdf` | PDF SGK gốc | Toàn văn SGK (xem I.4) |

### D.2 Cấu trúc dữ liệu chương trình, bài học và câu hỏi

📖, và ✅ cho phần số liệu.

```js
// Chủ đề (TOPICS)
{ id: 'chu-de-1', number: 1, title, icon, color, book: 1, lessonIds: ['bai-1', …] }
// Bài (LESSONS)
{ id: 'bai-1', number: 1, title, topicId, topicNumber, book, page, endPage }
// Nội dung bài (LESSON_CONTENT['bai-N'])
{
  verified: true, verifiedNote: 'Đã đối chiếu SGK trang …',
  objectives:  [string],                                     // 1. Mục tiêu (3–5 ý)
  warmUp:      { text, figure?, question },                  // 2. Khởi động (cả 75 bài đều có 1 câu)
  discovery:   [{ title, text: [string], figure?, sgkPage, assumed? }],   // 3. Khám phá (mỗi bài 5 ý)
  theory:      [string | { title, text }],                   // 4. Ghi nhớ (3–6 ý)
  examples:    [{ title, problem, figure?, steps: [string], answer, assumed? }], // 5. Ví dụ (4–5)
  practice:    [Question × 8],                               // 6. Thực hành
  application: [Question × 2],                               // 7. Vận dụng
  textbook:    { pages: [số trang in], focus: [{ page, label }] }  // 8. Sách giáo khoa
}
// Câu hỏi
{ id: 'b1-p1', type: 'mcq'|'fill'|'word'|'column'|'operator'|'order'|'match',
  prompt, answer, options?, tokens? (có đúng 1 '__BLANK__'), unit?, items?/rightOptions? (match),
  numbers?/direction? (order), a/op/b (column), hint?, explain?, figure?, assumed?,
  check? }   // `check` CHỈ validator dùng (198 chỗ), lúc chạy website không dùng
```

**Chấm điểm** (`services/exerciseGenerator.js:80-90`):

- Bỏ khoảng trắng và dấu chấm, chuyển về chữ thường, rồi so sánh với đáp án.
- Dạng `match` so từng cặp. Dạng `order` so từng vị trí.
- Ô nhập số chỉ nhận chữ số và khoảng trắng, tối đa 7 ký tự (`QuestionView.jsx:12`).
- Đã kiểm: mọi đáp án đều nhập được qua giao diện. ✅

### D.3 Tiến độ v2

Nguồn: `src/domain/progressModel.js:5-28`.

```js
{
  schemaVersion: 2, migratedFrom: 'v1' | null, migratedAt,
  profile:  { nickname (≤30), updatedAt },
  settings: { largeText, reduceMotion, updatedAt },
  recentLessons: [{ lessonId, at }],            // tối đa 8
  lessons: { [lessonId]: {
    seen: { [sectionKey]: at },                 // dấu "đã xem" từ v1, chỉ để hiển thị
    sections: { [sectionKey]: { doneAt } },     // hoàn thành phần; ghi 1 lần, không xóa
    discoverySeen: [i], examplesDone: [i], textbookOpenedAt,
    answers: { [qid]: { attempts: { [attemptId]: { correct, at, source? } } } },  // giữ MỌI lượt thử
    completedAt, source: 'v2'|'v1-marked'|'v1-proven'|null,
    access: 'v1-legacy'|null,                   // còn trong dữ liệu nhưng không còn tác dụng
    markedAt, updatedAt } },
  practiceSessions: [{ id, kind: 'session', at, items }] | [{ kind: 'v1-aggregate', … }],
  tests: [ … tối đa 30, mới nhất trước … ],
  orphans: { lessons, answers, seen } | null   // dữ liệu v1 không còn khớp nội dung: giữ lại, không xóa
}
```

### D.4 LocalStorage đang lưu gì

✅ Sau lần mở trang đầu tiên trên trình duyệt mới, chỉ có `mathkids:device-id` và `mathkids:progress:v2:guest` (E2E A).

| Khóa | Nội dung | Ai ghi | Nguồn |
|---|---|---|---|
| `mathkids:progress:v1` | Tiến độ cũ (v1) | **Không ai ghi.** Chỉ đọc | `services/storage.js:21` |
| `mathkids:progress:v1:backup` | Bản chép nguyên văn v1 | `load()`, ghi 1 lần rồi đọc lại để so khớp | `storage.js:96-103` |
| `mathkids:progress:v2:guest` | Tiến độ v2 (`STORAGE_KEY`) | `load()` khi chuyển đổi, `save()` sau mỗi thay đổi | `storage.js:23, 104-120` |
| `mathkids:progress:v2:guest:corrupt:<t>` | Bản v2 hỏng được giữ lại | `load()` | `storage.js:72-85` |
| `mathkids:device-id` | Mã UUID ngẫu nhiên, không chứa thông tin cá nhân | `deviceId()` | `storage.js:47-54` |
| `mathkids:theme` | `'light'` hoặc `'dark'` | `ThemeContext.setTheme` (`index.html` đọc trước khi React chạy) | `ThemeContext.jsx:11` |
| `mathkids:sgk-zoom` | Mức zoom PDF, từ 50 đến 200 | `SgkReader` | `SgkReader.jsx:16` |

### D.5 Luồng đọc, ghi và cập nhật

```mermaid
sequenceDiagram
  participant UI as Trang và component
  participant Ctx as ProgressContext
  participant Dom as domain hàm thuần
  participant Ad as LocalAdapter storage.js
  participant LS as LocalStorage
  Note over Ctx,LS: Khởi tạo, lần render đầu
  Ctx->>Ad: load()
  Ad->>LS: đọc v1, v1 backup, v2 guest
  alt Đã có v2 hợp lệ
    Ad-->>Ctx: progress, status already-v2
  else Chỉ có v1
    Ad->>Dom: planMigration()
    Ad->>LS: ghi v1 backup rồi đọc lại so khớp
    Ad->>LS: ghi v2 guest
    Ad-->>Ctx: progress, status migrated
  else Chưa có gì
    Ad->>LS: ghi v2 guest rỗng
  end
  Ctx->>Dom: reconcileAll()
  Note over UI,LS: Khi học
  UI->>Ctx: recordLessonAnswer, confirmSection, markExampleDone...
  Ctx->>Dom: sequence.* rồi reconcileAll
  Dom-->>Ctx: bản tiến độ mới (hoặc bản cũ nếu không đổi)
  Ctx->>Ad: save(progress) trong useEffect
  Ad->>LS: ghi v2 guest
  LS-->>Ctx: sự kiện storage từ tab khác thì load() lại
```

**Luật học 8 phần** (`src/domain/sequence.js:1-20`):

- Phần đầu luôn mở. Mỗi phần sau chỉ mở khi phần trước đã xong.
- Bài đã hoàn thành thì mở mọi phần.
- `doneAt` và `completedAt` không bao giờ bị xóa.

```mermaid
flowchart LR
  S1["1 Mục tiêu<br/>bấm Tiếp tục"] --> S2["2 Khởi động<br/>câu khởi động có ít nhất 1 lượt thử"]
  S2 --> S3["3 Khám phá<br/>xem đủ 5 ý rồi Tiếp tục"]
  S3 --> S4["4 Ghi nhớ<br/>Em đã hiểu, tiếp tục"]
  S4 --> S5["5 Ví dụ<br/>mở hết lời giải"]
  S5 --> S6["6 Thực hành<br/>8 câu đều đã thử, sai vẫn tính"]
  S6 --> S7["7 Vận dụng<br/>2 câu đều đã thử"]
  S7 --> S8["8 Sách giáo khoa<br/>bấm Hoàn thành bài, không bắt buộc mở PDF"]
  S8 --> DONE(["completedAt, source v2"])
```

### D.6 Chuyển đổi v1 sang v2

Nguồn: `src/domain/migrate.js`. ✅ có unit test và E2E I.

- **Cách phân loại từng bài:**
  - **A:** v1 đã đánh dấu hoàn thành → giữ hoàn thành, `source = 'v1-marked'`, giữ nguyên thời điểm cũ.
  - **B:** v1 chưa đánh dấu, nhưng đã xem đủ 8 phần và trả lời đủ mọi câu có từ trước → hoàn thành, `source = 'v1-proven'`.
  - **C:** có dấu vết hoạt động nhưng chưa đủ điều kiện A hay B → chưa hoàn thành.
  - **D:** không có dấu vết nào.
- **Dữ liệu không còn khớp nội dung** được chuyển vào `orphans`. Câu trả lời v1 trở thành lượt thử có ID `v1:<deviceId>`.
- **Kết quả E2E** với dữ liệu giả `sampleV1` lấy từ `scripts/tests/fixtures.mjs`:
  - v1 giữ nguyên văn, bản sao lưu trùng từng ký tự.
  - Hoàn thành 5 bài: 1, 2 và 40 thuộc loại A; 3 và 9 thuộc loại B.
  - `bai-99` được đưa vào orphans.
  - Tải lại trang không chuyển đổi lần nữa (`migratedAt` không đổi).

### D.7 Firebase và đồng bộ nhiều thiết bị

- **Firebase:** **không có.** Không có SDK trong `package.json`, không có file cấu hình, không có `.env` (✅). Vì vậy không có gì để kiểm tra về Authentication, Firestore hay luồng dữ liệu cloud.
- **Đồng bộ nhiều thiết bị:** **chưa có.** Hiện chỉ đồng bộ giữa các tab của **cùng một trình duyệt** (✅ E2E K).
- **Phần chuẩn bị** (xem C.12): `planSync` mô phỏng đồng bộ 3 thiết bị theo 200 thứ tự ngẫu nhiên và luôn hội tụ về cùng một kết quả (test SY7 ✅).
- **Ước lượng dung lượng** (test SY17 ✅, đây là **ước lượng**): với 75 bài đã xong, mỗi câu 10 lượt thử, 30 bài kiểm tra 20 câu và 300 lượt luyện tập, tài liệu cần khoảng **698 KiB, tức 68,1% giới hạn 1 MiB** của một tài liệu Firestore (JSON khoảng 937 KiB).
  - Mô hình hiện giữ **mọi** lượt thử, nên dung lượng tăng mãi theo số lần làm lại.
  - Đây là điểm phải chốt trước khi thiết kế cách lưu trên Firestore.

---

<a id="sec-e"></a>
## E. Nội dung giáo dục

### E.1 Tổng số

✅ Đếm bằng script trên dữ liệu thật và đối chiếu với validator.

| Chỉ số | Giá trị |
|---|---|
| Chủ đề | **14** (Tập một: chủ đề 1–7, 36 bài; Tập hai: chủ đề 8–14, 39 bài) |
| Bài học | **75**, cả 75 đều có `verified: true` |
| Câu hỏi tương tác | **825**, mỗi bài 11 câu: 1 Khởi động, 8 Thực hành, 2 Vận dụng |
| Mục tiêu / Khám phá / Ghi nhớ / Ví dụ | 291 / 375 / 295 / 301 mục |
| Câu có hình minh họa | 202 |
| Câu có lời giải thích (`explain`) / có gợi ý (`hint`) | 379 / 16 |
| Nhãn "Tình huống giả định" (`assumed`) | 99 chỗ (trong Khám phá, Ví dụ và câu hỏi) |
| Loại hình minh họa | 35 loại, đều có trình vẽ trong `LessonFigure.jsx` |
| Câu bổ sung sau nghiệm thu | 17 câu trong 3 đợt (`questionUpdates.js`) |

**Phân bố dạng câu hỏi:**

| Dạng | `mcq` | `fill` | `word` | `operator` | `match` | `column` | `order` |
|---|---|---|---|---|---|---|---|
| Số câu | 270 | 237 | 140 | 54 | 50 | 43 | 31 |

### E.2 Tổ chức theo SGK Toán 2 – Kết nối tri thức với cuộc sống

| Chủ đề | Tên | Tập | Số bài | Bài | Trang in | Số câu |
|---|---|---|---|---|---|---|
| 1 | Ôn tập và bổ sung | 1 | 6 | 1–6 | 6–25 | 66 |
| 2 | Phép cộng, phép trừ trong phạm vi 20 | 1 | 8 | 7–14 | 26–56 | 88 |
| 3 | Làm quen với khối lượng, dung tích | 1 | 4 | 15–18 | 57–71 | 44 |
| 4 | Phép cộng, phép trừ (có nhớ) trong phạm vi 100 | 1 | 6 | 19–24 | 72–97 | 66 |
| 5 | Làm quen với hình phẳng | 1 | 4 | 25–28 | 98–111 | 44 |
| 6 | Ngày – giờ, giờ – phút, ngày – tháng | 1 | 4 | 29–32 | 112–123 | 44 |
| 7 | Ôn tập học kì 1 | 1 | 4 | 33–36 | 124–137 | 44 |
| 8 | Phép nhân, phép chia | 2 | 9 | 37–45 | 4–33 | 99 |
| 9 | Làm quen với hình khối | 2 | 2 | 46–47 | 34–39 | 22 |
| 10 | Các số trong phạm vi 1 000 | 2 | 7 | 48–54 | 40–64 | 77 |
| 11 | Độ dài và đơn vị đo độ dài. Tiền Việt Nam | 2 | 4 | 55–58 | 65–78 | 44 |
| 12 | Phép cộng, phép trừ trong phạm vi 1 000 | 2 | 5 | 59–63 | 79–99 | 55 |
| 13 | Làm quen với yếu tố thống kê, xác suất | 2 | 4 | 64–67 | 100–109 | 44 |
| 14 | Ôn tập cuối năm | 2 | 8 | 68–75 | 110–138 | 88 |

**Cách tính số trang:**

- Trang kết thúc của một bài là trang bắt đầu của bài kế tiếp trừ 1. Bài cuối mỗi tập lấy theo `lastPage` (`curriculum.js:177-190`).
- Trên giao diện, bài học **không chia theo tập**. Thông tin tập chỉ dùng để mở đúng file PDF.

### E.3 Cách xác thực nội dung và cơ chế kiểm tra

- **Cờ `verified` và `verifiedNote` trong từng bài.** Ví dụ: "Đã đối chiếu SGK trang 6, 7, 8, 9." Đây là ghi nhận của người hoặc công cụ biên soạn. ❓ Không có bằng chứng trong repo cho thấy giáo viên đã duyệt.
- **Validator** (`scripts/validate-lessons.mjs`, 1.732 dòng). ✅ Chạy không lỗi. Nó kiểm tra:
  - Bài có đủ 8 phần, ID câu hỏi không trùng, trang SGK nằm trong phạm vi bài.
  - Đáp án đúng được hàm `checkAnswer` thật chấm là đúng, và đáp án nằm trong danh sách lựa chọn.
  - Tự tính lại mọi phép tính dạng "a ± b = c", "×", ":" trong văn bản và hình minh họa (3.351 phép).
  - Các quy tắc chuyên biệt qua trường `check` (91 loại, gắn trên 318 câu), ví dụ:
    - cách đọc số (theo SGK tập hai tr.50–52, 61) và đổi đơn vị đo;
    - tiền Việt Nam, đồng hồ, lịch;
    - biểu đồ tranh, khả năng (chắc chắn / có thể / không thể);
    - hình khối, đếm hình, phép tính có nhớ hay không nhớ.
  - Danh sách câu bổ sung không được trùng.
  - Ngoại lệ đã duyệt phải còn được dùng, để tránh ngoại lệ "chết" che mất lỗi khác (`validate-lessons.mjs:370`).
- **Unit test liên quan nội dung:** `model.test.mjs` kiểm tra thứ tự 8 phần khớp giữa `LESSON_SECTIONS` và `SECTION_KEYS`. ✅
- **Kiểm tra khả năng nhập đáp án** (audit này): cả 825 câu đều nhập được đáp án bằng các widget hiện có. ✅

### E.4 Bộ sinh câu hỏi mẫu (Luyện tập và Kiểm tra)

- Có 37 kỹ năng (`data/sample/skills.js`), gắn với **cả 75 bài**. Bộ sinh dùng seed (mulberry32), loại câu trùng bằng chữ ký.
- **Tự kiểm tra (✅):** sinh 28.880 câu (75 bài, mỗi bài 40 seed, mỗi lượt tối đa 10 câu), đáp án đúng của từng câu đều được chấm là đúng. Không có đáp án nào nằm ngoài danh sách lựa chọn.
- **Hạn chế (✅):** bài 25, 27, 29, 46, 47 và 66 chỉ có 4, 4, 7, 6, 6 và 5 câu khác nhau. Mọi seed đều cho cùng kết quả.

### E.5 Phần còn thiếu hoặc chưa xác minh

- ❓ Chưa có bằng chứng giáo viên duyệt nội dung 75 bài. Validator chỉ đảm bảo đúng về toán và cấu trúc, không đánh giá được chất lượng sư phạm.
- Câu hỏi ở khu Luyện tập và Kiểm tra là dữ liệu mẫu 🧪, "CHƯA được giáo viên kiểm duyệt" (`skills.js:1-7`). Phạm vi các đề học kì là ước lượng (`tests.js:1-7`).
- Bảng độ dài hợp lý của đồ vật trong validator ghi rõ "cần giáo viên xác nhận" (`validate-lessons.mjs:44, 299`).
- Có khoảng 20 chỗ dẫn nguồn từ bài tập cụ thể trong SGK, không khớp hoàn toàn với dòng chú thích "không chép từ SGK" (xem C.3).
- ⚠️ Quyền sử dụng PDF SGK chưa xác minh (I.4).

---

<a id="sec-f"></a>
## F. Giao diện và trải nghiệm người dùng

### F.1 Phong cách và màu sắc

- **Phong cách:** thân thiện với trẻ em. Bo góc lớn, nút có viền nổi phía dưới, biểu tượng emoji, linh vật vẽ bằng SVG. Font Baloo 2 cho tiêu đề, Nunito cho nội dung, tải từ Google Fonts.
- **Màu chính** (`src/styles/tokens.css`):

| Token | Sáng | Tối |
|---|---|---|
| `--primary` | `#4f80ff` | `#4f80ff` |
| `--accent` | `#52c99a` | `#52c99a` |
| `--secondary` | `#ffb547` | (giữ tông cam) |
| `--bg` / `--surface` | `#f5f8ff` / `#ffffff` | `#141a29` / `#1e2638` |
| `--text` | `#26334d` | `#e6ebf5` |
| `--ok-strong`, dùng cho nút Kiểm tra trong bài | `#1f6e50` | `#9be6c4` |

- Mỗi chủ đề có một màu riêng trong 7 màu xoay vòng: blue, orange, green, purple, pink, teal, yellow.

### F.2 Responsive

- **Các mốc màn hình:**
  - Dưới 1100px: thanh bên thu gọn còn 88px.
  - Dưới 760px: ẩn thanh bên, hiện thanh điều hướng dưới cùng 6 mục.
  - Ngoài ra có các mốc 600, 520, 480 và 420px cho từng thành phần.
- ✅ **E2E:** 17 route × 2 kích thước (1366×900 và 360×740) × 2 giao diện (sáng, tối). Kết quả: **không trang nào bị tràn ngang**, **không crash**, **không có lỗi console**.
  - Không tính lỗi do chặn Google Fonts có chủ ý, và mã 404 của chính trang khi mở liên kết sâu.
- ⚠️ **Tablet:** chưa chụp ở kích thước tablet riêng. Mốc 1100px trở xuống đã được thiết kế cho trường hợp này.

### F.3 Điều hướng

- Desktop dùng thanh bên trái gồm 6 mục chính, nhóm "Tài khoản" (Hồ sơ, Cài đặt) và khung tiến độ nhỏ. Mobile dùng thanh điều hướng dưới cùng.
- Thanh trên cùng có lời chào, avatar (chữ cái đầu của tên), nút đổi giao diện và nút cài đặt.
- Có breadcrumb trong trang bài học và trang SGK. Có nút sang bài trước / bài sau. Mỗi lần đổi trang, trang tự cuộn lên đầu.

### F.4 Tương tác quan trọng

- Học từng phần, có khóa tuần tự trong bài.
- Câu hỏi: Kiểm tra và Làm lại. Phím Enter dùng được trong bài học.
- Dạng nối: bấm một ô bên trái rồi bấm một ô bên phải. Dạng sắp xếp: bấm số để đưa vào ô.
- Khám phá: xem từng ý. Ví dụ: mở lời giải từng bước.
- SGK dạng cửa sổ nổi, có zoom và phím tắt.
- Đề kiểm tra có đồng hồ đếm ngược và tự nộp bài.
- Hai tùy chọn trợ năng "Chữ to hơn" và "Giảm chuyển động". `prefers-reduced-motion` của hệ điều hành cũng được tôn trọng.

### F.5 Khả năng tiếp cận: tương phản đo thực tế (✅ E2E M)

| Nút | Giao diện sáng | Giao diện tối | Đạt WCAG AA (4,5:1) cho chữ 15–17px? |
|---|---|---|---|
| "Kiểm tra" trong bài, đang bật | 6,17:1 | 10,44:1 | ✅ Đạt |
| "Kiểm tra" trong bài, đang tắt | 11,16:1 | 10,17:1 | ✅ Đạt |
| "↺ Làm lại" trong bài | 4,67:1 | 7,07:1 | ✅ Đạt |
| "Tiếp tục →" và "✓ Hoàn thành bài" (`.btn--accent`) | **2,06:1** | **2,06:1** | ❌ Không đạt |
| "Kiểm tra" ở trang Luyện tập (`.btn--accent`) | **2,06:1** | **2,06:1** | ❌ Không đạt |
| Nút xanh dương thường (`.btn`, ví dụ "Bắt đầu") | **3,58:1** | **3,58:1** | ❌ Không đạt |
| `.btn--secondary` (cam, chữ nâu) | 6,84:1 | 6,84:1 | ✅ Đạt |

CLAUDE.md chỉ cam kết nút "Kiểm tra" và "Làm lại" **trong khung câu hỏi** đạt ≥ 4,5:1, và điều này **đúng**. Các nút dùng chung khác thì không đạt.

**Các điểm trợ năng khác** (📖):

- Đã có `aria-label`, `role` và `aria-live` ở nhiều chỗ.
- Cửa sổ SGK và hộp xác nhận nộp bài **chưa giữ focus bên trong** (focus trap). Hộp xác nhận nộp bài không đóng được bằng Esc.

### F.6 Các vấn đề UX/UI đã biết

1. Tương phản thấp ở các nút `.btn--accent` và `.btn` (BUG-01).
2. Dòng hướng dẫn lỗi thời ở trang Hồ sơ (BUG-04).
3. Nhãn "Luyện 10 câu" và "8 câu" không đúng với 6 bài (BUG-05).
4. Mở SGK lần đầu chậm và tốn dữ liệu trên mạng di động (BUG-02).
5. Đang làm kiểm tra mà bấm sang mục khác thì mất bài, không có cảnh báo.
6. Phím Enter chỉ dùng được trong bài học, không dùng được ở Luyện tập và Kiểm tra.
7. Thống kê "trả lời đúng" chỉ tính khu Luyện tập, dễ gây hiểu nhầm.

---

<a id="sec-g"></a>
## G. Kiểm thử và triển khai

### G.1 Lệnh npm

Nguồn: `package.json`.

| Lệnh | Tác dụng | Tình trạng |
|---|---|---|
| `npm run dev` | Vite dev server tại `http://localhost:5173`, `base '/'` | 📖 Chưa chạy trong audit này |
| `npm run build` | Build vào `dist/` với `base '/MathKids/'`, kèm `404.html` | ✅ Chạy tương đương vào thư mục tạm |
| `npm run preview` | Xem thử bản build | ❌ **Không hoạt động** (BUG-03) |
| `npm run validate:lessons` | Chạy validator nội dung | ✅ Không lỗi |
| `node --test scripts/tests/*.test.mjs` | Chạy unit test (không có `npm test`) | ✅ 107/107 |

### G.2 Unit test

✅ Tổng **107 test, 0 thất bại.**

| File | Số test | Phạm vi |
|---|---|---|
| `model.test.mjs` | 4 | Mô hình v2, chuẩn hóa, thứ tự 8 phần |
| `migrate.test.mjs` | 19 | Phân loại A/B/C/D, orphans, `planMigration` |
| `merge.test.mjs` | 6 | Tính giao hoán, kết hợp, lũy đẳng; gộp khi có xác nhận |
| `localAdapter.test.mjs` | 17 | Sao lưu nguyên văn, chế độ chỉ đọc, giữ bản v2 hỏng, `device-id` |
| `recentLessons.test.mjs` | 7 | `recentLessons` làm bằng chứng cho loại C |
| `sectionProgress.test.mjs` | 14 | Ghi nhận 8 phần (GĐ 3) |
| `sequence.test.mjs` | 10 | Luật mở phần, điều kiện hoàn thành |
| `sequential.test.mjs` | 12 | `reconcileAll`, `lessonCursor`, `resumeLessonId` |
| `sync.test.mjs` (**chưa commit**) | 18 | `planSync`, hội tụ khi nhiều thiết bị, ước lượng dung lượng |

CLAUDE.md ghi "89 test". Con số đó đúng với phần đã commit. Tính cả `sync.test.mjs` thì là 107.

### G.3 Validator

Xem E.3. Kết quả: ✅ không lỗi, 75 bài, 825 câu, 3.351 phép tính.

### G.4 Build

✅ Vite 8.4.0, 109 module, 1,47 s.

| Tệp | Kích thước | Gzip |
|---|---|---|
| `index.html` / `404.html` (hai file giống hệt nhau) | 1,76 kB | 0,92 kB |
| `assets/index-*.js`: app và **toàn bộ nội dung 75 bài** | **966,73 kB** | **260,50 kB** |
| `assets/index-*.css` | 68,44 kB | 13,37 kB |
| `assets/pdf-*.js`: pdf.js, nạp khi cần | 444,22 kB | 133,59 kB |
| `assets/pdf.worker.min-*.mjs`, nạp khi cần | 1.271,91 kB | — |
| `sgk/*.pdf`, chép từ `public/` | 19,1 MB và 20,1 MB | — |

- Có cảnh báo "Some chunks are larger than 500 kB", vì chưa tách code theo route.
- `favicon` trong `index.html` được Vite tự viết lại thành `/MathKids/favicon.svg`. ✅

### G.5 Kiểm thử trên trình duyệt (E2E)

✅ Môi trường:

- Chrome cài sẵn trên máy, chạy headless và điều khiển bằng DevTools Protocol, dùng `WebSocket` có sẵn trong Node 24. **Không cài thêm package nào.**
- Server tự viết phục vụ bản build dưới `/MathKids/` và giả lập GitHub Pages: đường dẫn lạ trả `404.html` với mã 404, có hỗ trợ HTTP Range.
- Script nằm **ngoài repo**, trong thư mục tạm của phiên làm việc.

| ID | Kịch bản | Kết quả |
|---|---|---|
| A | Lần đầu mở trang chỉ tạo `v2:guest` và `device-id`, không có v1 hay bản sao lưu | ✅ |
| B1–B4 | Quét 17 route × (desktop 1366, mobile 360) × (sáng, tối): không crash, đúng theme, không tràn ngang, không lỗi console | ✅ 4/4 |
| C | Học trọn Bài 1 qua 8 phần: khóa đúng ở Khởi động, Khám phá, Ví dụ; tự hoàn thành; 11 câu được ghi | ✅* |
| D | Enter = Kiểm tra (Bài 52, câu `fill`): Enter lặp lại không chấm thêm; Làm lại thì thành 2 lượt | ✅ |
| E | Cửa sổ SGK: mở đúng trang 47, URL không đổi, khóa cuộn nền, chuyển trang, đóng bằng Esc, nền và nút × | ✅ |
| F | Trang SGK độc lập: `?trang=7`, chọn trang 8, nhập trang ngoài phạm vi thì báo lỗi, có nút toàn màn hình | ✅ |
| G | Luyện tập 5 câu được ghi 1 phiên; xác nhận 6 bài sinh ít hơn 10 câu | ✅ |
| H | Kiểm tra theo bài: bắt đầu, nộp, kết quả, lịch sử | ✅ |
| I | Chuyển đổi v1 sang v2 (dữ liệu giả) và không chuyển đổi lại khi tải lại | ✅ |
| J | Cài đặt: chữ to, theme; xóa tiến độ thì giữ v1 và bản sao lưu | ✅ |
| K | Đồng bộ 2 tab; mỗi tab ghi đúng 1 lần, không ghi qua lại vô hạn | ✅ |
| L | `setItem` bị chặn: app vẫn chạy và hiện cảnh báo | ✅* |
| M | Đo tương phản các nút ở giao diện sáng và tối | ✅* (đo được; phát hiện BUG-01) |
| N | Liên kết sâu `/MathKids/kien-thuc/bai-5`: máy chủ trả HTTP 404 qua `404.html` nhưng app hiển thị đúng | ✅ (giả lập) |
| O | Bài đã hoàn thành có câu bổ sung: hiện "🆕 Có 1 câu hỏi mới chưa làm", bấm vào nhảy tới phần Thực hành | ✅ |

\* C, L và M thất bại ở lần chạy đầu vì **lỗi trong chính script kiểm thử**, không phải lỗi app:

- **C:** hàm chờ trả về phần tử DOM thay vì giá trị boolean.
- **L:** tab mới dùng chung LocalStorage đã có dữ liệu v2, nên lúc tải không phát sinh lần ghi nào.
- **M:** lượt kiểm tra giao diện tối dùng lại bài mà lượt giao diện sáng đã học dở, nên app mở đúng ở phần 3.

Đã sửa script và chạy lại, cả ba đều đạt.

### G.6 Đo dữ liệu tải về khi mở SGK

✅ Môi trường giả lập, localhost.

- **Mở lần đầu** `sgk/bai-1?trang=7` (Tập một, file 19.118.323 byte):
  - Có **74 request**: 73 request Range 256 KB và 1 request GET đầy đủ bị hủy sau khoảng 0,85 MB.
  - Tổng cộng **19.970.291 byte**, nhiều hơn cả kích thước file.
  - Trang đầu vẽ xong sau 1,2 s.
- **Sau khi mở:** chờ thêm 5 s không phát sinh request nào. Chuyển sang trang 8 vẽ xong sau 11 ms, không tải thêm byte nào.
- **Kết luận:** dù đã đặt `disableAutoFetch` và `disableStream`, pdf.js vẫn tải gần hết file trước khi vẽ trang đầu. Điều này trái với chú thích trong `pdfService.js:1-6`.
  - File PDF **không được linearize** (PDF 1.4, xref cổ điển), có thể là nguyên nhân. ⚠️ Nguyên nhân chính xác chưa xác định.
  - Trên GitHub Pages, trình duyệt có thể cache file cho lần mở sau. ❓ Chưa kiểm tra.

### G.7 Triển khai

- **Repository:** `https://github.com/trung-son/MathKids.git` (theo `git remote -v`), nhánh `main`.
- **Website:** `https://trung-son.github.io/MathKids/` (theo chú thích trong `vite.config.js` và `deploy.yml`). ❓ **Chưa xác minh đang chạy.**
- **Quy trình** (`.github/workflows/deploy.yml`):
  - Chạy khi push lên `main` hoặc bấm `workflow_dispatch`.
  - Job build: Node 22, `npm ci`, `npm run build`, rồi upload `dist`.
  - Job deploy: `actions/deploy-pages@v4`.
  - Settings → Pages phải đặt Source là "GitHub Actions" (theo ghi chú trong file).
- **Thiếu sót:** workflow **không chạy** test hay validator trước khi deploy.
- **Phần chưa được deploy:** các thay đổi chưa commit (adapter, `sync.js`) chưa lên `main`, nên chưa có trên website. Theo thiết kế, hành vi người dùng thấy được không đổi.
- **Phiên bản Node:** CI dùng Node 22, máy local dùng Node 24.15. Cả hai đều thỏa yêu cầu của Vite.

### G.8 Lỗi còn tồn tại liên quan tới kiểm thử và triển khai

- `npm run preview` không hoạt động (BUG-03).
- Repo không có test E2E. CLAUDE.md cũng ghi rằng các script Puppeteer trước đây nằm ngoài repo.
- Không có lint, không có kiểm tra kiểu dữ liệu.
- CI không có cổng chặn chất lượng: test hỏng vẫn deploy được.

---

<a id="sec-h"></a>
## H. Tiến độ phát triển (bảng tổng hợp)

| Hạng mục | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|
| Chương trình 14 chủ đề / 75 bài | Hoàn thành | `curriculum.js`; script thống kê ✅ | Theo mục lục SGK |
| Nội dung 8 phần cho 75 bài | Hoàn thành | Validator ✅; E2E C ✅ | `verified: true` 75/75 |
| 825 câu hỏi tương tác | Hoàn thành | Validator ✅; kiểm tra nhập đáp án ✅ | 11 câu mỗi bài |
| Validator nội dung | Hoàn thành | `npm run validate:lessons` ✅ | 1 ngoại lệ đã duyệt |
| Học tuần tự 8 phần, tự hoàn thành | Hoàn thành | `sequence.js`; E2E C ✅ | 75 bài mở tự do |
| Thông báo câu hỏi mới | Hoàn thành | E2E O ✅ | |
| Phím Enter = Kiểm tra | Hoàn thành | E2E D ✅ | Chỉ trong trang bài học |
| SGK dạng cửa sổ nổi | Hoàn thành | E2E E ✅ | Tải khoảng 20 MB lần đầu |
| Trang SGK độc lập | Hoàn thành | E2E F ✅ | |
| Luyện tập tự sinh | Hoàn thành (mẫu 🧪) | E2E G ✅ | 6 bài sinh ít hơn 10 câu |
| Kiểm tra có giờ | Hoàn thành (mẫu 🧪) | E2E H ✅ | Phạm vi đề là ước lượng; chỉ giữ 30 kết quả |
| Trò chơi | Chưa triển khai | `games.js` (`planned`) | Chỉ có trang giới thiệu |
| Hồ sơ | Có lỗi (nhỏ) | `ProfilePage.jsx:77` | Dòng hướng dẫn lỗi thời |
| Cài đặt | Hoàn thành | E2E J ✅ | |
| Giao diện sáng/tối | Hoàn thành | E2E B ✅ | |
| Responsive 360px | Hoàn thành | E2E B ✅ | Không tràn ngang trên 17 route |
| Tương phản nút trong khung câu hỏi | Hoàn thành | Đo ✅ (≥ 4,67:1) | |
| Tương phản các nút khác | Có lỗi | Đo ✅ (2,06:1 và 3,58:1) | BUG-01 |
| Lưu tiến độ LocalStorage v2 | Hoàn thành | Unit test ✅; E2E A, I, J, K, L ✅ | |
| Chuyển đổi v1 sang v2 và sao lưu | Hoàn thành | Unit test ✅; E2E I ✅ | |
| Đồng bộ giữa các tab | Hoàn thành | E2E K ✅ | |
| Adapter cho `ProgressProvider` | Đang triển khai | `git diff`, chưa commit | Bước GĐ 2 của kế hoạch tài khoản |
| `domain/sync.js` | Đang triển khai | File chưa theo dõi; 18 test ✅ | Website chưa dùng |
| `domain/merge.js` | Hoàn thành (chưa dùng) | Unit test ✅ | |
| Firebase Auth / Firestore | Chưa triển khai | Grep: không có mã, không có cấu hình ✅ | |
| Đăng ký, đăng nhập, xác minh email, quên mật khẩu | Chưa triển khai | Không có route, không có mã | |
| Đồng bộ nhiều thiết bị | Chưa triển khai | — | Mới có hàm thuần chuẩn bị |
| Build production | Hoàn thành | `vite build` ✅ | Cảnh báo chunk 967 kB |
| `npm run preview` | Có lỗi | `curl` ✅ | BUG-03 |
| CI/CD lên GitHub Pages | Hoàn thành (về cấu hình) | `deploy.yml` 📖 | Không chạy test |
| Website live | Chưa xác định | — | Audit không truy cập mạng |
| Test E2E trong repo | Chưa triển khai | Không có script | |
| README | Có lỗi (lỗi thời) | `README.md:23, 41` | |
| CLAUDE.md | Đang triển khai | Chưa commit; số test 89 khác thực tế 107 | |
| Quyền sử dụng PDF SGK | Chưa xác định | CLAUDE.md: "chưa được xác minh" | Cần quyết định |

---

<a id="sec-i"></a>
## I. Các vấn đề và rủi ro

### I.1 Lỗi đang tồn tại (đã xác nhận)

| ID | Mô tả | Mức độ | Bằng chứng | File liên quan |
|---|---|---|---|---|
| BUG-01 | Nút `.btn--accent` (chữ trắng trên nền `#52c99a`) chỉ đạt 2,06:1. Nút `.btn` (chữ trắng trên nền `#4f80ff`) chỉ đạt 3,58:1. Lỗi có ở cả giao diện sáng và tối. Ảnh hưởng nút "Tiếp tục →", "Hoàn thành bài", "Kiểm tra" ở Luyện tập, "Nộp bài", "Bắt đầu"… | Trung bình (khó đọc với trẻ, không đạt WCAG AA) | E2E M ✅ | `src/styles/components.css:2-19`, `tokens.css` |
| BUG-02 | Mở SGK lần đầu tải khoảng 20 MB (gần cả quyển) trước khi hiện trang đầu | Trung bình – cao (tốn dữ liệu di động, chậm trên mạng yếu) | Đo ✅ (localhost) | `services/pdfService.js`, `public/sgk/*.pdf` |
| BUG-03 | `npm run preview` hỏng. Lệnh preview chạy với `command === 'serve'` nên `base = '/'`, trong khi bản build trỏ tới `/MathKids/assets/…`. Server trả HTML cho file JS, trang sẽ trắng | Thấp (chỉ ảnh hưởng dev) | `curl` ✅ | `vite.config.js:24` |
| BUG-04 | Trang Hồ sơ (khi chưa hoàn thành bài nào) hướng dẫn "Đánh dấu “Đã học” ở trang bài học…", nhưng nút này đã bị gỡ | Thấp | Đọc code 📖 | `src/pages/ProfilePage.jsx:77` |
| BUG-05 | Bài 25, 27, 29, 46, 47 và 66: "Luyện 10 câu" chỉ ra 4–7 câu; "Kiểm tra theo bài" (8 câu) cũng chỉ ra 4–7 câu | Thấp | E2E G và script ✅ | `data/sample/skills.js`, `HomePage.jsx`, `LessonPage.jsx:247` |
| BUG-06 | Tài liệu và chú thích lỗi thời. `README.md` ghi `lessonContent.js` "để trống" và hướng dẫn `npm run preview`. CLAUDE.md ghi 89 test. `sectionProgress.js:15` ghi phần SGK "cần đã mở". `migrate.js:2` ghi "chưa được website sử dụng" | Thấp | Đọc ✅ | Các file đã nêu |

### I.2 Phần chưa hoàn thiện

- Trò chơi: chưa có gameplay.
- Hệ thống tài khoản: chưa có Firebase, chưa có giao diện. Phần chuẩn bị chưa commit.
- Ngân hàng câu hỏi chính thức cho Luyện tập và Kiểm tra: hiện chỉ có bộ sinh mẫu, phạm vi đề học kì là ước lượng.
- Repo chưa có test E2E. CI chưa chạy test hay validator.
- Chưa có xuất/nhập dữ liệu, nên người dùng chưa sao lưu thủ công được.
- Chưa có cơ chế xem trước PDF nhẹ (ví dụ tách theo bài).

### I.3 Vấn đề kiến trúc và nợ kỹ thuật

- **Công việc chưa commit.** Adapter, `sync.js`, `sync.test.mjs` và `CLAUDE.md` chỉ nằm trên máy này. Có rủi ro mất, và người khác không thể review.
- **Lớp dữ liệu hai dạng.** Bên trong dùng v2, nhưng giao diện đọc dạng v1 qua `toLegacyView`. Còn sót trường và hàm chỉ test còn dùng:
  - Trường `markedAt`, `access`.
  - Hàm `toggleLessonMark`, `markSectionSeen`, `recordLessonAnswer` trong `legacyActions.js`.
  - Các hàm ghi trong `sectionProgress.js`, trừ `lessonSectionView`.
  - Nhánh `PendingLesson`.
  - Thư mục rỗng `src/hooks/`.
  - 4 class CSS không dùng (`.section-nav`, `.lesson-section__seen`, `.section-confirm`, `.check-btn`).
- **Bundle lớn.** Nội dung 75 bài (khoảng 10.000 dòng) nằm hết trong bundle chính (967 kB, 260 kB gzip). Chưa tách code theo route hay theo chủ đề.
- **Tiến độ tăng không giới hạn.** Mỗi lần làm lại câu hỏi được lưu thành một lượt thử mới. Giới hạn LocalStorage thường khoảng 5 MB, tùy trình duyệt (⚠️). Nếu chuyển lên Firestore dạng một tài liệu, ước lượng khi dùng nhiều đã ở mức 68% giới hạn 1 MiB.
- **PDF bị lưu hai lần trong git.** Bản trong `References/` và `public/sgk/` giống nhau, tổng khoảng 78 MB, làm repo nặng mãi trong lịch sử git.
- **Lịch sử kiểm tra chỉ giữ 30 bài.** Giới hạn này kế thừa từ v1 và mâu thuẫn nhẹ với nguyên tắc "không làm mất dữ liệu".
- **Không có lint hay kiểm tra kiểu.** Test chỉ phủ `domain/` và `storage`, không phủ giao diện.

### I.4 Bảo mật, quyền riêng tư, pháp lý

- ✅ **Không có bí mật:** không có `.env`, không có key hay token trong repo; `.gitignore` chặn `.env*`.
- ✅ **Bề mặt tấn công nhỏ:** không có backend, không dùng `dangerouslySetInnerHTML`, `innerHTML` hay `eval`.
- ⚠️ **Bản quyền SGK.** Toàn văn PDF SGK của NXB Giáo dục Việt Nam nằm trong repo (CLAUDE.md ghi là **công khai**; audit không truy cập mạng nên chưa tự kiểm) và nằm trong `dist/` được deploy lên GitHub Pages. Trang PDF còn thấy watermark "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG". Quyền sử dụng **chưa xác minh**. Rủi ro: vi phạm bản quyền hoặc bị yêu cầu gỡ. **Đây là rủi ro lớn nhất của dự án.**
- ⚠️ **Gọi dịch vụ bên thứ ba.** Mỗi lần tải trang đều gọi Google Fonts, nên địa chỉ IP của người dùng (là trẻ em) bị gửi tới bên thứ ba. Cân nhắc tự host font.
- ⚠️ **LocalStorage dùng chung origin.** Mọi trang trên `trung-son.github.io/*`, kể cả các repo Pages khác của cùng tài khoản, đều đọc và ghi được khóa `mathkids:*`. Lý do: LocalStorage phân tách theo origin chứ không theo đường dẫn.
- ⚠️ **Không có Content-Security-Policy.** GitHub Pages không cho đặt header. Nếu dùng thẻ meta CSP thì phải xử lý script inline đặt theme trong `index.html`.
- ⚠️ **Dữ liệu cá nhân khi có tài khoản.** Trẻ có thể nhập tên thật vào "Tên hiển thị" (ô nhập gợi ý "Ví dụ: Minh Anh"). Khi chuyển lên cloud, cần quyết định chính sách dữ liệu trẻ em và sự đồng ý của phụ huynh theo quy định pháp luật hiện hành (audit này chưa thẩm định pháp lý), và Firestore Security Rules phải cách ly dữ liệu theo từng người dùng.

### I.5 Phần cần kiểm tra thêm

- Website live và lần chạy GitHub Actions gần nhất (❓).
- Hành vi tải PDF thật trên GitHub Pages, kể cả cache.
- Thiết bị thật: iPhone/Safari (toàn màn hình, IntersectionObserver, dung lượng bộ nhớ), Android giá rẻ.
- Trình đọc màn hình, điều hướng hoàn toàn bằng bàn phím.
- Giáo viên thẩm định sư phạm 75 bài và bộ sinh câu hỏi.
- `npm audit` khi có mạng.
- Trường hợp hai tab cùng chạy chuyển đổi v1 lần đầu (race) chưa được kiểm thử.
- Tự nộp bài khi hết giờ trong một phiên thật.

---

<a id="sec-j"></a>
## J. Đề xuất lộ trình tiếp theo

Xếp theo thứ tự ưu tiên. **Audit không triển khai bất kỳ bước nào.**

| # | Mục tiêu | Lý do | File / thành phần liên quan | Điều kiện trước khi làm |
|---|---|---|---|---|
| 1 | Review rồi **commit** phần đang dở: adapter, `sync.js`, `sync.test.mjs`, `CLAUDE.md`. Cập nhật số test trong CLAUDE.md | Tránh mất công việc. Tạo mốc sạch cho bước tài khoản | `src/App.jsx`, `src/context/ProgressContext.jsx`, `src/domain/sync.js`, `scripts/tests/sync.test.mjs`, `CLAUDE.md` | Chủ dự án đồng ý commit (CLAUDE.md cấm tự commit). Chạy lại test, validator, build |
| 2 | Quyết định về **PDF SGK**: giữ, gỡ, hay thay bằng liên kết tới nguồn chính thức | Rủi ro pháp lý lớn nhất; ảnh hưởng cả dung lượng repo và tốc độ tải | `public/sgk/`, `References/`, `data/sgk.js`, `components/sgk/*`, `pdfService.js` | Xác minh quyền sử dụng. Nếu gỡ khỏi lịch sử git thì cần quyết định có viết lại lịch sử hay không |
| 3 | Sửa các lỗi nhỏ đã xác nhận: BUG-01 (màu nút), BUG-03 (`base` cho preview), BUG-04 (dòng chữ ở Hồ sơ), BUG-05 (nhãn số câu hoặc bổ sung kỹ năng), BUG-06 (tài liệu) | Cải thiện ngay khả năng đọc cho trẻ và độ tin cậy của tài liệu | `components.css`, `tokens.css`, `vite.config.js`, `ProfilePage.jsx`, `skills.js` / `HomePage.jsx` / `LessonPage.jsx`, `README.md` | Chủ dự án cho phép. Kiểm lại ở desktop và 360px, giao diện sáng và tối |
| 4 | Thêm **cổng chất lượng vào CI**: chạy `node --test` và `npm run validate:lessons` trước khi build | Hiện test hỏng vẫn deploy được | `.github/workflows/deploy.yml` | Đồng ý sửa workflow |
| 5 | **Tối ưu SGK**: linearize PDF, tách PDF theo bài hoặc theo trang, hoặc tải trước có kiểm soát | Lần mở đầu tốn khoảng 20 MB | `public/sgk/*.pdf`, `pdfService.js`, `data/sgk.js` | Sau bước 2. Được phép thay file PDF |
| 6 | **Tách code** theo route hoặc tải nội dung bài khi cần | Bundle chính 967 kB | `App.jsx` (`React.lazy`), `lessonContent.js`, `lessonSpecs.js` | Lưu ý `lessonSpecs` đang cần thông số của cả 75 bài ngay khi khởi động để đối chiếu tiến độ. Cần tách riêng phần thông số |
| 7 | Đưa **test E2E vào repo** (có thể dùng lại cách CDP không cần thêm thư viện, hoặc dùng Playwright) | Hiện không có kiểm thử giao diện trong repo | `scripts/e2e/` (mới) | Đồng ý thêm file. Nếu dùng Playwright thì cần đồng ý cài thêm thư viện |
| 8 | **Hệ thống tài khoản** (Firebase Auth, Firestore, đồng bộ, gộp dữ liệu khách có xác nhận) | Mục tiêu đã nêu trong CLAUDE.md §10 | `AccountAdapter` mới, `domain/sync.js`, `domain/merge.js`, `ProgressContext` (đổi `key`), Security Rules | Xong bước 1. Chốt chính sách dữ liệu trẻ em và sự đồng ý của phụ huynh. Tạo dự án Firebase. Chốt mô hình lưu (một tài liệu hay chia subcollection, giới hạn lượt thử). Không đụng v1, v1:backup, v2:guest |
| 9 | Nhờ **giáo viên thẩm định** nội dung, tạo ngân hàng đề chính thức | Câu hỏi ở Luyện tập và Kiểm tra vẫn là mẫu 🧪 | `data/sample/*`, `data/lessons/*` | Có giáo viên tham gia. Mọi thay đổi nội dung phải chạy lại validator |
| 10 | Phát triển **trò chơi** | Trang Trò chơi mới chỉ có giới thiệu | `data/sample/games.js`, trang và component mới | Ưu tiên do chủ dự án quyết định |
| 11 | Cải thiện **trợ năng**: focus trap cho hai hộp thoại, Esc cho hộp xác nhận nộp bài, cảnh báo khi rời trang trong lúc kiểm tra | Trẻ dùng bàn phím hoặc công cụ hỗ trợ | `SgkModal.jsx`, `TestSessionPage.jsx` | Đồng ý sửa giao diện |

---

<a id="sec-k"></a>
## K. Các quyết định cần chủ dự án đưa ra

1. **PDF SGK:** có quyền phát hành công khai không? Giữ, gỡ, hay thay bằng liên kết tới nguồn chính thức?
2. **Commit phần đang dở**: adapter, `sync.js`, test, `CLAUDE.md`. Có commit bây giờ không? Có cần review trước không?
3. **Có sửa các lỗi BUG-01 đến BUG-06 không**, và theo thứ tự nào? CLAUDE.md yêu cầu chỉ sửa khi được giao.
4. **Thiết kế tài khoản:**
   - Ai tạo tài khoản, trẻ hay phụ huynh?
   - Lưu những gì lên cloud? Có lưu tên hiển thị không?
   - Có giới hạn số lượt thử được lưu không?
   - Lưu một tài liệu hay chia nhiều tài liệu?
5. **Lịch sử kiểm tra:** giữ giới hạn 30 bài hay đổi? Đổi thì phải đổi mô hình dữ liệu, cần cho phép.
6. **Kiểm thử E2E:** đưa vào repo không? Dùng cách nào? Có cho phép thêm thư viện dev không?
7. **Ưu tiên tiếp theo:** trò chơi, tài khoản, hay tối ưu hiệu năng (PDF, bundle)?
8. **Thẩm định nội dung:** có giáo viên duyệt 75 bài và bộ sinh câu hỏi không?

---

<a id="sec-pl"></a>
## Phụ lục

### P.1 Thuật ngữ cho người tiếp nhận

| Thuật ngữ | Nghĩa |
|---|---|
| v1 / v2 | Hai phiên bản cấu trúc tiến độ trong LocalStorage. v1 chỉ đọc; v2 đang dùng (`progressModel.js`) |
| GĐ 1–4 (hệ thống tiến độ) | **GĐ 1:** hàm thuần cho mô hình, chuyển đổi và gộp. **GĐ 2:** nối LocalAdapter vào ProgressContext. **GĐ 3:** ghi nhận hoàn thành 8 phần. **GĐ 4 (đã điều chỉnh):** học tuần tự 8 phần, cả 75 bài mở tự do, bỏ nút đánh dấu thủ công |
| GĐ 1–2 (kế hoạch tài khoản) | **GĐ 1:** `domain/sync.js`. **GĐ 2:** truyền adapter qua props. Cả hai **chưa commit** |
| Loại A / B / C / D | Cách phân loại bài khi chuyển đổi v1 sang v2 (xem D.6) |
| 🧪 Dữ liệu mẫu | Câu hỏi tự sinh hoặc cấu hình ước lượng, chưa phải nội dung chính thức |
| `verified` | Cờ cho biết bài đã được đối chiếu với SGK, do người biên soạn ghi nhận |
| `orphans` | Dữ liệu v1 không còn khớp với nội dung hiện tại. Được giữ lại, không xóa |

### P.2 Chỗ tài liệu cũ mâu thuẫn với mã nguồn

| Tài liệu | Nội dung lỗi thời | Thực tế |
|---|---|---|
| `README.md:23` | `lessonContent.js` "hiện để trống – chờ xác minh" | 75/75 bài đã có nội dung và `verified: true` |
| `README.md` | `npm run preview` "xem thử bản build" | Lệnh không chạy với `base '/MathKids/'` (BUG-03) |
| `CLAUDE.md` §3 | "89 test" | 107 test (thêm 18 test `sync`, chưa commit) |
| `CLAUDE.md` §10 | Chỉ nhắc `merge.js` | Đã có thêm `sync.js` và adapter (chưa commit) |
| `ProfilePage.jsx:77` | "Đánh dấu “Đã học”…" | Nút này đã bị gỡ |
| `sectionProgress.js:15` | Phần SGK "cần đã mở" | Không bắt buộc mở (`sequence.js:94`) |
| `pdfService.js:1-6` | "không tải toàn bộ ~20MB" | Đo được khoảng 20 MB ở lần mở đầu (G.6) |

### P.3 Ghi chú về quá trình audit

- File duy nhất được tạo trong repo là chính báo cáo này (`PROJECT_STATUS_REPORT.md`).
- Các script thống kê, E2E, đo PDF, bản build thử và ảnh chụp màn hình đều nằm trong thư mục tạm của phiên làm việc, **ngoài repo**, và có thể bị dọn đi.
- **Tác dụng phụ:** lệnh `vite preview` dùng để thử BUG-03, sau đó bị buộc dừng, đã để lại file khóa `node_modules/.vite/lock/fcd502663840a483.json` (372 byte). File này nằm trong `node_modules`, bị gitignore, không ảnh hưởng mã nguồn và có thể xóa an toàn. Build thử cũng cập nhật thời điểm sửa của thư mục `node_modules/.vite-temp`.
- `git status` sau audit giống hệt trước audit, chỉ thêm file báo cáo này.
