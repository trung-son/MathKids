# MathKids – Báo cáo hoàn thiện hệ thống tài khoản và đồng bộ Firebase

| | |
|---|---|
| Ngày | 06/12/2026 |
| Phạm vi | Đăng ký, đăng nhập, đăng xuất, quên mật khẩu, giữ đăng nhập, lưu tiến độ lên Firebase, đồng bộ nhiều thiết bị, bảo toàn dữ liệu LocalStorage cũ |
| Dự án Firebase | `mathkids-190ad` |
| Trạng thái Git | Không commit, không push. Mọi thay đổi chưa commit trước đó được giữ nguyên. |

**Ký hiệu:**
- ✅ Đã triển khai và kiểm thử thực tế (có lệnh đã chạy, kết quả ghi ở mục 9).
- 📖 Đã kiểm tra code nhưng chưa kiểm thử thực tế.
- ⚠️ Còn hạn chế hoặc cần kiểm chứng.
- ❓ Chưa thể xác minh.

## Tóm tắt

**Đã chạy được và đã kiểm thử:**
- Toàn bộ mã tài khoản và đồng bộ đã viết xong và chạy được.
- Firebase Authentication đã được kiểm thử **trên dự án thật**: đăng ký, email trùng, đăng nhập đúng/sai, đăng xuất, giữ đăng nhập khi tải lại trang, quên mật khẩu.
- Đồng bộ nhiều thiết bị đã được kiểm thử bằng:
  - bộ máy đồng bộ thật của website;
  - lớp Firestore thật của website;
  - một **Firestore giả lập**, chạy cả trong Node (15 kịch bản) lẫn trên trình duyệt thật (hai "máy" tách biệt).

**Còn một việc anh/chị phải làm:** Cloud Firestore của dự án **chưa sẵn sàng**. Máy chủ trả `PERMISSION_DENIED: Permission denied on the service` cho mọi yêu cầu, kể cả khi đã đăng nhập. Anh/chị cần:
1. tạo cơ sở dữ liệu Firestore;
2. dán `firestore.rules`;
3. khai báo biến cấu hình trên GitHub.

Các bước nằm ở **mục 12**. Làm xong, chạy `npm run check:firebase` để kiểm tra Firestore và Security Rules trên máy chủ thật. Phần này hiện là ❓.

