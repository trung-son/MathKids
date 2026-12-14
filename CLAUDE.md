# CLAUDE.md – MathKids

Hướng dẫn cho các phiên Claude Code làm việc với repository này. Trả lời và báo cáo bằng **tiếng Việt**.

## 1. Tổng quan
- **MathKids**: website học Toán cho học sinh **lớp 2**, bám sát SGK **Toán 2 – Kết nối tri thức với cuộc sống** (CT GDPT 2018).
- Giao diện và nội dung hoàn toàn bằng tiếng Việt.
- Mục tiêu: môi trường học Toán trực quan, thân thiện, dễ dùng cho trẻ.
- GĐ 3 (13/12/2026) đã thêm:
  - 8 trò chơi chơi được;
  - thành tích (XP, cấp độ, huy hiệu, chuỗi ngày, nhiệm vụ);
  - design system v2 có hoạt ảnh;
  - ảnh đại diện minh hoạ, trang chào mừng, điều khoản, xoá tài khoản;
  - giải thích đáp án, ôn câu sai.
- GĐ 4 (13/12/2026) đã thêm **Trợ lý AI** (`/tro-ly-ai`): gia sư Toán lớp 2 qua Cloudflare Worker + Workers AI, gói Free, ngân sách 0 đồng (mục 11).
  - Triển khai và cấu hình Worker: `worker/README.md`.
  - Chỉ bật khi có `VITE_AI_API_URL` (và cấu hình Firebase); thiếu thì website chạy y như cũ, không có nút AI nào.
  - **Đang chạy trên website production từ 14/12/2026** (trạng thái thực tế: mục 8).
- Khách (chưa đăng nhập): tiến độ lưu trong LocalStorage như trước.
- Có tài khoản (Firebase Authentication, email + mật khẩu). Tiến độ của tài khoản lưu trên máy trước, rồi đồng bộ với Cloud Firestore (dự án Firebase `mathkids-190ad`). Kiến trúc đồng bộ: mục 10.

## 2. Công nghệ
Phiên bản lấy từ `package.json` và `node_modules`:

| Gói | Phiên bản |
|---|---|
| react, react-dom | 19.3.1 |
| react-router-dom | 7.18.7 (`BrowserRouter`) |
| vite | 8.4.0 |
| @vitejs/plugin-react | 6.3.0 |
| pdfjs-dist | 6.5.438 (đọc PDF SGK) |
| firebase | 13.4.0 (Auth + Firestore; tải theo nhu cầu bằng dynamic import) |

- CSS thuần, có design token trong `src/styles/tokens.css`. Không dùng Tailwind hay thư viện UI.
- Không có TypeScript, ESLint hay framework test. Test chạy bằng `node --test` có sẵn của Node.
- Cấu hình Firebase đọc từ biến môi trường `VITE_FIREBASE_*`:
  - máy cá nhân: `.env.local` (bị `.gitignore` chặn; mẫu ở `.env.example`);
  - GitHub Pages: repository Variables, được `deploy.yml` truyền vào lúc build.
  - Thiếu cấu hình thì website chạy ở chế độ khách.
- Không dùng Firebase Analytics.
- Trợ lý AI (GĐ 4):
  - Cloudflare Workers (gói Free) + Workers AI (`@cf/google/gemma-4-26b-a4b-it`) + D1 (sổ đếm lượt).
  - Mã Worker ở `worker/`: JS thuần, không thư viện, không nằm trong `package.json`.
  - Website đọc `VITE_AI_API_URL` (địa chỉ Worker, công khai, không phải bí mật) từ `.env.local` / repository Variables.

## 3. Lệnh thường dùng
```bash
npm run dev                          # http://localhost:5173 (base '/')
npm run build                        # build vào dist/ (base '/MathKids/'), tạo thêm 404.html
npm run validate:lessons             # kiểm tra 75 bài / 825 câu (phải báo "Không có lỗi")
node --test scripts/tests/*.test.mjs # 235 test, không cần mạng (không có script "npm test"): trước GĐ 3 có 155, GĐ 3 thêm
                                     #   trò chơi 8, thành tích 6, giải thích/ôn câu sai 3 (= 172);
                                     #   tiến độ + storage 96, đồng bộ hàm thuần 18, nền tảng tài khoản 8,
                                     #   đồng bộ nhiều thiết bị trên Firestore giả lập 15, thông báo lỗi 3, sinh câu hỏi 6, tải PDF 9;
                                     #   GĐ 4 thêm 63: Worker 30 (aiWorker), tệp gộp 2 (aiWorkerBundle), hàm thuần AI 17 (aiDomain),
                                     #   dịch vụ gọi Worker 14 (aiTutor)
npm run check:firebase               # kiểm tra trên Firebase THẬT (Auth + Firestore + Rules + xoá tài khoản); tài khoản thử @example.com, tự xoá
node worker/build.mjs                # gộp worker/src/ → worker/dashboard/worker.js (tệp dán vào Cloudflare); quên chạy thì test AB1 báo lỗi
```
Khi chạy validator, ngoại lệ duy nhất đã được duyệt là `[bai-14] “9 + 5 bằng 13”`. Đây là câu "Đúng hay sai?" cố ý sai.

