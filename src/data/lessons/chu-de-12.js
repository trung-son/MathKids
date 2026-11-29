/**
 * CHỦ ĐỀ 12 – PHÉP CỘNG, PHÉP TRỪ TRONG PHẠM VI 1 000 (Bài 59 – Bài 63)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 79 – 99
 * (= trang PDF 80 – 100). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK trình bày trực tiếp (ghi dạng chuỗi trong "Ghi nhớ"):
 *   – Đặt tính 264 + 312 = 576: 4 cộng 2 bằng 6, viết 6; 6 cộng 1 bằng 7, viết 7; 2 cộng 3 bằng 5, viết 5.     (tr.79)
 *   – Đặt tính 346 + 229 = 575: 6 cộng 9 bằng 15, viết 5 nhớ 1; 4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7; …    (tr.83)
 *   – Tính nhẩm: 4 trăm + 2 trăm = 6 trăm; 3 trăm + 7 trăm = 10 trăm, 300 + 700 = 1 000.                         (tr.84)
 *   – Đặt tính 586 − 254 = 332: 6 trừ 4 bằng 2, viết 2; 8 trừ 5 bằng 3, viết 3; 5 trừ 2 bằng 3, viết 3.        (tr.87)
 *   – Tính nhẩm: 6 trăm − 2 trăm = 4 trăm, 600 − 200 = 400.                                                       (tr.88)
 *   – Đặt tính 386 − 139 = 247: 6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1; 8 trừ 1 bằng 7, …       (tr.91)
 *   – Mẫu: 800 + 200 = 1 000; 1 000 − 200 = 800; 1 000 − 800 = 200.                                              (tr.94)
 * Bộ kiểm tra tự giải lại mọi bài "Tìm chữ số thích hợp" (phải có đúng một cách điền) và kiểm tra
 * Bài 59, 61 chỉ có đặt tính không nhớ, Bài 60, 62 chỉ có đặt tính có nhớ.
 * Không dùng: tr.80 bài 3 (hòm ngọc trai – dây nối trên tranh khó xác định), tr.86 bài 5 (di chuyển trên lưới ô số),
 * tr.88 bài 2a (bông hoa có bọ rùa 2 chấm – phụ thuộc chi tiết tranh), tr.90 bài 3 (số trong hình tròn/hình vuông),
 * tr.90 bài 5 (xếp que tính), tr.99 (trò chơi cờ ca-rô) – cần giáo viên hướng dẫn trên lớp.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const SIGNS = ['>', '<', '='];
/** Mô hình trăm – chục – đơn vị của một số. */
const BL = (n) => ({ hundreds: Math.floor(n / 100), tens: Math.floor(n / 10) % 10, ones: n % 10 });
const B = (n, extra = {}) => ({ type: 'blocks', ...BL(n), value: n, ...extra });
/** Hai mô hình nối bằng dấu + hoặc −, kèm kết quả (bộ kiểm tra tính lại). */
const OPB = (a, sign, b, result) => ({ type: 'blocks', items: [BL(a), BL(b)], sign, result });
/** Hình đặt tính; `steps`: các bước tính theo lời SGK. */
const COL = (a, op, b, result, extra = {}) => ({ type: 'column', a, op, b, result, ...extra });
const S = (shape, color, label) => ({ shape, color, label });