## Mục lục
1. [Kiến trúc Authentication](#1-kiến-trúc-authentication)
2. [Kiến trúc Firestore](#2-kiến-trúc-firestore)
3. [Cấu trúc dữ liệu](#3-cấu-trúc-dữ-liệu)
4. [Cơ chế đồng bộ](#4-cơ-chế-đồng-bộ)
5. [Cách xử lý xung đột](#5-cách-xử-lý-xung-đột)
6. [Cách xử lý dữ liệu khách](#6-cách-xử-lý-dữ-liệu-khách)
7. [Bảo mật và Security Rules](#7-bảo-mật-và-security-rules)
8. [File đã tạo và chỉnh sửa](#8-file-đã-tạo-và-chỉnh-sửa)
9. [Kết quả kiểm thử](#9-kết-quả-kiểm-thử)
10. [Những phần đã hoàn thành](#10-những-phần-đã-hoàn-thành)
11. [Những phần chưa hoàn thành và lý do](#11-những-phần-chưa-hoàn-thành-và-lý-do)
12. [Các thao tác chủ dự án cần thực hiện](#12-các-thao-tác-chủ-dự-án-cần-thực-hiện)
13. [Hướng dẫn chạy và kiểm tra sau triển khai](#13-hướng-dẫn-chạy-và-kiểm-tra-sau-triển-khai)

---

## 1. Kiến trúc Authentication

```
main.jsx
└─ App.jsx
   └─ ThemeProvider
      └─ AuthProvider (context/AuthContext.jsx)         ← Firebase Auth: trạng thái đăng nhập
         └─ SessionProvider (context/SessionContext.jsx) ← chọn PHIÊN: khách hoặc tài khoản <uid>
            └─ ProgressProvider key="guest" | "acct:<uid>" (context/ProgressContext.jsx)
               └─ Routes … /dang-nhap /dang-ky /quen-mat-khau /tai-khoan (RequireAuth)
```

| Thành phần | Vai trò |
|---|---|
| `src/services/firebase/config.js` | Đọc cấu hình từ biến môi trường `VITE_FIREBASE_*`. Không viết key vào mã nguồn. Thiếu cấu hình thì website chạy ở chế độ khách. |
| `src/services/firebase/client.js` | Khởi tạo Firebase **một lần** (`getApps()[0] ?? initializeApp`). Tải theo nhu cầu bằng `import()`: Auth tải khi trình duyệt rảnh, Firestore chỉ tải khi đã đăng nhập. Ngôn ngữ thư gửi đi: tiếng Việt. Không dùng Analytics. |
| `src/context/AuthContext.jsx` | Có `signUp`, `signIn`, `signOut`, `sendPasswordReset`, `sendVerification`, `refreshUser`. Trạng thái: `checking`, `restoring`, `signed-in`, `signed-out`, `unavailable`. |
| `src/services/firebase/authErrors.js` | Thông báo lỗi tiếng Việt cho trẻ và phụ huynh. Sai email và sai mật khẩu báo **cùng một câu**, để không lộ email nào đã đăng ký. Có thêm hàm kiểm tra form. |
| `src/pages/LoginPage.jsx` / `RegisterPage.jsx` / `ForgotPasswordPage.jsx` / `AccountPage.jsx` | Giao diện tiếng Việt, dùng lại `card`, `btn`, `field`, `notice` của MathKids. |
| `src/components/account/AccountWidgets.jsx` | `AccountChip` (nút trên thanh đầu trang), `SyncNotice`, `RequireAuth`, `GuestImportDialog`, `AccountEffects`. |

**Các luồng:**
- **Đăng ký** ✅:
  - Chỉ hỏi email (của bố mẹ hoặc thầy cô), mật khẩu ≥ 6 ký tự (nhập 2 lần) và **biệt danh tuỳ chọn**.
  - Không hỏi tên thật, ngày sinh, số điện thoại, địa chỉ, trường học hay ảnh.
  - Biệt danh lưu trong tiến độ của tài khoản, không gửi cho Firebase Auth.
- **Đăng nhập** ✅: email + mật khẩu. Bấm Enter trong ô mật khẩu cũng gửi form. Đăng nhập xong thì quay lại trang đã định mở (chỉ đường dẫn nội bộ).
- **Đăng xuất** ✅:
  1. Đồng bộ lần cuối (chờ tối đa 8 giây).
  2. Nếu còn thay đổi chưa lên cloud, cảnh báo và cho chọn "Ở lại" hoặc "Vẫn đăng xuất". Dữ liệu vẫn nằm trên máy.
  3. Sau đó về chế độ khách.
- **Quên mật khẩu** ✅:
  - Firebase gửi thư có liên kết đặt lại. Trang đặt lại do Firebase cung cấp, nên không cần cấu hình tên miền.
  - Câu báo giống nhau dù email có tài khoản hay không.
- **Giữ đăng nhập khi tải lại trang** ✅:
  - Firebase lưu phiên trong IndexedDB.
  - MathKids lưu thêm **gợi ý** `mathkids:auth:uid` (chỉ uid). Nhờ đó trang mở ra là hiện ngay tiến độ của tài khoản, không chớp dữ liệu khách, trong lúc Firebase xác nhận.
  - Nếu Firebase báo đã đăng xuất, website về chế độ khách.
- **Bảo vệ khu vực cần đăng nhập** ✅: `/tai-khoan` có `RequireAuth`; chưa đăng nhập thì chuyển tới `/dang-nhap`. Các khu Học, Bài tập, Kiểm tra, Trò chơi, SGK **vẫn mở tự do** như CLAUDE.md quy định.
- **Xác minh email** 📖: không bắt buộc. Trang Tài khoản có nút "Gửi thư xác minh" và "Kiểm tra lại".
- **Trạng thái tải và lỗi** ✅:
  - Nút gửi bị khoá và đổi chữ ("Đang đăng nhập…").
  - Lỗi hiện trong `role="alert"`.
  - Trang Tài khoản hiện "Đang kiểm tra đăng nhập…".
  - Thiết bị mới đăng nhập lần đầu thấy "Đang tải tiến độ học tập từ tài khoản…" (chờ tối đa 15 giây).

## 2. Kiến trúc Firestore

Không lưu cả lịch sử học trong **một** tài liệu, vì mỗi tài liệu tối đa 1 MiB. Mỗi nhóm dữ liệu một tài liệu, mỗi bài học / lượt luyện tập / bài kiểm tra một tài liệu riêng:

```
users/{uid}                        tài liệu gốc: { schema: 2, gen, rev, resetAt, clock, updatedAt, createdAt }
users/{uid}/profile/main           hồ sơ, thông tin hiển thị: { nickname, updatedAt }
users/{uid}/settings/main          cài đặt cá nhân: { largeText, reduceMotion, updatedAt }
users/{uid}/progress/main          tiến độ chung: { migratedFrom, migratedAt, recentLessons, orphansJson, extrasJson }
users/{uid}/lessons/{lessonId}     MỘT bài học: completedAt (bài đã hoàn thành),
                                   sections / seen / discoverySeen / examplesDone (phần kiến thức đã xem, đã xong),
                                   answers (mọi lượt thử, mỗi lượt có ID), textbookOpenedAt, source, access, …
users/{uid}/practice/{id}          MỘT lượt luyện tập: { session }
users/{uid}/tests/{id}             MỘT bài kiểm tra: { id, kindId, title, score, total, correct, finishedAt, json }
```
Mọi tài liệu con có thêm `gen` (thế hệ dữ liệu) và `rev` (phiên bản của tài liệu gốc lúc ghi).

- **Đọc phần thay đổi:** `where('rev', '>', rev đã biết)` trên từng nhóm, dùng chỉ mục một trường mà Firestore tự tạo, nên **không cần tạo chỉ mục**. Khi không có gì mới, một lượt đồng bộ chỉ đọc **1 tài liệu** (tài liệu gốc); test ĐB2 đã kiểm.
- **Đọc toàn bộ:** chỉ khi thiết bị mới, khi đổi thế hệ, khi còn dở việc dọn dẹp, hoặc tối đa 1 lần/ngày để tự sửa thông tin đệm.
- **Kích thước** ✅ (test ĐB15, dữ liệu rất lớn: 75 bài × 20 lượt thử mỗi câu, 30 bài kiểm tra, 2000 lượt luyện tập): 2108 tài liệu, lớn nhất **10,7 KB**, rất xa giới hạn 1 MiB.
- **Firestore không nhận `undefined`:** mọi nội dung được làm sạch qua JSON. Kết quả kiểm tra (cấu trúc câu hỏi đa dạng) và dữ liệu v1 lạ được lưu thêm dạng chuỗi JSON, nên không vướng quy tắc tên trường hay mảng lồng mảng.
- **Giao dịch:**
  - Mỗi lần ghi gồm tối đa 400 thao tác + tài liệu gốc, dưới giới hạn 500 của Firestore.
  - Dữ liệu lớn hơn được ghi nhiều phần; mỗi phần là một giao dịch có điều kiện riêng.
- **Bộ nhớ đệm:** dùng bộ nhớ đệm mặc định (bộ nhớ trong) của Firestore. Bản trên máy do MathKids tự quản lý trong LocalStorage, nên không có hai bộ đệm chồng nhau.

## 3. Cấu trúc dữ liệu

### 3.1 Tiến độ v2: trường bổ sung (vẫn `schemaVersion: 2`, dữ liệu cũ đọc được nguyên)
| Trường | Ý nghĩa | Lỗi trong báo cáo audit được sửa |
|---|---|---|
| `owner` | `null` (khách hoặc dữ liệu cũ), `{kind:'guest'}`, `{kind:'account', uid}`. Hai chủ khác nhau thì phép gộp **ném lỗi**, không trộn. | R7 – định danh |
| `gen` | Thế hệ dữ liệu, tăng 1 mỗi lần "Xoá toàn bộ tiến độ" (đánh dấu xoá). Khi gộp, **thế hệ lớn hơn thắng toàn bộ**. | R1 – xoá bị khôi phục |
| `resetAt` | Thời điểm xoá gần nhất | R1 |
| `clock` | Đồng hồ logic. Thao tác mới nhận thời điểm `max(đồng hồ máy, mọi thời điểm đã thấy + 1)` | R4 – đồng hồ máy sai |
| (trường lạ) | `normalizeProgress` **giữ nguyên**, không còn bỏ đi | R7 – mất trường khi chuẩn hoá |

Thay đổi hành vi có chủ đích:
- Lịch sử kiểm tra giữ **30 bài mới nhất theo cùng một quy tắc khi lưu và khi gộp** (`canonicalTests`), sửa R2.
- ID bài kiểm tra có thêm phần ngẫu nhiên: `kt-<thời gian>-<8 ký tự ngẫu nhiên>`, sửa R3.

### 3.2 Khoá LocalStorage
| Khoá | Vai trò | Ai ghi |
|---|---|---|
| `mathkids:progress:v1`, `…:v1:backup` | Như cũ. v1 **chỉ đọc**, không bao giờ ghi hay xoá | (không đổi) |
| `mathkids:progress:v2:guest` | Tiến độ khách (`owner: null`) | LocalAdapter; lưu = đọc → gộp → ghi |
| `mathkids:progress:v2:acct:<uid>` | Tiến độ của **từng** tài khoản trên máy (`owner` = tài khoản) | accountStore |
| `…:acct:<uid>:corrupt:<t>` | Bản hỏng hoặc sai chủ được cách ly (không xoá) | accountStore |
| `…:acct:<uid>:before-reset` | Bản sao trên máy khi tài khoản bị xoá tiến độ từ máy khác | bộ máy đồng bộ |
| `mathkids:sync:<uid>` | Thông tin đồng bộ: `rev`, `gen`, mã băm tài liệu đang có trên cloud, `dirty` (còn thay đổi chưa lên cloud), lần đồng bộ cuối. Không chứa dữ liệu học | bộ máy đồng bộ |
| `mathkids:auth:uid` | Gợi ý tài khoản đăng nhập gần nhất (chỉ uid, **không** có email) | AuthContext |
| `mathkids:guest-import:<uid>` | Quyết định về tiến độ khách: `imported` hoặc `kept-separate` | hộp thoại / trang Tài khoản |
| `mathkids:theme`, `mathkids:sgk-zoom`, `mathkids:device-id` | Không đổi | (không đổi) |

`sessionStorage`:
- `mathkids:pending-nickname`: biệt danh vừa nhập ở trang Đăng ký, đặt vào tài khoản mới rồi xoá.
- `mathkids:guest-import-later:<uid>`: người dùng chọn "để sau" trong phiên này.

Không có mật khẩu, mã truy cập hay email trong các khoá của MathKids. Kiểm thử trình duyệt PR1 và PR3 đã kiểm điều này.

## 4. Cơ chế đồng bộ

`src/services/sync/syncEngine.js`: không phụ thuộc React hay Firebase. Firestore nằm sau giao diện `remote`, nên kiểm thử được bằng Firestore giả lập.

```
 Thao tác học ──► ProgressProvider ──► lưu trên máy (đọc → gộp → ghi) ──► notifyLocalChange()
                                                                     │ (gom thao tác 2 giây)
                                                                     ▼
 ┌──────────────────────────── MỘT LƯỢT ĐỒNG BỘ (khoá Web Locks: mỗi lúc một tab) ───────────────────┐
 │ 1. đọc tài liệu gốc users/{uid} (rev, gen)                                                         │
 │ 2. kéo tài liệu có rev > rev đã biết (hoặc đọc toàn bộ khi cần)                                     │
 │ 3. GỘP với bản trên máy: mergeAndReconcile (hợp theo ID, thế hệ, đồng hồ logic), không ghi đè       │
 │ 4. bản gộp khác bản trên máy → ghi máy (đọc → gộp → ghi) → báo ProgressProvider gộp vào màn hình    │
 │ 5. so mã băm từng tài liệu với cloud → chỉ ghi tài liệu khác + xoá tài liệu thừa                    │
 │ 6. GIAO DỊCH CÓ ĐIỀU KIỆN: rev trên cloud vẫn = rev đã đọc? đúng → ghi + rev+1 ; sai → về bước 1    │
 │ 7. máy chủ xác nhận → lưu thông tin đồng bộ → trạng thái "Đã lưu"                                  │
 └────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Khi nào đồng bộ:**
- mở trang hoặc đăng nhập;
- 2 giây sau thay đổi cuối;
- khi máy khác ghi (nghe tài liệu gốc bằng `onSnapshot`);
- khi có mạng lại (sự kiện `online`);
- khi mở lại tab;
- khi bấm "Đồng bộ ngay";
- trước khi đăng xuất.

**Thử lại khi lỗi:** sau 3, 8, 20, 45, 90, 180 giây. Lỗi quyền hoặc thiếu cơ sở dữ liệu: tối thiểu 60 giây.

**Nguyên tắc yêu cầu đều được đáp ứng:**
- **Lưu trên máy trước** ✅: mọi thao tác ghi LocalStorage ngay.
- **Đồng bộ khi có kết nối** ✅.
- **Không báo thành công khi máy chủ chưa xác nhận** ✅: trạng thái "Đã lưu" chỉ đặt sau khi giao dịch được máy chủ xác nhận. Test ĐB5 và ĐB6 kiểm cả trường hợp **máy chủ đã ghi nhưng mất phản hồi**: báo chưa lưu, lượt sau không ghi trùng.
- **Tải lại trang khi đang đồng bộ** ✅:
  - Dữ liệu đã nằm trên máy, và cờ `dirty` được giữ.
  - Ghi nhiều phần thì lưu tiến độ ghi sau từng phần; mở lại trang thì tiếp tục (test ĐB7).
- **Mất mạng** ✅: học bình thường. Thanh trên báo "📴 Mất mạng" kèm lời nhắn "Tiến độ vẫn được lưu trên máy này…". Có mạng lại thì tự đồng bộ.
- **Máy có mạng nhưng không tới được máy chủ** (như hiện nay, khi Firestore chưa được tạo) ✅: báo "Chưa kết nối được máy chủ dữ liệu", không báo nhầm "Mất mạng".
- **Thiết bị mới** ✅: chờ lượt đồng bộ đầu rồi mới hiện tiến độ (không hiện bản rỗng rồi nhảy). Lần sau mở là hiện ngay từ bản trên máy.

**Trạng thái trên giao diện:**
- Nút trên thanh đầu trang, mỗi trạng thái kèm lời giải thích trong `title` / `aria-label`:
  - ☁️ Đã lưu;
  - 🔄 Đang lưu…;
  - ⏳ Chờ lưu;
  - 📴 Mất mạng / Chưa kết nối;
  - ⚠️ Chưa lưu được.
- Khi mất mạng hoặc lỗi: thêm dòng thông báo ở đầu nội dung.
- Trang Tài khoản có thẻ "Đồng bộ": thời điểm đồng bộ cuối và nút "Đồng bộ ngay".
- Ở 360px chỉ hiện biểu tượng.

## 5. Cách xử lý xung đột

Phép gộp `mergeProgress` **giao hoán, kết hợp, luỹ đẳng**: gộp theo thứ tự nào, lặp lại bao nhiêu lần cũng ra cùng kết quả. Test NT2 kiểm 400 bộ ngẫu nhiên có cả thế hệ, chủ dữ liệu và trường lạ. Nhờ vậy hai máy luôn hội tụ, **không cần chọn một bên thắng theo thời gian**.

| Dữ liệu | Quy tắc gộp | Vì sao an toàn |
|---|---|---|
| Lượt trả lời câu hỏi | **Hợp theo ID lượt** (ID ngẫu nhiên, khác nhau trên mọi máy) | Không mất lượt nào, không đếm trùng |
| Phần đã xong / bài đã hoàn thành / đã xem / mở SGK | **Thời điểm sớm nhất** có ở một bên | Đã xong thì không bao giờ "chưa xong" lại |
| Bước khám phá, ví dụ đã xem | Hợp | |
| Lượt luyện tập | Hợp theo ID | Thống kê tính lại từ bản ghi, không cộng dồn hai lần |
| Bài kiểm tra | Hợp theo ID → giữ 30 bài mới nhất (cùng quy tắc với khi lưu) | Hết dao động 30 ↔ 61 |
| Biệt danh, cài đặt | Bản sửa sau thắng theo **thời điểm logic** (`clock`); trùng thì so nội dung (cố định) | Sửa **sau khi đã thấy** bản của máy khác luôn thắng, dù đồng hồ máy chạy nhanh hay chậm (test NT4, ĐB12). Chỉ hai bản sửa **đồng thời**, chưa thấy nhau, mới so thời điểm |
| "Lần trả lời gần nhất" | Theo thời điểm logic | Như trên |
| Bài vừa học | Mỗi bài lấy thời điểm mới nhất, giữ 8 bài | Như v1 |
| Xoá toàn bộ tiến độ | **Thế hệ lớn hơn thắng toàn bộ** | Dữ liệu trước lần xoá (cloud, máy khác, tab khác, máy đang offline) không quay lại. Hai máy cùng xoá (cùng thế hệ) thì giữ dữ liệu học **sau** lần xoá của cả hai |
| Hai chủ khác nhau | **Không gộp** (ném `OwnerMismatchError`; `planSync` trả `owner-mismatch`) | Không trộn hai tài khoản |
| Ghi đồng thời lên cloud | Giao dịch có điều kiện theo `rev`; bên ghi sau đọc lại và gộp lại (tối đa 6 lượt) | Không mất thao tác của máy nào (test ĐB4) |
| Hai tab cùng máy | Lưu = đọc → gộp → ghi; tab nhận sự kiện `storage` thì **gộp** (trước đây thay thế) | Test NT5, ĐB9, TB1 |

⚠️ **Đánh đổi:** máy đang offline học thêm, trong khi máy khác đã "Xoá toàn bộ tiến độ". Khi có mạng, phần học thêm đó **không** lên tài khoản, vì lệnh xoá thắng. Phần ấy được giữ **một bản sao trên máy** (`…:before-reset`), không mất hẳn. Không thể biết chắc phần nào xảy ra "trước" lệnh xoá nếu không tin đồng hồ máy, nên chọn cách an toàn là tôn trọng lệnh xoá.

## 6. Cách xử lý dữ liệu khách

- Chưa đăng nhập: website dùng như trước. Tiến độ khách nằm ở `v2:guest`; chuyển đổi v1 và sao lưu **không đổi**.
- **Khi đăng ký hoặc đăng nhập trên máy có tiến độ khách:**
  - Hộp thoại hỏi: *"Đưa tiến độ trên máy này vào tài khoản?"*, kèm tóm tắt (số bài đã học xong, đang học, câu đã trả lời, lượt luyện tập, bài kiểm tra).
  - **Không tự nhập.** Tiêu điểm đặt ở tiêu đề, nên Enter không chọn được nút nào. Tab chỉ đi trong hộp. Esc hoặc bấm ra ngoài = "để sau".
  - **Đưa vào tài khoản** (`mergeGuestIntoAccount(…, { confirmed: true })`):
    - tiến độ khách được **cộng vào** tài khoản, không xoá gì của tài khoản;
    - được gắn chủ và thế hệ của tài khoản;
    - tên và cài đặt của tài khoản được **giữ**; tài khoản chưa có tên thì lấy tên khách;
    - nhập lại nhiều lần không nhân đôi.
  - **Để riêng:** tiến độ khách vẫn ở trên máy, thấy lại khi đăng xuất. Có thể nhập sau ở trang Tài khoản (thẻ "Tiến độ khách trên máy này").
- **Đăng nhập tài khoản đã có:** không bao giờ ghi đè cloud bằng dữ liệu khách. Bộ máy đồng bộ **chỉ** làm việc với vùng `v2:acct:<uid>`.
- **Đăng xuất:** về `v2:guest`. Dữ liệu tài khoản **không hiện** ở chế độ khách: ProgressProvider được tạo lại bằng `key` khác (test AU-O1).
- **Đăng nhập tài khoản khác:** vùng `v2:acct:<uid khác>` riêng. Bản trên máy mang chủ khác thì bị **cách ly** (test ĐB10, SP1, SP2).
- **Tiến độ khách gốc, v1 và bản sao lưu không bị đổi** trong mọi luồng (test ĐB11, PR2).

## 7. Bảo mật và Security Rules

**Tóm tắt `firestore.rules`** (dán vào Firebase Console):
- Chỉ `request.auth.uid == uid` mới đọc/ghi được `users/{uid}` và 6 nhóm con đã biết.
- Không liệt kê được danh sách người dùng (`list: if false`).
- Đường dẫn khác: từ chối, vì không có quy tắc mở cho mọi người.
- Tài liệu gốc:
  - tạo mới phải có `rev == 1`;
  - mỗi lần sửa phải tăng `rev` **đúng 1**;
  - `gen` **không được giảm**: một máy cũ hay bị sửa không thể "khôi phục" dữ liệu đã xoá bằng cách ghi lại thế hệ cũ.
- Tài liệu con phải có `rev`, `gen` là số nguyên; `nickname` ≤ 30 ký tự.

**Phía website:**
- uid luôn lấy từ Firebase Auth.
- Lớp Firestore chờ Auth khôi phục xong và kiểm tra `auth.currentUser.uid === uid` rồi mới gọi máy chủ.
- Không có Admin SDK hay service account trong frontend. Không lưu mật khẩu ở đâu cả.

**Cấu hình:**
- Đọc từ biến môi trường.
- `.env.local` (chứa giá trị thật) bị `.gitignore` chặn.
- `.env.example` chỉ có tên biến.
- Cấu hình Web của Firebase không phải mật khẩu (nó nằm trong mã chạy trên trình duyệt); bảo vệ thật nằm ở Auth + Rules. Vẫn để ngoài repo theo đúng quy tắc của CLAUDE.md.

**Quyền riêng tư (học sinh lớp 2):**
- Chỉ thu thập email + mật khẩu (Firebase giữ) và biệt danh tuỳ chọn.
- Đăng ký ghi rõ "Không cần tên thật".
- Không Analytics.

**Mức kiểm chứng:**
- ❓ Rules **chưa được kiểm thử trên máy chủ thật**, vì Firestore chưa sẵn sàng. `npm run check:firebase` có sẵn 6 mục SR1–SR6 cho việc này.
- ✅ Đã kiểm bằng mô phỏng:
  - mọi dữ liệu bộ máy đồng bộ ghi (tạo mới, cập nhật, xoá tiến độ) đều thoả điều kiện của rules (mô phỏng bằng JS);
  - quy tắc theo uid đã được kiểm trên Firestore giả lập (test ĐB10).

⚠️ `npm audit` báo 4 lỗ hổng mức cao trong `@grpc/grpc-js`, phụ thuộc của bản **Node** của firebase, chỉ dùng ở `scripts/firebase-check.mjs`. Gói này **không có trong bản build cho trình duyệt**.

## 8. File đã tạo và chỉnh sửa

**Tạo mới:**
| File | Nội dung |
|---|---|
| `src/services/firebase/config.js`, `client.js` | Cấu hình từ biến môi trường; khởi tạo một lần, tải theo nhu cầu |
| `src/services/firebase/firestoreRemote.js` | Lớp Firestore: đọc toàn bộ / phần thay đổi, giao dịch có điều kiện, nghe tài liệu gốc |
| `src/services/firebase/authErrors.js` | Thông báo lỗi tiếng Việt, kiểm tra form, nhãn trạng thái đồng bộ |
| `src/services/sync/syncEngine.js` | Bộ máy đồng bộ |
| `src/services/accountStore.js` | Bộ nhớ trên máy của từng tài khoản, thông tin đồng bộ, gợi ý đăng nhập, quyết định nhập khách |
| `src/services/accountSession.js` | Phiên khách / phiên tài khoản |
| `src/domain/cloudDocs.js` | Tiến độ v2 ↔ tài liệu Firestore, mã băm (hàm thuần) |
| `src/context/AuthContext.jsx`, `SessionContext.jsx` | Đăng nhập; chọn phiên, `useSync()` |
| `src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `AccountPage.jsx` | 4 trang mới |
| `src/components/account/AuthShell.jsx`, `AccountWidgets.jsx` | Khung form, nút trạng thái, RequireAuth, hộp thoại nhập khách |
| `src/styles/account.css` | Kiểu cho các phần trên (dùng token màu đã đạt tương phản) |
| `firestore.rules` | Security Rules |
| `.env.example` | Mẫu biến môi trường (để trống) |
| `.env.local` | Cấu hình thật của `mathkids-190ad`. **Bị .gitignore chặn, không lên Git** |
| `scripts/firebase-check.mjs` | Kiểm tra trên Firebase thật (`npm run check:firebase`) |
| `scripts/tests/syncFoundation.test.mjs` (8), `accountSync.test.mjs` (15), `authErrors.test.mjs` (3), `fakeFirestore.mjs` | Test mới + Firestore giả lập |
| `FIREBASE_COMPLETE_REPORT.md` | Báo cáo này |

**Chỉnh sửa:**
| File | Thay đổi |
|---|---|
| `src/domain/progressModel.js` | Trường `owner/gen/resetAt/clock`; giữ trường lạ; `nextTime`, `withClock`, `canonicalTests`, `combineOwner`, `OwnerMismatchError`, `MAX_TESTS`, `RECENT_LIMIT` |
| `src/domain/merge.js` | Gộp theo thế hệ, chủ dữ liệu, trường lạ, 30 bài kiểm tra; `mergeGuestIntoAccount` giữ tên/cài đặt tài khoản và gắn chủ/thế hệ |
| `src/domain/legacyActions.js` | `saveTestResult` dùng `canonicalTests`; `resetProgress(p, now)` tăng thế hệ |
| `src/domain/sync.js` | `planSync` chặn khi khác chủ (`owner-mismatch`) |
| `src/services/storage.js` | `saveMerged` (đọc → gộp → ghi), `read()`; `save()` giữ giao diện cũ |
| `src/context/ProgressContext.jsx` | Tải bất đồng bộ (màn hình "Đang tải…"); lưu bằng `saveMerged`; **gộp** khi tab khác hoặc cloud gửi dữ liệu; đồng hồ logic cho mọi thao tác; `importGuestProgress`, `newId` |
| `src/App.jsx` | AuthProvider + SessionProvider; 4 route mới |
| `src/components/layout/AppLayout.jsx` | Nút tài khoản/trạng thái, thông báo mất kết nối, hộp thoại nhập khách |
| `src/data/navigation.js` | Mục "Tài khoản" trong thanh bên |
| `src/pages/SettingsPage.jsx` | Lời giải thích theo chế độ (khách / tài khoản); cảnh báo xoá trên mọi máy |
| `src/pages/TestSessionPage.jsx` | ID bài kiểm tra có phần ngẫu nhiên (chỉ dòng tạo ID) |
| `src/main.jsx` | Nạp `account.css` |
| `scripts/tests/merge.test.mjs`, `sync.test.mjs` | 3 khẳng định theo hành vi cũ được cập nhật **có chủ đích** (30 bài kiểm tra khi gộp; giữ trường lạ), có ghi chú lý do |
| `.github/workflows/deploy.yml` | Truyền `VITE_FIREBASE_*` từ repository Variables vào bước Build |
| `package.json`, `package-lock.json` | Thêm `firebase@^13.4.0` (gói duy nhất cài thêm) và script `check:firebase` |
| `CLAUDE.md` | Cập nhật mô tả hệ thống (mục 1–4, 6–8, 10) |

**Không đổi:**
- nội dung SGK, `public/sgk`, `References`;
- 75 bài, 825 câu, cấu trúc câu hỏi, logic chấm;
- luật học 8 phần;
- chuyển đổi v1 → v2 và sao lưu;
- `vite.config.js`, `index.html`, `.gitignore`.

## 9. Kết quả kiểm thử

Mọi kết quả dưới đây là lần chạy thật trên máy, chạy **lần lượt** (không song song). Bộ kiểm thử trình duyệt cuối chạy trên bản build cuối (`dist/assets/index-BWdWIgrN.js`).

### 9.1 Test Node: `node --test scripts/tests/*.test.mjs` → ✅ **155/155 đạt**, 0 lỗi
| Nhóm | Số test | Ghi chú |
|---|---|---|
| Tiến độ + storage (cũ) | 96 | Vẫn đạt. 1 khẳng định (test 26) cập nhật có chủ đích: gộp giữ 30 bài kiểm tra |
| Đồng bộ hàm thuần `sync.test.mjs` (cũ) | 18 | 2 khẳng định cập nhật có chủ đích: SY12 giữ trường lạ, SY18 giữ 30 bài |
| Nền tảng tài khoản `syncFoundation.test.mjs` (mới) | 8 | NT1–NT8 (bảng mục 10) |
| Đồng bộ nhiều thiết bị `accountSync.test.mjs` (mới) | 15 | Bộ máy đồng bộ + **lớp Firestore thật của website** trên Firestore giả lập |
| Thông báo lỗi `authErrors.test.mjs` (mới) | 3 | |
| Sinh câu hỏi, tải PDF (cũ) | 6 + 9 | |

**15 kịch bản đồng bộ (ĐB1–ĐB15), tất cả ✅:**

| Test | Kịch bản |
|---|---|
| ĐB1 | Thiết bị mới khôi phục đúng tiến độ và vị trí học |
| ĐB2 | Đồng bộ lặp lại không ghi gì, chỉ đọc 1 tài liệu |
| ĐB3 | Hai máy cùng học thì hội tụ, không mất và không trùng lượt |
| ĐB4 | Xung đột giao dịch: máy ghi sau đọc lại và gộp lại |
| ĐB5 | Mất mạng: không báo thành công; có mạng lại thì tự đồng bộ |
| ĐB6 | Máy chủ đã ghi nhưng mất phản hồi: không báo thành công, không ghi trùng |
| ĐB7 | Tải lại trang giữa lúc ghi nhiều phần (520 lượt luyện tập): mở lại tiếp tục, đủ và không trùng |
| ĐB8 | Xoá tiến độ: cloud và máy khác trống; dữ liệu cũ của máy offline không quay lại, còn bản sao trên máy |
| ĐB9 | Hai tab cùng tài khoản |
| ĐB10 | Hai tài khoản trên cùng máy tách biệt; quy tắc uid chặn đọc/ghi chéo; bộ nhớ sai chủ bị cách ly |
| ĐB11 | Dữ liệu khách (kể cả v1): không tự gộp; đồng ý thì nhập; nhập lại không nhân đôi; v1, v1:backup, v2:guest giữ nguyên từng ký tự |
| ĐB12 | Máy có đồng hồ nhanh 1 ngày không làm mất sửa đổi mới hơn |
| ĐB13 | 30 bài kiểm tra mỗi máy: sau đồng bộ cùng 30 bài, cloud 30 tài liệu, không dao động |
| ĐB14 | Cloud thuộc phiên bản mới hơn: chặn, không ghi |
| ĐB15 | Dữ liệu rất lớn: 2108 tài liệu, lớn nhất 10,7 KB |

### 9.2 Validator và build
- `npm run validate:lessons` → ✅ 75 bài, 825 câu, "Không có lỗi". Ngoại lệ duy nhất là `[bai-14] "9 + 5 bằng 13"` (đã duyệt).
- `npm run build` → ✅ thành công. Có `dist/404.html`. Firebase nằm ở các chunk riêng, tải theo nhu cầu.

### 9.3 Firebase THẬT: `npm run check:firebase` (06/12/2026)
| Mục | Kết quả |
|---|---|
| AU1 Đăng ký tài khoản mới | ✅ |
| AU2 Email đã tồn tại bị từ chối | ✅ `auth/email-already-in-use` → "Email này đã có tài khoản rồi…" |
| AU3 Đăng nhập sai mật khẩu | ✅ `auth/invalid-credential` → "Email hoặc mật khẩu chưa đúng…" |
| AU4 Đăng nhập đúng trên thiết bị thứ hai | ✅ |
| AU5 Đăng xuất rồi đăng nhập lại | ✅ |
| AU6 Gửi thư đặt lại mật khẩu | ✅ Firebase nhận yêu cầu (hộp thư `@example.com` không có thật) |
| FS1 Lưu tiến độ lên Firestore | ❌ `PERMISSION_DENIED: Permission denied on the service` → **Firestore chưa sẵn sàng** (mục 11, 12) |
| FS2–FS4, SR1–SR6 | Không chạy được, vì FS1 thất bại |
| Dọn dẹp | ✅ cả 2 tài khoản thử đã bị xoá |

Thăm dò trước khi viết mã (không tạo dữ liệu):
- Đăng nhập email giả → `INVALID_LOGIN_CREDENTIALS`. Chứng tỏ Email/Password **đã bật** và bảo vệ chống dò email **đang bật**.
- Đọc Firestore (kèm ID token hợp lệ của một tài khoản thử, sau đó đã xoá tài khoản này) → `PERMISSION_DENIED … on the service`.

### 9.4 Trình duyệt: tài khoản + đồng bộ → ✅ **35/35 đạt** (bản code cuối)
**Cách dựng:**
- Chrome headless, hai **browser context** tách biệt làm "máy A" (1366px, sáng) và "máy B" (360px, tối).
- **Firebase Auth THẬT**: tài khoản `mk-e2e-…@example.com`, đã xoá sau khi chạy.
- Firestore **giả lập qua HTTP**: chỉ thay hàm `loadFirestore`; bộ máy đồng bộ, lớp Firestore và toàn bộ giao diện là mã thật.

| Nhóm | Các mục (đều ✅) |
|---|---|
| Đăng ký / đăng nhập / đăng xuất / quên mật khẩu | AU-R1 (nhập lại mật khẩu sai), AU-R2 (đăng ký), AU-R3 (email đã có), AU-L1 (sai mật khẩu), AU-L2 (đăng nhập bằng Enter → quay lại trang đã mở), AU-G1 & AU-O2 (`/tai-khoan` khi chưa đăng nhập → Đăng nhập), AU-O0 & AU-O1 (đăng xuất về trang chủ, chế độ khách), AU-F1 (quên mật khẩu) |
| Giữ đăng nhập | AU-P1 (tải lại trang: vẫn đăng nhập, đúng "Bước 2/8", không chớp dữ liệu khách), AU-P2 (sau tải lại không có yêu cầu nào bị từ chối) |
| Dữ liệu khách | GI1 (hỏi sau đăng ký; tiêu điểm ở tiêu đề; Enter không chọn; Tab trong hộp), GI2 (chưa đồng ý → chưa nhập), GI3 (đồng ý → nhập), GI4 (máy không có dữ liệu khách → không hỏi), SP1 ("Để riêng" → tài khoản 2 trống), PR2 (tiến độ khách không đổi suốt phiên tài khoản) |
| Đồng bộ | SY1 ("Đã lưu" chỉ sau khi máy chủ xác nhận), SY2, SY3 (máy B khôi phục), SY4 (máy B học tiếp đúng phần), SY5 (B đổi biệt danh → A tự thấy, không tải lại) |
| Mất mạng | OF1 (vẫn học, lưu trên máy, nhãn "📴 Mất mạng" + dòng nhắc), OF2 (có mạng lại → tự đồng bộ) |
| Hai tab | TB1 (tab 1 đổi cài đặt, tab 2 học bài: cả hai tab và cloud có đủ) |
| Xoá tiến độ | RS1 (cảnh báo "MỌI máy"; cloud còn 0 tài liệu bài học; máy A trống 0/75, không quay lại) |
| Tách biệt / riêng tư | SP2 (2 vùng tài khoản + vùng khách riêng), PR1, PR3 (không lưu mật khẩu; khoá MathKids không chứa email) |
| Giao diện | UI1–UI4 (nút Đăng nhập; biệt danh; 360px không tràn ngang), A11Y1 (tương phản: sáng 5,27:1, tối 12,64:1) |

**Lỗi phát hiện trong quá trình kiểm thử, đã sửa và kiểm thử lại:**
1. Bộ máy đồng bộ kẹt mãi ở "offline" sau khi có mạng lại (lỗi ném đồng bộ trong hàm async). Bắt được ở test Node ĐB5.
2. Tải lại trang thì lượt đồng bộ đầu có thể gọi Firestore trước khi Auth khôi phục xong, nên bị từ chối và phải chờ 60 giây. Phát hiện khi viết kịch bản tải lại trang. Lớp Firestore nay chờ `authStateReady()` và kiểm tra uid; AU-P2 xác nhận không còn yêu cầu nào bị từ chối.
3. Bấm "Đăng xuất" thì trang lại về "Đăng nhập" thay vì trang chủ. Bắt được ở AU-O0.

### 9.5 Hồi quy các chức năng cũ (bộ kiểm thử trình duyệt của Giai đoạn 1)
Chạy trên bản build cuối (chế độ khách, Firebase đã cấu hình, nên Auth được tải nền khi trình duyệt rảnh):
| Bộ kiểm thử | Kết quả |
|---|---|
| Hồi quy 18 kịch bản: quét 17 route × (1366/360) × (sáng/tối), học trọn bài 1 qua 8 phần, phím Enter, SGK dạng modal, trang SGK độc lập, kiểm tra, luyện tập… | ⚠️ 10 lần chạy: **6 lần 18/18**, 4 lần 17/18. Cả 4 lần đều hỏng cùng một chỗ (kịch bản D, giải thích bên dưới); 17 kịch bản còn lại luôn đạt. Trên bản build trước 3 sửa đổi cuối: 18/18 |
| Phím Enter (1366 sáng, 360 tối) | ✅ 38/38 + 38/38 |
| Hộp thoại "Nộp bài nhé?" (1366/360 × sáng/tối) | ✅ 43/43 × 4 |
| ui-check (trạng thái giao diện) | ✅ chạy xong, mã thoát 0 |
| Đo SGK (tải PDF) | ✅ chạy xong, mã thoát 0 |

**Kịch bản D chập chờn (⚠️ do thời gian của kịch bản, không phải lỗi ứng dụng; đã kiểm chứng bằng số đo):**
- Kịch bản bấm Enter 3 lần liên tiếp sau khi chấm câu khởi động. Lúc đó con trỏ nằm ở `BODY` (hành vi có từ Giai đoạn 1).
- Lần Enter thứ ba:
  - tới trong **350 ms** (khoảng chống bấm đúp): bị bỏ qua → kịch bản đạt. Đo được 321–332 ms ở các lần đạt.
  - tới sau 350 ms: đúng quy tắc Enter trong CLAUDE.md ("con trỏ không ở nút hay ô nhập → Tiếp tục"), ứng dụng chuyển sang phần Khám phá, nên kịch bản không còn thấy nút "Làm lại". Đo được **359 ms** ở lần hỏng.
- Không chấm hai lần: số lượt thử vẫn là 1.
- Ở trạng thái mới, nút "Tiếp tục" xuất hiện cùng khung hình với trang 20/20 lần, không lần nào biến mất.
- Việc tải Firebase Auth nền có thể làm phím bấm qua CDP chậm thêm vài chục ms, nên trường hợp này lộ ra thường hơn trước.
- Đề xuất: sửa kịch bản kiểm thử (khoá thời gian giữa các lần Enter), không sửa ứng dụng.

### 9.6 Tương phản (bộ đo của Giai đoạn 1, chạy trên bản build có nút tài khoản)
- 1366px và 360px, sáng và tối: số mục chưa đạt **không đổi** so với lần đo cuối Giai đoạn 1 (45 / 44 nhóm). Đó đều là các mục cũ đã báo ở `STAGE_1_FINAL_REPORT.md`, như viền ô nhập, sao đánh giá.
- **Không có mục mới** từ nút tài khoản, trang Đăng nhập/Đăng ký hay thông báo đồng bộ.
- Hai bộ đo này chạy trên bản build trước 3 sửa đổi cuối. Các sửa đổi đó không đổi CSS hay màu.

## 10. Những phần đã hoàn thành

| Tiêu chí hoàn thành | Trạng thái | Bằng chứng |
|---|---|---|
| Người dùng đăng ký được tài khoản | ✅ | AU1 (Node, Firebase thật), AU-R2 (trình duyệt, Firebase thật) |
| Đăng nhập và đăng xuất được | ✅ | AU4, AU5, AU-L1, AU-L2, AU-O0, AU-O1 |
| Trạng thái đăng nhập được duy trì | ✅ | AU-P1 (tải lại trang vẫn đăng nhập, đúng vị trí học) |
| Đặt lại được mật khẩu | ✅ phía website · ❓ hộp thư | AU6, AU-F1: Firebase nhận yêu cầu gửi thư. Chưa mở thư thật, vì tài khoản thử dùng `@example.com` |
| Tiến độ học tập được lưu trên Firebase | ✅ mã + giả lập · ❓ Firestore thật | ĐB1–ĐB15, SY1–SY5. Firestore thật chưa sẵn sàng (FS1) |
| Đăng nhập trên thiết bị khác khôi phục được tiến độ | ✅ (giả lập) | ĐB1, SY3, SY4 (học tiếp đúng "Bước 2/8") |
| Thay đổi trên một thiết bị đồng bộ sang thiết bị khác | ✅ (giả lập) | ĐB3, ĐB4, SY5 (B đổi → A tự thấy, không tải lại) |
| Dữ liệu các tài khoản tách biệt | ✅ phía website · ❓ rules thật | ĐB10, SP1, SP2, PR3; rules mô phỏng |
| Không mất dữ liệu LocalStorage cũ | ✅ | ĐB11, PR2; 96 test tiến độ/storage cũ vẫn đạt; v1 / v1:backup / v2:guest giữ nguyên |
| Chức năng học tập hiện tại vẫn hoạt động | ✅ (⚠️ 1 kịch bản kiểm thử chập chờn do thời gian) | Hồi quy 17–18/18, Enter 38/38 × 2, hộp thoại 43/43 × 4, ui-check, đo SGK, đo tương phản (mục 9.5–9.6) |
| Test và production build đạt | ✅ | 155/155, validator "Không có lỗi", build thành công |

**7 lỗi trong `STAGE_2_DATA_AUDIT.md`:**
| Lỗi | Cách sửa | Test |
|---|---|---|
| R1 Xoá tiến độ bị cloud khôi phục | Thế hệ `gen`; thế hệ lớn hơn thắng toàn bộ; cloud xoá tài liệu cũ; rules cấm giảm `gen` | NT1, ĐB8, RS1 |
| R2 Giới hạn 30 bài kiểm tra mâu thuẫn với gộp | `canonicalTests` dùng chung khi lưu và khi gộp | NT3, ĐB13 |
| R3 ID bài kiểm tra có thể trùng | Thêm 8 ký tự ngẫu nhiên vào ID | (mã) TestSessionPage; hợp theo ID ở NT2 |
| R4 Phụ thuộc đồng hồ máy | Đồng hồ logic `clock` + `nextTime` | NT4, ĐB12 |
| R5 Hai tab ghi đè nhau | Lưu = đọc → gộp → ghi; nhận sự kiện storage thì gộp; Web Locks cho đồng bộ | NT5, ĐB9, TB1 |
| R6 Không có định danh; chuẩn hoá bỏ trường lạ | `owner` + `OwnerMismatchError`; giữ trường lạ | NT6, ĐB10 |
| R7 Tải dữ liệu đồng bộ (sync) | ProgressProvider nhận `load()` trả Promise (màn hình đang tải); thiết bị mới chờ cloud | ĐB1, SY3 (trình duyệt) |

## 11. Những phần chưa hoàn thành và lý do

| Phần | Lý do | Cần làm |
|---|---|---|
| ❓ Lưu và đọc trên **Cloud Firestore thật** | Máy chủ Firestore của `mathkids-190ad` trả `PERMISSION_DENIED: Permission denied on the service` cho mọi yêu cầu (kể cả khi đã đăng nhập). Nhiều khả năng **cơ sở dữ liệu chưa được tạo**. Tôi không có quyền vào Firebase Console. | Mục 12, bước 1–2, rồi `npm run check:firebase` |
| ❓ **Security Rules trên máy chủ thật** | Như trên. Rules đã viết (`firestore.rules`) nhưng chưa được dán và chưa thể kiểm thử thật. Không có Firestore Emulator: máy chỉ có Java 8, emulator cần Java 11+ và cài thêm `firebase-tools`. | Mục 12, bước 2; `check:firebase` có SR1–SR6 |
| ❓ Website trên GitHub Pages có chức năng tài khoản | Cấu hình Firebase không đưa vào repo. Cần khai báo biến trên GitHub và push (tôi không push). | Mục 12, bước 3–4 |
| ❓ Thư đặt lại mật khẩu / xác minh tới hộp thư thật | Tài khoản thử dùng tên miền thử nghiệm `@example.com` (không có hộp thư). Chỉ xác nhận được Firebase đã nhận yêu cầu. | Thử bằng email thật của anh/chị (mục 13) |
| ⚠️ Máy offline học thêm trong khi máy khác "Xoá toàn bộ tiến độ" | Lệnh xoá thắng (an toàn, không dựa vào đồng hồ máy). Phần học thêm chỉ còn bản sao trên máy đó (`…:before-reset`), chưa có giao diện khôi phục. | Có thể làm giao diện khôi phục sau nếu cần |
| ⚠️ Đồng hồ máy chạy rất sai (ví dụ năm 2100) | Đồng hồ logic sẽ "kéo" thời điểm của mọi thao tác sau đó lên theo; thời điểm hiển thị có thể sai. Không mất dữ liệu. | Theo dõi; có thể thêm giới hạn lệch |
| ⚠️ Dữ liệu v1 giống hệt nhau được chuyển đổi trên 2 máy (R6 cũ, rất hiếm) | Bộ đếm luyện tập v1 có thể bị cộng hai lần khi nhập cả hai vào một tài khoản. Không xảy ra khi chỉ một máy có dữ liệu v1. | Giữ nguyên, đã ghi nhận |
| ⚠️ Kịch bản hồi quy D chập chờn | Kịch bản bấm Enter lần 3 sau 350 ms thì ứng dụng làm đúng quy tắc ("Tiếp tục"), nhưng kịch bản lại chờ nút "Làm lại". Đây là thời gian của kịch bản, không phải lỗi ứng dụng (mục 9.5) | Sửa kịch bản kiểm thử (nằm ngoài repo) |
| ⚠️ Bản build lớn | Chunk chính ~1 MB (do nội dung 75 bài, có từ trước). Firebase được tách chunk và tải theo nhu cầu: Auth ~37 KB gzip, Firestore ~174 KB gzip | Không bắt buộc |
| ⚠️ `npm audit`: 4 lỗi mức cao trong `@grpc/grpc-js` | Phụ thuộc của bản Node của firebase, chỉ dùng trong `scripts/firebase-check.mjs`; không có trong bản build trình duyệt | Theo dõi bản cập nhật của firebase |

## 12. Các thao tác chủ dự án cần thực hiện

**Bước 1 – Tạo Cloud Firestore** (bắt buộc)
1. Mở https://console.firebase.google.com → dự án **mathkids-190ad**.
2. Menu trái → **Build → Firestore Database** → **Create database**.
3. Chọn **Standard edition** (nếu được hỏi), Database ID để **(default)**.
4. Location: chọn gần Việt Nam, ví dụ **asia-southeast1 (Singapore)**. Không đổi được sau này.
5. Chế độ: chọn **Start in production mode** (khoá mọi truy cập). **Không** chọn test mode, vì test mode mở cho mọi người trong 30 ngày.
6. Bấm **Create** và chờ tạo xong.

**Bước 2 – Dán Security Rules** (bắt buộc)
1. Firestore Database → tab **Rules**.
2. Xoá nội dung cũ, dán **toàn bộ** file `firestore.rules` trong thư mục dự án.
3. Bấm **Publish**.

**Bước 3 – Kiểm tra trên máy chủ thật**
- Trong thư mục dự án chạy `npm run check:firebase`.
- Script tạo 2 tài khoản thử `mk-test-…@example.com`, kiểm Auth, Firestore, Security Rules và xoá tiến độ, rồi **tự xoá** tài khoản và dữ liệu thử.
- Kỳ vọng: mọi mục ✔ (AU1–AU6, FS1–FS4, SR1–SR6).
- Nếu FS1 vẫn báo `permission-denied` hoặc "client is offline":
  - Google Cloud Console → **APIs & Services → Library** → bật **Cloud Firestore API**.
  - **Credentials** → khoá API "Browser key (auto created by Firebase)" → nếu có *API restrictions*, thêm **Cloud Firestore API**.

**Bước 4 – Cấu hình cho GitHub Pages**
1. GitHub → repository **trung-son/MathKids** → **Settings → Secrets and variables → Actions → tab Variables → New repository variable**.
2. Tạo 6 biến, giá trị lấy từ firebaseConfig anh/chị đã cung cấp (cũng có trong `.env.local` trên máy):

| Tên biến | Giá trị |
|---|---|
| `VITE_FIREBASE_API_KEY` | apiKey |
| `VITE_FIREBASE_AUTH_DOMAIN` | `mathkids-190ad.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `mathkids-190ad` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `mathkids-190ad.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `997170145134` |
| `VITE_FIREBASE_APP_ID` | `1:997170145134:web:a567e1db96515cbee4837f` |

3. Kiểm tra lại các thay đổi, rồi tự commit và push lên `main`. Tôi không commit hay push. **Đừng** commit `.env.local`: `.gitignore` đã chặn file này.

**Bước 5 – Nên làm (không bắt buộc)**
- **Authentication → Settings → Authorized domains:** thêm `trung-son.github.io`. Đăng nhập email/mật khẩu hiện **không cần** bước này, nhưng sẽ cần nếu sau này dùng liên kết quay lại website trong thư hoặc đăng nhập Google.
- **Authentication → Templates:** kiểm tra mẫu thư "Password reset" và "Email address verification". Website đã đặt ngôn ngữ thư là tiếng Việt. Có thể sửa tên người gửi thành "MathKids".
- **Authentication → Settings → User actions / Email enumeration protection:** đang **bật** (khuyến nghị giữ nguyên). Kiểm thử cho thấy đăng nhập sai trả `INVALID_LOGIN_CREDENTIALS`.

## 13. Hướng dẫn chạy và kiểm tra sau triển khai

**Trên máy (đã có `.env.local`):**
```bash
npm install                      # cài firebase (đã có trong package-lock.json)
npm run dev                      # http://localhost:5173
node --test scripts/tests/*.test.mjs   # 155 test, không cần mạng
npm run validate:lessons
npm run build
npm run check:firebase           # sau khi làm bước 1–2 ở mục 12
```

**Kiểm tra bằng tay** (sau bước 1–4; nên dùng email thật của anh/chị):
1. Mở website ở chế độ khách, học vài phần của một bài. Góc trên có nút **🔑 Đăng nhập**.
2. **Đăng ký:** biệt danh, email, mật khẩu. Ngay sau đó hộp thoại hỏi *"Đưa tiến độ trên máy này vào tài khoản?"* → chọn **Đưa vào tài khoản**.
3. Góc trên chuyển **🔄 Đang lưu… → ☁️ Đã lưu**. Trong Firebase Console → Firestore Data thấy `users/<uid>` với các nhóm `profile`, `settings`, `progress`, `lessons`…
4. **Máy thứ hai** (hoặc cửa sổ ẩn danh): đăng nhập cùng tài khoản. Thấy đúng tiến độ; mở bài đang học dở thì vào đúng phần.
5. Học tiếp trên máy thứ hai. Máy thứ nhất tự cập nhật trong vài giây, không cần tải lại trang.
6. **Tắt mạng** trên một máy rồi học tiếp. Góc trên báo **📴 Mất mạng**, có dòng nhắc "Tiến độ vẫn được lưu trên máy này…". Bật mạng thì tự **☁️ Đã lưu**.
7. **Tải lại trang:** vẫn đăng nhập, vẫn đúng chỗ.
8. **Quên mật khẩu:** nhập email, mở thư và đặt mật khẩu mới, đăng nhập bằng mật khẩu mới.
9. **Đăng xuất:** về chế độ khách; thấy lại tiến độ khách, không thấy tiến độ tài khoản.
10. Đăng nhập một **tài khoản khác** trên cùng máy: không thấy dữ liệu của tài khoản trước.
11. (Tuỳ chọn) **Cài đặt → Xoá toàn bộ tiến độ** khi đang đăng nhập: tiến độ tài khoản trống trên mọi máy và trên Firestore, không quay lại. Tiến độ khách trên máy không bị ảnh hưởng.

**Nếu có lỗi:** trang **Tài khoản** (🔐 ở thanh bên, hoặc bấm nút trạng thái ở góc trên) hiện lý do bằng tiếng Việt. "Máy chủ dữ liệu chưa sẵn sàng" nghĩa là chưa làm bước 1–2.