## 4. Cấu trúc
```
References/          PDF SGK gốc (không chỉnh sửa)
public/sgk/          toan2-tap1.pdf, toan2-tap2.pdf – bản dùng cho website
scripts/
  validate-lessons.mjs   validator nội dung bài học
  firebase-check.mjs     kiểm tra trên Firebase thật (chạy tay)
  tests/                 test Node cho src/domain, storage, đồng bộ (fixtures.mjs: dữ liệu giả; fakeFirestore.mjs: Firestore giả lập)
src/
  App.jsx            Routes: /, /kien-thuc, /kien-thuc/:lessonId, /bai-tap, /bai-tap/luyen-tap, /kiem-tra,
                     /kiem-tra/lam-bai, /kiem-tra/ket-qua/:resultId, /tro-choi, /tro-choi/:gameId,
                     /sgk, /sgk/:lessonId, /ho-so, /cai-dat,
                     /dang-nhap, /dang-ky, /quen-mat-khau, /dieu-khoan, /thanh-tich,
                     /tai-khoan, /chao-mung (cần đăng nhập), /tro-ly-ai?tab=…&bai=… (Trợ lý AI).
                     Trang ít dùng được lazy-load (Suspense + PageSkeleton).
                     AiProvider nằm trong SessionProvider: đổi phiên thì hội thoại AI bị xoá
  data/
    curriculum.js    CHÍNH THỨC: 14 chủ đề, 75 bài, số trang SGK (theo mục lục)
    sgk.js           CHÍNH THỨC: file PDF, pageOffset (trang PDF = trang in + 1), sgkLessonPath()
    lessons/chu-de-01.js … chu-de-14.js   nội dung đã xác minh của từng bài (8 phần)
    lessonContent.js gom nội dung, LESSON_SECTIONS (8 phần), lessonQuestions()
    questionUpdates.js  ADDED_QUESTION_IDS – câu hỏi bổ sung sau (để tương thích tiến độ cũ)
    sample/          DỮ LIỆU MẪU (gắn nhãn 🧪 trên giao diện): bộ sinh câu luyện tập, cấu hình kiểm tra, trò chơi
  domain/            HÀM THUẦN về tiến độ (không React, không LocalStorage):
    progressModel.js   mô hình v2, normalize, SECTION_KEYS
    migrate.js         chuyển đổi v1 → v2 (planMigration)
    sequence.js        luật học tuần tự 8 phần, điều kiện hoàn thành từng phần
    progression.js     reconcileAll, lessonCursor, lessonStatus, resumeLessonId
    sectionProgress.js lessonSectionView
    legacyActions.js   visit, luyện tập, kiểm tra, hồ sơ, cài đặt, reset
    merge.js           gộp tiến độ (thế hệ xoá, chủ dữ liệu, giữ 30 bài KT); mergeGuestIntoAccount (cần { confirmed: true })
    sync.js            planSync, hasMeaningfulData, guestSummary, stableStringify
    cloudDocs.js       tiến độ v2 ↔ tài liệu Firestore (mỗi nhóm/bài/lượt một tài liệu), mã băm
    games.js           lượt chơi = practiceSessions kind 'game'; gameStats (mở màn theo sao), starsFor
    rewards.js         XP, cấp độ, 24 huy hiệu, chuỗi ngày, nhiệm vụ ngày/tuần – TÍNH LẠI từ hoạt động, không lưu bộ đếm
    ai/                Trợ lý AI (hàm thuần, có test): text.js (500 kí tự, che email/SĐT, lịch sử 6 lượt), errors.js (mã lỗi → câu
                       cho trẻ), payloads.js (dữ liệu gửi cho "vì sao sai" / bài học / SGK), insights.js (phân tích học tập bằng
                       code), exercises.js (bài tập AI: code tạo đề + đáp án, kiểm tra lời dẫn AI), format.js (hiển thị phép tính)
  services/
    storage.js       LocalAdapter (khách): đọc/chuyển đổi/lưu tiến độ; lưu = đọc → gộp → ghi
    accountStore.js  bộ nhớ trên máy của từng tài khoản, thông tin đồng bộ, gợi ý đăng nhập
    accountSession.js  phiên khách / phiên tài khoản (adapter + bộ máy đồng bộ)
    sync/syncEngine.js bộ máy đồng bộ: kéo phần đổi → gộp → ghi có điều kiện theo rev
    firebase/        config.js (biến môi trường), client.js (khởi tạo một lần, tải theo nhu cầu), firestoreRemote.js, authErrors.js
    lessonSpecs.js   LESSON_SPECS / LESSON_ORDER lấy từ nội dung đã xác minh
    exerciseGenerator.js (sinh + chấm câu hỏi), pdfService.js (tải PDF, có cache)
    explanations.js  giải thích đáp án câu tự sinh; review.js: câu sai trong bài kiểm tra
    accountDeletion.js xoá tài khoản (xác nhận mật khẩu → dừng đồng bộ → xoá Firestore → xoá bản trên máy → xoá Auth)
    aiTutor.js       gọi Worker AI: aiConfigured, lấy ID token mỗi lần gửi (không lưu), hạn giờ 35 s, huỷ, 401 → làm mới + thử lại 1 lần
  games/             catalog.js (8 trò, lazy), logic/ (sinh câu hỏi + luật, có test), GameShell.jsx, kit.jsx, sound.js,
                     race/ kingdom/ market/ clock/ shapes/ detective/ bubbles/ obstacle/
  context/
    ProgressContext.jsx  nối domain + adapter vào React (state dạng v1 qua toLegacyView); tải có thể bất đồng bộ
    AuthContext.jsx      Firebase Auth: đăng ký / đăng nhập / đăng xuất / quên mật khẩu / xác minh email
    SessionContext.jsx   chọn phiên khách hoặc tài khoản; đổi phiên thì tạo lại ProgressProvider (key); useSync()
    ThemeContext.jsx     sáng/tối, khóa mathkids:theme
    ToastContext.jsx     thông báo nổi + pháo giấy (useToast().notify / celebrate); hiện tối đa 3 (≤ 760px: 2), còn lại xếp hàng
    AiContext.jsx        hội thoại AI CHỈ trong bộ nhớ; mỗi lúc 1 yêu cầu, cách nhau ≥ 3 s; khách / chưa cấu hình không bao giờ gửi
  components/
    lesson/          QuizItem (Kiểm tra / Làm lại / Enter), DiscoveryStepper, ExampleCard, LessonFigure
    sgk/             PdfPageViewer, SgkReader (trình đọc dùng chung), SgkModal (cửa sổ nổi)
    account/         AuthShell, AccountWidgets (nút trạng thái đồng bộ, RequireAuth, hộp thoại nhập tiến độ khách), AvatarPicker
    rewards/         RewardWidgets (LevelCard, StreakCard, QuestList, BadgeGrid, RewardsWatcher – thông báo khi nhận thưởng)
    ai/              AiChat (khung trò chuyện), AiThread, AiRichText, AiExplain (nút "🤖 Hỏi AI vì sao sai" + hộp thoại),
                     AiGate (lời mời đăng nhập), AiInsightsPanel, AiExerciseLab, LessonPicker, aiConstants
    curriculum/, exercises/, games/, layout/, ui/, illustrations/
  pages/             mỗi trang một file (LessonPage = học từng phần; SgkViewerPage = SGK độc lập; AiHubPage = Trợ lý AI, 6 mục)
  styles/            tokens, global, components, layout, pages, lesson, exercises, account,
                     theme (design system v2 + hoạt ảnh), games, rewards, ai
worker/              Cloudflare Worker của Trợ lý AI (KHÔNG nằm trong bản build website)
  src/               index.js (thứ tự kiểm tra, /v1/health, POST /v1/ai), http.js (CORS, giới hạn thân), auth.js (xác minh
                     Firebase ID token RS256), validate.js (schema 7 chế độ), limits.js (sổ đếm D1), prompts.js, ai.js, messages.js
  schema.sql         2 bảng D1 (chỉ sổ đếm, UID đã băm)
  build.mjs          gộp src/ → dashboard/worker.js (tệp dán vào Cloudflare Dashboard)
  README.md          hướng dẫn triển khai trên Dashboard, bảo mật, API
vite.config.js       base '/MathKids/' khi build, '/' khi dev; plugin chép index.html → 404.html
.github/workflows/deploy.yml   GitHub Pages (truyền VITE_FIREBASE_* và VITE_AI_API_URL từ repository Variables)
firestore.rules      Firestore Security Rules (dán vào Firebase Console)
```
Tài liệu trong repo chỉ còn `README.md` (giới thiệu, cách chạy), `CLAUDE.md` (tệp này) và `worker/README.md` (triển khai Worker). Các báo cáo giai đoạn cũ đã được xoá ngày 14/12/2026; khi tài liệu và code khác nhau, hãy tin vào code.

