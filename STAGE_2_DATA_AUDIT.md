# BÁO CÁO GIAI ĐOẠN 2 – BƯỚC 1: KIỂM TRA HỆ THỐNG DỮ LIỆU (DATA AUDIT)

| | |
|---|---|
| **Ngày thực hiện** | 06/12/2026 |
| **Người thực hiện** | Claude Code (Opus 5.5), theo yêu cầu "MATHKIDS – GIAI ĐOẠN 2 / BƯỚC 1: DATA AUDIT" |
| **Tính chất** | **Chỉ kiểm tra.** Không sửa, xoá, di chuyển hay đổi tên file nào. Không cài package, không tích hợp Firebase, không đổi cấu trúc dữ liệu, không commit / push. File mới duy nhất là báo cáo này |
| **Mốc git** | Nhánh `main` tại `4093182`, cộng 34 mục chưa commit của Giai đoạn 1 (22 file sửa, 12 mục mới). Bước này không làm thay đổi các mục đó (`git status` trước / sau như nhau) |

**Ký hiệu kết luận:**

- ✅ Đã xác minh bằng code hoặc kiểm thử. Có dẫn file / dòng, tên test, hoặc kết quả chạy script.
- ⚠️ Nhận định cần kiểm chứng thêm: suy luận hợp lý, số liệu ước lượng, hoặc thông tin bên ngoài chưa đối chiếu.
- ❓ Chưa đủ thông tin để kết luận. Thường là điều chủ dự án cần quyết định.

