/**
 * CHỦ ĐỀ 1 – ÔN TẬP VÀ BỔ SUNG (Bài 1 – Bài 6)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 6 – 25
 * (= trang PDF 7 – 26). Mỗi bài ghi rõ các trang đã đọc trong `textbook.pages`.
 *
 * Nội dung được viết lại bằng lời văn riêng cho học sinh lớp 2; số liệu ví dụ,
 * bài tập được tạo mới (không chép bài tập SGK). Mọi đáp án đã được kiểm tra bằng
 * script (xem scripts/validate-lessons.mjs).
 */
import { BLANK } from '../sample/exerciseTypes.js';

export const TOPIC_01_LESSONS = {
  /* ================================================================ */
  'bai-1': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 6, 7, 8, 9.',
    objectives: [
      'Đọc, viết được các số đến 100.',
      'Biết một số có hai chữ số gồm mấy chục và mấy đơn vị.',
      'Viết được số thành tổng của số chục và số đơn vị, ví dụ 45 = 40 + 5.',
      'So sánh, sắp xếp được các số đến 100.',
      'Ước lượng số đồ vật bằng cách khoanh theo nhóm chục.',
    ],
    warmUp: {
      text: 'Mỗi bó có đúng 10 que tính. Em hãy đếm xem có tất cả bao nhiêu que tính nhé!',
      figure: { type: 'tens', tens: 2, ones: 3 },
      question: {
        id: 'b1-w1', type: 'mcq', prompt: 'Có tất cả bao nhiêu que tính?',
        options: ['5', '23', '32'], answer: '23',
        explain: '2 bó là 2 chục que, thêm 3 que lẻ. 2 chục và 3 đơn vị là 23.',
      },
    },
    discovery: [
      {
        title: 'Chục và đơn vị',
        text: ['10 đơn vị gộp lại thành 1 chục.', 'Có 4 bó (4 chục) và 6 que lẻ (6 đơn vị), ta viết số 46.'],
        figure: { type: 'tens', tens: 4, ones: 6, caption: '4 chục và 6 đơn vị → 46' },
        sgkPage: 6,
      },
      {
        title: 'Đọc và viết số',
        text: ['Đọc hàng chục trước, rồi đọc hàng đơn vị.', 'Nhớ cách đọc đặc biệt: “mốt”, “tư”, “lăm”.'],
        figure: {
          type: 'table',
          head: ['Viết số', 'Chục', 'Đơn vị', 'Đọc số'],
          rows: [
            ['46', '4', '6', 'bốn mươi sáu'],
            ['51', '5', '1', 'năm mươi mốt'],
            ['34', '3', '4', 'ba mươi tư'],
            ['75', '7', '5', 'bảy mươi lăm'],
            ['80', '8', '0', 'tám mươi'],
          ],
        },
        sgkPage: 6,
      },
      {
        title: 'Viết số thành tổng',
        text: ['Số 46 gồm 4 chục và 6 đơn vị.', '4 chục là 40, nên ta viết: 46 = 40 + 6.'],
        figure: { type: 'split', whole: 46, parts: [40, 6] },
        sgkPage: 7,
      },
      {
        title: 'So sánh hai số',
        text: ['So sánh chữ số hàng chục trước.', 'Nếu hàng chục bằng nhau thì so sánh hàng đơn vị.'],
        figure: {
          type: 'math',
          lines: ['58 và 61: 5 chục < 6 chục', '→ 58 < 61', '49 và 45: cùng 4 chục, 9 > 5', '→ 49 > 45'],
        },
        sgkPage: 7,
      },
      {
        title: 'Ước lượng theo nhóm chục',
        text: ['Khoanh mỗi nhóm 10 đồ vật.', 'Có 3 nhóm 10 và 3 cái lẻ: khoảng 3 chục, đếm được 33.'],
        figure: { type: 'groups', icon: '🔵', groups: [10, 10, 10, 3] },
        sgkPage: 8,
      },
    ],
    theory: [
      '10 đơn vị = 1 chục. 10 chục = 100 (một trăm).',
      'Số có hai chữ số: chữ số bên trái chỉ số chục, chữ số bên phải chỉ số đơn vị. Ví dụ 63 gồm 6 chục và 3 đơn vị.',
      'Viết số thành tổng: 63 = 60 + 3.',
      'So sánh: xét hàng chục trước; hàng chục bằng nhau thì xét hàng đơn vị.',
      'Cách đọc: hàng đơn vị là 1 (từ 21 trở đi) đọc “mốt”; là 4 (từ 24 trở đi) thường đọc “tư”; là 5 (từ 15 trở đi) đọc “lăm”.',
    ],
    examples: [
      {
        title: 'Đọc số và tìm chục, đơn vị',
        problem: 'Số 82 gồm mấy chục, mấy đơn vị? Đọc số 82.',
        steps: [
          'Chữ số 8 ở hàng chục → 8 chục.',
          'Chữ số 2 ở hàng đơn vị → 2 đơn vị.',
          'Đọc hàng chục rồi hàng đơn vị: “tám mươi hai”.',
        ],
        answer: '82 gồm 8 chục và 2 đơn vị, đọc là tám mươi hai.',
      },
      {
        title: 'So sánh hai số',
        problem: 'Điền dấu >, < hoặc = : 67 ? 76',
        steps: ['67 có 6 chục, 76 có 7 chục.', '6 chục bé hơn 7 chục.'],
        answer: '67 < 76',
      },
      {
        title: 'Sắp xếp số',
        problem: 'Sắp xếp các số 41, 18, 39, 27 theo thứ tự từ bé đến lớn.',
        steps: ['Nhìn hàng chục: 18 có 1 chục, 27 có 2 chục, 39 có 3 chục, 41 có 4 chục.', '1 < 2 < 3 < 4.'],
        answer: '18, 27, 39, 41',
      },
      {
        title: 'Lập số từ thẻ',
        problem: 'Có hai thẻ số 2 và 6. Mỗi thẻ dùng một lần, lập được những số có hai chữ số nào?',
        figure: { type: 'cards', digits: [2, 6] },
        steps: ['Thẻ 2 làm hàng chục, thẻ 6 làm hàng đơn vị → 26.', 'Đổi chỗ hai thẻ → 62.'],
        answer: 'Lập được 26 và 62.',
      },
    ],
    practice: [
      { id: 'b1-p1', type: 'fill', prompt: 'Số gồm 7 chục và 2 đơn vị là:', tokens: [BLANK], answer: '72', hint: '7 chục là 70, thêm 2 đơn vị.' },
      { id: 'b1-p2', type: 'mcq', prompt: 'Số 45 đọc là:', options: ['bốn năm', 'bốn mươi năm', 'bốn mươi lăm'], answer: 'bốn mươi lăm', explain: 'Hàng đơn vị là 5 nên đọc “lăm”.' },
      { id: 'b1-p3', type: 'mcq', prompt: 'Số “chín mươi mốt” viết là:', options: ['19', '91', '901'], answer: '91' },
      { id: 'b1-p4', type: 'fill', prompt: 'Viết số thành tổng.', tokens: ['83', '=', '80', '+', BLANK], answer: '3', explain: '83 gồm 8 chục (80) và 3 đơn vị.' },
      { id: 'b1-p5', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['56', BLANK, '65'], options: ['>', '<', '='], answer: '<', explain: '5 chục bé hơn 6 chục nên 56 < 65.' },
      { id: 'b1-p6', type: 'order', prompt: 'Sắp xếp các số theo thứ tự từ bé đến lớn.', numbers: ['72', '27', '70', '57'], direction: 'asc', answer: ['27', '57', '70', '72'] },
      { id: 'b1-p7', type: 'mcq', prompt: 'Số nào vừa lớn hơn 50 vừa bé hơn 60?', options: ['49', '55', '61', '65'], answer: '55' },
      // Đợt 3 chuẩn hóa – SGK Toán 2 tập 1 trang 9, bài 4b (bốn miếng bìa A, B, C, D lắp vào bảng các số từ 1 đến 100)
      {
        id: 'b1-p8', type: 'mcq',
        prompt: 'Bốn miếng bìa trong bảng số (như hình). Tìm số lớn nhất ở mỗi miếng bìa A, B, C, D. Các số đó xếp theo thứ tự từ bé đến lớn là:',
        figure: { type: 'table', head: ['Miếng bìa', 'Các số trên miếng bìa'], rows: [['A', '65, 66, 75, 76'], ['B', '47, 48, 57, 58'], ['C', '25, 26, 35, 36'], ['D', '43, 44, 53, 54']] },
        check: { kind: 'rowMaxOrder', col: 1 },
        options: ['25, 43, 47, 65', '36, 54, 58, 76', '76, 58, 54, 36', '36, 58, 54, 76'],
        answer: '36, 54, 58, 76',
        explain: 'Số lớn nhất ở mỗi miếng bìa: A là 76, B là 58, C là 36, D là 54. Từ bé đến lớn: 36, 54, 58, 76 (SGK trang 9, bài 4b).',
      },
    ],
    application: [
      {
        id: 'b1-a1', type: 'word',
        prompt: 'Lan có 3 hộp bút màu, mỗi hộp có 10 cái. Lan còn 4 cái bút màu để ngoài. Hỏi Lan có tất cả bao nhiêu cái bút màu?',
        answer: '34', unit: 'cái bút',
        hint: 'Mỗi hộp là 1 chục cái bút.',
        explain: '3 hộp là 3 chục cái bút, thêm 4 cái lẻ. 3 chục và 4 đơn vị là 34 cái bút.',
      },
      {
        id: 'b1-a2', type: 'mcq',
        prompt: 'Mẹ mua 1 chục quả trứng. 1 chục quả trứng là mấy quả?',
        options: ['1 quả', '10 quả', '100 quả'], answer: '10 quả',
      },
    ],
    textbook: {
      pages: [6, 7, 8, 9],
      focus: [
        { page: 6, label: 'Bảng chục – đơn vị, đọc và viết số' },
        { page: 7, label: 'So sánh, sắp xếp số; viết số thành tổng' },
        { page: 8, label: 'Lập số từ thẻ; ước lượng theo chục' },
        { page: 9, label: 'Bảng các số từ 1 đến 100' },
      ],
    },
  },

  /* ================================================================ */
  'bai-2': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 10, 11, 12.',
    objectives: [
      'Nhận biết tia số; đọc, viết số trên tia số.',
      'Dùng tia số để so sánh các số.',
      'Tìm được số liền trước, số liền sau của một số.',
    ],
    warmUp: {
      text: 'Cùng đếm từ 0 đến 10 nhé: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.',
      question: {
        id: 'b2-w1', type: 'mcq', prompt: 'Khi đếm, số nào đứng ngay sau số 6?',
        options: ['5', '7', '8'], answer: '7',
      },
    },
    discovery: [
      {
        title: 'Tia số là gì?',
        text: ['Các số được xếp từ bé đến lớn, mỗi số ứng với một vạch.', 'Số 0 ở vạch đầu tiên và là số bé nhất.'],
        figure: { type: 'numberLine', from: 0, to: 10 },
        sgkPage: 10,
      },
      {
        title: 'So sánh bằng tia số',
        text: ['Số ở bên trái bé hơn số ở bên phải.', 'Số 3 ở bên trái số 8, nên 3 < 8.'],
        figure: { type: 'numberLine', from: 0, to: 10, highlight: { 3: 'a', 8: 'b' } },
        sgkPage: 10,
      },
      {
        title: 'Số liền trước, số liền sau',
        text: ['Số liền trước của 6 là 5 (bé hơn 6 một đơn vị).', 'Số liền sau của 6 là 7 (lớn hơn 6 một đơn vị).'],
        figure: { type: 'numberLine', from: 0, to: 10, highlight: { 5: 'before', 6: 'main', 7: 'after' }, arrows: 6 },
        sgkPage: 10,
      },
      {
        title: 'Mỗi quả bóng ứng với vạch nào?',
        text: [
          'Hoạt động 2 (SGK trang 11): mỗi quả bóng ghi một số hoặc một phép cộng; tính rồi tìm vạch có số đó trên tia số.',
          'Quả bóng 10 + 1 ứng với vạch 11 vì 10 + 1 = 11. Tương tự: 10 + 2 = 12, 10 + 5 = 15, 10 + 7 = 17. Quả bóng 1 và 5 ứng với vạch 1 và vạch 5.',
        ],
        figure: { type: 'numberLine', from: 10, to: 18, highlight: { 11: 'main', 12: 'main', 15: 'main', 17: 'main' }, caption: 'Phần tia số từ 10 đến 18: các vạch 11, 12, 15, 17 của bốn quả bóng 10 + …' },
        sgkPage: 11,
      },
      {
        title: 'Với các số lớn hơn',
        text: ['Ta làm giống hệt như vậy.', 'Số liền trước của 50 là 49, số liền sau của 50 là 51.'],
        figure: { type: 'numberLine', from: 45, to: 55, highlight: { 49: 'before', 50: 'main', 51: 'after' }, arrows: 50 },
        sgkPage: 12,
      },
    ],
    theory: [
      'Trên tia số, các số xếp theo thứ tự từ bé đến lớn.',
      'Số 0 ở vạch đầu tiên, là số bé nhất. Vì vậy số 0 không có số liền trước.',
      'Số ở bên trái bé hơn số ở bên phải.',
      'Số liền trước = số đã cho bớt đi 1. Số liền sau = số đã cho thêm 1.',
    ],
    examples: [
      {
        title: 'Tìm số liền trước, liền sau',
        problem: 'Tìm số liền trước và số liền sau của 39.',
        steps: ['Số liền trước: 39 − 1 = 38.', 'Số liền sau: 39 + 1 = 40.'],
        answer: 'Liền trước là 38, liền sau là 40.',
      },
      {
        title: 'Số ở giữa',
        problem: 'Số nào ở giữa 27 và 29?',
        figure: { type: 'numberLine', from: 25, to: 31, highlight: { 27: 'a', 28: 'main', 29: 'b' } },
        steps: ['Số liền sau của 27 là 28.', '28 cũng là số liền trước của 29.'],
        answer: 'Số ở giữa là 28.',
      },
      {
        title: 'Tìm số trên tia số',
        problem: 'Những số nào vừa lớn hơn 2 vừa bé hơn 6?',
        figure: { type: 'numberLine', from: 0, to: 10, highlight: { 3: 'main', 4: 'main', 5: 'main' } },
        steps: ['Lớn hơn 2: các số ở bên phải số 2.', 'Bé hơn 6: các số ở bên trái số 6.'],
        answer: 'Đó là 3, 4, 5.',
      },
      {
        title: 'Lập số khi có thẻ số 0',
        problem: 'Ghép hai trong ba thẻ 2, 0, 7 được những số có hai chữ số nào?',
        figure: { type: 'cards', digits: [2, 0, 7] },
        steps: [
          'Chữ số 0 không đứng ở hàng chục (07 không phải số có hai chữ số).',
          'Hàng chục là 2: được 20, 27.',
          'Hàng chục là 7: được 70, 72.',
        ],
        answer: 'Được 4 số: 20, 27, 70, 72.',
      },
    ],
    practice: [
      { id: 'b2-p1', type: 'fill', prompt: 'Số liền sau của 59 là:', tokens: [BLANK], answer: '60' },
      { id: 'b2-p2', type: 'fill', prompt: 'Số liền trước của 80 là:', tokens: [BLANK], answer: '79' },
      { id: 'b2-p3', type: 'fill', prompt: 'Tìm số còn thiếu trên tia số.', figure: { type: 'numberLine', from: 12, to: 18, hide: [15] }, tokens: ['14', ',', BLANK, ',', '16'], answer: '15' },
      { id: 'b2-p4', type: 'mcq', prompt: 'Số liền trước của 1 là:', options: ['0', '2', '11'], answer: '0' },
      { id: 'b2-p5', type: 'mcq', prompt: 'Trên tia số, số 7 nằm ở bên nào của số 4?', options: ['Bên trái', 'Bên phải'], answer: 'Bên phải', explain: '7 lớn hơn 4 nên nằm bên phải.' },
      { id: 'b2-p6', type: 'mcq', prompt: 'Số ở giữa 64 và 66 là:', options: ['63', '65', '67'], answer: '65' },
      { id: 'b2-p7', type: 'order', prompt: 'Sắp xếp theo thứ tự từ bé đến lớn (như trên tia số).', numbers: ['9', '3', '6', '0'], direction: 'asc', answer: ['0', '3', '6', '9'] },
      // Đợt 4 chuẩn hóa – SGK Toán 2 tập 1 trang 11, hoạt động 3d (Đ, S?)
      {
        id: 'b2-p8', type: 'mcq', prompt: 'Đúng hay sai: Số liền sau của 18 là 19.',
        check: { kind: 'neighborClaim', n: 18, dir: 'after', v: 19 },
        options: ['Đúng', 'Sai'], answer: 'Đúng',
        explain: 'Số liền sau của 18 lớn hơn 18 một đơn vị: 18 + 1 = 19. Câu này đúng (SGK trang 11, hoạt động 3d).',
      },
    ],
    application: [
      {
        id: 'b2-a1', type: 'word',
        prompt: 'Các toa tàu được đánh số liên tiếp 20, 21, 22, … Hỏi toa liền trước toa số 30 là toa số mấy?',
        answer: '29', unit: '',
        explain: 'Số liền trước của 30 là 30 − 1 = 29.',
      },
      {
        id: 'b2-a2', type: 'word',
        prompt: 'Bốn bạn chạy thi ở các làn đánh số 1, 2, 3, 4. Bạn Thỏ chạy ở làn liền sau làn số 2. Thỏ chạy ở làn số mấy?',
        answer: '3', unit: '',
        explain: 'Số liền sau của 2 là 3.',
      },
    ],
    textbook: {
      pages: [10, 11, 12],
      focus: [
        { page: 10, label: 'Khám phá tia số, số liền trước, số liền sau' },
        { page: 11, label: 'Hoạt động trên tia số; Đ/S liền trước, liền sau' },
        { page: 12, label: 'Đoàn tàu; bảng số liền trước – liền sau' },
      ],
    },
  },

  /* ================================================================ */
  'bai-3': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 13, 14, 15.',
    objectives: [
      'Nhận biết số hạng, tổng trong phép cộng.',
      'Nhận biết số bị trừ, số trừ, hiệu trong phép trừ.',
      'Tính tổng, tính hiệu; đặt tính rồi tính (không nhớ).',
    ],
    warmUp: {
      text: 'Trong chuồng có 4 chú gà, chạy vào thêm 2 chú gà nữa.',
      figure: { type: 'emoji', text: '🐔🐔🐔🐔  ➕  🐔🐔' },
      question: { id: 'b3-w1', type: 'mcq', prompt: 'Trong chuồng có tất cả mấy chú gà?', options: ['2', '6', '8'], answer: '6' },
    },
    discovery: [
      {
        title: 'Số hạng và tổng',
        text: ['Đĩa thứ nhất có 5 quả cam, đĩa thứ hai có 4 quả cam: 5 + 4 = 9.', '5 và 4 là số hạng, 9 là tổng. 5 + 4 cũng gọi là tổng.'],
        figure: { type: 'parts', expr: [['5', 'Số hạng'], '+', ['4', 'Số hạng'], '=', ['9', 'Tổng']] },
        sgkPage: 13,
      },
      {
        title: 'Số bị trừ, số trừ, hiệu',
        text: ['Có 15 quả bóng bay, bay mất 5 quả: 15 − 5 = 10.', '15 là số bị trừ, 5 là số trừ, 10 là hiệu. 15 − 5 cũng gọi là hiệu.'],
        figure: { type: 'parts', expr: [['15', 'Số bị trừ'], '−', ['5', 'Số trừ'], '=', ['10', 'Hiệu']] },
        sgkPage: 14,
      },
      {
        title: 'Đặt tính phép cộng',
        text: ['Viết các chữ số thẳng cột: đơn vị dưới đơn vị, chục dưới chục.', 'Cộng từ phải sang trái: 3 + 5 = 8, 4 + 2 = 6.'],
        figure: { type: 'column', a: 43, b: 25, op: '+', result: 68 },
        sgkPage: 13,
      },
      {
        title: 'Đặt tính phép trừ',
        text: ['Cũng viết thẳng cột.', 'Trừ từ phải sang trái: 8 − 4 = 4, 7 − 3 = 4.'],
        figure: { type: 'column', a: 78, b: 34, op: '−', result: 44 },
        sgkPage: 14,
      },
      {
        title: 'Lập phép trừ từ số bị trừ, số trừ, hiệu',
        text: [
          'Luyện tập 4 (SGK trang 15): số bị trừ là 45 và 54; số trừ là 32 và 2; hiệu là 43 và 22. Ghép sao cho số bị trừ − số trừ = hiệu.',
          'Thử 45 − 32 = 13, không có hiệu 13. Thử 45 − 2 = 43, có hiệu 43 nên đúng. Còn lại 54 − 32 = 22.',
        ],
        figure: { type: 'table', head: ['Số bị trừ', 'Số trừ', 'Hiệu'], rows: [['45', '2', '43'], ['54', '32', '22']] },
        sgkPage: 15,
      },
    ],
    theory: [
      'Phép cộng: Số hạng + Số hạng = Tổng.',
      'Phép trừ: Số bị trừ − Số trừ = Hiệu.',
      'Đặt tính: viết các chữ số cùng hàng thẳng cột với nhau, rồi tính từ phải sang trái.',
    ],
    examples: [
      {
        title: 'Tính tổng',
        problem: 'Tính tổng, biết hai số hạng là 31 và 46.',
        figure: { type: 'column', a: 31, b: 46, op: '+', result: 77 },
        steps: ['Viết 31, viết 46 ở dưới cho thẳng cột.', 'Hàng đơn vị: 1 + 6 = 7, viết 7.', 'Hàng chục: 3 + 4 = 7, viết 7.'],
        answer: 'Tổng là 77.',
      },
      {
        title: 'Tính hiệu',
        problem: 'Tính hiệu, biết số bị trừ là 69, số trừ là 25.',
        figure: { type: 'column', a: 69, b: 25, op: '−', result: 44 },
        steps: ['Viết 69, viết 25 ở dưới cho thẳng cột.', 'Hàng đơn vị: 9 − 5 = 4, viết 4.', 'Hàng chục: 6 − 2 = 4, viết 4.'],
        answer: 'Hiệu là 44.',
      },
      {
        title: 'Lập phép tính từ ba số',
        problem: 'Từ ba số 12, 30, 42 hãy lập các phép cộng và phép trừ đúng.',
        steps: ['12 + 30 = 42 và 30 + 12 = 42 (42 là tổng).', 'Lấy tổng trừ một số hạng thì được số hạng kia: 42 − 12 = 30 và 42 − 30 = 12.'],
        answer: '12 + 30 = 42; 30 + 12 = 42; 42 − 12 = 30; 42 − 30 = 12.',
      },
      {
        title: 'Hiệu của số lớn nhất và số bé nhất',
        problem: 'Đoàn tàu B có các toa ghi số 30, 41, 35, 39. Tính hiệu của số lớn nhất và số bé nhất trong các số đó (SGK trang 15, bài 3b).',
        steps: ['So sánh các số: số lớn nhất là 41, số bé nhất là 30.', 'Số lớn nhất là số bị trừ, số bé nhất là số trừ: 41 − 30 = 11.'],
        answer: 'Hiệu là 11.',
      },
    ],
    practice: [
      { id: 'b3-p1', type: 'mcq', prompt: 'Trong phép cộng 20 + 7 = 27, số 27 được gọi là:', options: ['Số hạng', 'Tổng', 'Hiệu'], answer: 'Tổng' },
      { id: 'b3-p2', type: 'mcq', prompt: 'Trong phép trừ 58 − 23 = 35, số 58 được gọi là:', options: ['Số bị trừ', 'Số trừ', 'Hiệu'], answer: 'Số bị trừ' },
      { id: 'b3-p3', type: 'mcq', prompt: 'Trong phép trừ 58 − 23 = 35, số 23 được gọi là:', options: ['Số bị trừ', 'Số trừ', 'Hiệu'], answer: 'Số trừ' },
      { id: 'b3-p4', type: 'column', prompt: 'Đặt tính rồi tính.', a: 52, b: 36, op: '+', answer: '88' },
      { id: 'b3-p5', type: 'column', prompt: 'Đặt tính rồi tính.', a: 97, b: 45, op: '−', answer: '52' },
      { id: 'b3-p6', type: 'fill', prompt: 'Tổng của 40 và 18 là:', tokens: ['40', '+', '18', '=', BLANK], answer: '58' },
      {
        id: 'b3-p7', type: 'match', prompt: 'Nối mỗi câu với kết quả đúng.',
        items: [
          { left: 'Tổng của 11 và 22', right: '33' },
          { left: 'Hiệu của 50 và 20', right: '30' },
          { left: 'Tổng của 60 và 4', right: '64' },
          { left: 'Hiệu của 47 và 7', right: '40' },
        ],
        rightOptions: ['40', '33', '64', '30'],
      },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 15, luyện tập bài 3a (đoàn tàu A)
      {
        id: 'b3-p8', type: 'mcq',
        prompt: 'Các toa của đoàn tàu A ghi lần lượt 50, 60, 70, 40. Đổi chỗ hai toa nào để được các số xếp theo thứ tự từ lớn đến bé?',
        check: { kind: 'swapToOrder', numbers: [50, 60, 70, 40], dir: 'desc' },
        options: ['Toa 50 và toa 70', 'Toa 60 và toa 70', 'Toa 50 và toa 40'], answer: 'Toa 50 và toa 70',
        explain: 'Đổi chỗ toa 50 và toa 70 được 70, 60, 50, 40: các số xếp từ lớn đến bé (SGK trang 15, bài 3a).',
      },
    ],
    application: [
      {
        id: 'b3-a1', type: 'word',
        prompt: 'Bến xe có 18 ô tô, sau đó có 6 ô tô rời bến. Hỏi bến xe còn lại bao nhiêu ô tô?',
        answer: '12', unit: 'ô tô',
        explain: '18 − 6 = 12. Ở đây 18 là số bị trừ, 6 là số trừ, 12 là hiệu.',
      },
      {
        id: 'b3-a2', type: 'word',
        prompt: 'Lớp 2A có 16 bạn nữ và 13 bạn nam. Hỏi lớp 2A có tất cả bao nhiêu bạn?',
        answer: '29', unit: 'bạn',
        explain: '16 + 13 = 29. Hai số hạng là 16 và 13, tổng là 29.',
      },
    ],
    textbook: {
      pages: [13, 14, 15],
      focus: [
        { page: 13, label: 'Số hạng, tổng; đặt tính tính tổng' },
        { page: 14, label: 'Số bị trừ, số trừ, hiệu; đặt tính tính hiệu' },
        { page: 15, label: 'Luyện tập: viết số thành tổng, đếm ngôi sao, đoàn tàu' },
      ],
    },
  },

  /* ================================================================ */
  'bai-4': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 16, 17, 18.',
    objectives: [
      'Biết cách tìm số này hơn (hoặc kém) số kia bao nhiêu.',
      'Trình bày được bài giải: câu lời giải, phép tính, đáp số.',
      'So sánh độ dài theo xăng-ti-mét (cm).',
    ],
    warmUp: {
      text: 'Nhìn hai hàng quả dưới đây nhé!',
      figure: { type: 'compare', rows: [{ label: 'Táo', icon: '🍎', count: 6 }, { label: 'Lê', icon: '🍐', count: 4 }] },
      question: { id: 'b4-w1', type: 'mcq', prompt: 'Hàng nào có nhiều quả hơn?', options: ['Hàng táo', 'Hàng lê'], answer: 'Hàng táo' },
    },
    discovery: [
      {
        title: 'Ghép đôi để so sánh',
        text: ['Ghép mỗi bông hoa vàng với một bông hoa đỏ.', 'Thừa ra 3 bông đỏ: số hoa đỏ hơn số hoa vàng 3 bông.'],
        figure: { type: 'compare', rows: [{ label: 'Hoa đỏ', icon: '🌹', count: 8 }, { label: 'Hoa vàng', icon: '🌼', count: 5 }], note: 'Thừa 3 bông' },
        sgkPage: 16,
      },
      {
        title: 'Dùng phép trừ',
        text: ['Lấy số lớn trừ số bé: 8 − 5 = 3.', 'Hoa đỏ hơn hoa vàng 3 bông. Cũng có thể nói: hoa vàng kém hoa đỏ 3 bông.'],
        figure: { type: 'math', lines: ['8 − 5 = 3', 'Đỏ hơn vàng 3 bông', 'Vàng kém đỏ 3 bông'] },
        sgkPage: 16,
      },
      {
        title: 'Trình bày bài giải',
        text: ['Viết câu lời giải, rồi phép tính (đơn vị trong ngoặc), cuối cùng là đáp số.'],
        figure: { type: 'solution', lines: ['Số hoa đỏ hơn số hoa vàng là:', '8 − 5 = 3 (bông)'], answer: 'Đáp số: 3 bông hoa.' },
        sgkPage: 16,
      },
      {
        title: 'Số ngỗng kém số vịt mấy con?',
        text: [
          'Khám phá b) (SGK trang 16): có 5 con ngỗng và 7 con vịt. Ghép mỗi con ngỗng với một con vịt thì thừa ra 2 con vịt.',
          'Hỏi “kém … mấy con” cũng lấy số lớn trừ số bé: 7 − 5 = 2. Số ngỗng kém số vịt 2 con.',
        ],
        figure: { type: 'solution', lines: ['Số ngỗng kém số vịt là:', '7 − 5 = 2 (con)'], answer: 'Đáp số: 2 con.' },
        sgkPage: 16,
      },
      {
        title: 'So sánh độ dài',
        text: ['Băng xanh dài 9 cm, băng vàng dài 5 cm.', 'Băng xanh dài hơn băng vàng: 9 cm − 5 cm = 4 cm.'],
        figure: { type: 'bars', unit: 'cm', items: [{ label: 'Băng xanh', value: 9, color: 'blue' }, { label: 'Băng vàng', value: 5, color: 'yellow' }] },
        sgkPage: 17,
      },
    ],
    theory: [
      'Muốn biết số này hơn hoặc kém số kia bao nhiêu, ta lấy số lớn trừ số bé.',
      'A hơn B bao nhiêu thì B kém A bấy nhiêu.',
      'Bài giải gồm: câu lời giải, phép tính (ghi đơn vị trong ngoặc) và đáp số.',
    ],
    examples: [
      {
        title: 'Hơn bao nhiêu tuổi?',
        problem: 'Bà 68 tuổi, mẹ 35 tuổi. Hỏi bà hơn mẹ bao nhiêu tuổi?',
        steps: ['Số lớn là 68, số bé là 35.', 'Lấy số lớn trừ số bé: 68 − 35 = 33.'],
        figure: { type: 'solution', lines: ['Bà hơn mẹ số tuổi là:', '68 − 35 = 33 (tuổi)'], answer: 'Đáp số: 33 tuổi.' },
        answer: 'Bà hơn mẹ 33 tuổi.',
      },
      {
        title: 'Kém bao nhiêu?',
        problem: 'Tổ Một có 9 bạn, tổ Hai có 7 bạn. Hỏi tổ Hai kém tổ Một mấy bạn?',
        steps: ['Tổ Hai ít bạn hơn, ta vẫn lấy số lớn trừ số bé.', '9 − 7 = 2.'],
        figure: { type: 'solution', lines: ['Tổ Hai kém tổ Một số bạn là:', '9 − 7 = 2 (bạn)'], answer: 'Đáp số: 2 bạn.' },
        answer: 'Tổ Hai kém tổ Một 2 bạn.',
      },
      {
        title: 'Ngắn hơn bao nhiêu?',
        problem: 'Dây xanh dài 48 cm, dây đỏ dài 25 cm. Dây đỏ ngắn hơn dây xanh bao nhiêu xăng-ti-mét?',
        figure: { type: 'bars', unit: 'cm', items: [{ label: 'Dây xanh', value: 48, color: 'blue' }, { label: 'Dây đỏ', value: 25, color: 'pink' }] },
        steps: ['48 cm − 25 cm = 23 cm.'],
        answer: 'Dây đỏ ngắn hơn dây xanh 23 cm.',
      },
      {
        title: 'Thấp hơn bao nhiêu?',
        problem: 'Ba bạn rô-bốt đo chiều cao: rô-bốt A cao 56 cm, rô-bốt B cao 54 cm, rô-bốt C cao 59 cm. Rô-bốt B thấp hơn rô-bốt C bao nhiêu xăng-ti-mét? (SGK trang 18, bài 3)',
        figure: { type: 'bars', unit: 'cm', items: [{ label: 'Rô-bốt A', value: 56, color: 'yellow' }, { label: 'Rô-bốt B', value: 54, color: 'blue' }, { label: 'Rô-bốt C', value: 59, color: 'green' }] },
        steps: ['Rô-bốt C cao hơn, nên lấy chiều cao của rô-bốt C trừ chiều cao của rô-bốt B.', '59 cm − 54 cm = 5 cm.'],
        answer: 'Rô-bốt B thấp hơn rô-bốt C 5 cm.',
      },
    ],
    practice: [
      { id: 'b4-p1', type: 'fill', prompt: 'Số cá vàng hơn số cá xanh mấy con?', figure: { type: 'compare', rows: [{ label: 'Cá vàng', icon: '🐠', count: 7 }, { label: 'Cá xanh', icon: '🐟', count: 4 }] }, tokens: [BLANK, 'con'], answer: '3' },
      { id: 'b4-p2', type: 'mcq', prompt: 'Muốn biết 47 hơn 23 bao nhiêu, ta làm phép tính:', options: ['47 + 23', '47 − 23', '23 − 47'], answer: '47 − 23' },
      { id: 'b4-p3', type: 'mcq', prompt: 'An hơn Bình 5 tuổi. Vậy Bình … An 5 tuổi.', options: ['hơn', 'kém', 'bằng'], answer: 'kém' },
      { id: 'b4-p4', type: 'fill', prompt: 'Tính.', tokens: ['56 cm', '−', '32 cm', '=', BLANK, 'cm'], answer: '24' },
      { id: 'b4-p5', type: 'word', prompt: 'Hồng có 15 nhãn vở, Huệ có 12 nhãn vở. Hỏi Hồng có nhiều hơn Huệ bao nhiêu nhãn vở?', answer: '3', unit: 'nhãn vở', explain: '15 − 12 = 3 (nhãn vở).' },
      { id: 'b4-p6', type: 'word', prompt: 'Bút chì dài 17 cm, cục tẩy dài 4 cm. Hỏi bút chì dài hơn cục tẩy bao nhiêu xăng-ti-mét?', answer: '13', unit: 'cm', explain: '17 cm − 4 cm = 13 cm.' },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 18, luyện tập bài 2a
      {
        id: 'b4-p7', type: 'mcq',
        prompt: 'Bút chì dài 25 cm, bút mực dài 20 cm, bút sáp dài 10 cm. Bút nào ngắn nhất?',
        check: { kind: 'maxOf', mode: 'min', values: { 'Bút chì': 25, 'Bút mực': 20, 'Bút sáp': 10 } },
        options: ['Bút chì', 'Bút mực', 'Bút sáp'], answer: 'Bút sáp',
        explain: '10 cm < 20 cm < 25 cm nên bút sáp ngắn nhất (SGK trang 18, bài 2a).',
      },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 17, hoạt động 2
      {
        id: 'b4-p8', type: 'word',
        prompt: 'Việt đã tô màu 6 bông hoa, còn 4 bông hoa chưa tô màu. Hỏi số bông hoa chưa tô màu kém số bông hoa đã tô màu mấy bông?',
        answer: '2', unit: 'bông',
        explain: 'Số bông hoa chưa tô màu kém số bông hoa đã tô màu là: 6 − 4 = 2 (bông). (SGK trang 17, bài 2)',
      },
    ],
    application: [
      {
        id: 'b4-a1', type: 'word',
        prompt: 'Tuần này lớp 2B được 39 bông hoa điểm tốt, lớp 2C được 26 bông. Hỏi lớp 2C được ít hơn lớp 2B bao nhiêu bông hoa?',
        answer: '13', unit: 'bông hoa',
        explain: 'Lớp 2C ít hơn lớp 2B số bông hoa là: 39 − 26 = 13 (bông hoa).',
      },
      {
        id: 'b4-a2', type: 'word',
        prompt: 'Bố 37 tuổi, Hà 7 tuổi. Hỏi bố hơn Hà bao nhiêu tuổi?',
        answer: '30', unit: 'tuổi',
        explain: 'Bố hơn Hà số tuổi là: 37 − 7 = 30 (tuổi).',
      },
    ],
    textbook: {
      pages: [16, 17, 18],
      focus: [
        { page: 16, label: 'Khám phá: gà – vịt – ngỗng; mẫu bài giải' },
        { page: 17, label: 'Bài toán hơn, kém; so sánh băng giấy theo cm' },
        { page: 18, label: 'So sánh độ dài bút, chiều cao rô-bốt, thuyền giấy' },
      ],
    },
  },

  /* ================================================================ */
  'bai-5': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 19, 20, 21, 22.',
    objectives: [
      'Tính nhẩm cộng, trừ các số tròn chục.',
      'Đặt tính rồi tính cộng, trừ (không nhớ) trong phạm vi 100.',
      'Tính dãy có hai dấu phép tính theo thứ tự từ trái sang phải.',
      'Giải bài toán có lời văn bằng một phép cộng hoặc phép trừ.',
    ],
    warmUp: {
      text: 'Có 3 bó que tính, mỗi bó 10 que. Cô cho thêm 2 bó nữa.',
      figure: { type: 'tens', tens: 5, ones: 0 },
      question: { id: 'b5-w1', type: 'mcq', prompt: 'Bây giờ có mấy chục que tính?', options: ['5 chục', '6 chục', '32 chục'], answer: '5 chục' },
    },
    discovery: [
      {
        title: 'Cộng số tròn chục',
        text: ['Coi 30 là 3 chục, 50 là 5 chục.', '3 chục + 5 chục = 8 chục, tức là 80.'],
        figure: { type: 'math', lines: ['30 + 50 = ?', '3 chục + 5 chục = 8 chục', '30 + 50 = 80'] },
        sgkPage: 19,
      },
      {
        title: 'Trừ số tròn chục',
        text: ['100 là 10 chục.', '10 chục − 4 chục = 6 chục, tức là 60.'],
        figure: { type: 'math', lines: ['100 − 40 = ?', '10 chục − 4 chục = 6 chục', '100 − 40 = 60'] },
        sgkPage: 19,
      },
      {
        title: 'Đặt tính: số có hai chữ số với số có một chữ số',
        text: ['Viết 3 thẳng cột với chữ số 6 (hàng đơn vị).', '6 + 3 = 9, hạ 4 → 49.'],
        figure: { type: 'column', a: 46, b: 3, op: '+', result: 49 },
        sgkPage: 19,
      },
      {
        title: 'Đặt tính phép trừ',
        text: ['Trừ từ phải sang trái.', '7 − 2 = 5, 8 − 5 = 3 → 35.'],
        figure: { type: 'column', a: 87, b: 52, op: '−', result: 35 },
        sgkPage: 19,
      },
      {
        title: 'Hai dấu phép tính',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['40 + 25 − 13', '= 65 − 13', '= 52'] },
        sgkPage: 22,
      },
    ],
    theory: [
      'Cộng, trừ số tròn chục: coi mỗi số là số chục, cộng (trừ) số chục rồi đổi lại. Ví dụ 6 chục + 4 chục = 10 chục = 100.',
      'Đặt tính: chữ số cùng hàng viết thẳng cột; tính từ phải sang trái.',
      'Dãy tính chỉ có dấu cộng, trừ: tính lần lượt từ trái sang phải.',
      'Biết cả hai phần, muốn tìm tất cả: làm phép cộng. Biết tất cả và một phần, muốn tìm phần còn lại: làm phép trừ.',
    ],
    examples: [
      {
        title: 'Tính nhẩm',
        problem: 'Tính nhẩm: 20 + 70.',
        steps: ['20 là 2 chục, 70 là 7 chục.', '2 chục + 7 chục = 9 chục.'],
        answer: '20 + 70 = 90',
      },
      {
        title: 'Đặt tính rồi tính',
        problem: '64 + 25',
        figure: { type: 'column', a: 64, b: 25, op: '+', result: 89 },
        steps: ['Hàng đơn vị: 4 + 5 = 9, viết 9.', 'Hàng chục: 6 + 2 = 8, viết 8.'],
        answer: '64 + 25 = 89',
      },
      {
        title: 'Đặt tính rồi tính',
        problem: '99 − 46',
        figure: { type: 'column', a: 99, b: 46, op: '−', result: 53 },
        steps: ['Hàng đơn vị: 9 − 6 = 3, viết 3.', 'Hàng chục: 9 − 4 = 5, viết 5.'],
        answer: '99 − 46 = 53',
      },
      {
        title: 'Tính từ trái sang phải',
        problem: '70 − 30 + 15',
        steps: ['Tính trước: 70 − 30 = 40.', 'Tính tiếp: 40 + 15 = 55.'],
        answer: '70 − 30 + 15 = 55',
      },
      {
        title: 'Bài toán tìm phần còn lại',
        problem: 'Vườn nhà Hà có 35 cây cam và cây bưởi, trong đó có 14 cây cam. Hỏi vườn có bao nhiêu cây bưởi?',
        steps: ['Biết tất cả (35 cây) và một phần (14 cây cam).', 'Tìm phần còn lại: 35 − 14 = 21.'],
        figure: { type: 'solution', lines: ['Vườn nhà Hà có số cây bưởi là:', '35 − 14 = 21 (cây)'], answer: 'Đáp số: 21 cây bưởi.' },
        answer: 'Có 21 cây bưởi.',
      },
    ],
    practice: [
      { id: 'b5-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['50', '+', '40', '=', BLANK], answer: '90' },
      { id: 'b5-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['100', '−', '70', '=', BLANK], answer: '30' },
      { id: 'b5-p3', type: 'column', prompt: 'Đặt tính rồi tính.', a: 23, b: 45, op: '+', answer: '68' },
      { id: 'b5-p4', type: 'column', prompt: 'Đặt tính rồi tính.', a: 76, b: 4, op: '−', answer: '72' },
      { id: 'b5-p5', type: 'fill', prompt: 'Số?', tokens: ['30', '−', BLANK, '=', '10'], answer: '20', hint: '3 chục bớt đi mấy chục thì còn 1 chục?' },
      { id: 'b5-p6', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['60', '+', '25', '−', '5', '=', BLANK], answer: '80' },
      { id: 'b5-p7', type: 'mcq', prompt: 'Hai phép tính nào có cùng kết quả?', options: ['20 + 50 và 90 − 20', '20 + 50 và 60 + 20', '90 − 20 và 30 + 30'], answer: '20 + 50 và 90 − 20', explain: '20 + 50 = 70 và 90 − 20 = 70.' },
      { id: 'b5-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['45 + 4', BLANK, '50'], options: ['>', '<', '='], answer: '<', explain: '45 + 4 = 49, mà 49 < 50.' },
    ],
    application: [
      {
        id: 'b5-a1', type: 'word',
        prompt: 'Trên xe buýt có 23 hành khách. Đến bến, có thêm 5 người lên xe. Hỏi lúc đó trên xe có bao nhiêu hành khách?',
        answer: '28', unit: 'hành khách',
        explain: 'Trên xe có số hành khách là: 23 + 5 = 28 (hành khách).',
      },
      {
        id: 'b5-a2', type: 'word',
        prompt: 'Phòng chiếu phim có 88 ghế, đã có 45 ghế có người ngồi. Hỏi còn bao nhiêu ghế trống?',
        answer: '43', unit: 'ghế',
        explain: 'Số ghế trống là: 88 − 45 = 43 (ghế).',
      },
    ],
    textbook: {
      pages: [19, 20, 21, 22],
      focus: [
        { page: 19, label: 'Tính nhẩm số tròn chục; đặt tính rồi tính' },
        { page: 20, label: 'Bài toán hành khách; Đ/S phép tính cột' },
        { page: 21, label: 'Tìm chữ số; bài toán trâu và bò' },
        { page: 22, label: 'Tính hai dấu; bài toán rạp xiếc' },
      ],
    },
  },

  /* ================================================================ */
  'bai-6': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 23, 24, 25.',
    objectives: [
      'Củng cố: tia số, số liền trước – liền sau, viết số thành tổng.',
      'Củng cố: so sánh, sắp xếp số; tính tổng, hiệu; bài toán hơn – kém.',
      'Biết số bé nhất, số lớn nhất có hai chữ số.',
      'So sánh kết quả của hai phép tính.',
    ],
    warmUp: {
      text: 'Đố vui khởi động!',
      question: {
        id: 'b6-w1', type: 'mcq', prompt: 'Số bé nhất có hai chữ số là số nào?',
        options: ['10', '11', '99'], answer: '10',
        explain: 'Số có hai chữ số bắt đầu từ 10.',
      },
    },
    discovery: [
      {
        title: 'Đếm tiếp trên tia số',
        text: ['Trên tia số, mỗi vạch sau hơn vạch trước 1 đơn vị.', 'Từ 28 đếm tiếp: 29, 30, 31.'],
        figure: { type: 'numberLine', from: 25, to: 35, hide: [29, 30, 31] },
        sgkPage: 23,
      },
      {
        title: 'Số bé nhất, lớn nhất có hai chữ số',
        text: ['Số bé nhất có hai chữ số là 10, số lớn nhất là 99.', 'Số liền trước của 10 là 9; số liền sau của 99 là 100.'],
        figure: { type: 'numberLine', from: 8, to: 12, highlight: { 9: 'before', 10: 'main' } },
        sgkPage: 24,
      },
      {
        title: 'So sánh hai phép tính',
        text: ['Tính kết quả trước, rồi mới so sánh.'],
        figure: { type: 'math', lines: ['34 + 5 ? 41', '34 + 5 = 39', '39 < 41 → 34 + 5 < 41'] },
        sgkPage: 24,
      },
      {
        title: 'Lập số từ thẻ có số 0',
        text: ['Chữ số 0 không đứng ở hàng chục.', 'Với thẻ 0, 6, 8: lập được 60, 68, 80, 86.'],
        figure: { type: 'cards', digits: [0, 6, 8] },
        sgkPage: 24,
      },
      {
        title: 'Trò chơi “Đưa ong về tổ”',
        text: ['Gieo xúc xắc, đi số ô bằng số chấm rồi nêu kết quả phép tính ở ô đi đến.', 'Bốn ô đầu tiên từ ô xuất phát: 20 + 18 = 38, 46 − 6 = 40, 35 + 10 = 45, 17 − 5 = 12.'],
        figure: { type: 'math', lines: ['20 + 18 = 38', '46 − 6 = 40', '35 + 10 = 45', '17 − 5 = 12'] },
        sgkPage: 25,
      },
    ],
    theory: [
      'Số bé nhất có hai chữ số là 10. Số lớn nhất có hai chữ số là 99.',
      'Số liền sau của 99 là 100 (một trăm).',
      'Muốn so sánh hai phép tính, ta tính kết quả từng phép tính rồi so sánh hai kết quả.',
      'Hơn, kém nhau bao nhiêu: lấy số lớn trừ số bé.',
    ],
    examples: [
      {
        title: 'Viết số thành tổng',
        problem: 'Viết 58 thành tổng của số chục và số đơn vị.',
        figure: { type: 'split', whole: 58, parts: [50, 8] },
        steps: ['58 gồm 5 chục và 8 đơn vị.', '5 chục là 50.'],
        answer: '58 = 50 + 8',
      },
      {
        title: 'So sánh hai phép tính',
        problem: 'Điền dấu: 76 − 32 ? 40 + 6',
        steps: ['76 − 32 = 44.', '40 + 6 = 46.', '44 < 46.'],
        answer: '76 − 32 < 40 + 6',
      },
      {
        title: 'Tổng của số lớn nhất và bé nhất',
        problem: 'Cho các số 53, 35, 50, 30. Tính tổng của số lớn nhất và số bé nhất.',
        steps: ['Số lớn nhất là 53, số bé nhất là 30.', '53 + 30 = 83.'],
        answer: 'Tổng là 83.',
      },
      {
        title: 'Hiệu của hai số ghép từ thẻ',
        problem: 'Với thẻ 0, 6, 8, tính hiệu của số lớn nhất và số bé nhất ghép được.',
        figure: { type: 'cards', digits: [0, 6, 8] },
        steps: ['Các số ghép được: 60, 68, 80, 86.', 'Lớn nhất 86, bé nhất 60.', '86 − 60 = 26.'],
        answer: 'Hiệu là 26.',
      },
    ],
    practice: [
      { id: 'b6-p1', type: 'mcq', prompt: 'Tổng của 52 và 7 là:', options: ['45', '59', '69'], answer: '59' },
      { id: 'b6-p2', type: 'mcq', prompt: 'Hiệu của 86 và 34 là:', options: ['42', '52', '120'], answer: '52' },
      { id: 'b6-p3', type: 'mcq', prompt: 'Số lớn nhất có hai chữ số là:', options: ['90', '99', '100'], answer: '99', explain: '100 có ba chữ số; số lớn nhất có hai chữ số là 99.' },
      { id: 'b6-p4', type: 'fill', prompt: 'Số?', tokens: ['74', '=', '70', '+', BLANK], answer: '4' },
      { id: 'b6-p5', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['63 − 21', BLANK, '40'], options: ['>', '<', '='], answer: '>', explain: '63 − 21 = 42, mà 42 > 40.' },
      { id: 'b6-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['12 + 35', BLANK, '50 − 3'], options: ['>', '<', '='], answer: '=', explain: '12 + 35 = 47 và 50 − 3 = 47.' },
      { id: 'b6-p7', type: 'order', prompt: 'Sắp xếp theo thứ tự từ lớn đến bé.', numbers: ['38', '83', '33', '80'], direction: 'desc', answer: ['83', '80', '38', '33'] },
      { id: 'b6-p8', type: 'mcq', prompt: 'Ghép hai trong ba thẻ 1, 0, 9 được bao nhiêu số có hai chữ số?', figure: { type: 'cards', digits: [1, 0, 9] }, options: ['3', '4', '6'], answer: '4', explain: 'Được 10, 19, 90, 91.' },
    ],
    application: [
      {
        id: 'b6-a1', type: 'word',
        prompt: 'Đội Xanh trồng được 47 cây, đội Đỏ trồng được 35 cây. Hỏi đội Xanh trồng được nhiều hơn đội Đỏ bao nhiêu cây?',
        answer: '12', unit: 'cây',
        explain: 'Đội Xanh trồng nhiều hơn đội Đỏ số cây là: 47 − 35 = 12 (cây).',
      },
      {
        id: 'b6-a2', type: 'word',
        prompt: 'Mai có 24 viên bi, Nam cho Mai thêm 15 viên bi. Hỏi Mai có tất cả bao nhiêu viên bi?',
        answer: '39', unit: 'viên bi',
        explain: 'Mai có tất cả số viên bi là: 24 + 15 = 39 (viên bi).',
      },
    ],
    textbook: {
      pages: [23, 24, 25],
      focus: [
        { page: 23, label: 'Tia số; viết số thành tổng; liền trước – liền sau; xe đua' },
        { page: 24, label: 'Bài toán trồng cây; trắc nghiệm; ghép thẻ; so sánh' },
        { page: 25, label: 'Trò chơi “Đưa ong về tổ”' },
      ],
    },
  },
};