## 5. Nội dung học tập
- **14 chủ đề, 75 bài, 825 câu hỏi.** Cả 75 bài đều có nội dung đã xác minh.
- Mỗi bài có 8 phần, theo thứ tự (khóa trong code ở ngoặc):
  1. Mục tiêu (`objectives`)
  2. Khởi động (`warmUp`)
  3. Khám phá (`discovery`)
  4. Ghi nhớ (`theory`)
  5. Ví dụ minh hoạ (`examples`)
  6. Thực hành (`practice`)
  7. Vận dụng (`application`)
  8. Sách giáo khoa (`textbook`)
- Có 7 dạng câu hỏi: `fill`, `word`, `column`, `mcq`, `operator`, `order`, `match`. Hiện mỗi câu có tối đa một ô nhập.
- **Không** tự sửa nội dung SGK, nội dung 75 bài, 825 câu, cấu trúc dữ liệu câu hỏi hay logic chấm điểm khi chưa được yêu cầu. Nếu được phép sửa thì phải chạy lại validator.

## 6. Hệ thống tiến độ (đọc kỹ trước khi sửa)
**Khóa LocalStorage:**

| Khóa | Vai trò |
|---|---|
| `mathkids:progress:v1` | Dữ liệu cũ, **CHỈ ĐỌC**. Không bao giờ ghi hay xóa |
| `mathkids:progress:v1:backup` | Bản chép nguyên văn v1, ghi một lần trước khi chuyển đổi, có đọc lại để kiểm tra |
| `mathkids:progress:v2:guest` | Tiến độ v2 của khách (owner null) |
| `mathkids:progress:v2:guest:corrupt:<t>` | Bản v2 hỏng được giữ lại |
| `mathkids:device-id` | Mã ngẫu nhiên của thiết bị, không chứa thông tin cá nhân |
| `mathkids:progress:v2:acct:<uid>` | Tiến độ của một tài khoản trên máy (owner = tài khoản); kèm `:corrupt:<t>` và `:before-reset` |
| `mathkids:sync:<uid>` | Thông tin đồng bộ: rev, mã băm tài liệu trên cloud, còn thay đổi chưa lên cloud |
| `mathkids:auth:uid` | Gợi ý tài khoản đăng nhập gần nhất (chỉ uid, không có email) |
| `mathkids:guest-import:<uid>` | Quyết định về tiến độ khách của tài khoản (đã nhập / để riêng) |
| `mathkids:theme` | Giao diện sáng/tối. Giữ nguyên, không đụng tới |
| `mathkids:sgk-zoom` | Mức zoom PDF SGK. Giữ nguyên, không đụng tới |
| `mathkids:sound` | Bật/tắt âm thanh trò chơi (`on` / `off`, mặc định tắt) – chỉ trên máy |

Trợ lý AI (GĐ 4) **không** thêm khoá LocalStorage / sessionStorage nào và không đọc / ghi Firestore. Hội thoại và ID token chỉ nằm trong bộ nhớ.