**Cách đã kiểm tra:**
1. **Đọc mã** toàn bộ phần dữ liệu: danh sách file và dòng ở [mục 10](#sec-10).
2. **Tìm toàn bộ cách lưu trữ** trong `src/` và `index.html`: `localStorage`, `sessionStorage`, `indexedDB`, Cache API, cookie, `BroadcastChannel`, sự kiện `storage`, và mọi khoá `mathkids:`.
3. **Chạy 129 test Node** hiện có: 129/129 đạt.
4. **Hai script đo** đặt ở thư mục tạm, **không** thuộc repo. Cả hai gọi chính hàm thuần của dự án và chỉ đọc mã:
   - `data-probe.mjs`: sinh 282 kết quả kiểm tra thật bằng bộ sinh câu hỏi, đo dung lượng, tìm giá trị Firestore không nhận; dựng bản tiến độ "nặng" để ước lượng kích thước.
   - `risk-probe.mjs`: dựng lại 7 tình huống rủi ro (R1–R7) để xác nhận bằng chạy thật.

---

## Tóm tắt kết luận

1. ✅ **Mọi dữ liệu đều nằm trong LocalStorage của trình duyệt**, gồm 7 họ khoá.
   - Toàn bộ tiến độ học (bài học, câu trả lời, luyện tập, kiểm tra, tên, cài đặt chữ to) nằm trong **một chuỗi JSON** ở khoá `mathkids:progress:v2:guest`.
   - Không dùng `sessionStorage`, IndexedDB, cookie, Cache API. Không có máy chủ nào.
2. ✅ **Dữ liệu chưa gắn với học sinh nào**, chỉ gắn với "trình duyệt trên máy này". Đổi máy, đổi trình duyệt, xoá dữ liệu trình duyệt, hay dùng chế độ ẩn danh đều làm mất tiến độ.
3. ✅ **Mô hình v2 đã được thiết kế sẵn cho đồng bộ:**
   - mỗi lượt thử có ID riêng;
   - phép gộp `mergeProgress` giao hoán, kết hợp, luỹ đẳng;
   - `planSync` lập kế hoạch đồng bộ máy ↔ cloud;
   - gộp dữ liệu khách chỉ khi có `{ confirmed: true }`.
   Các hàm này có 18 + 6 test và đều đạt, nhưng **website chưa dùng** (chỉ test gọi tới).
4. ✅ **Bảy vấn đề phải xử lý trước khi bật đồng bộ cloud.** Đã tái hiện bằng chạy thật (chi tiết ở [mục 6](#sec-6)):
   - "Xoá toàn bộ tiến độ" sẽ bị cloud khôi phục lại;
   - giới hạn 30 bài kiểm tra mâu thuẫn với phép gộp, làm dữ liệu dao động 30 ↔ 61 bài;
   - ID bài kiểm tra có thể trùng giữa các máy, làm mất một bài;
   - đồng hồ thiết bị lệch làm chọn sai bản tên / cài đặt;
   - hai tab ghi gần như cùng lúc làm mất thao tác của một tab;
   - mô hình không có trường định danh, và `normalizeProgress` **bỏ mọi trường lạ** (ảnh hưởng thiết kế metadata và trường hợp nhiều phiên bản app chạy song song);
   - `load()` của adapter là **đồng bộ** (synchronous), trong khi đọc từ Firestore là bất đồng bộ.
5. ✅⚠️ **Dung lượng** (ước lượng theo cách tính Firestore công bố; ⚠️ chưa đối chiếu với Firestore thật):
   - Bản tiến độ "nặng" (75 bài hoàn thành, mỗi câu 3 lượt thử, 30 bài kiểm tra lớn nhất) khoảng **316 KB**, tức 31% giới hạn 1 MiB của một tài liệu.
   - Phần luyện tập **tăng không giới hạn**: 2.000 lượt lên khoảng **930 KB** (91%).
6. **Đề xuất kiến trúc:**
   - Ưu tiên dữ liệu trên máy (local-first). Cloud là bản sao để **gộp**, không phải để ghi đè.
   - Bộ nhớ đệm tách theo từng tài khoản. Dữ liệu khách, v1, v1:backup giữ nguyên.
   - Sửa 7 vấn đề trên ở tầng hàm thuần (có test) **trước** khi viết mã Firebase.
   - Lộ trình 7 bước ở [mục 9](#sec-9). Một số quyết định cần chủ dự án chốt (❓), quan trọng nhất là **mô hình tài khoản cho học sinh lớp 2** và **chính sách dữ liệu cá nhân (tên hiển thị)**.

---

## Mục lục

1. [Tổng quan kiến trúc dữ liệu hiện tại](#sec-1)
2. [Các nhóm dữ liệu và nơi lưu trữ](#sec-2)
3. [Cấu trúc chi tiết từng nhóm dữ liệu](#sec-3)
4. [Luồng tạo, đọc, cập nhật, lưu dữ liệu](#sec-4)
5. [Đánh giá `ProgressContext`, adapter và `sync.js`](#sec-5)
6. [Vấn đề và rủi ro đã phát hiện](#sec-6)
7. [Đề xuất cấu trúc dữ liệu cho tương lai](#sec-7)
8. [Đề xuất kiến trúc đồng bộ LocalStorage – Firebase](#sec-8)
9. [Lộ trình các bước tiếp theo](#sec-9)
10. [File đã kiểm tra và bằng chứng](#sec-10)

---

<a id="sec-1"></a>
## 1. Tổng quan kiến trúc dữ liệu hiện tại

```
 Các trang (LessonPage, PracticeSessionPage, TestSessionPage, SettingsPage, …)
    │  gọi hành động: recordLessonAnswer, confirmSection, markDiscoveryStepSeen, markExampleDone,
    │                 markTextbookOpened, visitLesson, recordPractice, saveTestResult,
    │                 setProfileName, setSetting, resetAll
    ▼
 ProgressProvider (src/context/ProgressContext.jsx)
    │  state trong bộ nhớ: box.progress (dữ liệu v2)
    │  giao diện đọc: state (dạng v1, qua toLegacyView) + số liệu dẫn xuất (completedCount, lessonStatus…)
    │  cập nhật: update(fn) → hàm thuần ở src/domain → reconcileAll → setBox
    │  lưu:  mỗi khi progress đổi → adapter.save(progress)   (ghi CẢ chuỗi JSON)
    │  tab khác ghi: sự kiện 'storage' → adapter.load() → THAY state (không gộp)
    ▼
 LocalAdapter (src/services/storage.js), tạo MỘT lần trong App.jsx (guestAdapter)
    │  load(): đọc v1 / v1:backup / v2:guest → planMigration (domain/migrate.js) → ghi backup, ghi v2
    │  save(): ghi mathkids:progress:v2:guest (không bao giờ ghi v1 / backup)
    ▼
 LocalStorage của trình duyệt
    mathkids:progress:v2:guest            ← tiến độ đang dùng (một chuỗi JSON)
    mathkids:progress:v1                  ← dữ liệu cũ, chỉ đọc
    mathkids:progress:v1:backup           ← bản chép nguyên văn v1
    mathkids:progress:v2:guest:corrupt:<t>← bản v2 hỏng được giữ lại
    mathkids:device-id                    ← mã ngẫu nhiên của thiết bị

 Ngoài luồng tiến độ:
    ThemeContext + script trong index.html → mathkids:theme      (giao diện sáng/tối)
    SgkReader                              → mathkids:sgk-zoom   (mức zoom SGK)
    pdfService                             → bộ nhớ đệm PDF trong RAM (Map), mất khi tải lại

 Có sẵn nhưng website CHƯA dùng: domain/merge.js (mergeProgress, mergeGuestIntoAccount), domain/sync.js
 (planSync, hasMeaningfulData, guestSummary, estimateSize), progression.mergeAndReconcile.
```

| Kết luận | Mức |
|---|---|
| Chỉ có một nguồn dữ liệu tiến độ trong bộ nhớ (`box.progress`). Mọi thay đổi đi qua hàm thuần trong `src/domain` | ✅ `ProgressContext.jsx` 41–53, 99–166 |
| Adapter được truyền qua prop và **giữ cố định** suốt vòng đời Provider. Muốn đổi nguồn (khách ↔ tài khoản) thì tạo lại Provider bằng `key` mới, để không trộn state của hai nguồn | ✅ `ProgressContext.jsx` 19–25, 40 |
| Không dùng `sessionStorage`, IndexedDB, cookie, Cache API, `BroadcastChannel` | ✅ tìm toàn bộ `src/` |
| Không có Firebase, máy chủ hay gọi mạng cho dữ liệu học. Chỉ tải file PDF | ✅ tìm "firebase / firestore": chỉ có trong chú thích của `sync.js` |
| `merge.js` và `sync.js` chỉ được test gọi. Không file giao diện nào import `sync.js` | ✅ tìm `domain/sync` trong `src/`: không có kết quả |

---

<a id="sec-2"></a>
## 2. Các nhóm dữ liệu và nơi lưu trữ

"Gắn với học sinh": hiện **không nhóm nào** gắn với một học sinh cụ thể, chỉ gắn với "LocalStorage của trình duyệt trên máy này" ✅. Hai em dùng chung một máy và một trình duyệt sẽ dùng chung một tiến độ.

| # | Nhóm dữ liệu | Nơi lưu (khoá → trường) | Tạo / cập nhật tại | Mất khi… | Đồng bộ cloud trong tương lai? |
|---|---|---|---|---|---|
| 1 | **Hoàn thành bài và 8 phần** | `v2:guest` → `lessons[id].sections`, `completedAt`, `source` | `sequence.js` (`confirmSection`, `reconcileLesson`), gọi từ `ProgressContext` | Xoá dữ liệu trình duyệt, đổi máy / trình duyệt / hồ sơ trình duyệt, đóng cửa sổ ẩn danh ✅. **Không** mất khi tải lại trang ✅ | **Có** – dữ liệu cốt lõi |
| 2 | **Phần kiến thức đã xem**: các ý Khám phá đã xem, ví dụ đã mở hết lời giải, lần mở SGK | `lessons[id].discoverySeen`, `examplesDone`, `textbookOpenedAt` | `sequence.js` (`markDiscoveryStepSeen`, `markExampleDone`, `markTextbookOpened`) | Như trên | **Có** |
| 3 | **Câu trả lời trong bài** (khởi động, thực hành, vận dụng) | `lessons[id].answers[qid].attempts[attemptId]` = `{ correct, at, source? }`. **Chỉ lưu đúng / sai và thời điểm, không lưu nội dung em đã trả lời** ✅ | `sequence.recordAttempt`, ID `a-<uuid>` sinh ở `ProgressContext` 116 | Như trên | **Có** |
| 4 | Dấu "đã xem phần" (`seen`) và "đã đánh dấu" (`markedAt`) của v1 | `lessons[id].seen`, `markedAt` | **Chỉ do chuyển đổi v1 ghi.** Website hiện không ghi nữa: `markSectionSeen`, `toggleLessonMark` không còn được gọi ✅ | Như trên | **Có** (để không mất dữ liệu cũ) |
| 5 | Bài vừa mở (tối đa 8) | `recentLessons[]` | `legacyActions.visitLesson`, gọi khi vào trang bài (`LessonPage` 377) | Như trên | Nên có (nút "Học tiếp") |
| 6 | **Luyện tập** | `practiceSessions[]`: lượt mới `kind: 'session'`, bộ đếm v1 `kind: 'v1-aggregate'`. **Chỉ lưu bài nào, đúng / sai, không lưu đề và câu trả lời** ✅ | `legacyActions.recordPracticeSession`, ID `ps-<uuid>` (`ProgressContext` 112) | Như trên. Lượt đang làm dở mất khi tải lại (state React) ✅ | **Có**. Lưu ý: **tăng không giới hạn** |
| 7 | **Kết quả kiểm tra** | `tests[]`, giữ 30 bài mới nhất khi lưu. Mỗi bài có `details[]` chứa **cả câu hỏi, đáp án đúng, câu trả lời** | `TestSessionPage` 55–70 tạo; `legacyActions.saveTestResult` lưu | Như trên. Bài đang làm dở mất khi tải lại; có hộp hỏi `beforeunload` ✅ | **Có** |
| 8 | **Hồ sơ: tên hiển thị** | `profile.nickname` (≤ 30 ký tự), `profile.updatedAt` | `SettingsPage` → `setProfileName` → `legacyActions.setNickname` | Như trên | ❓ Là **dữ liệu cá nhân của trẻ** – cần quyết định chính sách ([6](#sec-6), D11) |
| 9 | **Cài đặt cá nhân**: chữ to, giảm chuyển động | `settings.largeText`, `reduceMotion`, `updatedAt` (nằm **trong** tiến độ) | `SettingsPage` → `setSetting`; áp lên `<html>` (`ProgressContext` 93–97) | Như trên; "Xoá toàn bộ tiến độ" cũng đưa về mặc định ✅ | ❓ Theo tài khoản hay theo thiết bị – cần quyết định |
| 10 | Giao diện sáng / tối | `mathkids:theme` = `'light'` / `'dark'` | `ThemeContext` 68; `index.html` đọc sẵn để không nháy | Xoá dữ liệu trình duyệt | **Không** (theo thiết bị) |
| 11 | Mức zoom SGK | `mathkids:sgk-zoom` = 50–200 | `SgkReader` 20, 33 | Như trên | **Không** (theo thiết bị) |
| 12 | Mã thiết bị | `mathkids:device-id` (UUID, khớp `/^[\w-]{1,80}$/`) | `storage.deviceId()`, tạo ở lần `load()` đầu tiên | Như trên | **Không**. Chỉ dùng làm phần ID của dữ liệu chuyển đổi từ v1 |
| 13 | Dữ liệu v1 và bản sao lưu | `mathkids:progress:v1` (chỉ đọc), `…:v1:backup` (ghi 1 lần) | `storage.load()` | Như trên | **Không** đồng bộ khoá này. Nội dung đã được chuyển vào v2 |
| 14 | Dữ liệu v1 không còn khớp nội dung | `orphans` trong v2 (giữ lại, không bỏ) | `migrate.migrateV1toV2` | Như trên | Có, như phần còn lại của tiến độ (lưu ý D17) |
| 15 | Bản v2 hỏng | `mathkids:progress:v2:guest:corrupt:<thời điểm>` | `storage.load()` 72–85 | Như trên | **Không** |
| 16 | Bộ nhớ tạm trong phiên | Câu đang làm ở Luyện tập / Kiểm tra (state React); bộ đệm PDF (`Map` trong `pdfService`) | — | **Mất khi tải lại** ✅ | **Không** |

---

<a id="sec-3"></a>
## 3. Cấu trúc chi tiết từng nhóm dữ liệu

### 3.1 Tiến độ v2 – khoá `mathkids:progress:v2:guest` ✅ (`progressModel.js` 5–56)

```js
{
  schemaVersion: 2,
  migratedFrom: 'v1' | null,      migratedAt: number | null,
  profile:  { nickname: string (≤30), updatedAt: number },
  settings: { largeText: boolean, reduceMotion: boolean, updatedAt: number },
  recentLessons: [ { lessonId: string, at: number } ],          // ≤ 8, mới nhất trước
  lessons: { [lessonId]: LessonRecord },                          // chỉ bài đã có dữ liệu
  practiceSessions: [ PracticeSession ],                          // không giới hạn
  tests: [ TestResult ],                                          // ≤ 30 khi lưu, mới nhất trước
  orphans: { lessons, answers, seen } | null
}
```

### 3.2 `LessonRecord` ✅ (`progressModel.js` 17–28, 58–72)

| Trường | Kiểu | Ý nghĩa | Ai ghi hiện nay |
|---|---|---|---|
| `sections[key].doneAt` | thời điểm | Phần `key` (1 trong 8 khoá) đã hoàn thành. Không bao giờ bị xoá | `sequence.js` |
| `completedAt`, `source` | thời điểm; `'v2'`, `'v1-marked'` hoặc `'v1-proven'` | Bài hoàn thành (đủ 8 phần, hoặc từ v1). Không bao giờ bị xoá | `sequence.reconcileLesson`, `migrate.js` |
| `discoverySeen` | `number[]` | Các ý Khám phá đã xem | `sequence.markDiscoveryStepSeen` |
| `examplesDone` | `number[]` | Ví dụ đã **thật sự** mở hết lời giải | `sequence.markExampleDone` |
| `textbookOpenedAt` | thời điểm hoặc `null` | Lần đầu mở SGK ở phần 8 (chỉ để ghi nhận) | `sequence.markTextbookOpened` |
| `answers[qid].attempts[aid]` | `{ correct, at, source? }` | Mỗi lượt thử là một bản ghi có ID riêng. `source: 'v1'` cho lượt chuyển từ v1 | `sequence.recordAttempt`, `migrate.js` |
| `seen[key]` | thời điểm | "Đã xem phần" của v1 (chỉ hiển thị, **không** phải hoàn thành) | Chỉ `migrate.js` |
| `markedAt` | thời điểm hoặc `null` | "Đã đánh dấu" của v1 (nút đã gỡ, không quyết định hoàn thành) | Chỉ `migrate.js` |
| `access` | `'v1-legacy'` hoặc `null` | Quyền di sản của v1. Hiện **không** còn quyết định mở bài, vì 75 bài đều mở | Chỉ `migrate.js` |
| `updatedAt` | thời điểm | Lần sửa gần nhất (theo đồng hồ máy) | Mọi hàm ghi bài |

### 3.3 Luyện tập – `practiceSessions[]` ✅ (`legacyActions.js` 37–40, `migrate.js` 131–138)

```js
{ id: 'ps-<uuid>', kind: 'session', at, items: [ { lessonId, correct } ] }              // lượt mới
{ id: 'v1-aggregate:<deviceId>', kind: 'v1-aggregate', at, sessions, answered, correct,
  byLesson: { [lessonId]: { answered, correct } } }                                     // bộ đếm v1
```
Tổng hợp hiển thị (`practiceTotals`) được **tính lại** từ các bản ghi, nên gộp theo ID không đếm trùng ✅ (`progressModel.js` 151–173; test 26).

### 3.4 Kết quả kiểm tra – `tests[]` ✅ (`TestSessionPage.jsx` 55–69)

```js
{ id: 'kt-' + Date.now().toString(36),            // ⚠️ không phải UUID (xem D3)
  kindId, title, scopeTitle, query, total, correct, score (0–10), durationSec, timeLimitSec,
  finishedAt: Date.now(),
  details: [ { q: <đối tượng câu hỏi đầy đủ, gồm đáp án>, response, correct } ],
  isSample: true }
```

- `response` theo dạng câu ✅ (`exerciseGenerator.js` 68–90, `QuestionView.jsx` 97–106):
  - câu nối: đối tượng `{ "0": right, "1": right… }`;
  - câu sắp xếp: mảng số;
  - các dạng còn lại: chuỗi.
- **Đo thật** ✅ (`data-probe.mjs`): 282 kết quả, đủ 7 dạng câu.

| Loại đề | Số câu | Dung lượng một kết quả (JSON) |
|---|---|---|
| Theo bài (225 mẫu) | 8 | 2,1–3,8 KB |
| Theo chủ đề (42 mẫu) | 12 | 3,2–4,4 KB |
| Giữa / cuối học kì, tổng hợp | 15–20 | 4,4–6,4 KB |

Trong cả 282 kết quả: **không có mảng lồng mảng**, **không có giá trị `undefined`**, **không có tên trường chứa ký tự đặc biệt**. Đây là những thứ Firestore không nhận hoặc khó dùng ✅.

### 3.5 Dữ liệu v1 (chỉ đọc) ✅ (`migrate.js` 4–21)

```js
{ version: 1, profile: { name }, settings, completedLessons: { [id]: timestamp }, recentLessons,
  practice: { sessions, answered, correct, byLesson }, tests: [...],
  lessonActivity: { [id]: { seen: { [sectionKey]: true }, answers: { [qid]: boolean } } } }
```
Mỗi bài được phân loại A / B / C / D khi chuyển đổi. Có 19 test chuyển đổi và 7 test cho `recentLessons` ✅.

### 3.6 Khoá theo thiết bị ✅

| Khoá | Giá trị hợp lệ | Khi giá trị sai |
|---|---|---|
| `mathkids:theme` | `'light'` / `'dark'` | Theo hệ điều hành (`ThemeContext.jsx` 14–28; `index.html` 10–21) |
| `mathkids:sgk-zoom` | 50–200 (bước 10) | Về mặc định 80 (`SgkReader.jsx` 12–23) |
| `mathkids:device-id` | `/^[\w-]{1,80}$/` | Tạo mã mới (`storage.js` 47–54) |

### 3.7 Quy tắc chuẩn hoá khi đọc ✅ (`progressModel.js` 75–125)

`normalizeProgress` / `normalizeLesson` không bao giờ ném lỗi với dữ liệu hỏng:
- bỏ phần sai kiểu;
- cắt tên còn 30 ký tự;
- chỉ nhận đúng 8 khoá phần.

**Mọi trường không có trong mô hình đều bị bỏ.** Đã kiểm bằng R7: thêm `uid`, `ownerId` vào bản tiến độ rồi chuẩn hoá, cả hai đều mất. Điều này quan trọng cho thiết kế metadata ([D6](#sec-6)).

### 3.8 Dung lượng tiến độ (ước lượng) ✅⚠️ (`data-probe.mjs`, dùng `estimateSize` của `sync.js`)

Bản tiến độ "nặng": 75 bài hoàn thành đủ 8 phần, 825 câu × 3 lượt thử, 30 bài kiểm tra tổng hợp 20 câu, tên hiển thị, cộng thêm N lượt luyện tập 10 câu:

| Lượt luyện tập | JSON trong LocalStorage | Ước lượng theo cách tính Firestore | Tỉ lệ so với 1 MiB | Mức |
|---|---|---|---|---|
| 0 | 411 KB | 316 KB (bài học 186 KB, kiểm tra 130 KB) | 31% | ok |
| 500 | 637 KB | 470 KB | 46% | ok |
| 1.000 | 862 KB | 623 KB | 61% | ok |
| 2.000 | 1.312 KB | 930 KB | **91%** | **warn** |

⚠️ Đây là ước lượng theo cách tính dung lượng Firestore công bố, **chưa đối chiếu với Firestore thật**. Học sinh làm lại một câu nhiều lần hơn 3 lượt thì phần bài học cũng lớn hơn.

---

<a id="sec-4"></a>
## 4. Luồng tạo, đọc, cập nhật và lưu dữ liệu

### 4.1 Khởi tạo và tải (mỗi lần mở trang) ✅ (`storage.js` 61–110, `migrate.js` 159–170)

1. Đọc 3 khoá: v1, v1:backup, v2:guest. Bộ nhớ bị chặn → `storage-unavailable`, **chỉ đọc**, tiến độ rỗng trong phiên.
2. v2 có nhưng hỏng (không phải JSON đối tượng có `schemaVersion: 2`):
   - chép nguyên văn sang `…:corrupt:<t>` rồi coi như chưa có v2;
   - không chép được thì `save-failed`, chỉ đọc, **không ghi đè gì**.
3. `planMigration`:
   - **`already-v2`**: dùng v2. Nếu thiếu bản sao lưu v1 thì bổ sung.
   - **`fresh`** (không có v1): tạo v2 rỗng.
   - **`v1-invalid`**: sao lưu nguyên văn, tạo v2 rỗng.
   - **`migrated`**:
     - ghi bản sao lưu, **đọc lại để so từng ký tự**; sai thì `backup-failed`, chỉ đọc, không ghi v2;
     - sau đó ghi v2.
4. `ProgressProvider` gọi `load()` **đồng bộ** ngay trong `useState` (`ProgressContext.jsx` 41–44). Sau đó chạy `reconcileAll` một lần (62–66): bài đủ 8 phần thì ghi hoàn thành.

**Kiểm thử:** `localAdapter.test.mjs` GĐ2-1…GĐ2-17, `migrate.test.mjs` 1–16c ✅.

### 4.2 Cập nhật ✅ (`ProgressContext.jsx` 48–60, 99–166)

1. Trang gọi một hành động. ID lượt thử (`a-<uuid>`, `ps-<uuid>`) và thời điểm được tạo **ngoài** hàm cập nhật, vì StrictMode có thể gọi hàm cập nhật hai lần.
2. `update(fn)`: hàm thuần trả về bản mới; không đổi gì thì trả lại đúng đối tượng cũ, không ghi.
3. Các hành động trong bài đi qua `sequence.js`: phần chưa mở thì không ghi. Sau đó chạy `settle` = `reconcileAll`.
4. Effect lưu chạy mỗi khi `box.progress` đổi (bỏ lần render đầu), và **ghi cả chuỗi JSON** của toàn bộ tiến độ (`storage.js` 113–120).
5. Ghi thất bại → `saveFailed`. Thanh cảnh báo báo "Trình duyệt đang chặn bộ nhớ" (`AppLayout.jsx` 65–69).

### 4.3 Đọc ✅

Giao diện đọc `state` dạng v1 qua `toLegacyView` (`progressModel.js` 182–206), cộng thêm:
- `completedCount`, `percent`, `isCompleted`;
- `lessonStatus`, `lessonCursor`, `resumeLessonId`;
- `sectionStates`, `lessonSections` (`ProgressContext.jsx` 168–182).

Trang Kết quả tìm bài kiểm tra theo `id` trong `state.tests` (`TestResultPage.jsx` 20).

### 4.4 Xoá ✅

| Cách xoá | Kết quả |
|---|---|
| "🗑️ Xoá toàn bộ tiến độ" (Cài đặt, có hộp xác nhận) | `resetAll` → `createEmptyProgress()` (`legacyActions.js` 78–80). v2 rỗng được lưu; v1 và bản sao lưu **không đổi**. **Không** có dấu vết "đã xoá lúc nào" (D1) |
| Xoá dữ liệu trình duyệt | Mất mọi khoá, kể cả v1 và bản sao lưu |

Không có chức năng **xuất / nhập** dữ liệu dự phòng ✅ (tìm trong `src/`: không có).

### 4.5 Khôi phục ✅

- v2 hỏng → giữ bản hỏng, dựng lại từ v1 (GĐ2-8).
- Sao lưu thất bại → chỉ đọc, lần sau thử lại (GĐ2-5, GĐ2-6, GĐ2-7).
- Bộ nhớ bị chặn → app vẫn chạy, có cảnh báo. Đã kiểm ở bộ hồi quy trình duyệt GĐ 1 (kịch bản L); script đó nằm ngoài repo.

### 4.6 Đồng bộ giữa nhiều tab / cửa sổ ✅

| Dữ liệu | Cơ chế | Ghi chú |
|---|---|---|
| Tiến độ | Sự kiện `storage` của khoá `v2:guest` (`ProgressContext.jsx` 69–81) | Tab nhận sự kiện gọi `adapter.load()` rồi **thay hẳn** state bằng bản vừa đọc (có `settle`). **Không gộp** (rủi ro D5). Bỏ qua khi khoá bị xoá (`newValue == null`). Không ghi qua lại vô hạn: kịch bản K của bộ hồi quy GĐ 1 |
| Giao diện sáng / tối | Sự kiện `storage` (`ThemeContext.jsx` 57–61) | Đồng bộ ngay |
| Zoom SGK | Không có | Chỉ đọc một lần khi mở trình đọc (`SgkReader.jsx` 29). Tab khác không cập nhật tới khi mở lại trình đọc (D15) |

---

<a id="sec-5"></a>
## 5. Đánh giá `ProgressContext`, adapter và `sync.js`

### 5.1 `ProgressContext.jsx`

| Điểm | Đánh giá |
|---|---|
| Tách lớp tốt: giao diện ↔ hàm thuần ↔ adapter. Adapter cố định; đổi nguồn phải đổi `key`, đúng hướng cho "khách ↔ tài khoản" | ✅ Điểm mạnh |
| Mọi ghi nhận trong bài đi qua `sequence.js`; đối chiếu `reconcileAll` sau khi tải và sau mỗi thay đổi | ✅ Điểm mạnh |
| **`load()` đồng bộ** trong `useState`. Không có trạng thái "đang tải", không nhận Promise. Firestore (và Auth) là bất đồng bộ, nên **phải mở rộng** trước khi dùng cloud | ✅ Hạn chế (D7) |
| Mỗi thay đổi ghi **cả** chuỗi JSON (tới hàng trăm KB khi dữ liệu lớn) một cách đồng bộ | ⚠️ Chưa đo ảnh hưởng hiệu năng trên máy yếu |
| Sự kiện `storage`: thay state bằng bản của tab kia, không gộp, nên có thể mất thao tác khi hai tab ghi sát nhau | ✅ Tái hiện được (R5) |
| `saveFailed` gộp mọi nguyên nhân (bị chặn, hết dung lượng, sao lưu lỗi) vào **một** câu "Trình duyệt đang chặn bộ nhớ" | ✅ Hạn chế nhỏ (D14) |
| `resetAll` thay bằng bản rỗng, không ghi dấu xoá | ✅ Sẽ thành lỗi khi có cloud (D1) |

### 5.2 Adapter – `services/storage.js` (LocalAdapter)

| Điểm | Đánh giá |
|---|---|
| Chuyển đổi v1 → v2 an toàn: sao lưu trước, đọc lại so từng ký tự, không bao giờ ghi / xoá v1, giữ bản v2 hỏng, chạy lại không nhân đôi | ✅ 17 test + 26 test chuyển đổi |
| Hợp đồng adapter rõ ràng: `{ load, save, newId, storageKey? }` (`ProgressContext.jsx` 19–25). Có thể làm thêm AccountAdapter cùng hợp đồng | ✅ |
| Chỉ có **một** khoá tiến độ (`v2:guest`). Chưa có khoá đệm theo tài khoản | ✅ Cần bổ sung (D8) |
| `load()` có thể **ghi** (bản sao lưu, v2 mới, bản hỏng) và cũng được gọi trong trình xử lý sự kiện `storage` | ⚠️ Trường hợp biên: chỉ khi tab kia ghi v2 hỏng |
| `deviceId()` chạy ở mỗi `load()` và tạo khoá `device-id` ở lần đầu | ✅ (GĐ2-12) |

### 5.3 `domain/merge.js` và `domain/sync.js`

| Điểm | Đánh giá |
|---|---|
| Gộp theo kiểu "hợp": lượt thử, luyện tập, kiểm tra hợp theo ID; thời điểm hoàn thành lấy sớm nhất; không gỡ quyền di sản. Giao hoán, kết hợp, luỹ đẳng, nên đồng bộ theo thứ tự nào cũng hội tụ | ✅ Test 23–27b (300 bộ dữ liệu ngẫu nhiên); SY5, SY7 (200 kịch bản 3 thiết bị) |
| `planSync(local, remote, opts)`: chặn khi cloud hỏng hoặc thuộc phiên bản mới hơn; không tạo tài liệu rỗng; báo `pushNeeded` / `localChanged`; không sửa đầu vào | ✅ SY1–SY13 |
| Tự phục hồi khi bị ghi đè do đọc bản cũ (không dùng transaction), miễn là máy còn giữ bộ nhớ đệm | ✅ SY6 |
| Gộp dữ liệu khách chỉ khi `{ confirmed: true }`. `hasMeaningfulData` và `guestSummary` để hiện hộp hỏi gộp | ✅ SY14–SY16, test 27 |
| `estimateSize`: chỉ là **ước lượng**, có ba mức ok / warn / over | ✅ SY17. ⚠️ chưa đối chiếu Firestore thật |
| **Không có ngữ nghĩa xoá.** Phép hợp làm bản ghi đã xoá trên một máy quay lại từ máy khác hoặc từ cloud: "Xoá toàn bộ tiến độ", giới hạn 30 bài kiểm tra | ✅ Tái hiện (R1, R2) |
| Hồ sơ / cài đặt: "bản sửa sau cùng thắng" theo `updatedAt` **của đồng hồ máy** | ✅ Tái hiện lỗi khi đồng hồ lệch (R4) |
| Chỉ là hàm thuần: **không** đọc / ghi mạng, **không** transaction, **không** xác thực, **không** hàng đợi khi mất mạng. Phần này thuộc lớp sẽ viết sau | ✅ (đúng thiết kế) |

---

<a id="sec-6"></a>
## 6. Vấn đề và rủi ro đã phát hiện

**Mức độ** đánh giá theo thời điểm **bật đồng bộ cloud**; hiện tại (chưa có cloud) nhiều mục chưa gây hại. Cột "Bằng chứng" ghi kết quả chạy thật của `risk-probe.mjs` (R1–R7) hoặc vị trí trong mã.

| ID | Vấn đề | Bằng chứng | Mức độ |
|---|---|---|---|
| **D1** | **"Xoá toàn bộ tiến độ" sẽ bị khôi phục.** Bản rỗng gộp với cloud còn dữ liệu thì lấy lại toàn bộ dữ liệu cũ (`localChanged: true`) | ✅ R1: sau khi xoá và đồng bộ, vẫn còn 1 bài kiểm tra và 1 bài học | **Cao** |
| **D2** | **Giới hạn 30 bài kiểm tra mâu thuẫn với phép gộp.** Lưu chỉ giữ 30 bài (`legacyActions.js` 10, 64–66) nhưng gộp không cắt (`merge.js` 94–95). Dữ liệu dao động mãi, mỗi lần lại ghi lên cloud | ✅ R2: gộp ra 60 → lưu thêm 1 bài còn 30 → đồng bộ lại thành 61 (`pushNeeded: true`) | **Trung bình** |
| **D3** | **ID bài kiểm tra có thể trùng.** `kt-` + `Date.now()` hệ 36, không phải UUID. Hai máy nộp cùng một mili giây thì khi gộp chỉ còn một bài | ✅ R3: 2 bài khác điểm, cùng ID → còn 1 bài (điểm 9). ⚠️ Xác suất thực tế rất thấp | **Thấp** (nhưng mất dữ liệu) |
| **D4** | **Đồng hồ thiết bị lệch.** Tên và cài đặt chọn theo `updatedAt` của máy; "lần trả lời gần nhất" sắp theo `at` của máy | ✅ R4: máy chạy nhanh 1 ngày thắng bản sửa sau; câu làm lại đúng vẫn hiện "sai" | Thấp – trung bình |
| **D5** | **Hai tab ghi gần như cùng lúc.** Mỗi tab ghi cả bản của mình; tab nhận sự kiện thì thay state, không gộp | ✅ R5: thao tác của tab A mất khỏi LocalStorage và khỏi state của chính tab A. ⚠️ Cửa sổ thời gian rất ngắn, khả năng thực tế thấp | Thấp |
| **D6** | **Không có trường định danh, và chuẩn hoá bỏ mọi trường lạ.** Metadata (uid, thời điểm máy chủ, phiên bản app) không thể nằm trong đối tượng tiến độ nếu không đổi mô hình. Bản app cũ còn mở ở một tab sẽ **xoá** trường mới khi ghi lại, nếu thêm trường mà không tăng `schemaVersion` | ✅ R7 (`uid`, `ownerId` bị bỏ); `progressModel.js` 105–125; `sync.js` chỉ chặn `schemaVersion > 2` | **Cao** (thiết kế) |
| **D7** | **API tải là đồng bộ.** Provider gọi `adapter.load()` trong `useState`; Firestore / Auth là bất đồng bộ | ✅ `ProgressContext.jsx` 41–44 | **Cao** (thiết kế) |
| **D8** | **Chỉ có khoá của khách.** Chưa có bộ nhớ đệm riêng cho từng tài khoản, chưa có cờ "đã gộp dữ liệu khách", chưa có metadata đồng bộ (lần đồng bộ gần nhất, còn thay đổi chưa gửi) | ✅ `storage.js` 21–27 | Trung bình (thiết kế) |
| **D9** | **Dữ liệu tăng không giới hạn**: lượt luyện tập (không cắt), lượt thử mỗi câu (không cắt) | ✅ `legacyActions.js` 37–40; đo ở 3.8: 2.000 lượt ≈ 91% giới hạn 1 MiB (⚠️ ước lượng) | Trung bình (dài hạn) |
| **D10** | Bài kiểm tra lưu **cả** câu hỏi và đáp án (2–6 KB / bài) | ✅ 3.4. Hiện vừa phải, nhưng là phần lớn thứ hai của dữ liệu | Thấp |
| **D11** | **Dữ liệu cá nhân của trẻ.** Tên hiển thị gợi ý tên thật ("Ví dụ: Minh Anh"). Trang Cài đặt ghi "Tên chỉ được lưu trên máy này.", câu này sẽ **sai** khi đồng bộ. Đưa dữ liệu trẻ em lên cloud cần cơ sở pháp lý và sự đồng ý của cha mẹ | ✅ `SettingsPage.jsx` (dòng gợi ý và dòng "Tên chỉ được lưu trên máy này"). ⚠️ Yêu cầu pháp lý (Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân và văn bản mới hơn nếu có) **cần chủ dự án / giáo viên kiểm chứng** | **Cao** (pháp lý) |
| **D12** | **Hiện không có cách sao lưu.** Xoá dữ liệu trình duyệt, đổi máy, dùng chế độ ẩn danh đều mất toàn bộ | ✅ (mục 4.4) | Trung bình (hiện tại) |
| **D13** | Bài kiểm tra / luyện tập đang làm dở mất khi tải lại trang | ✅ (state React; có hộp hỏi `beforeunload` ở Kiểm tra). Đúng thiết kế | Thấp |
| **D14** | Thông báo `saveFailed` luôn nói "đang chặn bộ nhớ", kể cả khi nguyên nhân là hết dung lượng hoặc sao lưu lỗi | ✅ `AppLayout.jsx` 65–69 | Thấp |
| **D15** | Zoom SGK không đồng bộ giữa các tab đang mở | ✅ `SgkReader.jsx` 29 | Rất thấp |
| **D16** | Bộ đếm luyện tập v1 bị cộng hai lần nếu **cùng một** dữ liệu v1 được chuyển đổi dưới hai mã thiết bị khác nhau (ví dụ mất khoá `device-id` nhưng còn v1) | ✅ R6: 5 → 10 lượt. ⚠️ Chỉ xảy ra trong trường hợp hiếm đó; v1 của hai máy khác nhau vốn là dữ liệu khác nhau nên cộng là đúng | Rất thấp |
| **D17** | `orphans` giữ **nguyên dạng** dữ liệu v1 lỗi; có thể chứa giá trị Firestore không nhận (ví dụ mảng lồng mảng) | ❓ Chưa có dữ liệu thật để kiểm. Đề xuất kiểm tra trước lần ghi cloud đầu tiên | Thấp |
| **D18** | Kiểm thử trình duyệt cho lưu trữ / đồng bộ nhiều tab chỉ có ở script **ngoài repo**. Trong repo chỉ có test hàm thuần | ✅ (`scripts/tests/`) | Trung bình (cho các bước sau) |
| **D19** | Giới hạn dung lượng LocalStorage (thường vài MB mỗi tên miền, tuỳ trình duyệt) | ⚠️ Chưa đo trên các trình duyệt. Dữ liệu lớn nhất đo được: 1,3 MB JSON | Thấp |

**Không phát hiện:**
- dữ liệu bị ghi vào khoá v1;
- đường nào làm mất `completedAt` / `doneAt`;
- trùng ID lượt thử (đều là UUID);
- lỗi khi đọc dữ liệu hỏng.

Đều có test tương ứng ✅.

---

<a id="sec-7"></a>
## 7. Đề xuất cấu trúc dữ liệu cho tương lai

> Chỉ là đề xuất. Mỗi thay đổi cấu trúc cần chủ dự án duyệt, làm thành bước riêng, có test, và giữ tương thích dữ liệu hiện có.

### 7.1 Dữ liệu nào lên Firebase, dữ liệu nào ở thiết bị

| Lên cloud (theo tài khoản) | Ở thiết bị |
|---|---|
| `lessons` (hoàn thành, phần, câu trả lời, phần đã xem, kể cả trường di sản `seen` / `markedAt` / `access`) | `mathkids:theme`, `mathkids:sgk-zoom` |
| `practiceSessions`, `tests` | `mathkids:device-id` |
| `recentLessons` (để "Học tiếp" trên máy khác) | `v1`, `v1:backup`, `…:corrupt:*`: **không bao giờ** đẩy lên |
| `orphans` (sau khi kiểm tra hợp lệ, D17) | `v2:guest` (dữ liệu khách, cho tới khi người dùng đồng ý gộp; vẫn giữ sau khi gộp, theo `CLAUDE.md`) |
| ❓ `profile.nickname`: tuỳ chính sách dữ liệu cá nhân (D11) | Metadata đồng bộ (lần đồng bộ gần nhất, còn thay đổi chưa gửi) |
| ❓ `settings` (chữ to, giảm chuyển động): theo tài khoản hay thiết bị | Bộ đệm PDF, câu đang làm dở |

### 7.2 Định danh học sinh

- **`uid` của Firebase Authentication làm khoá đường dẫn** (`users/{uid}/…`). **Không** cần đưa `uid` vào bên trong đối tượng tiến độ.
- ❓ **Mô hình tài khoản phải chốt trước.** Học sinh lớp 2 (7–8 tuổi) thường chưa có email riêng, trong khi kế hoạch ở `CLAUDE.md` §10 có xác minh email và quên mật khẩu. Hai hướng:
  - **(a)** Tài khoản của **phụ huynh**, một tài khoản một học sinh: `users/{uid}/progress/main`.
  - **(b)** Tài khoản phụ huynh có **nhiều hồ sơ con**: `users/{uid}/learners/{learnerId}/progress/main`. Cần thêm `learnerId`, và bộ nhớ đệm trên máy cũng tách theo `learnerId`.
- `device-id` giữ nguyên vai trò hiện tại. Có thể ghi vào metadata "thiết bị ghi gần nhất" để chẩn đoán, không dùng để phân quyền.

### 7.3 Thay đổi mô hình nên làm trước khi tích hợp (tầng hàm thuần, có test)

| # | Thay đổi | Giải quyết |
|---|---|---|
| M1 | **Metadata nằm ngoài đối tượng tiến độ.** Ví dụ tài liệu Firestore `{ schemaVersion, progress: <v2>, meta: { updatedAt: serverTimestamp, appVersion, lastDeviceId } }`. `normalizeProgress` giữ nguyên, nên không mất trường | D6 |
| M2 | **Chính sách phiên bản:** thêm trường mới vào tiến độ thì **tăng `schemaVersion`**, để bản app cũ bị chặn (`planSync` đã chặn `schemaVersion` lớn hơn) thay vì âm thầm xoá trường mới | D6 |
| M3 | **Ngữ nghĩa xoá có dấu.** Ví dụ `resetAt` (thời điểm xoá, gộp lấy **lớn nhất**): khi gộp, bỏ mọi bản ghi có thời điểm ≤ `resetAt`. Hoặc quyết định: với tài khoản, nút "Xoá toàn bộ" chỉ xoá trên máy, hoặc cần phụ huynh xác nhận | D1 |
| M4 | **Cắt 30 bài kiểm tra ngay trong phép gộp**, theo thứ tự tổng cố định (mới nhất, rồi theo ID). "30 phần tử đứng đầu của phép hợp" vẫn giao hoán, kết hợp, luỹ đẳng. Hoặc bỏ giới hạn 30 nếu tách bài kiểm tra ra tài liệu riêng (7.4) | D2 |
| M5 | **ID bài kiểm tra mới dùng `adapter.newId()` (UUID).** Bài cũ giữ ID cũ | D3 |
| M6 | **Chặn thời điểm "tương lai"** (ví dụ lớn hơn thời điểm máy chủ quá 1 ngày) khi so `updatedAt` của hồ sơ / cài đặt. Hoặc dùng thời điểm máy chủ cho hai nhóm này | D4 |
| M7 | **Gộp thay vì thay** khi nhận sự kiện `storage` (`mergeAndReconcile` có sẵn) | D5 |
| M8 | **Gọn dữ liệu luyện tập lâu ngày.** Ví dụ gộp lượt cũ thành bản ghi tổng có ID tất định theo tháng. Phải thiết kế cẩn thận để giữ tính chất của phép gộp; hoặc chọn 7.4 | D9 |
| M9 | **Khoá đệm theo tài khoản:** `mathkids:progress:v2:acct:<uid>` (và `<learnerId>` nếu chọn hướng b), cùng `mathkids:sync:<uid>`. Khoá khách giữ nguyên | D8 |

### 7.4 Cấu trúc Firestore: hai phương án

| | **A. Một tài liệu** `users/{uid}/progress/main` | **B. Tài liệu chính + tập con** |
|---|---|---|
| Nội dung | Toàn bộ v2 (như hiện tại) + metadata | `progress/main`: bài học, hồ sơ, cài đặt, bài gần đây. `tests/{testId}` và `practiceSessions/{id}`: mỗi bản ghi một tài liệu, chỉ thêm, không sửa |
| Ưu | Dùng ngay `planSync` hiện có (đã có 18 test). Một lần đọc / ghi. Đơn giản cho bản thử nghiệm | Không vượt giới hạn 1 MiB về lâu dài. Bản ghi chỉ thêm khớp với phép hợp theo ID. Ghi ít dữ liệu hơn mỗi lần |
| Nhược | Luyện tập tăng tới gần giới hạn (D9). Mỗi lần ghi gửi cả tài liệu | Cần viết thêm lớp đồng bộ cho tập con và test mới. Nhiều lần đọc hơn khi đăng nhập trên máy mới |
| Khi nào hợp | Thử nghiệm, ít người dùng, có M4 + M8 hoặc cảnh báo `estimateSize` | Dùng lâu dài |

⚠️ Đề xuất: **bắt đầu bằng A** (kèm M1–M7 và theo dõi `estimateSize`), thiết kế sẵn để **chuyển sang B** khi gần mức cảnh báo. Các giới hạn và hạn mức của Firestore (kích thước tài liệu, tốc độ ghi một tài liệu, hạn mức miễn phí) cần kiểm chứng lại theo tài liệu hiện hành trước khi chốt.

### 7.5 Quy tắc bảo mật (phác thảo, chưa triển khai)

```
match /users/{uid}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```
Bổ sung:
- kiểm tra `schemaVersion`;
- giới hạn kích thước;
- tuỳ chọn bắt xác minh email (`request.auth.token.email_verified`) trước khi ghi.

Mục tiêu theo `CLAUDE.md` §10: không ai đọc hay ghi được dữ liệu của tài khoản khác. ⚠️ Phải kiểm thử bằng Firebase Emulator; việc cài công cụ emulator cần chủ dự án cho phép.

---

<a id="sec-8"></a>
## 8. Đề xuất kiến trúc đồng bộ LocalStorage – Firebase

### 8.1 Nguyên tắc

1. **Ưu tiên dữ liệu trên máy (local-first).**
   - Học sinh học, trả lời và lưu ngay vào bộ nhớ đệm trên máy, không chờ mạng.
   - Cloud là **bản sao để gộp**: không bao giờ ghi đè dữ liệu trên máy bằng dữ liệu cloud, và ngược lại.
2. **Mọi lần đồng bộ đều đi qua `planSync`** (có `specs`, `order`, `now` để đối chiếu lại).
   - Bị chặn (`blocked`: cloud hỏng hoặc thuộc phiên bản mới hơn) thì dừng và báo; không ghi gì.
3. **Dữ liệu khách không bao giờ tự vào tài khoản.**
   - Chỉ gộp qua `mergeGuestIntoAccount(…, { confirmed: true })`, sau khi hiện `guestSummary`.
   - `v1`, `v1:backup`, `v2:guest` giữ nguyên.
4. **Đổi nguồn dữ liệu bằng `key` của Provider:** `'guest'` ↔ `'acct:<uid>'`. Không trộn state của hai nguồn.

### 8.2 Thành phần

```
 AuthService (Firebase Auth) ──► uid | null
        │
        ▼
 <ProgressProvider key={uid ? 'acct:'+uid : 'guest'} adapter={uid ? AccountAdapter(uid) : guestAdapter}>
        │
 AccountAdapter(uid)
   load()  : đọc bộ nhớ đệm mathkids:progress:v2:acct:<uid> (đồng bộ, dùng được khi mất mạng)
   save()  : ghi bộ nhớ đệm + đánh dấu "còn thay đổi chưa gửi" (mathkids:sync:<uid>)
   sync()  : (bất đồng bộ) đọc cloud → planSync(cache, cloud, opts)
             → blocked: dừng, báo
             → pushNeeded: ghi bản gộp lên cloud (transaction / điều kiện theo thời điểm cập nhật)
             → localChanged: ghi bộ nhớ đệm + báo Provider nhận bản gộp (gộp tiếp với thay đổi mới trong lúc chờ)
   Kích hoạt sync: sau đăng nhập; khi mở app; sau thay đổi (gom lại 10–30 giây); khi có mạng lại ('online');
                   khi ẩn trang ('visibilitychange'); nút "Đồng bộ ngay". Lỗi → thử lại, giãn thời gian chờ.
```

- **D7:** cần một trạng thái "đang tải" cho lần đầu đăng nhập trên máy mới, khi bộ nhớ đệm còn rỗng. Có thể giữ `load()` đồng bộ (đọc bộ nhớ đệm) và đưa phần cloud vào `sync()`. Như vậy hợp đồng adapter hiện tại gần như giữ nguyên.
- **Nhiều tab:** chỉ một tab đồng bộ với cloud tại một thời điểm, ví dụ dùng Web Locks API hoặc bầu một tab qua `BroadcastChannel` (⚠️ cần kiểm tra trình duyệt hỗ trợ). Các tab dùng chung bộ đệm qua sự kiện `storage`, và **gộp** thay vì thay (M7).
- **Bộ nhớ ngoại tuyến của Firestore** không bắt buộc, vì đã có bộ nhớ đệm riêng. ⚠️ Nếu bật thì cẩn thận để không thành hai nguồn sự thật, và vẫn luôn gộp bằng `planSync`.

### 8.3 Các tình huống

| Tình huống | Hiện nay | Với kiến trúc đề xuất | Rủi ro còn lại / cần làm | Bằng chứng |
|---|---|---|---|---|
| **1. Cùng tài khoản trên hai thiết bị** | ✅ Chưa có tài khoản: hai máy có hai tiến độ riêng | Mỗi máy đồng bộ với cloud. Phép hợp làm hai máy **hội tụ**; không mất, không đếm trùng lượt thử | D2 (30 bài kiểm tra), D3 (trùng ID), D4 (đồng hồ) → M4, M5, M6 | ✅ SY5, SY7, SY18; R2–R4 |
| **2. Một máy có dữ liệu mới hơn** | — | **Không** dùng "bản mới hơn thắng" cho tiến độ: hợp cả hai, nên máy cũ không xoá được dữ liệu của máy mới. Chỉ hồ sơ / cài đặt dùng "bản sửa sau cùng thắng" | Đồng hồ lệch (D4 → M6). Xoá dữ liệu cần dấu xoá (D1 → M3) | ✅ SY3, SY6, test 27b; R1, R4 |
| **3. Mất mạng rồi có mạng lại** | ✅ Hiện không cần mạng (trừ PDF) | Vẫn học và lưu vào bộ đệm. Đánh dấu "còn thay đổi chưa gửi". Có mạng lại (`online`) thì `sync()` gộp | Đóng trình duyệt khi chưa gửi: thay đổi vẫn còn trong bộ đệm, lần mở sau gửi tiếp. Cần test với cloud giả lập | ✅ (hàm thuần) SY6, SY8. ❓ Lớp mạng chưa có |
| **4. Đăng xuất và đăng nhập lại** | ❓ Chưa có tài khoản | Đăng xuất: Provider chuyển về `'guest'`, thấy lại dữ liệu khách như trước khi đăng nhập. Đăng nhập lại: đọc bộ đệm của tài khoản rồi đồng bộ. Hỏi gộp dữ liệu khách chỉ khi `hasMeaningfulData(guest)` và chưa gộp (cờ "đã gộp"). Gộp lặp lại cũng không nhân đôi (luỹ đẳng) | ❓ **Cần quyết định:** khi đăng xuất, giữ bộ đệm tài khoản trên máy (máy riêng) hay xoá (máy dùng chung ở trường). Nếu xoá thì thay đổi chưa gửi sẽ mất, nên phải đồng bộ xong mới cho đăng xuất | ✅ SY14–SY16, test 27 |
| **5. Chuyển dữ liệu LocalStorage cũ sang hệ thống mới** | ✅ v1 → v2 đã chạy thật trên website (sao lưu, kiểm tra, không ghi v1) | `v2:guest` → tài khoản qua hộp hỏi gộp có xác nhận. Trước lần ghi cloud đầu tiên: kiểm tra dung lượng (`estimateSize`) và giá trị Firestore không nhận (D17) | Dữ liệu v1 chưa chuyển (máy chưa từng mở bản mới) vẫn đi qua đường v1 → v2 → khách → hỏi gộp. Giữ nguyên `v1`, `v1:backup`, `v2:guest` | ✅ GĐ2-1…GĐ2-17, migrate 1–16c, SY15 |

Thêm hai tình huống cần quyết định:

- **"Xoá toàn bộ tiến độ" khi đang đăng nhập:** xoá trên máy hay trên tài khoản? Có cần phụ huynh xác nhận? ❓ Xem D1, M3.
- **Bản app cũ còn mở ở tab khác sau khi cập nhật:** dùng M2 (tăng `schemaVersion` mỗi khi thêm trường) để bản cũ bị chặn thay vì xoá trường mới ⚠️.

---

<a id="sec-9"></a>
## 9. Lộ trình các bước tiếp theo

Mỗi bước là một đợt riêng, chờ chủ dự án duyệt. Chạy lần lượt test → validator → build sau mỗi thay đổi. Không đụng `v1`, `v1:backup`, `v2:guest`.

| Bước | Nội dung | Cần quyết định / cho phép | Đầu ra kiểm chứng |
|---|---|---|---|
| **2.2 Chốt quyết định** | Mô hình tài khoản (phụ huynh, một hay nhiều hồ sơ con). Chính sách tên hiển thị và sự đồng ý của phụ huynh. Dữ liệu nào lên cloud (7.1). Phương án A hay B (7.4). Hành vi "Xoá toàn bộ tiến độ" và giới hạn 30 bài kiểm tra khi có tài khoản. Giữ hay xoá bộ đệm khi đăng xuất | ❓ Chủ dự án (có thể cả giáo viên hướng dẫn) | Văn bản quyết định, cập nhật `CLAUDE.md` §10 |
| **2.3 Sửa tầng hàm thuần** (chưa Firebase) | M3 (dấu xoá), M4 (cắt 30 bài trong phép gộp), M5 (UUID cho bài kiểm tra), M6 (chặn thời điểm tương lai), M7 (gộp khi nhận sự kiện `storage`). Quy ước M1 / M2. Mỗi mục có test, kể cả test tính chất giao hoán / kết hợp / luỹ đẳng | Cho phép đổi cấu trúc dữ liệu có kiểm soát (bổ sung, tương thích ngược) | `node --test` (thêm test), validator, build; test chuyển đổi cũ vẫn đạt |
| **2.4 Provider sẵn sàng cho tài khoản** | AccountAdapter với **cloud giả trong bộ nhớ**. Trạng thái tải lần đầu. `sync()`, hàng đợi khi mất mạng, khoá đệm theo tài khoản, đồng bộ một tab. Test cho 5 tình huống ở 8.3 | Không cần package mới | Test Node mới; kiểm thử trình duyệt (nên đưa script vào repo, D18) |
| **2.5 Firebase Auth** | Tạo dự án Firebase (chủ dự án). Cấu hình qua biến môi trường của Vite, **không** commit file `.env`. Màn đăng nhập / đăng ký / đăng xuất / quên mật khẩu / xác minh email theo mô hình đã chốt | Cài `firebase` SDK, tài khoản Firebase | Thử trên Emulator, rồi trên dự án thật |
| **2.6 Firestore + quy tắc bảo mật** | Ghi / đọc theo phương án đã chọn. Quy tắc bảo mật (7.5) có test trên Emulator. Kiểm tra dung lượng và giá trị hợp lệ trước khi ghi | Cho phép cài công cụ Emulator | Test quy tắc (không đọc được dữ liệu tài khoản khác), test đồng bộ 2 thiết bị |
| **2.7 Giao diện và chuyển dữ liệu** | Hộp hỏi gộp dữ liệu khách (`guestSummary`), trạng thái đồng bộ, cập nhật dòng "Tên chỉ được lưu trên máy này", thông báo lỗi rõ hơn (D14), thông tin quyền riêng tư cho phụ huynh | — | Kiểm thử trình duyệt máy tính / 360 px, sáng / tối |
| **2.8 Thử nghiệm và theo dõi** | Thử với vài tài khoản thật (dữ liệu ẩn danh). Theo dõi dung lượng tài liệu và lỗi ghi. Có kế hoạch quay lui (tắt đồng bộ, dữ liệu trên máy vẫn còn) | Chủ dự án | Báo cáo thử nghiệm |

---

<a id="sec-10"></a>
## 10. File đã kiểm tra và bằng chứng

### 10.1 Mã nguồn đã đọc (chỉ đọc)

| File | Dòng / phần chính được dẫn trong báo cáo |
|---|---|
| `src/services/storage.js` | 1–17 (mô tả khoá), 21–27 (tên khoá), 42–54 (`deviceId`), 61–110 (`load`, các trạng thái), 113–120 (`save`) |
| `src/context/ProgressContext.jsx` | 19–25 (hợp đồng adapter), 40–45 (`load` đồng bộ), 48–60 (cập nhật, lưu), 62–66 (`reconcileAll` khi tải), 69–81 (sự kiện `storage`), 93–97 (cài đặt hiển thị), 99–166 (hành động; ID và thời điểm ở 112, 116), 161–163 (`resetAll`), 168–187 |
| `src/App.jsx` | 28–31 (`guestAdapter` + `storageKey`), 43 (Provider) |
| `src/domain/progressModel.js` | 5–56 (mô hình v2), 58–72 (`LessonRecord`), 75–125 (chuẩn hoá, bỏ trường lạ), 133–140, 151–173 (`practiceTotals`), 182–206 (`toLegacyView`) |
| `src/domain/migrate.js` | 4–21 (v1, phân loại A–D), 71–148 (chuyển đổi), 159–170 (`planMigration`) |
| `src/domain/sequence.js` | 1–21 (luật hoàn thành), 58–68, 112–132 (`reconcileLesson`), 143–209 (các sự kiện ghi) |
| `src/domain/progression.js` | 24–41 (`reconcileAll`, `mergeAndReconcile`), 49–80 |
| `src/domain/legacyActions.js` | 9–10 (giới hạn 8 / 30), 22–27 và 43–61 (hàm không còn được gọi), 30–40, 64–80 |
| `src/domain/merge.js` | 1–11 (luật gộp), 36–60, 62 (`lww`), 74–98 (không cắt `tests`), 101–104 |
| `src/domain/sync.js` | 1–15, 48–58 (`classifyRaw`), 83–111 (`planSync`), 129–167, 200–209 (`estimateSize`) |
| `src/context/ThemeContext.jsx` | 11, 14–21, 56–61, 63–70 |
| `src/components/sgk/SgkReader.jsx` | 11–39 (khoá zoom, đọc một lần) |
| `src/services/pdfService.js` | 9–12, 32–55 (bộ đệm PDF trong RAM) |
| `src/services/lessonSpecs.js`, `src/data/questionUpdates.js` | Thông số 75 bài, câu bổ sung (17 ID) |
| `src/pages/TestSessionPage.jsx` | 55–70 (cấu trúc kết quả kiểm tra, ID `kt-…`) |
| `src/pages/SettingsPage.jsx` | Tên hiển thị (placeholder "Ví dụ: Minh Anh", dòng "Tên chỉ được lưu trên máy này."), "Xoá toàn bộ tiến độ" |
| `src/pages/PracticeSessionPage.jsx` 91; `TestResultPage.jsx` 20; `ProfilePage.jsx` 12–38; `HomePage.jsx` 25–36; `LessonPage.jsx` 98–108, 369–377; `components/layout/AppLayout.jsx` 21, 65–69 | Nơi đọc / ghi dữ liệu |
| `src/components/exercises/QuestionView.jsx` 97–106; `src/services/exerciseGenerator.js` 68–90 | Dạng câu trả lời |
| `index.html` 8–22 | Script đọc `mathkids:theme` |
| `CLAUDE.md` §6, §10 | Quy tắc khoá, kế hoạch tài khoản |

**Tìm kiếm toàn bộ** ✅:
- `localStorage`, `sessionStorage`, `indexedDB`, `caches.`, `document.cookie`, `BroadcastChannel`, sự kiện `storage`: chỉ có ở `storage.js`, `ProgressContext.jsx`, `ThemeContext.jsx`, `SgkReader.jsx`, cộng script trong `index.html`.
- Các khoá `mathkids:*`: 7 họ khoá như ở mục 2.
- `sync.js`, `mergeGuestIntoAccount`: không được giao diện import.
- `firebase` / `firestore`: không có trong `src/` (ngoài chú thích) và `package.json`.

### 10.2 Kiểm thử đã chạy

| Lệnh / script | Kết quả |
|---|---|
| `node --test scripts/tests/*.test.mjs` | **129/129 đạt** (06/12/2026) ✅. Test liên quan trực tiếp:<br>• `localAdapter` (17);<br>• `migrate` (19);<br>• `recentLessons` (7);<br>• `merge` (6);<br>• `sync` (18);<br>• `model` (4);<br>• `sequence`, `sequential`, `sectionProgress`, `examplesOptional` (luật học) |
| `data-probe.mjs` (thư mục tạm, không thuộc repo; chỉ import mã dự án) | 282 kết quả kiểm tra (7 dạng câu): 2,1–6,4 KB / kết quả; 0 mảng lồng mảng; 0 `undefined`; 0 tên trường đặc biệt. Bảng dung lượng ở 3.8 ✅ |
| `risk-probe.mjs` (như trên) | R1–R7 như ở mục 6 ✅ |

Đường dẫn hai script (để chủ dự án chạy lại nếu cần; thư mục tạm có thể bị dọn):
- `C:\Users\hoant\AppData\Local\Temp\claude\10eea4e4d14e2e6d\d026c6f8-e436-45da-a3f2-c42e248cd227\scratchpad\s13\data-probe.mjs`
- `C:\Users\hoant\AppData\Local\Temp\claude\10eea4e4d14e2e6d\d026c6f8-e436-45da-a3f2-c42e248cd227\scratchpad\s13\risk-probe.mjs`

Cách chạy: `node <script> "<thư mục dự án>"`.

### 10.3 Bảo toàn dự án trong bước này ✅

- Không sửa / xoá / di chuyển / đổi tên file nào; chỉ **tạo** `STAGE_2_DATA_AUDIT.md`.
- Không cài package; không tích hợp Firebase; không đổi cấu trúc dữ liệu.
- Lệnh git chỉ đọc (`status`, `rev-parse`, `diff --stat`). Không commit, không push, không reset / checkout / restore / clean / stash.
- `git status` vẫn có 34 mục như trước khi bắt đầu, cộng file báo cáo này.