export const TOPIC_12_LESSONS = {
  /* ================================================================ */
  'bai-59': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 79, 80, 81, 82.',
    objectives: [
      'Thực hiện phép cộng (không nhớ) các số trong phạm vi 1 000.',
      'Đặt tính rồi tính: cộng lần lượt hàng đơn vị, hàng chục, hàng trăm.',
      'Cộng các số đo có đơn vị kg, l, m.',
      'Giải bài toán có lời văn về phép cộng (nhiều hơn, nặng hơn).',
    ],
    warmUp: {
      text: 'Ôn lại cấu tạo số có ba chữ số: 264 gồm 2 trăm, 6 chục và 4 đơn vị.',
      question: { id: 'b59-w1', type: 'fill', prompt: 'Số gồm 3 trăm, 1 chục và 2 đơn vị là số nào?', check: { kind: 'compose', h: 3, t: 1, o: 2 }, tokens: ['Số', BLANK], answer: '312' },
    },
    discovery: [
      {
        title: 'Cả hai tập có bao nhiêu trang?',
        text: ['Tập 1 có 264 trang, tập 2 có 312 trang (SGK trang 79).', 'Muốn biết cả hai tập có bao nhiêu trang, ta tính 264 + 312.'],
        figure: OPB(264, '+', 312, 576),
        sgkPage: 79,
      },
      {
        title: 'Gộp trăm với trăm, chục với chục, đơn vị với đơn vị',
        text: ['2 trăm và 3 trăm được 5 trăm; 6 chục và 1 chục được 7 chục; 4 đơn vị và 2 đơn vị được 6 đơn vị.', 'Số 576 gồm 5 trăm, 7 chục và 6 đơn vị.'],
        figure: B(576),
        sgkPage: 79,
      },
      {
        title: 'Đặt tính rồi tính 264 + 312',
        text: ['Viết 312 dưới 264 sao cho các chữ số cùng hàng thẳng cột, viết dấu +, kẻ vạch ngang.', 'Cộng từ phải sang trái: 4 cộng 2 bằng 6, viết 6; 6 cộng 1 bằng 7, viết 7; 2 cộng 3 bằng 5, viết 5.'],
        figure: COL(264, '+', 312, 576, { steps: ['4 cộng 2 bằng 6, viết 6.', '6 cộng 1 bằng 7, viết 7.', '2 cộng 3 bằng 5, viết 5.'] }),
        sgkPage: 79,
      },
      {
        title: 'Cộng với số có hai chữ số',
        text: ['526 + 32 (SGK trang 80): viết 2 thẳng cột với 6 (hàng đơn vị), 3 thẳng cột với 2 (hàng chục).', 'Hàng trăm của số thứ hai không có chữ số nên kết quả giữ chữ số 5 ở hàng trăm.'],
        figure: COL(526, '+', 32, 558, { steps: ['6 cộng 2 bằng 8, viết 8.', '2 cộng 3 bằng 5, viết 5.', 'Hàng trăm có 5, viết 5.'] }),
        sgkPage: 80,
      },
      {
        title: 'Cộng các số đo',
        text: ['Cộng các số đo cùng đơn vị như cộng các số rồi viết đơn vị (SGK trang 81).', '879 kg và 879 l là hai số đo khác nhau: một là ki-lô-gam, một là lít.'],
        figure: { type: 'table', head: ['Phép tính', 'Kết quả'], rows: [['658 kg + 221 kg', '879 kg'], ['850 kg + 130 kg', '980 kg'], ['234 l + 645 l', '879 l'], ['130 l + 850 l', '980 l']] },
        sgkPage: 81,
      },
    ],
    theory: [
      'Đặt tính rồi tính 264 + 312 (SGK trang 79): 4 cộng 2 bằng 6, viết 6; 6 cộng 1 bằng 7, viết 7; 2 cộng 3 bằng 5, viết 5. Vậy 264 + 312 = 576.',
      { title: 'Nhận xét rút ra từ cách đặt tính SGK trang 79, 80', text: 'Viết các chữ số cùng hàng thẳng cột với nhau (trăm thẳng trăm, chục thẳng chục, đơn vị thẳng đơn vị) rồi cộng từ phải sang trái.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 81, 82', text: '"Nhiều hơn", "nặng hơn" một số đơn vị thì làm phép cộng: hổ con nặng hơn sư tử con 32 kg nên hổ con nặng 107 + 32 = 139 (kg).' },
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính 460 + 231',
        problem: 'Đặt tính rồi tính: 460 + 231 (SGK trang 80).',
        figure: COL(460, '+', 231, 691, { steps: ['0 cộng 1 bằng 1, viết 1.', '6 cộng 3 bằng 9, viết 9.', '4 cộng 2 bằng 6, viết 6.'] }),
        steps: ['Viết 231 dưới 460, các chữ số cùng hàng thẳng cột.', '0 cộng 1 bằng 1, viết 1. 6 cộng 3 bằng 9, viết 9. 4 cộng 2 bằng 6, viết 6.'],
        answer: '460 + 231 = 691.',
      },
      {
        title: 'Cộng với số có một chữ số',
        problem: 'Đặt tính rồi tính: 923 + 6 (SGK trang 80).',
        figure: COL(923, '+', 6, 929, { steps: ['3 cộng 6 bằng 9, viết 9.', 'Hàng chục có 2, viết 2.', 'Hàng trăm có 9, viết 9.'] }),
        steps: ['Viết 6 thẳng cột với chữ số 3 (hàng đơn vị).', '3 cộng 6 bằng 9, viết 9. Hàng chục có 2, viết 2. Hàng trăm có 9, viết 9.'],
        answer: '923 + 6 = 929.',
      },
      {
        title: 'Hổ con nặng bao nhiêu?',
        problem: 'Tại khu bảo tồn động vật, sư tử con cân nặng 107 kg, hổ con nặng hơn sư tử con là 32 kg. Hỏi hổ con cân nặng bao nhiêu ki-lô-gam? (SGK trang 81)',
        steps: ['Hổ con nặng hơn sư tử con nên ta làm phép cộng.', 'Hổ con cân nặng là: 107 + 32 = 139 (kg).'],
        answer: 'Hổ con cân nặng 139 kg.',
      },
      {
        title: 'Dòng nước nào ngắn nhất?',
        problem: 'Hải li có ba dòng nước để bơi về tổ (SGK trang 82): dòng qua bãi đá gồm hai đoạn 481 m và 513 m; dòng ở giữa dài 900 m; dòng chảy dưới cây cầu gồm hai đoạn 778 m và 211 m. Dòng nào ngắn nhất?',
        steps: ['Dòng qua bãi đá dài: 481 + 513 = 994 (m).', 'Dòng chảy dưới cây cầu dài: 778 + 211 = 989 (m).', 'So sánh: 900 m < 989 m < 994 m.'],
        answer: 'Hải li về tổ theo dòng nước ở giữa (900 m) là ngắn nhất.',
      },
    ],
    practice: [
      { id: 'b59-p1', type: 'column', prompt: 'Tính.', a: 247, b: 351, op: '+', answer: '598' },
      { id: 'b59-p2', type: 'column', prompt: 'Tính.', a: 703, b: 204, op: '+', answer: '907' },
      { id: 'b59-p3', type: 'column', prompt: 'Đặt tính rồi tính.', a: 815, b: 60, op: '+', answer: '875' },
      { id: 'b59-p4', type: 'column', prompt: 'Đặt tính rồi tính.', a: 375, b: 622, op: '+', answer: '997' },
      {
        id: 'b59-p5', type: 'match', prompt: 'Tìm kết quả của mỗi phép tính (SGK trang 81).',
        items: [{ left: '658 kg + 221 kg', right: '879 kg' }, { left: '850 kg + 130 kg', right: '980 kg' }, { left: '234 l + 645 l', right: '879 l' }, { left: '130 l + 850 l', right: '980 l' }],
        rightOptions: ['980 l', '879 kg', '879 l', '980 kg'],
      },
      { id: 'b59-p6', type: 'mcq', prompt: 'Phép tính nào có kết quả bằng 579?', check: { kind: 'valueIs', value: 579 }, options: ['326 + 253', '432 + 261', '643 + 50'], answer: '326 + 253', explain: '326 + 253 = 579; 432 + 261 = 693; 643 + 50 = 693.' },
      { id: 'b59-p7', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['432 + 261', BLANK, '643 + 50'], options: SIGNS, answer: '=' },
      { id: 'b59-p8', type: 'order', prompt: 'Sắp xếp các phép tính theo kết quả từ bé đến lớn.', numbers: ['732 + 55', '326 + 253', '815 + 60', '432 + 261'], direction: 'asc', answer: ['326 + 253', '432 + 261', '732 + 55', '815 + 60'] },
    ],
    application: [
      {
        id: 'b59-a1', type: 'word', prompt: 'Đức vua trồng một vườn hoa hồng tặng hoàng hậu, trong đó có 424 cây hoa hồng đỏ. Số cây hoa hồng trắng nhiều hơn số cây hoa hồng đỏ là 120 cây. Hỏi có bao nhiêu cây hoa hồng trắng? (SGK trang 82)',
        answer: '544', unit: 'cây', explain: 'Số cây hoa hồng trắng là: 424 + 120 = 544 (cây).',
      },
      {
        id: 'b59-a2', type: 'word', assumed: true, prompt: 'Thư viện có 352 quyển truyện tranh và 425 quyển sách khoa học. Hỏi thư viện có tất cả bao nhiêu quyển?',
        answer: '777', unit: 'quyển', explain: 'Thư viện có tất cả: 352 + 425 = 777 (quyển).',
      },
    ],
    textbook: {
      pages: [79, 80, 81, 82],
      focus: [
        { page: 79, label: 'Khám phá: 264 + 312 (mô hình, đặt tính)' },
        { page: 80, label: 'Tính; đặt tính rồi tính; hòm ngọc trai' },
        { page: 81, label: 'Luyện tập: đặt tính; cần cẩu kg, l; hổ con và sư tử con' },
        { page: 82, label: 'Vườn hoa hồng; ba dòng nước của hải li' },
      ],
    },
  },

  /* ================================================================ */
  'bai-60': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 83, 84, 85, 86.',
    objectives: [
      'Thực hiện phép cộng có nhớ trong phạm vi 1 000.',
      'Biết nhớ 1 sang hàng chục hoặc sang hàng trăm khi đặt tính.',
      'Cộng nhẩm các số tròn trăm.',
      'Giải bài toán có lời văn về phép cộng (nhiều hơn, cao hơn, tất cả).',
    ],
    warmUp: {
      text: 'Ôn lại phép cộng qua 10.',
      question: { id: 'b60-w1', type: 'fill', prompt: 'Tính.', tokens: ['6 + 9', '=', BLANK], answer: '15' },
    },
    discovery: [
      {
        title: 'Bố mẹ nhặt được bao nhiêu hạt thông?',
        text: ['Bố nhặt được 346 hạt thông, mẹ nhặt được 229 hạt thông (SGK trang 83).', 'Muốn biết bố mẹ nhặt được tất cả bao nhiêu hạt thông, ta tính 346 + 229.'],
        figure: OPB(346, '+', 229, 575),
        sgkPage: 83,
      },
      {
        title: 'Gộp 10 đơn vị thành 1 chục',
        text: ['6 đơn vị và 9 đơn vị được 15 đơn vị: gộp 10 đơn vị thành 1 chục, còn 5 đơn vị.', 'Có 3 + 2 = 5 trăm, 4 + 2 + 1 = 7 chục và 5 đơn vị, tức là 575.'],
        figure: B(575),
        sgkPage: 83,
      },
      {
        title: 'Đặt tính rồi tính 346 + 229',
        text: ['6 cộng 9 bằng 15, viết 5 nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7. 3 cộng 2 bằng 5, viết 5.'],
        figure: COL(346, '+', 229, 575, { carry: true, steps: ['6 cộng 9 bằng 15, viết 5 nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7.', '3 cộng 2 bằng 5, viết 5.'] }),
        sgkPage: 83,
      },
      {
        title: 'Nhớ sang hàng trăm',
        text: ['Mẫu 452 + 273 (SGK trang 84): 2 cộng 3 bằng 5, viết 5.', '5 cộng 7 bằng 12, viết 2 nhớ 1. 4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7.'],
        figure: COL(452, '+', 273, 725, { carry: 'tens', steps: ['2 cộng 3 bằng 5, viết 5.', '5 cộng 7 bằng 12, viết 2 nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7.'] }),
        sgkPage: 84,
      },
      {
        title: 'Cộng nhẩm các số tròn trăm',
        text: ['Mẫu (SGK trang 84): 400 + 200 = ? Nhẩm: 4 trăm + 2 trăm = 6 trăm. 400 + 200 = 600.', '300 + 700 = ? Nhẩm: 3 trăm + 7 trăm = 10 trăm. 300 + 700 = 1 000.'],
        figure: OPB(300, '+', 700, 1000),
        sgkPage: 84,
      },
    ],
    theory: [
      'Đặt tính rồi tính 346 + 229 (SGK trang 83): 6 cộng 9 bằng 15, viết 5 nhớ 1; 4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7; 3 cộng 2 bằng 5, viết 5. Vậy 346 + 229 = 575.',
      'Tính nhẩm (SGK trang 84): 4 trăm + 2 trăm = 6 trăm, 400 + 200 = 600; 3 trăm + 7 trăm = 10 trăm, 300 + 700 = 1 000.',
      { title: 'Nhận xét rút ra từ ví dụ SGK trang 83, 84', text: 'Khi cộng ở một hàng được từ 10 trở lên, ta viết chữ số hàng đơn vị của kết quả và nhớ 1 sang hàng bên trái (hàng chục hoặc hàng trăm).' },
    ],
    examples: [
      {
        title: 'Nhớ sang hàng chục',
        problem: 'Tính: 247 + 343 (SGK trang 83).',
        figure: COL(247, '+', 343, 590, { carry: true, steps: ['7 cộng 3 bằng 10, viết 0 nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 4 bằng 9, viết 9.', '2 cộng 3 bằng 5, viết 5.'] }),
        steps: ['7 cộng 3 bằng 10, viết 0 nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 4 bằng 9, viết 9.', '2 cộng 3 bằng 5, viết 5.'],
        answer: '247 + 343 = 590.',
      },
      {
        title: 'Nhớ sang hàng trăm',
        problem: 'Tính: 550 + 192 (SGK trang 84).',
        figure: COL(550, '+', 192, 742, { carry: 'tens', steps: ['0 cộng 2 bằng 2, viết 2.', '5 cộng 9 bằng 14, viết 4 nhớ 1.', '5 thêm 1 bằng 6, 6 cộng 1 bằng 7, viết 7.'] }),
        steps: ['0 cộng 2 bằng 2, viết 2.', '5 cộng 9 bằng 14, viết 4 nhớ 1.', '5 thêm 1 bằng 6, 6 cộng 1 bằng 7, viết 7.'],
        answer: '550 + 192 = 742.',
      },
      {
        title: 'Bóng đèn nào sáng?',
        problem: 'Bóng đèn sẽ sáng khi kết quả phép tính là số có cách đọc ở nguồn điện: "Sáu trăm linh ba". Bóng A: 264 + 375; bóng B: 153 + 450; bóng C: 246 + 347 (SGK trang 85).',
        steps: ['Sáu trăm linh ba viết là 603.', '264 + 375 = 639; 153 + 450 = 603; 246 + 347 = 593.', 'Chỉ phép tính ở bóng B có kết quả 603.'],
        answer: 'Bóng đèn B sẽ sáng.',
      },
      {
        title: 'Toà nhà B cao bao nhiêu?',
        problem: 'Toà nhà A cao 336 m. Toà nhà B cao hơn toà nhà A là 129 m. Hỏi toà nhà B cao bao nhiêu mét? (SGK trang 85)',
        steps: ['Toà nhà B cao hơn toà nhà A nên ta làm phép cộng.', 'Toà nhà B cao là: 336 + 129 = 465 (m).'],
        answer: 'Toà nhà B cao 465 m.',
      },
    ],
    practice: [
      { id: 'b60-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 427, b: 246, op: '+', answer: '673' },
      { id: 'b60-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 592, b: 234, op: '+', answer: '826' },
      { id: 'b60-p3', type: 'column', prompt: 'Đặt tính rồi tính.', a: 729, b: 32, op: '+', answer: '761' },
      { id: 'b60-p4', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['400 + 600', '=', BLANK], answer: '1000', hint: '4 trăm + 6 trăm = 10 trăm.' },
      {
        id: 'b60-p5', type: 'mcq', prompt: 'Bóng đèn sẽ sáng khi kết quả phép tính là số đọc là "sáu trăm linh ba". Phép tính nào làm bóng đèn sáng?',
        check: { kind: 'valueIsWords', words: 'sáu trăm linh ba' }, options: ['264 + 375', '153 + 450', '246 + 347'], answer: '153 + 450',
      },
      { id: 'b60-p6', type: 'fill', prompt: 'Tính (SGK trang 85).', tokens: ['468 + 22 + 200', '=', BLANK], answer: '690', explain: '468 + 22 = 490; 490 + 200 = 690.' },
      { id: 'b60-p7', type: 'fill', prompt: 'Tính (SGK trang 85).', tokens: ['747 + 123 − 100', '=', BLANK], answer: '770', explain: '747 + 123 = 870; 870 − 100 = 770.' },
      {
        id: 'b60-p8', type: 'match', prompt: 'Nối phép tính với kết quả (SGK trang 85).',
        items: [{ left: '548 + 312', right: '860' }, { left: '592 + 234', right: '826' }, { left: '690 + 89', right: '779' }, { left: '427 + 125', right: '552' }],
        rightOptions: ['552', '860', '779', '826'],
      },
    ],
    application: [
      {
        id: 'b60-a1', type: 'word', prompt: 'Một đàn sếu bay về phương nam tránh rét. Ngày thứ nhất, đàn sếu bay được 248 km. Ngày thứ hai, đàn sếu bay được nhiều hơn ngày thứ nhất 70 km. Hỏi ngày thứ hai đàn sếu bay được bao nhiêu ki-lô-mét? (SGK trang 85)',
        answer: '318', unit: 'km', explain: 'Ngày thứ hai đàn sếu bay được: 248 + 70 = 318 (km).',
      },
      {
        id: 'b60-a2', type: 'word', prompt: 'Rô-bốt vẽ một bản đồ bằng 709 chấm xanh và 289 chấm đỏ. Hỏi Rô-bốt vẽ tất cả bao nhiêu chấm màu? (SGK trang 84)',
        answer: '998', unit: 'chấm', explain: 'Rô-bốt vẽ tất cả: 709 + 289 = 998 (chấm màu).',
      },
    ],
    textbook: {
      pages: [83, 84, 85, 86],
      focus: [
        { page: 83, label: 'Khám phá: 346 + 229 (mô hình, đặt tính)' },
        { page: 84, label: 'Đặt tính; bản đồ chấm màu; mẫu 452 + 273; tính nhẩm số tròn trăm' },
        { page: 85, label: 'Đàn sếu; bóng đèn; toà nhà A, B; tính 468 + 22 + 200' },
        { page: 86, label: 'Hai bể nước; Rô-bốt Tíc-tốc trên lưới ô số' },
      ],
    },
  },

  /* ================================================================ */
  'bai-61': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 87, 88, 89, 90.',
    objectives: [
      'Thực hiện phép trừ (không nhớ) các số trong phạm vi 1 000.',
      'Đặt tính rồi tính: trừ lần lượt hàng đơn vị, hàng chục, hàng trăm.',
      'Trừ nhẩm các số tròn trăm; tìm chữ số thích hợp trong phép trừ.',
      'Giải bài toán có lời văn về phép trừ (ít hơn, còn lại, dài hơn bao nhiêu).',
    ],
    warmUp: {
      text: 'Ôn lại phép trừ trong phạm vi 10.',
      question: { id: 'b61-w1', type: 'fill', prompt: 'Tính.', tokens: ['8 − 5', '=', BLANK], answer: '3' },
    },
    discovery: [
      {
        title: 'Xa hơn bao nhiêu ki-lô-mét?',
        text: ['Quê một bạn cách đây 254 km, quê bạn kia ở xa hơn, cách đây 586 km (SGK trang 87).', 'Muốn biết xa hơn bao nhiêu ki-lô-mét, ta tính 586 − 254.'],
        figure: OPB(586, '−', 254, 332),
        sgkPage: 87,
      },
      {
        title: 'Bớt trăm, bớt chục, bớt đơn vị',
        text: ['5 trăm bớt 2 trăm còn 3 trăm; 8 chục bớt 5 chục còn 3 chục; 6 đơn vị bớt 4 đơn vị còn 2 đơn vị.', 'Số 332 gồm 3 trăm, 3 chục và 2 đơn vị.'],
        figure: B(332),
        sgkPage: 87,
      },
      {
        title: 'Đặt tính rồi tính 586 − 254',
        text: ['6 trừ 4 bằng 2, viết 2. 8 trừ 5 bằng 3, viết 3.', '5 trừ 2 bằng 3, viết 3. Vậy 586 − 254 = 332.'],
        figure: COL(586, '−', 254, 332, { steps: ['6 trừ 4 bằng 2, viết 2.', '8 trừ 5 bằng 3, viết 3.', '5 trừ 2 bằng 3, viết 3.'] }),
        sgkPage: 87,
      },
      {
        title: 'Trừ nhẩm các số tròn trăm',
        text: ['Mẫu (SGK trang 88): 600 − 200 = ? Nhẩm: 6 trăm − 2 trăm = 4 trăm. 600 − 200 = 400.', 'Tương tự: 700 − 300 = 400; 900 − 700 = 200.'],
        figure: OPB(600, '−', 200, 400),
        sgkPage: 88,
      },
      {
        title: 'Trừ đi số có hai chữ số',
        text: ['835 − 30 (SGK trang 89): viết 30 thẳng cột với 35.', 'Hàng trăm của số trừ không có chữ số nên kết quả giữ chữ số 8 ở hàng trăm.'],
        figure: COL(835, '−', 30, 805, { steps: ['5 trừ 0 bằng 5, viết 5.', '3 trừ 3 bằng 0, viết 0.', 'Hàng trăm có 8, viết 8.'] }),
        sgkPage: 89,
      },
    ],
    theory: [
      'Đặt tính rồi tính 586 − 254 (SGK trang 87): 6 trừ 4 bằng 2, viết 2; 8 trừ 5 bằng 3, viết 3; 5 trừ 2 bằng 3, viết 3. Vậy 586 − 254 = 332.',
      'Tính nhẩm (SGK trang 88): 6 trăm − 2 trăm = 4 trăm, 600 − 200 = 400.',
      { title: 'Nhận xét rút ra từ ví dụ SGK trang 87', text: 'Trừ từ phải sang trái: hàng đơn vị, hàng chục rồi hàng trăm. Phép trừ không nhớ khi mỗi chữ số của số bị trừ không bé hơn chữ số cùng hàng của số trừ.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 88', text: '"Ít hơn" một số đơn vị thì làm phép trừ: bác Hùng thu hoạch ít hơn bác Sơn 40 kg nên bác Hùng thu hoạch 580 − 40 = 540 (kg).' },
    ],
    examples: [
      {
        title: 'Tìm chữ số thích hợp',
        problem: 'Tìm chữ số thích hợp thay cho mỗi dấu "?" (SGK trang 88).',
        figure: COL('?76', '−', '24?', '5?0'),
        steps: ['Hàng đơn vị: 6 trừ ? bằng 0 nên ? ở số trừ là 6.', 'Hàng chục: 7 trừ 4 bằng 3 nên ? ở hiệu là 3.', 'Hàng trăm: ? trừ 2 bằng 5 nên ? ở số bị trừ là 7.'],
        answer: '776 − 246 = 530.',
      },
      {
        title: 'Hai bông hoa có kết quả bằng nhau',
        problem: 'Ba bông hoa ghi: 678 − 367; 859 − 548; 482 − 70. Hai bông hoa nào ghi phép tính có kết quả bằng nhau? (SGK trang 88)',
        steps: ['678 − 367 = 311.', '859 − 548 = 311.', '482 − 70 = 412.'],
        answer: 'Hai bông hoa ghi 678 − 367 và 859 − 548 có kết quả bằng nhau (cùng bằng 311).',
      },
      {
        title: 'Bác Hùng thu hoạch được bao nhiêu?',
        problem: 'Bác Sơn thu hoạch được 580 kg thóc nếp. Bác Hùng thu hoạch được ít hơn bác Sơn 40 kg thóc nếp. Hỏi bác Hùng thu hoạch được bao nhiêu ki-lô-gam thóc nếp? (SGK trang 88)',
        steps: ['Bác Hùng thu hoạch được ít hơn nên ta làm phép trừ.', 'Bác Hùng thu hoạch được: 580 − 40 = 540 (kg).'],
        answer: 'Bác Hùng thu hoạch được 540 kg thóc nếp.',
      },
      {
        title: 'Cầu nào dài nhất, ngắn nhất?',
        problem: 'Biết chiều dài của một số cây cầu (SGK trang 90). Cầu nào dài nhất, cầu nào ngắn nhất?',
        figure: {
          type: 'table', head: ['Tên cầu', 'Chiều dài'],
          rows: [['Cầu Rồng (Đà Nẵng)', '666 m'], ['Cầu Bãi Cháy (Quảng Ninh)', '903 m'], ['Cầu Trường Tiền (Huế)', '403 m'], ['Cầu Bến Thuỷ 2 (Nghệ An – Hà Tĩnh)', '1 000 m']],
        },
        steps: ['So sánh: 403 m < 666 m < 903 m < 1 000 m.', 'Dài nhất là cầu Bến Thuỷ 2; ngắn nhất là cầu Trường Tiền.'],
        answer: 'Cầu Bến Thuỷ 2 dài nhất, cầu Trường Tiền ngắn nhất.',
      },
    ],
    practice: [
      { id: 'b61-p1', type: 'column', prompt: 'Tính.', a: 732, b: 412, op: '−', answer: '320' },
      { id: 'b61-p2', type: 'column', prompt: 'Tính.', a: 991, b: 530, op: '−', answer: '461' },
      { id: 'b61-p3', type: 'column', prompt: 'Đặt tính rồi tính.', a: 758, b: 727, op: '−', answer: '31' },
      { id: 'b61-p4', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['800 − 500', '=', BLANK], answer: '300', hint: '8 trăm − 5 trăm = 3 trăm.' },
      {
        id: 'b61-p5', type: 'fill', prompt: 'Tìm chữ số thích hợp thay cho dấu "?". Số bị trừ là số nào?',
        figure: COL('7?9', '−', '?01', '23?'), check: { kind: 'digitPuzzle', part: 'a' }, tokens: ['Số bị trừ là', BLANK], answer: '739',
        explain: 'Hàng đơn vị: 9 − 1 = 8. Hàng chục: 3 − 0 = 3. Hàng trăm: 7 − 5 = 2. Vậy 739 − 501 = 238.',
      },
      {
        id: 'b61-p6', type: 'mcq', prompt: 'Trâu sẽ ăn bó cỏ ghi phép tính có kết quả lớn nhất: 520 − 210; 983 − 680; 368 − 167. Trâu sẽ ăn bó cỏ nào? (SGK trang 89)',
        check: { kind: 'maxOf', values: { '520 − 210': '520 − 210', '983 − 680': '983 − 680', '368 − 167': '368 − 167' } },
        options: ['520 − 210', '983 − 680', '368 − 167'], answer: '520 − 210', explain: '520 − 210 = 310; 983 − 680 = 303; 368 − 167 = 201.',
      },
      {
        id: 'b61-p7', type: 'mcq', prompt: 'Chọn kết quả đúng: 372 − 251 + 437 = ? (SGK trang 90)',
        check: { kind: 'evalIs', expr: '372 − 251 + 437' }, options: ['358', '558', '458'], answer: '558', explain: '372 − 251 = 121; 121 + 437 = 558.',
      },
      {
        id: 'b61-p8', type: 'match', prompt: 'Tìm ô che mưa thích hợp cho mỗi đám mây (SGK trang 89).',
        items: [{ left: '362 − 150', right: '212' }, { left: '729 − 407', right: '322' }, { left: '474 − 374', right: '100' }, { left: '835 − 30', right: '805' }],
        rightOptions: ['100', '322', '805', '212'],
      },
    ],
    application: [
      {
        id: 'b61-a1', type: 'word', prompt: 'Một trường tiểu học có 465 học sinh, trong đó có 240 học sinh nữ. Hỏi trường tiểu học đó có bao nhiêu học sinh nam? (SGK trang 89)',
        answer: '225', unit: 'học sinh', explain: 'Số học sinh nam là: 465 − 240 = 225 (học sinh).',
      },
      {
        id: 'b61-a2', type: 'word', prompt: 'Cầu Bãi Cháy dài 903 m, cầu Trường Tiền dài 403 m. Hỏi cầu Bãi Cháy dài hơn cầu Trường Tiền bao nhiêu mét? (SGK trang 90)',
        answer: '500', unit: 'm', explain: 'Cầu Bãi Cháy dài hơn cầu Trường Tiền: 903 − 403 = 500 (m).',
      },
    ],
    textbook: {
      pages: [87, 88, 89, 90],
      focus: [
        { page: 87, label: 'Khám phá: 586 − 254 (mô hình, đặt tính)' },
        { page: 88, label: 'Tính nhẩm số tròn trăm; thóc nếp; tìm chữ số thích hợp; bọ rùa' },
        { page: 89, label: 'Ô che mưa; bập bênh; học sinh nam; trâu ăn cỏ' },
        { page: 90, label: 'Chọn kết quả đúng; bảng chiều dài cây cầu; que tính' },
      ],
    },
  },

  /* ================================================================ */
  'bai-62': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 91, 92, 93, 94, 95, 96.',
    objectives: [
      'Thực hiện phép trừ có nhớ trong phạm vi 1 000.',
      'Biết lấy 10 để trừ ở hàng đơn vị hoặc hàng chục và nhớ 1 sang hàng bên trái.',
      'Tìm chữ số thích hợp, tìm và sửa phép tính sai.',
      'Giải bài toán có lời văn về phép trừ (ít hơn, còn lại).',
    ],
    warmUp: {
      text: 'Ôn lại phép trừ qua 10.',
      question: { id: 'b62-w1', type: 'fill', prompt: 'Tính.', tokens: ['16 − 9', '=', BLANK], answer: '7' },
    },
    discovery: [
      {
        title: 'Nam có bao nhiêu dây thun?',
        text: ['Việt có 386 dây thun; Nam có ít hơn Việt 139 dây thun (SGK trang 91).', 'Muốn biết Nam có bao nhiêu dây thun, ta tính 386 − 139.'],
        figure: B(386, { caption: 'Việt có 386 dây thun' }),
        sgkPage: 91,
      },
      {
        title: 'Đổi 1 chục thành 10 đơn vị',
        text: ['6 đơn vị không bớt được 9 đơn vị: đổi 1 chục thành 10 đơn vị, được 16 đơn vị, hàng chục còn 7 chục.', 'Bớt 9 đơn vị còn 7 đơn vị; bớt 3 chục còn 4 chục; bớt 1 trăm còn 2 trăm. Kết quả là 247.'],
        figure: B(247),
        sgkPage: 91,
      },
      {
        title: 'Đặt tính rồi tính 386 − 139',
        text: ['6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1.', '8 trừ 1 bằng 7, 7 trừ 3 bằng 4, viết 4. 3 trừ 1 bằng 2, viết 2.'],
        figure: COL(386, '−', 139, 247, { carry: true, steps: ['6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1.', '8 trừ 1 bằng 7, 7 trừ 3 bằng 4, viết 4.', '3 trừ 1 bằng 2, viết 2.'] }),
        sgkPage: 91,
      },
      {
        title: 'Nhớ ở hàng chục',
        text: ['Mẫu 457 − 285 (SGK trang 92): 7 trừ 5 bằng 2, viết 2.', '5 không trừ được 8, lấy 15 trừ 8 bằng 7, viết 7 nhớ 1. 4 trừ 1 bằng 3, 3 trừ 2 bằng 1, viết 1.'],
        figure: COL(457, '−', 285, 172, { carry: 'tens', steps: ['7 trừ 5 bằng 2, viết 2.', '5 không trừ được 8, lấy 15 trừ 8 bằng 7, viết 7 nhớ 1.', '4 trừ 1 bằng 3, 3 trừ 2 bằng 1, viết 1.'] }),
        sgkPage: 92,
      },
      {
        title: 'Cộng, trừ với 1 000',
        text: ['Mẫu (SGK trang 94): 800 + 200 = 1 000; 1 000 − 200 = 800; 1 000 − 800 = 200.', 'Từ phép cộng 800 + 200 = 1 000 ta viết được hai phép trừ.'],
        figure: OPB(1000, '−', 200, 800),
        sgkPage: 94,
      },
    ],
    theory: [
      'Đặt tính rồi tính 386 − 139 (SGK trang 91): 6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1; 8 trừ 1 bằng 7, 7 trừ 3 bằng 4, viết 4; 3 trừ 1 bằng 2, viết 2. Vậy 386 − 139 = 247.',
      'Mẫu (SGK trang 94): 800 + 200 = 1 000; 1 000 − 200 = 800; 1 000 − 800 = 200.',
      { title: 'Nhận xét rút ra từ ví dụ SGK trang 91, 92', text: 'Khi chữ số ở một hàng của số bị trừ bé hơn chữ số cùng hàng của số trừ, ta lấy thêm 10 để trừ, rồi nhớ 1: ở hàng bên trái, bớt 1 trước khi trừ.' },
      { title: 'Nhận xét rút ra từ mẫu SGK trang 94', text: 'Lấy tổng trừ đi một số hạng thì được số hạng kia: 800 + 200 = 1 000 nên 1 000 − 200 = 800 và 1 000 − 800 = 200.' },
    ],
    examples: [
      {
        title: 'Tìm chữ số thích hợp',
        problem: 'Tìm chữ số thích hợp thay cho mỗi dấu "?" (SGK trang 95).',
        figure: COL('552', '−', '?08', '34?'),
        steps: ['Hàng đơn vị: 2 không trừ được 8, lấy 12 trừ 8 bằng 4, viết 4 nhớ 1. Vậy ? ở hiệu là 4.', 'Hàng chục: 5 trừ 1 bằng 4, 4 trừ 0 bằng 4.', 'Hàng trăm: 5 trừ ? bằng 3 nên ? ở số trừ là 2.'],
        answer: '552 − 208 = 344.',
      },
      {
        title: 'Tìm phép tính sai',
        problem: 'Em hãy giúp Rô-bốt tìm phép tính sai trong bức tranh rồi sửa lại cho đúng (SGK trang 95).',
        figure: { type: 'table', head: ['Phép tính', 'Kết quả Rô-bốt viết'], rows: [['762 − 70', '692'], ['529 − 130', '499'], ['430 − 50', '380']] },
        steps: ['762 − 70 = 692: Rô-bốt viết đúng.', '529 − 130 = 399, Rô-bốt viết 499: sai.', '430 − 50 = 380: Rô-bốt viết đúng.'],
        answer: 'Phép tính sai là 529 − 130; sửa lại: 529 − 130 = 399.',
      },
      {
        title: 'Huy chương Vàng',
        problem: 'Kết thúc Đại hội Thể thao Đông Nam Á lần thứ 30, Đoàn Thể thao Việt Nam giành được 288 huy chương gồm Vàng, Bạc và Đồng. Trong đó có 190 huy chương Bạc và Đồng. Hỏi Đoàn Thể thao Việt Nam giành được bao nhiêu huy chương Vàng? (SGK trang 94)',
        steps: ['Lấy tổng số huy chương trừ đi số huy chương Bạc và Đồng.', 'Số huy chương Vàng là: 288 − 190 = 98 (huy chương).'],
        answer: 'Đoàn Thể thao Việt Nam giành được 98 huy chương Vàng.',
      },
      {
        title: 'Tìm đường đến kho báu',
        problem: 'Rô-bốt đi qua các phép tính có kết quả lần lượt là 292, 537, 380, 38, 1 000 (SGK trang 93). Trên bản đồ có các phép tính: 392 − 100; 782 − 245; 728 − 348; 380 − 342; 500 + 500; 615 − 420; 650 − 329.',
        steps: ['392 − 100 = 292; 782 − 245 = 537; 728 − 348 = 380.', '380 − 342 = 38; 500 + 500 = 1 000.', '615 − 420 = 195 và 650 − 329 = 321 không có trong dãy kết quả.'],
        answer: 'Rô-bốt đi qua 392 − 100, 782 − 245, 728 − 348, 380 − 342 rồi đến 500 + 500 ở kho báu: Rô-bốt đến được kho báu.',
      },
    ],
    practice: [
      { id: 'b62-p1', type: 'column', prompt: 'Tính.', a: 241, b: 138, op: '−', answer: '103' },
      { id: 'b62-p2', type: 'column', prompt: 'Tính.', a: 562, b: 338, op: '−', answer: '224' },
      { id: 'b62-p3', type: 'column', prompt: 'Tính (theo mẫu).', a: 608, b: 315, op: '−', answer: '293' },
      { id: 'b62-p4', type: 'column', prompt: 'Đặt tính rồi tính.', a: 780, b: 68, op: '−', answer: '712' },
      {
        id: 'b62-p5', type: 'fill', prompt: 'Số? (SGK trang 92) Tìm hiệu ở dòng có số bị trừ 772 và số trừ 391.',
        figure: { type: 'table', head: ['Số bị trừ', 'Số trừ', 'Hiệu'], rows: [['482', '135', '347'], ['354', '190', '?'], ['772', '391', '?'], ['530', '60', '?']] },
        check: { kind: 'tableRow', row: 2 }, tokens: ['Hiệu là', BLANK], answer: '381',
      },
      {
        id: 'b62-p6', type: 'fill', prompt: 'Tìm chữ số thích hợp thay cho dấu "?". Số trừ là số nào? (SGK trang 95)',
        figure: COL('626', '−', '?19', '3?7'), check: { kind: 'digitPuzzle', part: 'b' }, tokens: ['Số trừ là', BLANK], answer: '319',
        explain: '6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1. 2 trừ 1 bằng 1, 1 trừ 1 bằng 0. Hàng trăm: 6 − 3 = 3. Vậy 626 − 319 = 307.',
      },
      {
        id: 'b62-p7', type: 'match', prompt: 'Tìm cây nấm cho mỗi bạn nhím (SGK trang 96).',
        items: [{ left: '372 − 255', right: '117' }, { left: '430 − 170', right: '260' }, { left: '457 − 80', right: '377' }],
        rightOptions: ['377', '117', '260'],
      },
      {
        id: 'b62-p8', type: 'mcq', prompt: 'Số ghi ở sau mỗi chiếc áo là kết quả của một phép tính: 231 − 125; 425 − 330; 526 − 400. Áo màu đỏ ghi số lớn nhất. Phép tính nào ứng với áo màu đỏ? (SGK trang 94)',
        check: { kind: 'maxOf', values: { '231 − 125': '231 − 125', '425 − 330': '425 − 330', '526 − 400': '526 − 400' } },
        options: ['231 − 125', '425 − 330', '526 − 400'], answer: '526 − 400', explain: '231 − 125 = 106; 425 − 330 = 95; 526 − 400 = 126.',
      },
    ],
    application: [
      {
        id: 'b62-a1', type: 'word', prompt: 'Trong vườn ươm có 456 cây giống. Người ta lấy đi 148 cây giống để trồng rừng. Hỏi trong vườn ươm còn lại bao nhiêu cây giống? (SGK trang 92)',
        answer: '308', unit: 'cây', explain: 'Trong vườn ươm còn lại: 456 − 148 = 308 (cây giống).',
      },
      {
        id: 'b62-a2', type: 'word', prompt: 'Đầu năm, một công ty có 205 người đang làm việc. Đến cuối năm, công ty có 12 người nghỉ việc. Hỏi cuối năm, công ty đó còn lại bao nhiêu người đang làm việc? (SGK trang 93)',
        answer: '193', unit: 'người', explain: 'Cuối năm công ty còn lại: 205 − 12 = 193 (người).',
      },
    ],
    textbook: {
      pages: [91, 92, 93, 94, 95, 96],
      focus: [
        { page: 91, label: 'Khám phá: 386 − 139 (mô hình, đặt tính)' },
        { page: 92, label: 'Tính; vườn ươm; mẫu 457 − 285; bảng số bị trừ – số trừ – hiệu' },
        { page: 93, label: 'Địa chỉ bức thư; công ty; tìm đường đến kho báu' },
        { page: 94, label: 'Cộng, trừ với 1 000; sơ đồ; huy chương; chiếc áo' },
        { page: 95, label: 'Sửa phép tính sai; tìm lại kết quả; tìm chữ số thích hợp' },
        { page: 96, label: 'Ô chữ; nấm và nhím; độ cao các ngọn núi' },
      ],
    },
  },

  /* ================================================================ */
  'bai-63': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 97, 98, 99.',
    objectives: [
      'Củng cố đặt tính rồi tính cộng, trừ (có nhớ và không nhớ) trong phạm vi 1 000.',
      'Tính giá trị biểu thức có hai dấu phép tính (từ trái sang phải).',
      'Tìm và sửa phép tính sai.',
      'Giải bài toán có lời văn về phép cộng, phép trừ.',
    ],
    warmUp: {
      text: 'Khởi động: tính nhanh một phép cộng có nhớ.',
      question: { id: 'b63-w1', type: 'fill', prompt: 'Tính.', tokens: ['328 + 56', '=', BLANK], answer: '384' },
    },
    discovery: [
      {
        title: 'Ôn phép cộng',
        text: ['267 + 731 = 998: phép cộng không nhớ.', '328 + 56 = 384: 8 cộng 6 bằng 14, viết 4 nhớ 1; 2 thêm 1 bằng 3, 3 cộng 5 bằng 8, viết 8; hàng trăm có 3, viết 3.'],
        figure: COL(328, '+', 56, 384, { carry: true, steps: ['8 cộng 6 bằng 14, viết 4 nhớ 1.', '2 thêm 1 bằng 3, 3 cộng 5 bằng 8, viết 8.', 'Hàng trăm có 3, viết 3.'] }),
        sgkPage: 97,
      },
      {
        title: 'Ôn phép trừ',
        text: ['698 − 47 = 651: phép trừ không nhớ.', '721 − 350 = 371: hàng chục 2 không trừ được 5, lấy 12 trừ 5 bằng 7, viết 7 nhớ 1.'],
        figure: COL(721, '−', 350, 371, { carry: 'tens', steps: ['1 trừ 0 bằng 1, viết 1.', '2 không trừ được 5, lấy 12 trừ 5 bằng 7, viết 7 nhớ 1.', '7 trừ 1 bằng 6, 6 trừ 3 bằng 3, viết 3.'] }),
        sgkPage: 97,
      },
      {
        title: 'Số ghi trên các hình khối',
        text: ['Khối lập phương ghi 523, khối hộp chữ nhật ghi 572, khối cầu ghi 365, khối trụ ghi 416 (SGK trang 97).', 'Nhận ra đúng hình khối rồi tính với các số ghi trên đó.'],
        figure: { type: 'solids', items: [S('cube', 'green', '523'), S('box', 'blue', '572'), S('sphere', 'orange', '365'), S('cylinder', 'pink', '416')] },
        sgkPage: 97,
      },
      {
        title: 'Kiểm tra lại phép tính',
        text: ['Bạn Mai đã thực hiện một số phép tính (SGK trang 98).', 'Tính lại từng phép tính để tìm phép tính sai rồi sửa lại cho đúng.'],
        figure: { type: 'table', head: ['', 'Phép tính', 'Kết quả Mai viết'], rows: [['A', '527 − 51', '476'], ['B', '759 + 231', '980'], ['C', '656 + 42', '698'], ['D', '421 − 70', '451']] },
        sgkPage: 98,
      },
      {
        title: 'Tính lần lượt từ trái sang phải',
        text: ['800 − 200 + 135: 800 − 200 = 600; 600 + 135 = 735 (SGK trang 98).', '1 000 − 500 + 216: 1 000 − 500 = 500; 500 + 216 = 716.'],
        figure: { type: 'chain', start: 800, steps: [['−', 200], ['+', 135]], range: 1000 },
        sgkPage: 98,
      },
    ],
    theory: [
      'Cộng có nhớ (SGK trang 83): 6 cộng 9 bằng 15, viết 5 nhớ 1; 4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7.',
      'Trừ có nhớ (SGK trang 91): 6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1; 8 trừ 1 bằng 7, 7 trừ 3 bằng 4, viết 4.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 98', text: 'Biểu thức có cả phép cộng và phép trừ thì tính lần lượt từ trái sang phải: 800 − 200 + 135 = 600 + 135 = 735.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 98', text: 'Muốn biết một phép tính đúng hay sai, ta tính lại; nếu sai thì sửa lại kết quả cho đúng.' },
    ],
    examples: [
      {
        title: 'Cửa hàng gạo',
        problem: 'Một cửa hàng, buổi sáng bán được 250 kg gạo, buổi chiều bán được 175 kg gạo. Hỏi cả hai buổi cửa hàng đó bán được bao nhiêu ki-lô-gam gạo? (SGK trang 97)',
        steps: ['Muốn biết cả hai buổi, ta làm phép cộng.', 'Cả hai buổi bán được: 250 + 175 = 425 (kg).'],
        answer: 'Cả hai buổi cửa hàng bán được 425 kg gạo.',
      },
      {
        title: 'Đội Hai sửa được bao nhiêu mét đường?',
        problem: 'Đội Một sửa được 850 m đường. Đội Hai sửa được ít hơn đội Một 70 m đường. Hỏi đội Hai sửa được bao nhiêu mét đường? (SGK trang 98)',
        steps: ['Đội Hai sửa được ít hơn nên ta làm phép trừ.', 'Đội Hai sửa được: 850 − 70 = 780 (m).'],
        answer: 'Đội Hai sửa được 780 m đường.',
      },
      {
        title: 'Sửa phép tính sai',
        problem: 'Trong các phép tính Mai đã làm (bảng ở phần Khám phá), những phép tính nào sai? Sửa lại cho đúng. (SGK trang 98)',
        steps: ['A: 527 − 51 = 476, đúng. C: 656 + 42 = 698, đúng.', 'B: 759 + 231 = 990, Mai viết 980 nên sai.', 'D: 421 − 70 = 351, Mai viết 451 nên sai.'],
        answer: 'Phép tính B và D sai. Sửa lại: 759 + 231 = 990; 421 − 70 = 351.',
      },
      {
        title: 'Miếng bìa có dạng hình gì?',
        problem: 'Ba miếng bìa ghi: 689 − 357 (hình tam giác), 341 + 250 (hình tứ giác), 914 − 372 (hình tròn). Miếng bìa ghi phép tính có kết quả lớn nhất có dạng hình gì? (SGK trang 97)',
        steps: ['689 − 357 = 332; 341 + 250 = 591; 914 − 372 = 542.', 'Kết quả lớn nhất là 591, ghi trên miếng bìa hình tứ giác.'],
        answer: 'Miếng bìa đó có dạng hình tứ giác.',
      },
    ],
    practice: [
      { id: 'b63-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 267, b: 731, op: '+', answer: '998' },
      { id: 'b63-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 721, b: 350, op: '−', answer: '371' },
      {
        id: 'b63-p3', type: 'fill', prompt: 'Tính tổng của hai số ghi trên khối lập phương và khối cầu (SGK trang 97).',
        figure: { type: 'solids', items: [S('cube', 'green', '523'), S('box', 'blue', '572'), S('sphere', 'orange', '365'), S('cylinder', 'pink', '416')] },
        check: { kind: 'solidOp', op: '+', shapes: ['cube', 'sphere'] }, tokens: ['Tổng là', BLANK], answer: '888', explain: '523 + 365 = 888.',
      },
      {
        id: 'b63-p4', type: 'fill', prompt: 'Tính hiệu của hai số ghi trên khối hộp chữ nhật và khối trụ (SGK trang 97).',
        figure: { type: 'solids', items: [S('cube', 'green', '523'), S('box', 'blue', '572'), S('sphere', 'orange', '365'), S('cylinder', 'pink', '416')] },
        check: { kind: 'solidOp', op: '−', shapes: ['box', 'cylinder'] }, tokens: ['Hiệu là', BLANK], answer: '156', explain: '572 − 416 = 156.',
      },
      {
        id: 'b63-p5', type: 'mcq', prompt: 'Trong các phép tính Mai đã làm, những phép tính nào sai?',
        figure: { type: 'table', head: ['', 'Phép tính', 'Kết quả Mai viết'], rows: [['A', '527 − 51', '476'], ['B', '759 + 231', '980'], ['C', '656 + 42', '698'], ['D', '421 − 70', '451']] },
        check: { kind: 'findWrong' }, options: ['A, C', 'B, D', 'B, C'], answer: 'B, D',
      },
      {
        id: 'b63-p6', type: 'fill', prompt: 'Sửa lại phép tính D của Mai cho đúng.',
        figure: { type: 'table', head: ['', 'Phép tính', 'Kết quả Mai viết'], rows: [['A', '527 − 51', '476'], ['B', '759 + 231', '980'], ['C', '656 + 42', '698'], ['D', '421 − 70', '451']] },
        check: { kind: 'fixWrong', label: 'D' }, tokens: ['421 − 70', '=', BLANK], answer: '351',
      },
      {
        id: 'b63-p7', type: 'fill', prompt: 'Số? Tính 1 000 − 500 + 216 theo sơ đồ (SGK trang 98).',
        figure: { type: 'chain', start: 1000, steps: [['−', 500], ['+', 216]], hide: [2], range: 1000 }, check: { kind: 'chain', node: 2 },
        tokens: ['Kết quả là', BLANK], answer: '716', explain: '1 000 − 500 = 500; 500 + 216 = 716.',
      },
      {
        id: 'b63-p8', type: 'mcq', prompt: 'Bạn gái cầm miếng bìa ghi 689 − 357, Rô-bốt cầm miếng bìa ghi 341 + 250, bạn trai cầm miếng bìa ghi 914 − 372. Ai cầm miếng bìa ghi phép tính có kết quả bé nhất? (SGK trang 97)',
        check: { kind: 'maxOf', mode: 'min', values: { 'Bạn gái': '689 − 357', 'Rô-bốt': '341 + 250', 'Bạn trai': '914 − 372' } },
        options: ['Bạn gái', 'Rô-bốt', 'Bạn trai'], answer: 'Bạn gái', explain: '689 − 357 = 332; 341 + 250 = 591; 914 − 372 = 542.',
      },
    ],
    application: [
      {
        id: 'b63-a1', type: 'word', assumed: true, prompt: 'Một trang trại có 325 con gà và 186 con vịt. Hỏi trang trại có tất cả bao nhiêu con gà và vịt?',
        answer: '511', unit: 'con', explain: 'Trang trại có tất cả: 325 + 186 = 511 (con).',
      },
      {
        id: 'b63-a2', type: 'word', assumed: true, prompt: 'Một kho có 900 kg gạo. Người ta đã chuyển đi 275 kg gạo. Hỏi trong kho còn lại bao nhiêu ki-lô-gam gạo?',
        answer: '625', unit: 'kg', explain: 'Trong kho còn lại: 900 − 275 = 625 (kg).',
      },
    ],
    textbook: {
      pages: [97, 98, 99],
      focus: [
        { page: 97, label: 'Đặt tính rồi tính; số trên hình khối; cửa hàng gạo; miếng bìa' },
        { page: 98, label: 'Tìm, sửa phép tính sai; tính 800 − 200 + 135; đội sửa đường' },
        { page: 99, label: 'Trò chơi cờ ca-rô' },
      ],
    },
  },
};