**Trường bổ sung của v2 (GĐ 2):**
- `owner`: chủ dữ liệu. Hai chủ khác nhau thì không gộp.
- `gen`: thế hệ, tăng 1 mỗi lần "Xoá toàn bộ tiến độ". Khi gộp, thế hệ lớn hơn thắng toàn bộ (đánh dấu xoá).
- `resetAt`: thời điểm xoá gần nhất.
- `clock`: đồng hồ logic. Mọi thao tác dùng `nextTime`, nên bản sửa sau luôn thắng dù đồng hồ máy sai.
- Trường lạ được giữ khi chuẩn hoá.
- Bài kiểm tra: giữ 30 bài mới nhất, cả khi lưu lẫn khi gộp.
- GĐ 3 – Trò chơi: mỗi lượt là một bản ghi `practiceSessions` với `kind: 'game'`, gồm { id: 'gm-…', gameId, level, score, stars, correct, total, durationSec, completed }.
  - Hợp theo ID; đồng bộ qua `practice/{id}` nên không phải đổi rules.
  - `practiceTotals` bỏ qua loại này.
- GĐ 3 – Hồ sơ: `profile.avatar` (mã ảnh minh hoạ trong `data/avatars.js`, chỉ có khi đã chọn). `setNickname` giữ nguyên avatar.
- XP / huy hiệu / chuỗi ngày / nhiệm vụ **không được lưu**: luôn tính lại bằng `computeRewards(progress)`. Không thêm bộ đếm điểm, vì sẽ cộng trùng khi đồng bộ.

**Chuyển đổi dữ liệu:** lần đầu mở trang, `storage.js` đọc v1, sao lưu, chuyển sang v2 rồi ghi v2. Đã có v2 hợp lệ thì không chuyển đổi lại. Nếu sao lưu thất bại thì chuyển sang chế độ chỉ đọc và không ghi gì.

**Luật học** (`domain/sequence.js`):
- Cả 75 bài đều mở tự do.
- Trong một bài, phần sau chỉ mở khi phần trước đã xong.
- Điều kiện hoàn thành từng phần:
  - Mục tiêu, Ghi nhớ: bấm nút xác nhận.
  - Khởi động, Thực hành, Vận dụng: mỗi câu có ít nhất một lượt thử (sai vẫn tính).
  - Khám phá: xem đủ mọi ý rồi xác nhận.
  - Ví dụ: tự xong khi mở hết lời giải, hoặc khi bấm "Tiếp tục". Nút này luôn bấm được, vì xem lời giải không bắt buộc. Bỏ qua thì chỉ ghi `doneAt` của phần; `examplesDone` chỉ chứa ví dụ đã thật sự mở hết lời giải.
  - Phần SGK: chỉ cần bấm "Hoàn thành bài". **Không bắt buộc mở PDF**; `textbookOpenedAt` chỉ để ghi nhận.
- Đủ 8 phần thì tự ghi `completedAt`. `completedAt` và `doneAt` không bao giờ bị xóa hay đổi.
- Không có nút đánh dấu hoàn thành thủ công.
- Mỗi lượt thử có ID riêng.

**Quy tắc bất biến:**
- Không xóa, ghi đè hay làm mất tiến độ cũ.
- Không đổi cấu trúc v1/v2, migration hay backup khi chưa được cho phép.
- Bài tập (`/bai-tap`), Kiểm tra, Trò chơi và mục SGK luôn truy cập tự do, không phụ thuộc tiến độ.

**Sửa tiến độ:** ưu tiên sửa trong `src/domain/` (hàm thuần) và thêm hoặc sửa test trong `scripts/tests/`. Phải kiểm tra tương thích với dữ liệu v1 (`fixtures.mjs` có `sampleV1`).

## 7. Chức năng đã hoàn thành (không tự thiết kế lại hay xóa)
- **Giao diện sáng/tối:** theo hệ điều hành nếu chưa chọn; script trong `index.html` đặt sẵn để tránh nháy.
- **Học từng phần** (`LessonPage`):
  - Mỗi lúc hiện một phần, có nút "Quay lại" và "Tiếp tục"; phần cuối là "✓ Hoàn thành bài".
  - Thanh tiến độ "Bước N/8 · … %" và nhãn trạng thái bài (Đã hoàn thành / Đang học · phần N/8).
  - Trang chủ có nút "Học tiếp".
  - Bài đã hoàn thành có thông báo khi có câu hỏi mới chưa làm.
- **SGK dạng Modal** (`SgkModal` + `SgkReader`):
  - Mọi chỗ mở SGK **trong bài** (nút "📖 Xem SGK" ở đầu bài, liên kết trong Khám phá, phần 8) đều mở cùng một cửa sổ nổi, không đổi URL.
  - Mở đúng sách, đúng trang; có zoom, trang trước/sau, nhập số trang.
  - Đóng bằng ×, Esc hoặc bấm ra nền; khóa cuộn nền; khi PDF lỗi có nút "Thử lại".
  - Liên kết vẫn giữ `href` `/sgk/...`, nên Ctrl+bấm vẫn mở tab mới.
