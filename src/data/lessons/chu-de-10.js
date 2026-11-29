/**
 * CHỦ ĐỀ 10 – CÁC SỐ TRONG PHẠM VI 1 000 (Bài 48 – Bài 54)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 40 – 64
 * (= trang PDF 41 – 65). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK phát biểu trực tiếp (ghi dạng chuỗi trong "Ghi nhớ"):
 *   – 10 đơn vị bằng 1 chục; 10 chục bằng 1 trăm; 10 trăm bằng 1 nghìn.                       (tr.40)
 *   – Các số 100, 200, …, 900, 1 000 là các số tròn trăm.                                      (tr.43)
 *   – Các số 10, 20, 30, …, 990, 1 000 là các số tròn chục; các số tròn chục đều có số đơn vị là 0. (tr.45)
 *   – Bảng Trăm | Chục | Đơn vị | Viết số | Đọc số: 465 bốn trăm sáu mươi lăm, 304 ba trăm linh tư,
 *     231 hai trăm ba mươi mốt.                                                                   (tr.50)
 *   – Số 345 gồm 3 trăm, 4 chục và 5 đơn vị. Ta viết: 345 = 300 + 40 + 5; 408 = 400 + 8.           (tr.55)
 * SGK chỉ minh hoạ bằng mô hình, KHÔNG phát biểu quy tắc so sánh (tr.47, 58) → ghi "Nhận xét".
 * Cách đọc số được bộ kiểm tra tính lại theo quy ước SGK (linh, mốt, tư, lăm).
 * Không dùng: tr.49 bài 5 (cân nặng các bạn gấu – hình bập bênh chưa đủ để xác định cả ba),
 * tr.63 bài 3 (số cách xếp phụ thuộc bộ thẻ có sẵn) – cần giáo viên hướng dẫn trên lớp.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const B = (hundreds, tens, ones, extra = {}) => ({ type: 'blocks', hundreds, tens, ones, value: hundreds * 100 + tens * 10 + ones, ...extra });
const CMP = (a, b, sign) => ({ type: 'blocks', items: [{ hundreds: a[0], tens: a[1], ones: a[2] }, { hundreds: b[0], tens: b[1], ones: b[2] }], sign });
const STEPS = (op, n, times) => Array.from({ length: times }, () => [op, n]);
const SIGNS = ['>', '<', '='];

export const TOPIC_10_LESSONS = {
  /* ================================================================ */
  'bai-48': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 40, 41, 42.',
    objectives: [
      'Nhận biết đơn vị, chục, trăm, nghìn.',
      'Biết 10 đơn vị bằng 1 chục, 10 chục bằng 1 trăm, 10 trăm bằng 1 nghìn.',
      'Đếm theo chục, theo trăm bằng mô hình.',
      'Vận dụng đếm theo chục, theo trăm trong tình huống thực tế.',
    ],
    warmUp: {
      text: 'Nhớ lại: 10 que tính bó thành 1 chục.',
      question: { id: 'b48-w1', type: 'mcq', prompt: '10 đơn vị bằng:', check: { kind: 'unitsEq', from: '10 đơn vị' }, options: ['1 chục', '1 trăm', '10 chục'], answer: '1 chục' },
    },
    discovery: [
      {
        title: '10 đơn vị bằng 1 chục',
        text: ['1 thanh sô-cô-la bẻ được 10 miếng: mỗi miếng là 1 đơn vị.', '10 đơn vị bằng 1 chục.'],
        figure: B(0, 0, 10, { caption: '10 đơn vị' }),
        sgkPage: 40,
      },
      {
        title: '10 chục bằng 1 trăm',
        text: ['1 chục là 10, 2 chục là 20, …, 10 chục là 100.', '10 chục bằng 1 trăm.'],
        figure: B(0, 10, 0, { caption: '10 chục' }),
        sgkPage: 40,
      },
      {
        title: '1 trăm, 2 trăm, 3 trăm',
        text: ['1 trăm viết là 100, 2 trăm viết là 200, 3 trăm viết là 300.'],
        figure: B(3, 0, 0, { caption: '3 trăm = 300' }),
        sgkPage: 40,
      },
      {
        title: '10 trăm bằng 1 nghìn',
        text: ['10 trăm viết là 1 000.', '1 000 đọc là một nghìn. 10 trăm bằng 1 nghìn.'],
        figure: B(10, 0, 0, { caption: '10 trăm = 1 000' }),
        sgkPage: 40,
      },
      {
        title: 'Đếm khay bánh theo chục',
        text: ['Mỗi khay có 10 chiếc bánh. 2 khay có 2 chục chiếc bánh, tức là 20 chiếc.', '10 khay có 10 chục chiếc bánh, tức là 100 chiếc.'],
        figure: { type: 'equalGroups', groups: 2, each: 10, unit: 'khay', item: 'chiếc bánh' },
        sgkPage: 41,
      },
    ],
    theory: [
      '10 đơn vị bằng 1 chục. 10 chục bằng 1 trăm. 10 trăm bằng 1 nghìn (SGK trang 40).',
      '1 chục viết là 10; 1 trăm viết là 100; 1 nghìn viết là 1 000.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 41, 42', text: 'Đếm theo chục: 10, 20, 30, … (mỗi lần thêm 1 chục). Đếm theo trăm: 100, 200, 300, … (mỗi lần thêm 1 trăm).' },
    ],
    examples: [
      {
        title: 'Có bao nhiêu chục?',
        problem: 'Mô hình dưới đây biểu diễn số nào?',
        figure: B(0, 6, 0),
        steps: ['Mỗi thanh là 1 chục. Có 6 thanh: 6 chục.', '6 chục viết là 60.'],
        answer: 'Mô hình biểu diễn số 60.',
      },
      {
        title: 'Đếm theo trăm',
        problem: 'Mô hình dưới đây biểu diễn số nào?',
        figure: B(5, 0, 0),
        steps: ['Mỗi tấm là 1 trăm. Có 5 tấm: 5 trăm.', '5 trăm viết là 500.'],
        answer: 'Mô hình biểu diễn số 500.',
      },
      {
        title: 'Hộp bánh to',
        assumed: true,
        problem: 'Mỗi hộp to đựng 100 chiếc bánh. Cô bán được 6 hộp to. Cô bán được bao nhiêu chiếc bánh?',
        steps: ['Mỗi hộp là 1 trăm chiếc bánh.', '6 hộp là 6 trăm chiếc bánh, viết là 600.'],
        answer: 'Cô bán được 600 chiếc bánh.',
      },
      {
        title: 'Mấy chục, mấy đơn vị?',
        problem: 'Số 57 gồm mấy chục và mấy đơn vị?',
        figure: B(0, 5, 7),
        steps: ['Chữ số 5 ở hàng chục: 5 chục.', 'Chữ số 7 ở hàng đơn vị: 7 đơn vị.'],
        answer: 'Số 57 gồm 5 chục và 7 đơn vị.',
      },
    ],
    practice: [
      { id: 'b48-p1', type: 'mcq', prompt: '10 chục bằng:', check: { kind: 'unitsEq', from: '10 chục' }, options: ['1 trăm', '1 nghìn', '10 đơn vị'], answer: '1 trăm' },
      { id: 'b48-p2', type: 'mcq', prompt: '10 trăm bằng:', check: { kind: 'unitsEq', from: '10 trăm' }, options: ['1 chục', '1 trăm', '1 nghìn'], answer: '1 nghìn' },
      { id: 'b48-p3', type: 'fill', prompt: 'Mô hình biểu diễn số nào?', figure: B(0, 8, 0), check: { kind: 'blocksValue' }, tokens: ['Số', BLANK], answer: '80' },
      { id: 'b48-p4', type: 'fill', prompt: 'Mô hình biểu diễn số nào?', figure: B(7, 0, 0), check: { kind: 'blocksValue' }, tokens: ['Số', BLANK], answer: '700' },
      { id: 'b48-p5', type: 'fill', assumed: true, prompt: 'Mỗi lọ có 100 viên kẹo. Có 3 lọ như vậy. Có tất cả bao nhiêu viên kẹo?', check: { kind: 'countBy', unit: 100, count: 3 }, tokens: ['Có', BLANK, 'viên kẹo'], answer: '300' },
      { id: 'b48-p6', type: 'fill', assumed: true, prompt: 'Mỗi túi có 10 quả cam. Có 9 túi như vậy. Có tất cả bao nhiêu quả cam?', check: { kind: 'countBy', unit: 10, count: 9 }, tokens: ['Có', BLANK, 'quả cam'], answer: '90' },
      {
        id: 'b48-p7', type: 'match', prompt: 'Nối mỗi ô với số thích hợp.', check: { kind: 'unitsMatch' },
        items: [
          { left: '1 chục', right: '10' }, { left: '1 trăm', right: '100' },
          { left: '1 nghìn', right: '1 000' }, { left: '5 chục', right: '50' },
        ],
        rightOptions: ['100', '50', '1 000', '10'],
      },
      {
        id: 'b48-p8', type: 'fill', prompt: 'Đếm thêm 1 trăm rồi nêu số còn thiếu.',
        figure: { type: 'chain', start: 100, steps: STEPS('+', 100, 4), hide: [3], range: 1000 }, check: { kind: 'chain', node: 3 },
        tokens: ['Số còn thiếu là', BLANK], answer: '400', explain: '100, 200, 300, 400, 500.',
      },
    ],
    application: [
      { id: 'b48-a1', type: 'word', assumed: true, prompt: 'Mỗi hộp nhỏ đựng 10 chiếc bánh. Cô bán được 7 hộp nhỏ. Hỏi cô bán được bao nhiêu chiếc bánh?', check: { kind: 'countBy', unit: 10, count: 7 }, answer: '70', unit: 'chiếc', explain: '7 hộp nhỏ là 7 chục chiếc bánh, tức là 70 chiếc.' },
      { id: 'b48-a2', type: 'word', assumed: true, prompt: 'Mỗi lọ có 100 viên kẹo. Có 10 lọ như vậy. Hỏi có tất cả bao nhiêu viên kẹo?', check: { kind: 'countBy', unit: 100, count: 10 }, answer: '1000', unit: 'viên', explain: '10 lọ là 10 trăm viên kẹo. 10 trăm bằng 1 nghìn, tức là 1 000 viên kẹo.' },
    ],
    textbook: {
      pages: [40, 41, 42],
      focus: [
        { page: 40, label: 'Khám phá: đơn vị, chục, trăm, nghìn' },
        { page: 41, label: 'Hoạt động: số? (mô hình); luyện tập: khay bánh 10 chiếc' },
        { page: 42, label: 'Lọ kẹo 100 viên; số gồm mấy chục, mấy đơn vị; hộp bánh của Rô-bốt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-49': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 43, 44, 45, 46.',
    objectives: [
      'Nhận biết các số tròn trăm, tròn chục.',
      'Đọc, viết các số tròn trăm, tròn chục.',
      'Đếm thêm 100, đếm thêm 10.',
      'Ước lượng, đếm số đồ vật theo trăm, theo chục.',
    ],
    warmUp: {
      text: 'Ôn bài trước nhé!',
      question: { id: 'b49-w1', type: 'mcq', prompt: '10 chục bằng:', check: { kind: 'unitsEq', from: '10 chục' }, options: ['1 trăm', '1 nghìn', '100 trăm'], answer: '1 trăm' },
    },
    discovery: [
      {
        title: 'Các số tròn trăm',
        text: ['Các số 100, 200, 300, …, 900, 1 000 là các số tròn trăm.', 'Bảng dưới đây cho biết số trăm, cách viết và cách đọc. Số 1 000 (10 trăm) đọc là một nghìn.'],
        figure: {
          type: 'table', head: ['Trăm', 'Chục', 'Đơn vị', 'Viết số', 'Đọc số'],
          rows: [['1', '0', '0', '100', 'một trăm'], ['2', '0', '0', '200', 'hai trăm'], ['5', '0', '0', '500', 'năm trăm'], ['9', '0', '0', '900', 'chín trăm']],
        },
        sgkPage: 43,
      },
      {
        title: 'Đếm thêm 100',
        text: ['Đếm thêm 100: 100, 200, 300, 400, 500, 600.', 'Đếm lùi 100: 1 000, 900, 800, …'],
        figure: { type: 'chain', start: 100, steps: STEPS('+', 100, 5), range: 1000 },
        sgkPage: 44,
      },
      {
        title: 'Các số tròn chục',
        text: ['Các số 10, 20, 30, …, 990, 1 000 là các số tròn chục.', 'Các số tròn chục đều có số đơn vị là 0.'],
        figure: {
          type: 'table', head: ['Trăm', 'Chục', 'Đơn vị', 'Viết số', 'Đọc số'],
          rows: [['', '1', '0', '10', 'mười'], ['2', '1', '0', '210', 'hai trăm mười'], ['6', '5', '0', '650', 'sáu trăm năm mươi'], ['9', '9', '0', '990', 'chín trăm chín mươi']],
        },
        sgkPage: 45,
      },
      {
        title: 'Mô hình số 650',
        text: ['6 tấm trăm và 5 thanh chục: 6 trăm, 5 chục, 0 đơn vị.', 'Viết là 650. 650 đọc là sáu trăm năm mươi.'],
        figure: B(6, 5, 0),
        sgkPage: 45,
      },
      {
        title: 'Đếm thêm 10',
        text: ['Đếm thêm 10: 210, 220, 230, 240, 250, 260.', 'Mỗi lần đếm thêm 10, số chục tăng thêm 1.'],
        figure: { type: 'chain', start: 210, steps: STEPS('+', 10, 5), range: 1000 },
        sgkPage: 46,
      },
    ],
    theory: [
      'Các số 100, 200, 300, …, 900, 1 000 là các số tròn trăm (SGK trang 43).',
      'Các số 10, 20, 30, …, 990, 1 000 là các số tròn chục (SGK trang 45).',
      'Các số tròn chục đều có số đơn vị là 0 (SGK trang 45).',
      { title: 'Nhận xét rút ra từ bảng SGK trang 43', text: 'Số tròn trăm có chữ số hàng chục và hàng đơn vị đều là 0, nên số tròn trăm cũng là số tròn chục.' },
    ],
    examples: [
      {
        title: 'Đọc, viết số tròn trăm',
        problem: 'Viết và đọc số được biểu diễn bởi mô hình.',
        figure: B(8, 0, 0),
        steps: ['Có 8 tấm trăm: 8 trăm.', '8 trăm viết là 800; 800 đọc là tám trăm.'],
        answer: '800 – tám trăm.',
      },
      {
        title: 'Đọc, viết số tròn chục',
        problem: 'Viết và đọc số được biểu diễn bởi mô hình.',
        figure: B(3, 4, 0),
        steps: ['Có 3 tấm trăm và 4 thanh chục: 3 trăm, 4 chục, 0 đơn vị.', 'Viết là 340; 340 đọc là ba trăm bốn mươi.'],
        answer: '340 – ba trăm bốn mươi.',
      },
      {
        title: 'Điền số tròn trăm',
        problem: 'Đếm thêm 100 rồi điền số còn thiếu.',
        figure: { type: 'chain', start: 300, steps: STEPS('+', 100, 4), hide: [2, 3], claims: [[2, 500], [3, 600]], range: 1000 },
        steps: ['300 thêm 100 là 400.', '400 thêm 100 là 500; 500 thêm 100 là 600.'],
        answer: 'Các số cần điền là 500 và 600.',
      },
      {
        title: 'Số nào là số tròn chục?',
        problem: 'Trong các số 405, 450, 455, số nào là số tròn chục?',
        steps: ['Số tròn chục có chữ số hàng đơn vị là 0.', '405 và 455 có chữ số hàng đơn vị là 5; 450 có chữ số hàng đơn vị là 0.'],
        answer: 'Số 450 là số tròn chục.',
      },
    ],
    practice: [
      { id: 'b49-p1', type: 'fill', prompt: 'Mô hình biểu diễn số nào?', figure: B(4, 2, 0), check: { kind: 'blocksValue' }, tokens: ['Số', BLANK], answer: '420' },
      { id: 'b49-p2', type: 'mcq', prompt: 'Số 650 đọc là:', check: { kind: 'readNumber', n: 650 }, options: ['sáu trăm năm mươi', 'sáu trăm lăm mươi', 'năm trăm sáu mươi'], answer: 'sáu trăm năm mươi' },
      { id: 'b49-p3', type: 'mcq', prompt: 'Số “bảy trăm” viết là:', check: { kind: 'fromWords', words: 'bảy trăm' }, options: ['70', '700', '7 000'], answer: '700' },
      { id: 'b49-p4', type: 'mcq', prompt: 'Số nào là số tròn trăm?', check: { kind: 'onlyRound', unit: 100 }, options: ['350', '300', '310'], answer: '300' },
      { id: 'b49-p5', type: 'mcq', prompt: 'Số nào là số tròn chục?', check: { kind: 'onlyRound', unit: 10 }, options: ['405', '519', '780'], answer: '780' },
      {
        id: 'b49-p6', type: 'fill', prompt: 'Đếm thêm 10 rồi nêu số còn thiếu.',
        figure: { type: 'chain', start: 720, steps: STEPS('+', 10, 4), hide: [2], range: 1000 }, check: { kind: 'chain', node: 2 },
        tokens: ['Số còn thiếu là', BLANK], answer: '740',
      },
      {
        id: 'b49-p7', type: 'fill', prompt: 'Đếm lùi 100 rồi nêu số còn thiếu.',
        figure: { type: 'chain', start: 1000, steps: STEPS('−', 100, 4), hide: [3], range: 1000 }, check: { kind: 'chain', node: 3 },
        tokens: ['Số còn thiếu là', BLANK], answer: '700', explain: '1 000, 900, 800, 700, 600.',
      },
      { id: 'b49-p8', type: 'order', prompt: 'Sắp xếp các số tròn trăm theo thứ tự từ bé đến lớn.', numbers: ['600', '300', '900', '100'], direction: 'asc', answer: ['100', '300', '600', '900'] },
    ],
    application: [
      { id: 'b49-a1', type: 'word', assumed: true, prompt: 'Rô-bốt xếp 100 cái bút chì vào mỗi thùng. Hôm nay Rô-bốt xếp được 6 thùng. Hỏi hôm nay Rô-bốt xếp được bao nhiêu cái bút chì?', check: { kind: 'countBy', unit: 100, count: 6 }, answer: '600', unit: 'cái', explain: '6 thùng là 6 trăm cái bút chì, tức là 600 cái.' },
      {
        id: 'b49-a2', type: 'mcq', prompt: 'Nam nói: “Số 1 000 vừa là số tròn trăm, vừa là số tròn chục.” Nam nói đúng hay sai?',
        options: ['Đúng', 'Sai'], answer: 'Đúng', explain: 'SGK liệt kê 1 000 trong cả dãy số tròn trăm (trang 43) và dãy số tròn chục (trang 45).',
      },
    ],
    textbook: {
      pages: [43, 44, 45, 46],
      focus: [
        { page: 43, label: 'Khám phá: các số tròn trăm (bảng đọc, viết số)' },
        { page: 44, label: 'Hoạt động: nêu các số tròn trăm, bút chì tròn trăm, Rô-bốt xếp bút chì' },
        { page: 45, label: 'Khám phá: các số tròn chục' },
        { page: 46, label: 'Đếm thêm 10; số? (mô hình); ước lượng số viên kẹo' },
      ],
    },
  },

  /* ================================================================ */
  'bai-50': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 47, 48, 49.',
    objectives: [
      'So sánh các số tròn trăm, tròn chục.',
      'Sắp xếp các số tròn trăm, tròn chục theo thứ tự.',
      'Tìm số lớn nhất, số bé nhất.',
      'Tìm số tròn chục trên tia số.',
    ],
    warmUp: {
      text: 'Nhớ lại số tròn trăm nhé!',
      question: { id: 'b50-w1', type: 'mcq', prompt: 'Số nào là số tròn trăm?', check: { kind: 'onlyRound', unit: 100 }, options: ['250', '400', '405'], answer: '400' },
    },
    discovery: [
      {
        title: 'So sánh 200 và 300',
        text: ['2 trăm ít hơn 3 trăm: 200 < 300.', 'Ngược lại: 300 > 200.'],
        figure: CMP([2, 0, 0], [3, 0, 0], '<'),
        sgkPage: 47,
      },
      {
        title: 'So sánh 120 và 110',
        text: ['Cùng có 1 trăm. 2 chục nhiều hơn 1 chục: 120 > 110.', 'Ngược lại: 110 < 120.'],
        figure: CMP([1, 2, 0], [1, 1, 0], '>'),
        sgkPage: 47,
      },
      {
        title: 'So sánh 250 và 350',
        text: ['2 trăm ít hơn 3 trăm: 250 < 350.', 'Ngược lại: 350 > 250.'],
        figure: CMP([2, 5, 0], [3, 5, 0], '<'),
        sgkPage: 47,
      },
      {
        title: 'So sánh 610 và 590',
        text: ['6 trăm nhiều hơn 5 trăm: 610 > 590.', 'Dù 590 có 9 chục, nhiều hơn 1 chục của 610, ta vẫn so sánh số trăm trước.'],
        figure: CMP([6, 1, 0], [5, 9, 0], '>'),
        sgkPage: 47,
      },
      {
        title: 'Số tròn chục trên tia số',
        text: ['Trên tia số, các số tròn chục tăng dần từ trái sang phải: 910, 920, …, 1 000.', 'Các ô bị che là 930, 950, 960, 990; số lớn nhất là 990, số bé nhất là 930.'],
        figure: { type: 'numberLine', from: 910, to: 1000, step: 10, hide: [930, 950, 960, 990] },
        sgkPage: 48,
      },
    ],
    theory: [
      'Ví dụ SGK trang 47: 200 < 300; 300 > 200; 120 > 110; 250 < 350; 610 > 590.',
      { title: 'Nhận xét rút ra từ các ví dụ SGK trang 47', text: 'So sánh số trăm trước: số nào có nhiều trăm hơn thì lớn hơn. Nếu số trăm bằng nhau thì so sánh số chục.' },
      { title: 'Nhận xét rút ra từ tia số SGK trang 48', text: 'Trên tia số, số đứng bên phải lớn hơn số đứng bên trái.' },
    ],
    examples: [
      {
        title: 'So sánh hai số tròn trăm',
        problem: 'Điền dấu >, <, = thích hợp: 400 ? 700.',
        figure: CMP([4, 0, 0], [7, 0, 0], '<'),
        steps: ['400 có 4 trăm, 700 có 7 trăm.', '4 trăm ít hơn 7 trăm.'],
        answer: '400 < 700.',
      },
      {
        title: 'Cùng số trăm',
        problem: 'Điền dấu >, <, = thích hợp: 380 ? 350.',
        steps: ['Cả hai số đều có 3 trăm.', 'So sánh số chục: 8 chục nhiều hơn 5 chục.'],
        answer: '380 > 350.',
      },
      {
        title: 'Sắp xếp',
        problem: 'Sắp xếp các số 520, 250, 500 theo thứ tự từ bé đến lớn.',
        steps: ['250 có 2 trăm nên bé nhất.', '500 và 520 cùng 5 trăm; 0 chục ít hơn 2 chục nên 500 < 520.'],
        answer: '250, 500, 520.',
      },
      {
        title: 'Tìm số lớn nhất',
        problem: 'Trong các số 640, 460, 600, 140, số nào lớn nhất?',
        steps: ['Số có nhiều trăm nhất là 640 và 600 (6 trăm).', 'So sánh số chục: 4 chục nhiều hơn 0 chục nên 640 > 600.'],
        answer: 'Số lớn nhất là 640.',
      },
    ],
    practice: [
      { id: 'b50-p1', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['300', BLANK, '500'], options: SIGNS, answer: '<' },
      { id: 'b50-p2', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['870', BLANK, '780'], options: SIGNS, answer: '>', explain: '8 trăm nhiều hơn 7 trăm.' },
      { id: 'b50-p3', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['90', BLANK, '40 + 50'], options: SIGNS, answer: '=', explain: '40 + 50 = 90.' },
      { id: 'b50-p4', type: 'mcq', prompt: 'Đúng hay sai: 420 = 240?', check: { kind: 'compareClaim', expr: '420 = 240' }, options: ['Đúng', 'Sai'], answer: 'Sai', explain: '420 có 4 trăm, 240 có 2 trăm nên 420 > 240.' },
      { id: 'b50-p5', type: 'order', prompt: 'Sắp xếp các số theo thứ tự từ lớn đến bé.', numbers: ['260', '620', '200', '600'], direction: 'desc', answer: ['620', '600', '260', '200'] },
      { id: 'b50-p6', type: 'mcq', prompt: 'Trong các số 380, 830, 300, 800, số nào lớn nhất?', check: { kind: 'maxOf', values: { 380: 380, 830: 830, 300: 300, 800: 800 } }, options: ['380', '830', '300', '800'], answer: '830' },
      { id: 'b50-p7', type: 'mcq', prompt: 'Trong các số 510, 150, 500, 100, số nào bé nhất?', check: { kind: 'maxOf', mode: 'min', values: { 510: 510, 150: 150, 500: 500, 100: 100 } }, options: ['510', '150', '500', '100'], answer: '100' },
      { id: 'b50-p8', type: 'fill', prompt: 'Tia số có các số tròn chục. Số nào bị che?', figure: { type: 'numberLine', from: 600, to: 700, step: 10, hide: [670] }, check: { kind: 'numberLine' }, tokens: ['Số bị che là', BLANK], answer: '670' },
    ],
    application: [
      {
        id: 'b50-a1', type: 'mcq', assumed: true, prompt: 'Trong một tuần, Mai nhảy dây được 120 lần, Hà nhảy được 210 lần, Lan nhảy được 200 lần. Bạn nào nhảy được nhiều lần nhất?',
        check: { kind: 'maxOf', values: { Mai: 120, Hà: 210, Lan: 200 } }, options: ['Mai', 'Hà', 'Lan'], answer: 'Hà', explain: '210 > 200 > 120.',
      },
      {
        id: 'b50-a2', type: 'fill', prompt: 'Các quả táo ghi các số 120, 450, 300, 90, 560, 210. Rô-bốt tô màu đỏ những quả ghi số lớn hơn 250. Có bao nhiêu quả được tô màu đỏ?',
        check: { kind: 'countIf', numbers: [120, 450, 300, 90, 560, 210], cmp: '>', ref: 250 }, tokens: ['Có', BLANK, 'quả'], answer: '3', explain: 'Các số lớn hơn 250 là 450, 300, 560.',
      },
    ],
    textbook: {
      pages: [47, 48, 49],
      focus: [
        { page: 47, label: 'Khám phá: so sánh số tròn trăm, tròn chục bằng mô hình' },
        { page: 48, label: 'Đếm rồi so sánh; điền dấu; tia số 910 – 1 000; Đ, S' },
        { page: 49, label: 'Biển số nhà kho; đổi chỗ tảng đá, toa tàu; cân nặng các bạn gấu' },
      ],
    },
  },

  /* ================================================================ */
  'bai-51': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 50, 51, 52, 53, 54.',
    objectives: [
      'Đọc, viết các số có ba chữ số.',
      'Nêu số trăm, số chục, số đơn vị của một số có ba chữ số.',
      'Tìm số liền trước, số liền sau.',
      'Xác định vị trí số trên tia số.',
    ],
    warmUp: {
      text: 'Ôn cách đọc số tròn trăm.',
      question: { id: 'b51-w1', type: 'mcq', prompt: 'Số 300 đọc là:', check: { kind: 'readNumber', n: 300 }, options: ['ba trăm', 'ba mươi', 'ba nghìn'], answer: 'ba trăm' },
    },
    discovery: [
      {
        title: 'Số 465',
        text: ['Mô hình có 4 trăm, 6 chục và 5 đơn vị: viết là 465.', '465 đọc là bốn trăm sáu mươi lăm.'],
        figure: B(4, 6, 5),
        sgkPage: 50,
      },
      {
        title: 'Số 304',
        text: ['Mô hình có 3 trăm, 0 chục và 4 đơn vị: viết là 304.', '304 đọc là ba trăm linh tư.'],
        figure: B(3, 0, 4),
        sgkPage: 50,
      },
      {
        title: 'Số 231',
        text: ['Mô hình có 2 trăm, 3 chục và 1 đơn vị: viết là 231.', '231 đọc là hai trăm ba mươi mốt.'],
        figure: B(2, 3, 1),
        sgkPage: 50,
      },
      {
        title: 'Đọc, viết số có ba chữ số',
        text: ['Viết các chữ số từ hàng trăm đến hàng đơn vị.', 'Đọc lần lượt số trăm, số chục, số đơn vị.'],
        figure: {
          type: 'table', head: ['Trăm', 'Chục', 'Đơn vị', 'Viết số', 'Đọc số'],
          rows: [['4', '2', '7', '427', 'bốn trăm hai mươi bảy'], ['7', '2', '4', '724', 'bảy trăm hai mươi tư'], ['7', '0', '1', '701', 'bảy trăm linh một'], ['7', '1', '0', '710', 'bảy trăm mười']],
        },
        sgkPage: 51,
      },
      {
        title: 'Số liền trước, số liền sau',
        text: ['Số liền trước của 300 là 299. Số liền sau của 300 là 301.', 'Số liền sau của 999 là 1 000.'],
        figure: { type: 'numberLine', from: 296, to: 304, highlight: { 299: 'before', 300: 'main', 301: 'after' } },
        sgkPage: 53,
      },
    ],
    theory: [
      'Số 465 gồm 4 trăm, 6 chục và 5 đơn vị; viết là 465 (SGK trang 50).',
      'Cách đọc trong SGK trang 50: 465 đọc là bốn trăm sáu mươi lăm; 304 đọc là ba trăm linh tư; 231 đọc là hai trăm ba mươi mốt.',
      'Số liền trước của 300 là 299; số liền sau của 999 là 1 000 (SGK trang 53).',
      { title: 'Nhận xét rút ra từ cách đọc số trong SGK trang 50 – 52', text: 'Chữ số hàng chục là 0 (hàng đơn vị khác 0) thì đọc “linh”: 304 đọc là ba trăm linh tư. Đứng sau “mươi”, chữ số 1 được đọc thành “mốt”, chữ số 5 được đọc thành “lăm”, chữ số 4 thường được đọc thành “tư”.' },
      { title: 'Nhận xét rút ra từ tia số SGK trang 50, 53', text: 'Số liền sau hơn số đã cho 1 đơn vị; số liền trước kém số đã cho 1 đơn vị.' },
    ],
    examples: [
      {
        title: 'Viết, đọc số',
        problem: 'Viết và đọc số gồm 6 trăm, 2 chục và 8 đơn vị.',
        figure: B(6, 2, 8),
        steps: ['Viết lần lượt các chữ số 6, 2, 8: được 628.', '628 đọc là sáu trăm hai mươi tám.'],
        answer: 'Số 628 gồm 6 trăm, 2 chục và 8 đơn vị.',
      },
      {
        title: 'Số có chữ số 0 ở hàng chục',
        problem: 'Viết và đọc số gồm 5 trăm, 0 chục và 7 đơn vị.',
        figure: B(5, 0, 7),
        steps: ['Hàng chục có 0 chục nên viết chữ số 0: được 507.', '507 đọc là năm trăm linh bảy.'],
        answer: 'Số 507 gồm 5 trăm, 0 chục và 7 đơn vị.',
      },
      {
        title: 'Viết số từ cách đọc',
        problem: 'Viết số “tám trăm mười lăm”.',
        steps: ['“Tám trăm”: 8 trăm. “Mười lăm”: 1 chục và 5 đơn vị.', 'Viết là 815. Kiểm tra lại: 815 đọc là tám trăm mười lăm.'],
        answer: 'Số 815.',
      },
      {
        title: 'Số liền trước, liền sau',
        problem: 'Tìm số liền trước và số liền sau của 460.',
        steps: ['Số liền trước của 460 là 459.', 'Số liền sau của 460 là 461.'],
        answer: '459 và 461.',
      },
    ],
    practice: [
      { id: 'b51-p1', type: 'fill', prompt: 'Mô hình biểu diễn số nào?', figure: B(3, 5, 2), check: { kind: 'blocksValue' }, tokens: ['Số', BLANK], answer: '352' },
      { id: 'b51-p2', type: 'mcq', prompt: 'Số 485 đọc là:', check: { kind: 'readNumber', n: 485 }, options: ['bốn trăm tám mươi lăm', 'bốn trăm tám mươi năm', 'tám trăm bốn mươi lăm'], answer: 'bốn trăm tám mươi lăm' },
      { id: 'b51-p3', type: 'mcq', prompt: 'Số 306 đọc là:', check: { kind: 'readNumber', n: 306 }, options: ['ba trăm linh sáu', 'ba trăm sáu', 'ba mươi sáu'], answer: 'ba trăm linh sáu' },
      { id: 'b51-p4', type: 'fill', prompt: 'Viết số: hai trăm mười bốn.', check: { kind: 'fromWords', words: 'hai trăm mười bốn' }, tokens: ['Số', BLANK], answer: '214' },
      { id: 'b51-p5', type: 'fill', prompt: 'Số gồm 9 trăm, 0 chục và 3 đơn vị là:', check: { kind: 'compose', h: 9, t: 0, o: 3 }, tokens: ['Số', BLANK], answer: '903' },
      {
        id: 'b51-p6', type: 'match', prompt: 'Nối mỗi số với cách đọc.', check: { kind: 'readMatch' },
        items: [
          { left: '641', right: 'sáu trăm bốn mươi mốt' }, { left: '614', right: 'sáu trăm mười bốn' },
          { left: '416', right: 'bốn trăm mười sáu' }, { left: '461', right: 'bốn trăm sáu mươi mốt' },
        ],
        rightOptions: ['bốn trăm mười sáu', 'sáu trăm mười bốn', 'bốn trăm sáu mươi mốt', 'sáu trăm bốn mươi mốt'],
      },
      { id: 'b51-p7', type: 'fill', prompt: 'Số liền trước của 500 là:', check: { kind: 'neighbor', n: 500, dir: 'before' }, tokens: ['Số', BLANK], answer: '499' },
      { id: 'b51-p8', type: 'fill', prompt: 'Số nào bị che trên tia số?', figure: { type: 'numberLine', from: 228, to: 236, hide: [233] }, check: { kind: 'numberLine' }, tokens: ['Số bị che là', BLANK], answer: '233' },
    ],
    application: [
      { id: 'b51-a1', type: 'fill', prompt: 'Số liền sau của 799 là:', check: { kind: 'neighbor', n: 799, dir: 'after' }, tokens: ['Số', BLANK], answer: '800' },
      {
        id: 'b51-a2', type: 'word', assumed: true, prompt: 'Bác Hà xếp trứng vào 3 khay, mỗi khay 100 quả, 5 hộp, mỗi hộp 10 quả, còn 6 quả để riêng. Hỏi bác Hà có tất cả bao nhiêu quả trứng?',
        check: { kind: 'compose', h: 3, t: 5, o: 6 }, answer: '356', unit: 'quả', explain: '3 khay là 3 trăm, 5 hộp là 5 chục, thêm 6 quả: 3 trăm, 5 chục và 6 đơn vị là 356 quả.',
      },
    ],
    textbook: {
      pages: [50, 51, 52, 53, 54],
      focus: [
        { page: 50, label: 'Khám phá: đọc, viết số có ba chữ số; tìm cá cho mèo; tia số' },
        { page: 51, label: 'Nối cách đọc với số; viết, đọc số biết số đó gồm …; luyện tập' },
        { page: 52, label: 'Mỗi chú ong đến từ tổ nào; thanh gỗ được sơn màu nào' },
        { page: 53, label: 'Số liền trước, số liền sau; đường đi của chuột; bảng số trăm, chục, đơn vị' },
        { page: 54, label: 'Trò chơi: Bữa tiệc của chim cánh cụt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-52': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 55, 56, 57.',
    objectives: [
      'Viết số có ba chữ số thành tổng các trăm, chục, đơn vị.',
      'Viết số từ tổng các trăm, chục, đơn vị.',
      'Tìm số hạng còn thiếu trong tổng.',
      'Vận dụng vào tình huống đếm theo trăm, chục, đơn vị.',
    ],
    warmUp: {
      text: 'Ôn cấu tạo số.',
      question: { id: 'b52-w1', type: 'fill', prompt: 'Số gồm 2 trăm, 4 chục và 1 đơn vị là:', check: { kind: 'compose', h: 2, t: 4, o: 1 }, tokens: ['Số', BLANK], answer: '241' },
    },
    discovery: [
      {
        title: '345 = 300 + 40 + 5',
        text: ['Số 345 gồm 3 trăm, 4 chục và 5 đơn vị.', 'Ta viết: 345 = 300 + 40 + 5.'],
        figure: B(3, 4, 5),
        sgkPage: 55,
      },
      {
        title: '408 = 400 + 8',
        text: ['Số 408 gồm 4 trăm, 0 chục và 8 đơn vị.', 'Ta viết: 408 = 400 + 8.'],
        figure: B(4, 0, 8),
        sgkPage: 55,
      },
      {
        title: '670 = 600 + 70',
        text: ['Số 670 gồm 6 trăm, 7 chục và 0 đơn vị.', 'Ta viết: 670 = 600 + 70.'],
        figure: B(6, 7, 0),
        sgkPage: 55,
      },
      {
        title: 'Mẫu viết số thành tổng',
        text: ['Mẫu SGK trang 56: 123 = 100 + 20 + 3.', '104 = 100 + 4; 450 = 400 + 50.'],
        figure: { type: 'math', lines: ['123 = 100 + 20 + 3', '104 = 100 + 4', '450 = 400 + 50'] },
        sgkPage: 56,
      },
      {
        title: 'Hạt dẻ của sóc',
        text: ['Cứ đủ 100 hạt, sóc cho vào 1 giỏ; cứ đủ 10 hạt, sóc cho vào 1 túi.', 'Hôm qua có 1 giỏ, 3 túi và 2 hạt: 100 + 30 + 2 = 132 (hạt).'],
        figure: B(1, 3, 2, { caption: '1 giỏ (100 hạt), 3 túi (10 hạt mỗi túi), 2 hạt' }),
        sgkPage: 56,
      },
    ],
    theory: [
      'Số 345 gồm 3 trăm, 4 chục và 5 đơn vị. Ta viết: 345 = 300 + 40 + 5 (SGK trang 55).',
      'Số 408 gồm 4 trăm, 0 chục và 8 đơn vị. Ta viết: 408 = 400 + 8 (SGK trang 55).',
      { title: 'Nhận xét rút ra từ các mẫu SGK trang 55, 56', text: 'Khi viết số thành tổng, hàng nào có chữ số 0 thì không viết số hạng của hàng đó, ví dụ 408 = 400 + 8; 670 = 600 + 70.' },
    ],
    examples: [
      {
        title: 'Viết 527 thành tổng',
        problem: 'Viết số 527 thành tổng các trăm, chục, đơn vị.',
        figure: B(5, 2, 7),
        steps: ['Số 527 gồm 5 trăm, 2 chục và 7 đơn vị.', '5 trăm là 500, 2 chục là 20, 7 đơn vị là 7.'],
        answer: '527 = 500 + 20 + 7.',
      },
      {
        title: 'Viết 903 thành tổng',
        problem: 'Viết số 903 thành tổng các trăm, chục, đơn vị.',
        steps: ['Số 903 gồm 9 trăm, 0 chục và 3 đơn vị.', 'Hàng chục là 0 nên không viết số hạng hàng chục.'],
        answer: '903 = 900 + 3.',
      },
      {
        title: 'Từ tổng ra số',
        problem: 'Tổng 600 + 40 + 9 là số nào?',
        steps: ['600 là 6 trăm, 40 là 4 chục, 9 là 9 đơn vị.', 'Số gồm 6 trăm, 4 chục và 9 đơn vị là 649.'],
        answer: '600 + 40 + 9 = 649.',
      },
      {
        title: 'Tìm số hạng còn thiếu',
        problem: 'Số nào thích hợp với ô “?”: 786 = 700 + ? + 6.',
        steps: ['Số 786 có 8 chục.', '8 chục là 80.'],
        answer: '786 = 700 + 80 + 6.',
      },
    ],
    practice: [
      { id: 'b52-p1', type: 'mcq', prompt: 'Viết số 362 thành tổng các trăm, chục, đơn vị:', check: { kind: 'expand', n: 362 }, options: ['300 + 60 + 2', '300 + 6 + 2', '3 + 6 + 2'], answer: '300 + 60 + 2' },
      { id: 'b52-p2', type: 'mcq', prompt: 'Viết số 805 thành tổng các trăm, chục, đơn vị:', check: { kind: 'expand', n: 805 }, options: ['800 + 50', '800 + 5', '80 + 5'], answer: '800 + 5' },
      { id: 'b52-p3', type: 'mcq', prompt: 'Cách viết nào đúng?', check: { kind: 'expand', n: 490 }, options: ['490 = 400 + 90', '490 = 400 + 9', '490 = 40 + 90'], answer: '490 = 400 + 90' },
      { id: 'b52-p4', type: 'fill', prompt: 'Số?', check: { kind: 'placeValue', n: 627, place: 'trăm' }, tokens: ['627', '=', BLANK, '+ 20 + 7'], answer: '600' },
      { id: 'b52-p5', type: 'fill', prompt: 'Số?', check: { kind: 'placeValue', n: 853, place: 'chục' }, tokens: ['853', '=', '800 +', BLANK, '+ 3'], answer: '50' },
      { id: 'b52-p6', type: 'fill', prompt: 'Số?', check: { kind: 'placeValue', n: 706, place: 'đơn vị' }, tokens: ['706', '=', '700 +', BLANK], answer: '6' },
      {
        id: 'b52-p7', type: 'match', prompt: 'Nối mỗi tổng với số thích hợp.',
        items: [
          { left: '400 + 30 + 5', right: '435' }, { left: '400 + 5', right: '405' },
          { left: '400 + 50', right: '450' }, { left: '500 + 40', right: '540' },
        ],
        rightOptions: ['450', '540', '435', '405'],
      },
      {
        id: 'b52-p8', type: 'fill', prompt: 'Sóc cất hạt dẻ: 1 giỏ (100 hạt), 4 túi (mỗi túi 10 hạt) và 7 hạt để ngoài. Sóc có bao nhiêu hạt dẻ?',
        tokens: ['100 + 40 + 7', '=', BLANK], answer: '147',
      },
    ],
    application: [
      {
        id: 'b52-a1', type: 'word', assumed: true, prompt: 'Rô-bốt có 236 đồng vàng. Rô-bốt cất vào 2 hòm (mỗi hòm 100 đồng) và 3 túi (mỗi túi 10 đồng). Hỏi còn lại bao nhiêu đồng vàng ở bên ngoài?',
        answer: '6', unit: 'đồng vàng', explain: 'Ta có 236 = 200 + 30 + 6, nên còn lại bên ngoài: 236 − 200 − 30 = 6 (đồng vàng).',
      },
      {
        id: 'b52-a2', type: 'mcq', prompt: 'Cách viết nào đúng?', check: { kind: 'expand', n: 509 },
        options: ['509 = 500 + 90', '509 = 500 + 9', '509 = 50 + 9'], answer: '509 = 500 + 9', explain: 'Số 509 gồm 5 trăm, 0 chục và 9 đơn vị.',
      },
    ],
    textbook: {
      pages: [55, 56, 57],
      focus: [
        { page: 55, label: 'Khám phá: 345 = 300 + 40 + 5; 408 = 400 + 8; 670 = 600 + 70; mỗi số được viết thành tổng nào' },
        { page: 56, label: 'Viết số thành tổng theo mẫu; hạt dẻ của sóc; đọc, viết số' },
        { page: 57, label: 'Thùng hàng xếp lên tàu; số?; đồng vàng của Rô-bốt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-53': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 58, 59, 60.',
    objectives: [
      'So sánh hai số có ba chữ số.',
      'Sắp xếp các số có ba chữ số theo thứ tự.',
      'Tìm số lớn nhất, số bé nhất trong một nhóm số.',
      'Vận dụng so sánh số vào tình huống thực tế.',
    ],
    warmUp: {
      text: 'Ôn so sánh số tròn trăm.',
      question: { id: 'b53-w1', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['500', BLANK, '400'], options: SIGNS, answer: '>' },
    },
    discovery: [
      {
        title: 'So sánh 237 và 233',
        text: ['Cùng 2 trăm, cùng 3 chục.', '7 đơn vị nhiều hơn 3 đơn vị: 237 > 233; 233 < 237.'],
        figure: CMP([2, 3, 7], [2, 3, 3], '>'),
        sgkPage: 58,
      },
      {
        title: 'So sánh 328 và 338',
        text: ['Cùng 3 trăm.', '2 chục ít hơn 3 chục: 328 < 338; 338 > 328.'],
        figure: CMP([3, 2, 8], [3, 3, 8], '<'),
        sgkPage: 58,
      },
      {
        title: 'So sánh 213 và 134',
        text: ['2 trăm nhiều hơn 1 trăm: 213 > 134.', 'Không cần so sánh số chục, số đơn vị nữa.'],
        figure: CMP([2, 1, 3], [1, 3, 4], '>'),
        sgkPage: 58,
      },
      {
        title: 'Chiều cao các con vật',
        text: ['Hươu cao cổ cao nhất (579 cm), đà điểu thấp nhất (213 cm).', 'Từ thấp đến cao: đà điểu, gấu nâu, voi, hươu cao cổ.'],
        figure: { type: 'table', nowrap: true, head: ['Con vật', 'Chiều cao'], rows: [['Đà điểu', '213 cm'], ['Hươu cao cổ', '579 cm'], ['Voi', '396 cm'], ['Gấu nâu', '274 cm']] },
        sgkPage: 59,
      },
      {
        title: 'Số tạo từ ba thẻ 2, 3, 5',
        text: ['Các bạn tạo được 253, 235, 325, 352.', 'Số lớn nhất là 352, số bé nhất là 235.'],
        figure: { type: 'cards', digits: [2, 3, 5] },
        sgkPage: 59,
      },
    ],
    theory: [
      'Ví dụ SGK trang 58: 237 > 233; 328 < 338; 213 > 134.',
      { title: 'Nhận xét rút ra từ các ví dụ SGK trang 58', text: 'So sánh hai số có ba chữ số: so sánh số trăm trước; nếu số trăm bằng nhau thì so sánh số chục; nếu số chục cũng bằng nhau thì so sánh số đơn vị.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 59', text: 'Hai số có cùng số trăm, số chục và số đơn vị thì bằng nhau, ví dụ 258 = 258.' },
    ],
    examples: [
      {
        title: 'So sánh 465 và 456',
        problem: 'Điền dấu >, <, = thích hợp: 465 ? 456.',
        steps: ['Cùng 4 trăm.', 'So sánh số chục: 6 chục nhiều hơn 5 chục.'],
        answer: '465 > 456.',
      },
      {
        title: 'So sánh 709 và 790',
        problem: 'Điền dấu >, <, = thích hợp: 709 ? 790.',
        figure: CMP([7, 0, 9], [7, 9, 0], '<'),
        steps: ['Cùng 7 trăm.', 'So sánh số chục: 0 chục ít hơn 9 chục.'],
        answer: '709 < 790.',
      },
      {
        title: 'Sắp xếp',
        problem: 'Sắp xếp các số 618, 186, 681, 168 theo thứ tự từ bé đến lớn.',
        steps: ['168 và 186 có 1 trăm; 6 chục ít hơn 8 chục nên 168 < 186.', '618 và 681 có 6 trăm; 1 chục ít hơn 8 chục nên 618 < 681.'],
        answer: '168, 186, 618, 681.',
      },
      {
        title: 'Số lớn nhất, bé nhất từ ba thẻ',
        problem: 'Dùng ba thẻ 4, 1, 7 (mỗi thẻ dùng một lần) để tạo số có ba chữ số lớn nhất và bé nhất.',
        figure: { type: 'cards', digits: [4, 1, 7] },
        steps: ['Số lớn nhất: đặt chữ số lớn nhất ở hàng trăm, rồi lần lượt nhỏ dần: 741.', 'Số bé nhất: đặt chữ số bé nhất ở hàng trăm, rồi lần lượt lớn dần: 147.'],
        answer: 'Số lớn nhất là 741, số bé nhất là 147.',
      },
    ],
    practice: [
      { id: 'b53-p1', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['572', BLANK, '527'], options: SIGNS, answer: '>', explain: 'Cùng 5 trăm; 7 chục nhiều hơn 2 chục.' },
      { id: 'b53-p2', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['398', BLANK, '401'], options: SIGNS, answer: '<', explain: '3 trăm ít hơn 4 trăm.' },
      { id: 'b53-p3', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['640', BLANK, '600 + 40'], options: SIGNS, answer: '=', explain: '600 + 40 = 640.' },
      { id: 'b53-p4', type: 'mcq', prompt: 'Đúng hay sai: 856 > 865?', check: { kind: 'compareClaim', expr: '856 > 865' }, options: ['Đúng', 'Sai'], answer: 'Sai', explain: 'Cùng 8 trăm; 5 chục ít hơn 6 chục nên 856 < 865.' },
      { id: 'b53-p5', type: 'order', prompt: 'Sắp xếp các số theo thứ tự từ bé đến lớn.', numbers: ['437', '374', '743', '347'], direction: 'asc', answer: ['347', '374', '437', '743'] },
      {
        id: 'b53-p6', type: 'mcq', prompt: 'Mỗi chú mèo đeo một thẻ số: mèo A đeo số 415, mèo B đeo số 451, mèo C đeo số 145, mèo D đeo số 514. Chú mèo nào đeo số lớn nhất?',
        check: { kind: 'maxOf', values: { 'Mèo A': 415, 'Mèo B': 451, 'Mèo C': 145, 'Mèo D': 514 } }, options: ['Mèo A', 'Mèo B', 'Mèo C', 'Mèo D'], answer: 'Mèo D',
      },
      { id: 'b53-p7', type: 'mcq', prompt: 'Trong các số 628, 286, 682, số nào bé nhất?', check: { kind: 'maxOf', mode: 'min', values: { 628: 628, 286: 286, 682: 682 } }, options: ['628', '286', '682'], answer: '286' },
      {
        id: 'b53-p8', type: 'fill', prompt: 'Trong các số 512, 498, 503, 489, 520, có bao nhiêu số lớn hơn 500?',
        check: { kind: 'countIf', numbers: [512, 498, 503, 489, 520], cmp: '>', ref: 500 }, tokens: ['Có', BLANK, 'số'], answer: '3', explain: 'Các số lớn hơn 500 là 512, 503, 520.',
      },
    ],
    application: [
      {
        id: 'b53-a1', type: 'mcq', assumed: true, prompt: 'Ba cánh cửa ghi các số 536, 365, 563. Việt chọn cửa ghi số lớn nhất. Việt chọn cửa nào?',
        check: { kind: 'maxOf', values: { 'Cửa ghi 536': 536, 'Cửa ghi 365': 365, 'Cửa ghi 563': 563 } }, options: ['Cửa ghi 536', 'Cửa ghi 365', 'Cửa ghi 563'], answer: 'Cửa ghi 563',
      },
      {
        id: 'b53-a2', type: 'mcq', assumed: true, prompt: 'Một trang trại có 238 con chim bồ câu và 283 con vịt. Loài nào có nhiều con hơn?',
        check: { kind: 'maxOf', values: { 'Vịt': 283, 'Chim bồ câu': 238 } }, options: ['Chim bồ câu', 'Vịt'], answer: 'Vịt', explain: 'Cùng 2 trăm; 8 chục nhiều hơn 3 chục nên 283 > 238.',
      },
    ],
    textbook: {
      pages: [58, 59, 60],
      focus: [
        { page: 58, label: 'Khám phá: so sánh số có ba chữ số bằng mô hình; Đ, S' },
        { page: 59, label: 'Điền dấu; chiều cao bốn con vật; số tạo từ ba thẻ 2, 3, 5' },
        { page: 60, label: 'Thẻ số của mèo; nối các điểm; cửa thần kì đến các hành tinh' },
      ],
    },
  },

  /* ================================================================ */
  'bai-54': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 61, 62, 63, 64.',
    objectives: [
      'Củng cố đọc, viết, cấu tạo số có ba chữ số.',
      'Củng cố số liền trước, số liền sau; vị trí số trên tia số.',
      'Củng cố so sánh, sắp xếp số có ba chữ số.',
      'Tìm số lớn nhất, số bé nhất có ba chữ số.',
    ],
    warmUp: {
      text: 'Ôn cách đọc số.',
      question: { id: 'b54-w1', type: 'mcq', prompt: 'Số 231 đọc là:', check: { kind: 'readNumber', n: 231 }, options: ['hai trăm ba mươi mốt', 'hai trăm ba mươi một', 'hai trăm mười ba'], answer: 'hai trăm ba mươi mốt' },
    },
    discovery: [
      {
        title: 'Đọc số – viết số',
        text: ['Mỗi cách đọc ứng với một số.', 'Ví dụ: 794 đọc là bảy trăm chín mươi tư.'],
        figure: { type: 'table', nowrap: true, head: ['Viết số', 'Đọc số'], rows: [['231', 'hai trăm ba mươi mốt'], ['794', 'bảy trăm chín mươi tư'], ['601', 'sáu trăm linh một'], ['855', 'tám trăm năm mươi lăm']] },
        sgkPage: 61,
      },
      {
        title: 'Số bị che trên tia số',
        text: ['Các số bị che là 360, 362, 363, 366.', 'Trong các số đó, số lớn nhất là 366, số bé nhất là 360.'],
        figure: { type: 'numberLine', from: 358, to: 367, hide: [360, 362, 363, 366] },
        sgkPage: 61,
      },
      {
        title: 'Số liền trước, số liền sau',
        text: ['Số liền trước của 680 là 679. Số liền sau của 680 là 681.', 'Số liền sau của 999 là 1 000.'],
        figure: { type: 'numberLine', from: 676, to: 684, highlight: { 679: 'before', 680: 'main', 681: 'after' } },
        sgkPage: 61,
      },
      {
        title: 'Tô màu quả táo',
        text: ['Các số lớn hơn 365: 367, 408, 600, 391, 486, 458, 999 – có 7 quả tô màu đỏ.', 'Các số bé hơn 365: 198, 99, 281 – có 3 quả tô màu xanh.'],
        figure: { type: 'math', lines: ['Lớn hơn 365: 7 quả', 'Bé hơn 365: 3 quả'] },
        sgkPage: 62,
      },
      {
        title: 'Số lớn nhất, bé nhất có ba chữ số',
        text: ['SGK: 999 là số lớn nhất có ba chữ số.', 'Số bé nhất có ba chữ số là 100; số lớn nhất có ba chữ số khác nhau là 987; số bé nhất có ba chữ số khác nhau là 102.'],
        figure: { type: 'cards', digits: [9, 8, 7] },
        sgkPage: 64,
      },
    ],
    theory: [
      'Số 465 gồm 4 trăm, 6 chục và 5 đơn vị; 465 = 400 + 60 + 5 (SGK trang 50, 55).',
      '999 là số lớn nhất có ba chữ số (SGK trang 64).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 64', text: 'Số bé nhất có ba chữ số là 100. Muốn tìm số lớn nhất (bé nhất) có ba chữ số khác nhau, chọn chữ số lớn nhất (bé nhất, khác 0) ở hàng trăm, rồi chọn tiếp các chữ số còn lại.' },
      { title: 'Nhận xét (ôn lại từ Bài 53)', text: 'So sánh số trăm trước, rồi đến số chục, cuối cùng là số đơn vị.' },
    ],
    examples: [
      {
        title: 'So sánh số với tổng',
        problem: 'Điền dấu >, <, = thích hợp: 257 ? 200 + 50 + 7.',
        steps: ['200 + 50 + 7 = 257.', 'Hai số bằng nhau.'],
        answer: '257 = 200 + 50 + 7.',
      },
      {
        title: 'Chọn đường ghi số lớn hơn',
        problem: 'Tại ngã rẽ thứ nhất có hai đường ghi 245 và 254; tại ngã rẽ thứ hai có hai đường ghi 718 và 781. Mai luôn đi theo đường ghi số lớn hơn. Mai đi những đường nào?',
        steps: ['245 và 254 cùng 2 trăm; 5 chục nhiều hơn 4 chục: 254 > 245.', '718 và 781 cùng 7 trăm; 8 chục nhiều hơn 1 chục: 781 > 718.'],
        answer: 'Mai đi đường ghi 254, rồi đường ghi 781.',
      },
      {
        title: 'Số bé nhất có ba chữ số khác nhau',
        problem: 'Tìm số bé nhất có ba chữ số khác nhau.',
        steps: ['Hàng trăm phải khác 0, chọn chữ số bé nhất là 1.', 'Hàng chục chọn 0, hàng đơn vị chọn chữ số bé nhất còn lại là 2.'],
        answer: 'Số bé nhất có ba chữ số khác nhau là 102.',
      },
      {
        title: 'Đếm số lớn hơn',
        problem: 'Trong các số 405, 540, 450, 504, 345, có bao nhiêu số lớn hơn 450?',
        steps: ['So sánh từng số với 450: 540 > 450; 504 > 450.', '405, 450, 345 không lớn hơn 450.'],
        answer: 'Có 2 số lớn hơn 450.',
      },
    ],
    practice: [
      { id: 'b54-p1', type: 'fill', prompt: 'Viết số: năm trăm linh tám.', check: { kind: 'fromWords', words: 'năm trăm linh tám' }, tokens: ['Số', BLANK], answer: '508' },
      { id: 'b54-p2', type: 'mcq', prompt: 'Số 914 đọc là:', check: { kind: 'readNumber', n: 914 }, options: ['chín trăm mười bốn', 'chín trăm mười tư', 'chín trăm bốn mươi mốt'], answer: 'chín trăm mười bốn' },
      { id: 'b54-p3', type: 'fill', prompt: 'Số?', check: { kind: 'placeValue', n: 363, place: 'chục' }, tokens: ['363', '=', '300 +', BLANK, '+ 3'], answer: '60' },
      { id: 'b54-p4', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['768', BLANK, '700 + 80 + 6'], options: SIGNS, answer: '<', explain: '700 + 80 + 6 = 786, mà 768 < 786.' },
      { id: 'b54-p5', type: 'fill', prompt: 'Số liền trước của 1 000 là:', check: { kind: 'neighbor', n: 1000, dir: 'before' }, tokens: ['Số', BLANK], answer: '999' },
      { id: 'b54-p6', type: 'order', prompt: 'Sắp xếp các số theo thứ tự từ lớn đến bé.', numbers: ['596', '659', '569', '695'], direction: 'desc', answer: ['695', '659', '596', '569'] },
      { id: 'b54-p7', type: 'fill', prompt: 'Số nào bị che trên tia số?', figure: { type: 'numberLine', from: 470, to: 478, hide: [474] }, check: { kind: 'numberLine' }, tokens: ['Số bị che là', BLANK], answer: '474' },
      { id: 'b54-p8', type: 'mcq', prompt: 'Số lớn nhất có ba chữ số khác nhau là:', check: { kind: 'extreme3', mode: 'max', distinct: true }, options: ['999', '987', '978'], answer: '987' },
    ],
    application: [
      {
        id: 'b54-a1', type: 'fill', prompt: 'Các cây trong vườn được đánh số 289, 356, 412, 198, 375, 290. Có bao nhiêu cây ghi số bé hơn 300?',
        check: { kind: 'countIf', numbers: [289, 356, 412, 198, 375, 290], cmp: '<', ref: 300 }, tokens: ['Có', BLANK, 'cây'], answer: '3', explain: 'Các số bé hơn 300 là 289, 198, 290.',
      },
      {
        id: 'b54-a2', type: 'mcq', assumed: true, prompt: 'Trong cuộc thi gấp sao, An gấp được 145 ngôi sao, Bình gấp được 154 ngôi sao, Chi gấp được 115 ngôi sao. Bạn nào gấp được nhiều ngôi sao nhất?',
        check: { kind: 'maxOf', values: { An: 145, Bình: 154, Chi: 115 } }, options: ['An', 'Bình', 'Chi'], answer: 'Bình', explain: '154 > 145 > 115.',
      },
    ],
    textbook: {
      pages: [61, 62, 63, 64],
      focus: [
        { page: 61, label: 'Đọc số – viết số; Đ, S trên tia số; số liền trước, số liền sau' },
        { page: 62, label: 'Bức tranh quả táo (lớn hơn, bé hơn 365); điền dấu' },
        { page: 63, label: 'Viết số thành tổng; so sánh; xếp thẻ số' },
        { page: 64, label: 'Số lớn nhất, bé nhất có ba chữ số; đường về nhà Mai' },
      ],
    },
  },
};