- **Trang SGK độc lập** (`/sgk`, `/sgk/:lessonId?trang=`): dùng cùng `SgkReader`; có nút toàn màn hình và nút chọn trang của bài. Phải giữ nguyên hành vi trang này.
- **Phím Enter** = nút chính đang hiển thị. Quy tắc chung nằm ở `src/hooks/useEnterKey.js`:
  - Trong ô nhập đáp án, hoặc trên phương án / dấu đã chọn: giống bấm "Kiểm tra" (trong bài dùng cùng hàm `check()` của `QuizItem`). Câu chưa trả lời, hoặc đã kiểm tra (đang hiện "Làm lại"): Enter ở câu đó không làm gì.
  - Con trỏ không ở nút hay ô nhập:
    - Trong bài: "Kiểm tra" câu đã trả lời → "Ý tiếp" (Khám phá) → "Tiếp tục" / "Hoàn thành bài" → "Học bài tiếp". Còn câu chưa làm thì đưa con trỏ tới câu đó.
    - Luyện tập: "Kiểm tra" → "Câu tiếp theo" / "Xem kết quả" → "Luyện lượt mới".
    - Kiểm tra: "Bắt đầu làm bài" → "Câu sau"; ở câu cuối chỉ mở hộp xác nhận.
    - Trang Bài tập: "Bắt đầu luyện tập".
    - Ở Luyện tập và Kiểm tra, câu chưa trả lời: chỉ đưa con trỏ tới chỗ trả lời, không bỏ qua câu.
  - Không chấm hai lần. Chống bấm đúp 350 ms.
  - Enter không tự nộp bài kiểm tra: muốn nộp phải chọn nút "Nộp bài" trong hộp xác nhận. Hết giờ thì bài vẫn tự nộp như cũ.
  - Bỏ qua Enter khi:
    - đang gõ bằng bộ gõ (IME);
    - có kèm Shift / Ctrl / Alt / Meta;
    - đang giữ phím (lặp lại);
    - có hộp thoại đang mở.
  - Con trỏ đang ở một nút thì trình duyệt bấm đúng nút đó.
  - Hộp "Nộp bài nhé?" (`src/hooks/useModalFocus.js`):
    - Mở ra thì tiêu điểm ở "Làm tiếp": Enter = làm tiếp, không nộp.
    - Tab / Shift+Tab chỉ đi trong hộp; phím bấm không tới được câu hỏi phía sau.
    - Esc hoặc bấm ra nền = đóng. Đóng thì tiêu điểm về nút đã mở hộp.
    - Logic nộp bài không đổi.
- **Nút "Kiểm tra" / "Làm lại":** tương phản ≥ 4.5:1 ở cả giao diện sáng và tối.
- **Luyện tập** (`/bai-tap/luyen-tap`): câu tự sinh, gắn nhãn 🧪.
- **Kiểm tra:** có làm bài và xem kết quả.
- **Hồ sơ, Cài đặt:** cỡ chữ lớn, giảm chuyển động, đặt lại tiến độ (tăng `gen`, không chạm v1; ở tài khoản thì xoá trên mọi máy và trên cloud).
- **Trò chơi (GĐ 3):**
  - 8 trò, mỗi trò 3–5 màn, mở màn sau khi màn trước đạt ≥ 1 sao.
  - Khung chung `GameShell`: giới thiệu, cách chơi, luật, đếm ngược, tạm dừng (Esc, tự dừng khi ẩn tab), âm thanh tuỳ chọn, màn kết quả.
  - Bộ sinh câu hỏi ở `games/logic/games.js` có test; tiền chỉ dùng tờ 100/200/500/1 000 đồng; đồng hồ: giờ đúng, 15, 30 phút.
- **Thành tích (GĐ 3):**
  - Trang `/thanh-tich` có cấp độ, chuỗi ngày, nhiệm vụ, huy hiệu, cúp trò chơi, lịch sử.
  - `RewardsWatcher` chỉ thông báo khi có thay đổi TRONG phiên và do thao tác trên chính máy này (`changeOrigin === 'local'` của `ProgressContext`). Không thông báo lại khi: tải trang, đồng bộ kéo dữ liệu từ máy khác, tab khác lưu, hoặc nhập tiến độ khách.
- **Giao diện v2 (GĐ 3):** cam = nhận diện (`--brand*`); xanh dương = học tập; tím = khám phá (`--explore*`); vàng = thành tích (`--reward*`). Chữ trên nền màu dùng các token `*-ink` / `--on-brand` (đã tính ≥ 4.5:1).
  - Hoạt ảnh: `.route-enter` (chuyển trang), `.stagger`, `.lift`, toast, confetti, skeleton. Mọi hoạt ảnh tắt khi `reduce-motion` / `prefers-reduced-motion`.
- **Luyện tập / Kiểm tra (GĐ 3):** giải thích đáp án, ôn câu sai (`?onSai=1`), làm lại đúng lượt; kiểm tra chọn số câu (`?so=`), kết quả có gợi ý bài cần ôn.
- **Tài khoản + đồng bộ (GĐ 2):**
  - Đăng ký chỉ hỏi email, mật khẩu và biệt danh tuỳ chọn; không hỏi thông tin cá nhân khác.
  - Có đăng nhập, đăng xuất, quên mật khẩu, xác minh email. Phiên đăng nhập được giữ khi tải lại trang.
  - Thanh trên có nút "Đăng nhập" (khách) hoặc trạng thái đồng bộ (tài khoản).
  - Đăng nhập trên máy có tiến độ khách thì hộp thoại hỏi có nhập vào tài khoản không. Không tự nhập; tiêu điểm ở tiêu đề, nên Enter không tự chọn.
  - Đăng xuất sẽ đồng bộ trước; còn thay đổi chưa lên cloud thì cảnh báo.
  - Bộ máy đồng bộ, `firestore.rules` và cách xử lý xung đột: xem mục 10.
- **Trợ lý AI (GĐ 4)** – chỉ hiện khi `aiConfigured`:
  - Trang `/tro-ly-ai`, 6 mục: Hỏi AI, Giải bài tập, Tạo bài tập, Phân tích học tập, Hỏi về bài học, Hỗ trợ SGK. Thanh mục dùng phím ← → Home End; mục đang mở nằm trên URL.
  - Nút "🤖 Hỏi AI vì sao sai" (`AskAiWrongButton`) ở câu sai của bài học (`QuizItem` prop `ai`), Luyện tập, Kết quả kiểm tra. Hộp thoại dùng `useModalFocus`, tiêu điểm ở tiêu đề; mở lại cùng câu không tốn lượt.
  - Nút "🤖 Hỏi AI về bài này" ở đầu bài; thẻ ở Trang chủ; mục ở thanh bên.
  - **Thanh điều hướng dưới của điện thoại giữ đúng 6 cột.** Nút 🤖 ở thanh trên chỉ hiện ở 420–760 px (chữ lớn: 440–760 px), vì ở 360 px thanh trên đã kín chỗ (đo 13/12/2026).
  - Khung trò chuyện: Enter gửi, Shift+Enter xuống dòng; Enter khi đang gõ bằng IME, khi giữ phím hoặc khi ô trống thì không làm gì. `useEnterKey` của trang bỏ qua Enter khi có hộp thoại (`aria-modal`).
  - Khách: xem giới thiệu, Phân tích và Tạo bài tập phần code; chỗ cần AI hiện lời mời đăng nhập (`AiGate`).

## 8. Triển khai
- Repository: https://github.com/trung-son/MathKids (nhánh `main`)
- Website: https://trung-son.github.io/MathKids/ (GitHub Pages)
- `deploy.yml` chạy khi push lên `main`: Node 22, `npm ci`, `npm run build`, đẩy `dist/` lên Pages. Workflow **không** chạy test.
- Giữ nguyên:
  - `base: '/MathKids/'` khi build trong `vite.config.js`.
  - `BrowserRouter basename={import.meta.env.BASE_URL}`.
  - Đường dẫn PDF `${BASE_URL}sgk/...`.
  - Plugin tạo `404.html`.
- Không chuyển sang Vercel hay nền tảng khác.
- Không viết đường dẫn tuyệt đối dạng `href="/..."` thô. Dùng `<Link>` hoặc `BASE_URL`.
- Trợ lý AI:
  - Website bật AI khi repository Variable `VITE_AI_API_URL` có giá trị (`deploy.yml` truyền vào lúc build). Xoá biến rồi build lại là AI tắt.
  - Worker **không** được `deploy.yml` triển khai: chủ dự án dán `worker/dashboard/worker.js` trên Cloudflare Dashboard (`worker/README.md` mục 3). Không tự deploy Worker.
- Firebase:
  - Cấu hình nằm ở repository Variables `VITE_FIREBASE_*` (GitHub → Settings → Secrets and variables → Actions → Variables).
  - Firestore Database và Security Rules (`firestore.rules`) do chủ dự án tạo và dán trên Firebase Console.
  - Không đưa Admin SDK hay service account vào frontend.

**Trạng thái thực tế (kiểm tra 14/12/2026):**
- **GitHub Pages:**
  - `main` = `f3ddd50`, là merge của PR #2 "feat: add AI tutor to MathKids" (14/12/2026).
  - Workflow deploy chạy thành công, cả khi push lẫn khi bấm Run workflow.
  - Bản đang chạy đã bật AI: tệp JS có trang Trợ lý AI và địa chỉ Worker.
- **Repository Variables:** 6 biến `VITE_FIREBASE_*` và `VITE_AI_API_URL` = `https://mathkids-ai-api.khoituantran1310.workers.dev/v1/ai`.
- **Cloudflare Worker `mathkids-ai-api`** (workers.dev, gói Free):
  - đã deploy; `GET /v1/health` → 200 với `bindings: { ai: true, db: true }`;
  - CORS nhận `https://trung-son.github.io`, `http://localhost:5173`, `http://localhost:4173`;
  - gọi không có token hoặc token giả → 401.
  - Cấu hình (binding `AI` và `DB`, các biến, Secret `USAGE_SALT`): bảng trong `worker/README.md`.
  - **Chưa xác nhận** bản đang chạy là bản gộp mới nhất, tức bản đã sửa kí tự ẩn trong `validate.js` (14/12/2026): `/v1/health` của mọi bản đều báo `version 1.0.0`.
- **Firebase `mathkids-190ad`:**
  - Auth (email + mật khẩu), Firestore và rules đều đã có trên máy chủ thật.
  - `npm run check:firebase` 21/21 (13/12/2026, sau GĐ 4).
- **Trợ lý AI trên production:** chủ dự án xác nhận đã hoạt động (14/12/2026).

## 9. Quy tắc làm việc
- Đọc các file liên quan trước khi sửa. Chỉ làm đúng phạm vi được yêu cầu.
- Ưu tiên tái sử dụng component và logic có sẵn, ví dụ `SgkReader`, `QuizItem`, các hàm trong `domain/`.
- Không xóa dữ liệu hay đổi cấu trúc dữ liệu khi chưa được phép.
- Không cài thư viện mới khi chưa được phép.
- Sau mỗi thay đổi, chạy lần lượt (không chạy song song) `node --test scripts/tests/*.test.mjs`, `npm run validate:lessons`, `npm run build`. Với thay đổi giao diện, kiểm tra thêm trên trình duyệt ở máy tính và 360px, giao diện sáng và tối.
- Báo cáo: file đã sửa, chức năng đã đổi, kết quả kiểm thử (chỉ báo những gì đã thực sự chạy; timeout không được tính là đạt), phần chưa kiểm tra được và vấn đề còn tồn tại. Làm xong thì dừng để người dùng kiểm tra.
- Nếu phát hiện lỗi thật ngoài phạm vi, báo cáo riêng, không tự sửa.
- **Không tự commit hay push.** Không force push. Không sửa `.gitignore` khi chưa được yêu cầu.
- Bảo mật và quyền riêng tư:
  - Không đưa key, token hay `.env` vào repo (`.gitignore` đã chặn `.env*`).
  - Không yêu cầu trẻ cung cấp họ tên thật, ngày sinh, trường học, địa chỉ hay ảnh.
  - Dữ liệu thật dùng để kiểm thử phải được ẩn danh hoàn toàn.

## 10. Tài khoản và đồng bộ (GĐ 2 – đang chạy trên production)
- Đã có: Firebase Auth (email + mật khẩu), Cloud Firestore theo từng tài khoản (`users/{uid}/…`), đồng bộ nhiều thiết bị, nhập dữ liệu khách khi người dùng đồng ý.

**Cấu trúc Firestore** (`services/firebase/firestoreRemote.js`, `domain/cloudDocs.js`):
- Tài liệu gốc `users/{uid}` = { schema: 2, gen, rev, resetAt, clock, updatedAt, createdAt }.
- 6 nhóm con:
  - `profile/main`, `settings/main`, `progress/main`;
  - `lessons/{lessonId}`: mỗi bài một tài liệu;
  - `practice/{id}`: mỗi lượt luyện tập hoặc lượt chơi một tài liệu;
  - `tests/{id}`: mỗi bài kiểm tra một tài liệu.
- Mỗi tài liệu con có `gen` và `rev`.
- Kéo phần đổi bằng `where('rev', '>', rev đã biết)`, không cần tạo chỉ mục. Khi không có gì mới, một lượt đồng bộ chỉ đọc tài liệu gốc.
- Firestore không nhận `undefined`: mọi nội dung đi qua JSON. Mỗi giao dịch có tối đa `MAX_OPS_PER_COMMIT` = 400 thao tác cộng tài liệu gốc; dữ liệu lớn hơn được ghi thành nhiều phần.

**Một lượt đồng bộ** (`services/sync/syncEngine.js`; Web Locks: mỗi lúc chỉ một tab đồng bộ):
1. Đọc tài liệu gốc.
2. Kéo các tài liệu có `rev` mới hơn (đọc toàn bộ khi là thiết bị mới hoặc khi đổi thế hệ).
3. Gộp với bản trên máy, không ghi đè.
4. Ghi bản gộp xuống máy.
5. Chỉ ghi lên cloud những tài liệu có mã băm khác.
6. Giao dịch có điều kiện: `rev` trên cloud vẫn bằng `rev` đã đọc thì ghi và tăng `rev` thêm 1; khác thì làm lại từ bước 1, tối đa 6 lượt (`MAX_PASSES`).
7. Máy chủ xác nhận thì mới báo "Đã lưu".

**Khi nào đồng bộ và cách thử lại:**
- Đồng bộ khi: mở trang hoặc đăng nhập; 2 giây sau thay đổi cuối; máy khác ghi (`onSnapshot` tài liệu gốc); có mạng lại; mở lại tab; bấm "Đồng bộ ngay"; trước khi đăng xuất.
- Lỗi thì thử lại sau 3, 8, 20, 45, 90, 180 giây. Lỗi quyền hoặc chưa có cơ sở dữ liệu: chờ ít nhất 60 giây.

**Gộp** (`domain/merge.js`, `mergeProgress` giao hoán / kết hợp / luỹ đẳng, nên hai máy luôn hội tụ):
- Lượt trả lời, lượt luyện tập: hợp theo ID.
- Phần đã xong, bài đã hoàn thành: lấy thời điểm sớm nhất.
- Bài kiểm tra: hợp rồi giữ 30 bài mới nhất.
- Biệt danh, cài đặt: theo đồng hồ logic `clock`.
- Thế hệ lớn hơn thắng toàn bộ.
- Hai chủ dữ liệu khác nhau: ném `OwnerMismatchError`, không gộp.
- Đánh đổi: máy offline học thêm trong lúc máy khác "Xoá toàn bộ tiến độ" thì phần học thêm không lên tài khoản. Phần đó được giữ lại trên máy ở `…:before-reset`.

**`firestore.rules`:**
- Chỉ `request.auth.uid == uid` đọc / ghi được `users/{uid}` và 6 nhóm con đã biết; `list` bị cấm.
- Tài liệu gốc: tạo mới phải có `schema == 2` và `rev == 1`; mỗi lần sửa tăng `rev` **đúng 1**; `gen` không được giảm.
- Tài liệu con: `rev` ≥ 1 và `gen` ≥ 0, đều là số nguyên; `nickname` ≤ 30 kí tự.
- Sửa rules thì chủ dự án phải dán lại trên Firebase Console, rồi chạy `npm run check:firebase`.

**sessionStorage:** `mathkids:pending-nickname` (biệt danh vừa nhập lúc đăng ký) và `mathkids:guest-import-later:<uid>` (chọn "để sau" trong phiên).

**Lỗ hổng `npm audit`:** các lỗ hổng của `@grpc/grpc-js` thuộc bản Node của firebase, chỉ dùng trong `scripts/firebase-check.mjs`, không có trong bản build cho trình duyệt.
- Bất biến khi sửa:
  - Không để người dùng đọc hay ghi dữ liệu của tài khoản khác (`firestore.rules` + uid lấy từ Firebase Auth).
  - Chỉ gộp dữ liệu khách khi người dùng xác nhận (`mergeGuestIntoAccount(…, { confirmed: true })`).
  - Giữ nguyên v1, v1:backup và v2:guest.
  - Chỉ báo "đã đồng bộ" khi máy chủ đã xác nhận giao dịch.
  - Không ghi đè mù giữa máy và cloud: luôn gộp.
- Trước khi sửa, kiểm tra trạng thái thực tế (Firestore đã tạo chưa, rules đã dán chưa) bằng `npm run check:firebase`.

## 11. Trợ lý AI (GĐ 4 – đang chạy trên production; triển khai: `worker/README.md`)
**Ngân sách 0 đồng (bất biến):**
- Chỉ dùng Workers Free, Workers AI trong 10 000 Neurons/ngày miễn phí, D1 Free. Không Firebase Blaze, không bật billing, không API trả phí.
- Hết quota thì dừng và báo dễ hiểu. **Không** tự chuyển sang mô hình hay dịch vụ khác.
- Danh sách mô hình cho phép ở `worker/src/ai.js` chỉ gồm mô hình chạy trong gói Free. Không thêm mô hình cần gói trả phí.
- Ngân sách tự đặt 8 000 Neurons/ngày (tối đa 9 500), kiểm tra **trước** khi gọi mô hình. Không nói "miễn phí vô hạn".

**Code quyết định, AI diễn đạt:**
- Đáp án luôn lấy từ `answerText(q)` của MathKids. AI không đổi đáp án, điểm, kết quả kiểm tra hay tiến độ; không có đường nào để AI ghi tiến độ.
- Bài tập AI: đề và đáp án do code tạo và kiểm tra (`domain/ai/exercises.js`). AI chỉ viết câu dẫn, phải qua `validateIntro`. Không ghi tiến độ.
- Phân tích: code tính (`insights.js`); AI chỉ diễn đạt số liệu đã tính. Dưới 15 câu trả lời thì không kết luận.
- Bài học / SGK: chỉ gửi nội dung MathKids tự viết, số trang, tên mục. **Không gửi PDF SGK.**

**Bảo mật, quyền riêng tư:**
- ID token chỉ lấy khi gửi và chỉ nằm trong header `Authorization`. Không lưu (localStorage, biến toàn cục), không log, không gửi cho mô hình.
- 401 thì làm mới token và thử lại đúng 1 lần.
- Không có API key ở website. Không lưu hội thoại vào Firestore / localStorage. Khách không bao giờ gửi yêu cầu.
- Worker kiểm tra lần lượt: CORS (`ALLOWED_ORIGINS`: `https://trung-son.github.io`, `http://localhost:5173`, `http://localhost:4173`) → method / Content-Type / thân ≤ 16 KB → token RS256 → schema, câu hỏi ≤ 500 kí tự → sổ đếm D1 (20 lượt/học sinh/ngày, cách nhau 3 s, mỗi lúc 1 lượt) → Workers AI.
- D1 chỉ lưu `SHA-256(USAGE_SALT:uid)` và các con số; xoá sau 7 ngày. Log của Worker không có nội dung câu hỏi / câu trả lời, token, UID.
- Sổ đếm D1 (`worker/src/limits.js`, `schema.sql`). "Ngày" là ngày UTC; quota Workers AI làm mới lúc 0 giờ UTC, tức 7 giờ sáng giờ Việt Nam.
  - `ai_user_usage` (day, user_hash, requests, last_at, inflight_until):
    - trước khi gọi mô hình: giữ 1 lượt bằng một câu UPSERT có điều kiện;
    - xong thì đặt `inflight_until` về 0;
    - mô hình lỗi thì trả lại lượt.
  - `ai_global_usage` (day, requests, neurons, reserved, failures, estimated):
    - giữ chỗ trước số Neurons ước lượng (`reserved`);
    - xong thì thay bằng Neurons thật tính từ `usage` của mô hình; mô hình không trả `usage` thì dùng số ước lượng và tăng `estimated`;
    - lỗi 3036 (hết quota) thì khoá ngân sách hết ngày.
  - Kiểm tra trên D1 Console chỉ bằng `SELECT`. Không chạy `DELETE` / `UPDATE` / `DROP`.
- Giới hạn đã ghi rõ: Worker **không phát hiện token bị thu hồi** (≤ 1 giờ), không an toàn ngang Admin SDK.

**Khi sửa:**
- Sửa `worker/src/` thì chạy `node worker/build.mjs`, rồi `node --test scripts/tests/aiWorker*.test.mjs`.
- Báo chủ dự án dán lại `worker/dashboard/worker.js`. Không tự deploy.
- Trong mã Worker, kí tự ẩn hoặc đặc biệt (ví dụ trong regex `INVISIBLE` của `validate.js`) phải viết bằng chuỗi thoát `\uXXXX`, không dán kí tự thật: dán qua Dashboard có thể làm mất kí tự.
- `src/domain/ai/format.js` dùng dấu cách không ngắt (U+00A0) trong số có nhóm nghìn: hãy viết bằng chuỗi thoát `\u00A0`, đừng gõ kí tự thật.
- Kiểm thử trình duyệt của AI (65 mục) chạy bằng script **ngoài repo**:
  - build thử với `VITE_AI_API_URL` trỏ tới Worker thật chạy trong Node (D1 giả `node:sqlite`, mô hình giả);
  - thay `src/services/firebase/client.js` bằng Firebase giả qua plugin `resolveId` của Vite.

## Ghi chú chưa xác minh / lưu ý
- Kiểm thử trình duyệt (Puppeteer) từng chạy ở các phiên trước bằng script nằm **ngoài repo**. Repo không có script e2e. Nếu cần kiểm thử trình duyệt, phải viết lại.
- `References/*.pdf` và `public/sgk/*.pdf` là toàn văn SGK (khoảng 19 MB mỗi file) nằm trong repo công khai. Quyền sử dụng tài liệu **chưa được xác minh**.
- Trong CSS còn vài class không dùng (`.section-nav`, `.lesson-section__seen`, `.section-confirm`, `.check-btn`). Vô hại; chỉ dọn khi được yêu cầu.
