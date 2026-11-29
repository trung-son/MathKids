/**
 * CHỦ ĐỀ 14 – ÔN TẬP CUỐI NĂM (Bài 68 – Bài 75)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 110 – 138
 * (= trang PDF 111 – 139). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Các trang Chủ đề 14 chỉ có bài luyện tập (không có mục khám phá). Vì vậy "Ghi nhớ" nhắc lại nguyên văn kiến thức
 * SGK đã học ở các chủ đề trước (ghi rõ trang / chủ đề); "Khám phá" ôn lại kiến thức qua chính các bài tập trang 110 – 138.
 * Số liệu đếm từ tranh (cần giáo viên xác nhận): hình trên cây tr.134 (vuông 3 đỏ – 3 vàng – 2 xanh; tròn 8 xanh – 3 vàng;
 * tam giác 6 đỏ); quãng đường của hai con kiến tr.130 (16 cm, 15 cm); đồng hồ A – D tr.133; nhóm cà chua tr.122.
 * Không dùng: tr.127 bài 1b (đường cong trên sân bóng), tr.128 bài 4 (vẽ hình theo mẫu) và 5b (trồng 7 cây thành 3 hàng),
 * tr.129 bài 1 (đo đoạn thẳng trên trang sách) – là hoạt động vẽ/đo trên sách, cần giáo viên hướng dẫn.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const SIGNS = ['>', '<', '='];
const CH = ['Chắc chắn', 'Có thể', 'Không thể'];
const BL = (n) => ({ hundreds: Math.floor(n / 100), tens: Math.floor(n / 10) % 10, ones: n % 10 });
const B = (n, extra = {}) => ({ type: 'blocks', ...BL(n), value: n, ...extra });
const COL = (a, op, b, result, extra = {}) => ({ type: 'column', a, op, b, result, ...extra });
const S = (shape, color, label) => ({ shape, color, ...(label ? { label } : {}) });

/* ---- Bài 68 ---- */
const SCHOOLS = { type: 'table', head: ['Trường', 'Số học sinh'], rows: [['Thành Công', '689'], ['Hoà Bình', '820'], ['Đoàn Kết', '853'], ['Chiến Thắng', '695']] };
/* ---- Bài 69 ---- */
const KITES = { type: 'table', head: ['', 'Phép tính', 'Kết quả ghi trên diều'], rows: [['a', '56 + 7', '63'], ['b', '75 − 6', '15'], ['c', '47 + 35', '72'], ['d', '63 − 28', '35']] };
const BEARS = ['60 + 8', '28 + 30', '94 − 50', '75 − 5', '20 + 19', '87 − 37'];
/* ---- Bài 70 ---- */
const ROADS = {
  type: 'table', head: ['Tuyến đường', 'Chiều dài'],
  rows: [['Hà Nội – Cao Bằng', '240 km'], ['Hà Nội – Nghệ An', '308 km'], ['Nghệ An – Đà Nẵng', '463 km'], ['Đà Nẵng – TP. Hồ Chí Minh', '858 km'], ['TP. Hồ Chí Minh – Cần Thơ', '174 km']],
};
const BOARDS = { type: 'table', head: ['', 'Phép tính', 'Kết quả các bạn viết'], rows: [['A', '435 + 58', '493'], ['B', '547 − 39', '157'], ['C', '358 + 214', '562'], ['D', '629 − 258', '371']] };
const MELONS = ['462 + 100', '189 + 200', '640 − 240', '725 − 125', '524 + 36', '570 − 300'];
/* ---- Bài 72 ---- */
const TRI_AD = { type: 'geo', w: 320, h: 165, points: { A: [150, 20, 't'], B: [30, 140, 'bl'], D: [170, 140, 'b'], C: [290, 140, 'br'] }, segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D']] };
const QUAD_TRI = {
  type: 'geo', w: 320, h: 165,
  points: { A: [150, 15, 'hide'], B: [30, 155, 'hide'], C: [290, 155, 'hide'], M: [90, 85, 'hide'], N: [220, 85, 'hide'], F: [220, 155, 'hide'] },
  segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['M', 'N'], ['N', 'F']],
};
const SOLIDS5 = { type: 'solids', items: [S('cube', 'pink', 'A'), S('cylinder', 'blue', 'B'), S('cone', 'yellow', 'C'), S('box', 'green', 'D'), S('sphere', 'pink', 'E')] };
const LINE3 = {
  type: 'geo', w: 320, h: 165,
  points: { A: [80, 18, 't'], E: [50, 84, 'l'], B: [20, 150, 'bl'], G: [190, 84, 'tr'], C: [300, 150, 'br'], H: [140, 150, 'b'] },
  segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['E', 'G'], ['E', 'H'], ['G', 'H']],
};
const KITE = {
  type: 'geo', w: 320, h: 165,
  points: { N: [150, 12, 't'], Q: [150, 152, 'b'], M: [40, 82, 'l'], P: [290, 82, 'r'], O: [150, 82, 'br'] },
  segments: [['N', 'Q'], ['M', 'P'], ['M', 'N'], ['N', 'P'], ['P', 'Q'], ['Q', 'M']],
};
const PATH_ABCD = { type: 'geo', w: 320, h: 120, points: { A: [20, 90, 'b'], B: [150, 40, 't'], C: [210, 95, 'b'], D: [300, 30, 't'] }, segments: [['A', 'B', '18 cm'], ['B', 'C', '9 cm'], ['C', 'D', '14 cm']] };
const SNAIL = { type: 'geo', w: 320, h: 150, points: { M: [30, 85, 'l'], A: [100, 25, 't'], N: [290, 90, 'r'], B: [95, 130, 'b'] }, segments: [['M', 'A', '12 cm'], ['A', 'N', '27 cm'], ['M', 'B', '9 cm'], ['B', 'N', '27 cm']] };
/* ---- Bài 73 ---- */
const CAT = { type: 'balance', left: [{ kg: 1 }, { kg: 3 }], right: [{ name: 'Con mèo' }], tilt: 'equal' };
const MELON = { type: 'balance', left: [{ name: 'Quả dưa' }, { kg: 1 }], right: [{ kg: 3 }], tilt: 'equal' };
const CLOCKS4 = { type: 'clocks', items: [{ h: 1, m: 30, label: 'A' }, { h: 8, m: 0, label: 'B' }, { h: 4, m: 15, label: 'C' }, { h: 9, m: 0, label: 'D' }] };
/* ---- Bài 74 ---- */
const TREE = {
  type: 'pictograph', title: 'CÁC HÌNH RÔ-BỐT TRANG TRÍ TRÊN CÂY', dir: 'mixed', icon: 'square',
  items: [
    { label: 'Hình vuông đỏ', icon: 'square', color: 'red', count: 3 }, { label: 'Hình tròn xanh', icon: 'circle', color: 'blue', count: 8 },
    { label: 'Hình tam giác đỏ', icon: 'triangle', color: 'red', count: 6 }, { label: 'Hình vuông vàng', icon: 'square', color: 'yellow', count: 3 },
    { label: 'Hình tròn vàng', icon: 'circle', color: 'yellow', count: 3 }, { label: 'Hình vuông xanh', icon: 'square', color: 'blue', count: 2 },
  ],
};
const FRUIT = {
  type: 'pictograph', title: 'SỐ QUẢ CAM, QUẢ TÁO, QUẢ XOÀI Ở MỘT CỬA HÀNG', dir: 'col', icon: 'bag', unit: 10,
  items: [{ label: 'Cam', count: 3, ones: 6, color: 'teal' }, { label: 'Táo', count: 5, color: 'teal' }, { label: 'Xoài', count: 4, ones: 2, color: 'teal' }],
  legend: 'Mỗi túi là 10 quả, mỗi chấm là 1 quả.',
};
const BOX74 = { type: 'ballBox', boxes: [{ label: 'Hộp', balls: ['xanh', 'xanh', 'đỏ'] }] };
/* ---- Bài 75 ---- */
const GRADES = { type: 'table', head: ['Khối lớp', 'Số học sinh'], rows: [['Một', '325'], ['Hai', '340'], ['Ba', '316'], ['Bốn', '295'], ['Năm', '306']] };
const GRADES4 = { type: 'table', head: ['Khối lớp', 'Số học sinh'], rows: [['Một', '325'], ['Hai', '340'], ['Ba', '316'], ['Bốn', '295']] };
const TRAPEZOID = {
  type: 'geo', w: 320, h: 165,
  points: { P: [80, 20, 'hide'], Q: [240, 20, 'hide'], R: [300, 150, 'hide'], T: [20, 150, 'hide'], M: [160, 20, 'hide'] },
  segments: [['P', 'Q'], ['Q', 'R'], ['R', 'T'], ['T', 'P'], ['M', 'T'], ['M', 'R']],
};
const BALLS = { type: 'solids', items: ['red', 'yellow', 'blue', 'red', 'yellow', 'blue', 'red', 'yellow', 'blue', 'red', null, 'blue'].map((c) => (c ? S('sphere', c) : S('blank'))) };
const RACE = { type: 'geo', w: 320, h: 140, points: { A: [20, 110, 'b'], B: [90, 75, 't'], C: [120, 115, 'b'], D: [300, 25, 't'] }, segments: [['A', 'B', '9 m'], ['B', 'C', '5 m'], ['C', 'D', '38 m']] };

export const TOPIC_14_LESSONS = {
  /* ================================================================ */
  'bai-68': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 110, 111, 112.',
    objectives: [
      'Đọc, viết các số trong phạm vi 1 000.',
      'Viết số thành tổng các trăm, chục, đơn vị.',
      'So sánh, sắp xếp các số có ba chữ số.',
      'Đếm thêm, tìm số liền trước, số liền sau.',
    ],
    warmUp: {
      text: 'Ôn tập cuối năm: cùng nhớ lại cách đọc số có ba chữ số.',
      question: { id: 'b68-w1', type: 'mcq', prompt: 'Số 206 đọc là:', check: { kind: 'readNumber', n: 206 }, options: ['hai trăm linh sáu', 'hai trăm sáu mươi', 'hai mươi sáu'], answer: 'hai trăm linh sáu' },
    },
    discovery: [
      {
        title: 'Đọc, viết số có ba chữ số',
        text: ['Tìm chỗ đậu cho tàu (SGK trang 110): tàu ghi "Năm trăm hai mươi bảy" đậu ở bến 527.', 'Đọc số lần lượt từ hàng trăm, hàng chục đến hàng đơn vị.'],
        figure: { type: 'table', head: ['Viết số', 'Đọc số'], rows: [['527', 'năm trăm hai mươi bảy'], ['371', 'ba trăm bảy mươi mốt'], ['206', 'hai trăm linh sáu']] },
        sgkPage: 110,
      },
      {
        title: 'Đếm thêm 1, đếm thêm 2',
        text: ['Dãy 251, 252, 253, …, 259: mỗi số hơn số đứng trước 1 đơn vị (SGK trang 110).', 'Dãy 590, 592, 594, …: mỗi số hơn số đứng trước 2 đơn vị, nên sau 594 là 596, 598.'],
        figure: { type: 'numberLine', from: 590, to: 606, step: 2 },
        sgkPage: 110,
      },
      {
        title: 'So sánh các số có ba chữ số',
        text: ['438 và 483 cùng có 4 trăm; 3 chục bé hơn 8 chục nên 438 < 483 (SGK trang 111).', '178 có 1 trăm, còn 99 không có trăm nào nên 178 > 99.'],
        figure: { type: 'blocks', items: [BL(438), BL(483)], sign: '<' },
        sgkPage: 111,
      },
      {
        title: 'Viết số thành tổng',
        text: ['Mẫu (SGK trang 112): 346 = 300 + 40 + 6.', 'Chữ số 0 thì không viết số hạng đó: 106 = 100 + 6; 810 = 800 + 10.'],
        figure: B(346),
        sgkPage: 112,
      },
      {
        title: 'Ghép thẻ số',
        text: ['Ghép ba thẻ số 4, 0, 5 thành số có ba chữ số; chữ số 0 không đứng ở hàng trăm (SGK trang 112).', 'Ta được bốn số: 405, 450, 504, 540.'],
        figure: { type: 'cards', digits: [4, 0, 5] },
        sgkPage: 112,
      },
    ],
    theory: [
      'Số 345 gồm 3 trăm, 4 chục và 5 đơn vị. Ta viết: 345 = 300 + 40 + 5 (SGK Tập hai, trang 55).',
      'Mẫu (SGK trang 112): 346 = 300 + 40 + 6.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 111', text: 'So sánh hai số có ba chữ số: so sánh chữ số hàng trăm trước; nếu bằng nhau thì so sánh hàng chục, rồi đến hàng đơn vị.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 110', text: 'Trong dãy số đếm thêm, mỗi số hơn số đứng trước cùng một số đơn vị (thêm 1, thêm 2, …).' },
    ],
    examples: [
      {
        title: 'Trường nào nhiều học sinh nhất?',
        problem: 'Số học sinh của bốn trường tiểu học (SGK trang 111). Trường nào có nhiều học sinh nhất? Viết tên các trường theo thứ tự số học sinh từ ít nhất đến nhiều nhất.',
        figure: SCHOOLS,
        steps: ['Thành Công 689, Hoà Bình 820, Đoàn Kết 853, Chiến Thắng 695.', 'So sánh: 689 < 695 < 820 < 853.'],
        answer: 'Trường Đoàn Kết nhiều học sinh nhất. Thứ tự: Thành Công, Chiến Thắng, Hoà Bình, Đoàn Kết.',
      },
      {
        title: 'Tìm chữ số thích hợp',
        problem: 'Tìm chữ số thích hợp: 2?9 < 210 (SGK trang 111).',
        steps: ['Hai số cùng có 2 trăm.', 'Nếu chữ số hàng chục là 1 thì được 219, mà 219 > 210; nên chữ số hàng chục phải là 0.', 'Kiểm tra: 209 < 210.'],
        answer: 'Chữ số thích hợp là 0.',
      },
      {
        title: 'Tìm số còn thiếu',
        problem: 'Số? 992, 993, ?, ?, 996 (SGK trang 110).',
        steps: ['Mỗi số hơn số đứng trước 1 đơn vị.', 'Số liền sau của 993 là 994. Số liền sau của 994 là 995.'],
        answer: 'Hai số còn thiếu là 994 và 995.',
      },
      {
        title: 'Số lớn nhất, số bé nhất ghép được',
        problem: 'Trong các số ghép được từ ba thẻ 4, 0, 5, số nào lớn nhất, số nào bé nhất? (SGK trang 112)',
        figure: { type: 'cards', digits: [4, 0, 5] },
        steps: ['Các số ghép được: 405, 450, 504, 540.', 'So sánh: 405 < 450 < 504 < 540.'],
        answer: 'Số lớn nhất là 540, số bé nhất là 405.',
      },
    ],
    practice: [
      {
        id: 'b68-p1', type: 'match', prompt: 'Nối mỗi số với cách đọc (SGK trang 110).', check: { kind: 'readMatch' },
        items: [{ left: '655', right: 'sáu trăm năm mươi lăm' }, { left: '864', right: 'tám trăm sáu mươi tư' }, { left: '371', right: 'ba trăm bảy mươi mốt' }, { left: '206', right: 'hai trăm linh sáu' }],
        rightOptions: ['hai trăm linh sáu', 'tám trăm sáu mươi tư', 'sáu trăm năm mươi lăm', 'ba trăm bảy mươi mốt'],
      },
      { id: 'b68-p2', type: 'fill', prompt: 'Số nào bị che trên tia số? (SGK trang 110)', figure: { type: 'numberLine', from: 251, to: 259, hide: [257] }, check: { kind: 'numberLine' }, tokens: ['Số bị che là', BLANK], answer: '257' },
      { id: 'b68-p3', type: 'operator', prompt: 'Chọn dấu thích hợp (SGK trang 111).', tokens: ['960', BLANK, '899'], options: SIGNS, answer: '>' },
      { id: 'b68-p4', type: 'operator', prompt: 'Chọn dấu thích hợp (SGK trang 111).', tokens: ['218', BLANK, '222'], options: SIGNS, answer: '<' },
      { id: 'b68-p5', type: 'order', prompt: 'Viết các số 527, 435, 618, 490 theo thứ tự từ bé đến lớn (SGK trang 111).', numbers: ['527', '435', '618', '490'], direction: 'asc', answer: ['435', '490', '527', '618'] },
      { id: 'b68-p6', type: 'fill', prompt: 'Tìm chữ số thích hợp: 45? > 458', check: { kind: 'digitCompare', expr: '45? > 458' }, tokens: ['Chữ số cần điền là', BLANK], answer: '9', explain: 'Hai số cùng 4 trăm, 5 chục; chỉ có 9 > 8 nên 459 > 458.' },
      { id: 'b68-p7', type: 'fill', prompt: 'Số? (SGK trang 112)', tokens: ['600 + 30 +', BLANK, '=', '634'], answer: '4' },
      { id: 'b68-p8', type: 'mcq', prompt: 'Trường nào có ít học sinh nhất? (SGK trang 111)', figure: SCHOOLS, check: { kind: 'pictoMin' }, options: ['Thành Công', 'Hoà Bình', 'Đoàn Kết', 'Chiến Thắng'], answer: 'Thành Công' },
    ],
    application: [
      {
        id: 'b68-a1', type: 'fill', prompt: 'Ghép ba thẻ số 4, 0, 5 (mỗi thẻ dùng một lần) được mấy số có ba chữ số? (SGK trang 112)',
        figure: { type: 'cards', digits: [4, 0, 5] }, check: { kind: 'cardNumbers', digits: [4, 0, 5], mode: 'count' }, tokens: ['Ghép được', BLANK, 'số'], answer: '4',
      },
      {
        id: 'b68-a2', type: 'word', prompt: 'Trường Đoàn Kết có 853 học sinh, trường Hoà Bình có 820 học sinh (SGK trang 111). Hỏi trường Đoàn Kết có nhiều hơn trường Hoà Bình bao nhiêu học sinh?',
        answer: '33', unit: 'học sinh', explain: 'Trường Đoàn Kết nhiều hơn: 853 − 820 = 33 (học sinh).',
      },
    ],
    textbook: {
      pages: [110, 111, 112],
      focus: [
        { page: 110, label: 'Tìm chỗ đậu cho tàu; số còn thiếu trong dãy' },
        { page: 111, label: 'So sánh, sắp xếp; tìm chữ số thích hợp; số học sinh bốn trường' },
        { page: 112, label: 'Viết số thành tổng; tìm quả bóng cho cá heo; ghép thẻ số' },
      ],
    },
  },

  /* ================================================================ */
  'bai-69': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 113, 114, 115, 116.',
    objectives: [
      'Cộng, trừ nhẩm các số tròn chục trong phạm vi 100.',
      'Đặt tính rồi tính cộng, trừ (có nhớ) trong phạm vi 100.',
      'Tính giá trị biểu thức có hai dấu phép tính; tìm chữ số thích hợp.',
      'Giải bài toán có lời văn về nhiều hơn, ít hơn.',
    ],
    warmUp: {
      text: 'Khởi động bằng phép tính nhẩm (SGK trang 113).',
      question: { id: 'b69-w1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['70 − 30', '=', BLANK], answer: '40' },
    },
    discovery: [
      {
        title: 'Cộng, trừ nhẩm số tròn chục',
        text: ['30 + 40 = 70; 70 − 30 = 40; 70 − 40 = 30 (SGK trang 113).', '40 + 60 = 100; 100 − 40 = 60; 100 − 60 = 40.'],
        figure: { type: 'chain', start: 30, steps: [['+', 40], ['−', 30]], range: 100 },
        sgkPage: 113,
      },
      {
        title: 'Cộng có nhớ: 57 + 28',
        text: ['Đặt tính rồi tính 57 + 28 (SGK trang 113).', '7 cộng 8 bằng 15, viết 5, nhớ 1; 5 thêm 1 bằng 6, 6 cộng 2 bằng 8, viết 8.'],
        figure: COL(57, '+', 28, 85, { carry: true, steps: ['7 cộng 8 bằng 15, viết 5, nhớ 1.', '5 thêm 1 bằng 6, 6 cộng 2 bằng 8, viết 8.'] }),
        sgkPage: 113,
      },
      {
        title: 'Trừ có nhớ: 83 − 19',
        text: ['Đặt tính rồi tính 83 − 19 (SGK trang 113).', '3 không trừ được 9, lấy 13 trừ 9 bằng 4, viết 4, nhớ 1; 8 trừ 1 bằng 7, 7 trừ 1 bằng 6, viết 6.'],
        figure: COL(83, '−', 19, 64, { carry: true, steps: ['3 không trừ được 9, lấy 13 trừ 9 bằng 4, viết 4, nhớ 1.', '8 trừ 1 bằng 7, 7 trừ 1 bằng 6, viết 6.'] }),
        sgkPage: 113,
      },
      {
        title: 'Sơ đồ phép tính',
        text: ['Số? 46 thêm 9 rồi bớt 28 (SGK trang 114).', '46 + 9 = 55; 55 − 28 = 27.'],
        figure: { type: 'chain', start: 46, steps: [['+', 9], ['−', 28]], range: 100 },
        sgkPage: 114,
      },
      {
        title: 'Tính lần lượt từ trái sang phải',
        text: ['54 + 29 − 8: 54 + 29 = 83; 83 − 8 = 75 (SGK trang 115).', '62 − 38 + 7: 62 − 38 = 24; 24 + 7 = 31.'],
        figure: { type: 'chain', start: 54, steps: [['+', 29], ['−', 8]], range: 100 },
        sgkPage: 115,
      },
    ],
    theory: [
      'Cộng có nhớ: cộng hàng đơn vị trước, được 10 hoặc hơn thì viết chữ số hàng đơn vị và nhớ 1; hàng chục cộng thêm 1 đã nhớ (đã học ở Chủ đề 4).',
      'Trừ có nhớ: hàng đơn vị không trừ được thì lấy thêm 1 chục rồi trừ, nhớ 1; hàng chục trừ đi 1 đã nhớ (đã học ở Chủ đề 4).',
      'Dãy có dấu cộng, trừ: tính lần lượt từ trái sang phải (đã học ở Chủ đề 4).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 114, 115', text: '"Hơn", "nhiều hơn" thì làm phép cộng: ông hơn bà 5 tuổi nên ông 58 + 5 = 63 (tuổi). "Dài hơn bao nhiêu", "ít hơn" thì làm phép trừ.' },
    ],
    examples: [
      {
        title: 'Phép tính nào bé hơn 45?',
        problem: 'Trong các phép tính 60 + 8, 28 + 30, 94 − 50, 75 − 5, 20 + 19, 87 − 37, những phép tính nào có kết quả bé hơn 45? (SGK trang 113)',
        steps: ['60 + 8 = 68; 28 + 30 = 58; 94 − 50 = 44.', '75 − 5 = 70; 20 + 19 = 39; 87 − 37 = 50.', 'Kết quả bé hơn 45 là 44 và 39.'],
        answer: 'Hai phép tính 94 − 50 và 20 + 19.',
      },
      {
        title: 'Quãng đường dài hơn bao nhiêu?',
        problem: 'Quãng đường Hà Nội – Nam Định dài 90 km. Quãng đường Hà Nội – Hoà Bình dài 76 km. Hỏi quãng đường Hà Nội – Nam Định dài hơn quãng đường Hà Nội – Hoà Bình bao nhiêu ki-lô-mét? (SGK trang 114)',
        steps: ['Hỏi "dài hơn bao nhiêu" nên làm phép trừ.', '90 − 76 = 14 (km).'],
        answer: 'Dài hơn 14 km.',
      },
      {
        title: 'Ông bao nhiêu tuổi?',
        problem: 'Năm nay, bà 58 tuổi, ông hơn bà 5 tuổi. Em hãy tính tuổi của ông (SGK trang 115).',
        steps: ['Ông hơn bà nên làm phép cộng.', 'Tuổi của ông là: 58 + 5 = 63 (tuổi).'],
        answer: 'Năm nay ông 63 tuổi.',
      },
      {
        title: 'Tìm chữ số thích hợp',
        problem: 'Tìm chữ số thích hợp (SGK trang 116).',
        figure: COL('3?', '+', '?6', '75'),
        steps: ['Hàng đơn vị: ? cộng 6 có chữ số hàng đơn vị là 5, nên ? là 9 (9 cộng 6 bằng 15, viết 5, nhớ 1).', 'Hàng chục: 3 thêm 1 bằng 4, 4 cộng ? bằng 7 nên ? là 3.'],
        answer: '39 + 36 = 75.',
      },
    ],
    practice: [
      { id: 'b69-p1', type: 'column', prompt: 'Đặt tính rồi tính (SGK trang 113).', a: 24, b: 67, op: '+', answer: '91' },
      { id: 'b69-p2', type: 'column', prompt: 'Đặt tính rồi tính (SGK trang 113).', a: 90, b: 76, op: '−', answer: '14' },
      {
        id: 'b69-p3', type: 'mcq', prompt: 'Đ, S? Những cánh diều nào ghi kết quả sai? (SGK trang 114)', figure: KITES,
        check: { kind: 'findWrong' }, options: ['b, c', 'a, d', 'b, d'], answer: 'b, c', explain: '75 − 6 = 69 (không phải 15); 47 + 35 = 82 (không phải 72).',
      },
      {
        id: 'b69-p4', type: 'mcq', prompt: 'Trong các phép tính 37 + 40, 88 − 18, 70 + 5, 100 − 20, phép tính nào có kết quả lớn nhất? (SGK trang 114)',
        check: { kind: 'maxOf', values: { '37 + 40': '37 + 40', '88 − 18': '88 − 18', '70 + 5': '70 + 5', '100 − 20': '100 − 20' } },
        options: ['37 + 40', '88 − 18', '70 + 5', '100 − 20'], answer: '100 − 20', explain: '37 + 40 = 77; 88 − 18 = 70; 70 + 5 = 75; 100 − 20 = 80.',
      },
      {
        id: 'b69-p5', type: 'mcq', prompt: `Trong các phép tính ${BEARS.join(', ')}, những phép tính nào có kết quả lớn hơn 63? (SGK trang 113)`,
        check: { kind: 'filterOps', exprs: BEARS, cmp: '>', n: 63 }, options: ['60 + 8, 75 − 5', '28 + 30, 87 − 37', '60 + 8, 28 + 30'], answer: '60 + 8, 75 − 5',
      },
      { id: 'b69-p6', type: 'operator', prompt: 'Chọn dấu thích hợp (SGK trang 116).', tokens: ['72 − 27', BLANK, '72 − 30'], options: SIGNS, answer: '>' },
      {
        id: 'b69-p7', type: 'fill', prompt: 'Số? (SGK trang 116)', figure: { type: 'chain', start: 74, steps: [['−', 69], ['+', 48], ['−', 30]], hide: [3], range: 100 },
        check: { kind: 'chain', node: 3 }, tokens: ['Số cuối cùng là', BLANK], answer: '23', explain: '74 − 69 = 5; 5 + 48 = 53; 53 − 30 = 23.',
      },
      { id: 'b69-p8', type: 'mcq', prompt: 'Hiệu của 71 và 18 là: (SGK trang 115)', check: { kind: 'namedOp', op: '−', a: 71, b: 18 }, options: ['63', '53', '89'], answer: '53' },
    ],
    application: [
      {
        id: 'b69-a1', type: 'word', prompt: 'Con bò sữa của bác An mỗi ngày cho 20 l sữa. Con bò sữa của bác Bình mỗi ngày cho ít hơn con bò sữa của bác An 5 l sữa. Hỏi mỗi ngày con bò sữa của bác Bình cho bao nhiêu lít sữa? (SGK trang 116)',
        answer: '15', unit: 'l', explain: 'Con bò sữa của bác Bình cho: 20 − 5 = 15 (l).',
      },
      { id: 'b69-a2', type: 'mcq', prompt: 'Kết quả tính 34 + 9 − 27 là: (SGK trang 115)', check: { kind: 'evalIs', expr: '34 + 9 − 27' }, options: ['43', '26', '16'], answer: '16', explain: '34 + 9 = 43; 43 − 27 = 16.' },
    ],
    textbook: {
      pages: [113, 114, 115, 116],
      focus: [
        { page: 113, label: 'Tính nhẩm; đặt tính; phép tính bé hơn 45, lớn hơn 63' },
        { page: 114, label: 'Quãng đường; sơ đồ; Đ, S trên cánh diều; phép tính lớn nhất' },
        { page: 115, label: 'Tuổi của ông; tính 54 + 29 − 8; chọn câu trả lời đúng' },
        { page: 116, label: 'Tìm chữ số; so sánh; bò sữa; sơ đồ 74 − 69 + 48 − 30' },
      ],
    },
  },

  /* ================================================================ */
  'bai-70': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 117, 118, 119, 120, 121.',
    objectives: [
      'Cộng, trừ nhẩm các số tròn trăm trong phạm vi 1 000.',
      'Đặt tính rồi tính cộng, trừ (có nhớ) trong phạm vi 1 000.',
      'Đọc số liệu quãng đường, tính độ dài quãng đường.',
      'Tìm chữ số thích hợp; giải bài toán có lời văn.',
    ],
    warmUp: {
      text: 'Khởi động: tính nhẩm số tròn trăm (SGK trang 117).',
      question: { id: 'b70-w1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['1 000 − 400', '=', BLANK], answer: '600' },
    },
    discovery: [
      {
        title: 'Cộng, trừ nhẩm số tròn trăm',
        text: ['200 + 300 = 500; 700 − 300 = 400 (SGK trang 117).', '600 + 400 = 1 000; 1 000 − 600 = 400; 1 000 − 400 = 600.'],
        figure: { type: 'blocks', items: [BL(200), BL(300)], sign: '+', result: 500 },
        sgkPage: 117,
      },
      {
        title: 'Cộng có nhớ: 236 + 528',
        text: ['Đặt tính rồi tính 236 + 528 (SGK trang 117).', '6 cộng 8 bằng 14, viết 4, nhớ 1; 3 thêm 1 bằng 4, 4 cộng 2 bằng 6, viết 6; 2 cộng 5 bằng 7, viết 7.'],
        figure: COL(236, '+', 528, 764, { carry: true, steps: ['6 cộng 8 bằng 14, viết 4, nhớ 1.', '3 thêm 1 bằng 4, 4 cộng 2 bằng 6, viết 6.', '2 cộng 5 bằng 7, viết 7.'] }),
        sgkPage: 117,
      },
      {
        title: 'Trừ có nhớ: 753 − 236',
        text: ['Đặt tính rồi tính 753 − 236 (SGK trang 117).', '3 không trừ được 6, lấy 13 trừ 6 bằng 7, viết 7, nhớ 1; 5 trừ 1 bằng 4, 4 trừ 3 bằng 1, viết 1; 7 trừ 2 bằng 5, viết 5.'],
        figure: COL(753, '−', 236, 517, { carry: true, steps: ['3 không trừ được 6, lấy 13 trừ 6 bằng 7, viết 7, nhớ 1.', '5 trừ 1 bằng 4, 4 trừ 3 bằng 1, viết 1.', '7 trừ 2 bằng 5, viết 5.'] }),
        sgkPage: 117,
      },
      {
        title: 'Quãng đường trên bản đồ',
        text: ['Hình vẽ (SGK trang 118) cho biết chiều dài một số tuyến đường bộ.', 'Muốn so sánh hoặc tính quãng đường, ta đọc số liệu rồi cộng, trừ các số đo cùng đơn vị ki-lô-mét.'],
        figure: ROADS,
        sgkPage: 118,
      },
      {
        title: 'Sơ đồ phép tính',
        text: ['Số? 672 bớt 272 rồi thêm 85 (SGK trang 119).', '672 − 272 = 400; 400 + 85 = 485.'],
        figure: { type: 'chain', start: 672, steps: [['−', 272], ['+', 85]], range: 1000 },
        sgkPage: 119,
      },
    ],
    theory: [
      'Đặt tính rồi tính 346 + 229 (SGK trang 83): 6 cộng 9 bằng 15, viết 5 nhớ 1; 4 thêm 1 bằng 5, 5 cộng 2 bằng 7, viết 7; 3 cộng 2 bằng 5, viết 5.',
      'Đặt tính rồi tính 386 − 139 (SGK trang 91): 6 không trừ được 9, lấy 16 trừ 9 bằng 7, viết 7 nhớ 1; 8 trừ 1 bằng 7, 7 trừ 3 bằng 4, viết 4; 3 trừ 1 bằng 2, viết 2.',
      'Tính nhẩm (SGK trang 84): 3 trăm + 7 trăm = 10 trăm, 300 + 700 = 1 000.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 118', text: 'Quãng đường đi qua nhiều chặng bằng tổng độ dài các chặng: Hà Nội – Đà Nẵng (qua Nghệ An) = 308 km + 463 km.' },
    ],
    examples: [
      {
        title: 'Nơi nào xa Hà Nội hơn?',
        problem: 'Cao Bằng và Nghệ An, nơi nào xa Hà Nội hơn? (SGK trang 118)',
        figure: ROADS,
        steps: ['Hà Nội – Cao Bằng dài 240 km; Hà Nội – Nghệ An dài 308 km.', 'So sánh: 240 km < 308 km.'],
        answer: 'Nghệ An xa Hà Nội hơn.',
      },
      {
        title: 'Quãng đường Hà Nội – Đà Nẵng',
        problem: 'Quãng đường Hà Nội – Đà Nẵng (qua Nghệ An) dài bao nhiêu ki-lô-mét? (SGK trang 118)',
        steps: ['Hà Nội – Nghệ An dài 308 km; Nghệ An – Đà Nẵng dài 463 km.', '308 km + 463 km = 771 km.'],
        answer: 'Quãng đường Hà Nội – Đà Nẵng dài 771 km.',
      },
      {
        title: 'Dài hơn bao nhiêu ki-lô-mét?',
        problem: 'Quãng đường Đà Nẵng – Thành phố Hồ Chí Minh dài hơn quãng đường Thành phố Hồ Chí Minh – Cần Thơ bao nhiêu ki-lô-mét? (SGK trang 118)',
        steps: ['Đà Nẵng – TP. Hồ Chí Minh dài 858 km; TP. Hồ Chí Minh – Cần Thơ dài 174 km.', '858 km − 174 km = 684 km.'],
        answer: 'Dài hơn 684 km.',
      },
      {
        title: 'Hai trường trồng cây',
        problem: 'Trường Lê Lợi trồng được 264 cây, trường Nguyễn Trãi trồng được 229 cây. Hỏi cả hai trường trồng được bao nhiêu cây? (SGK trang 120)',
        steps: ['Hỏi "cả hai trường" nên làm phép cộng.', '264 + 229 = 493 (cây).'],
        answer: 'Cả hai trường trồng được 493 cây.',
      },
    ],
    practice: [
      { id: 'b70-p1', type: 'column', prompt: 'Đặt tính rồi tính (SGK trang 117).', a: 435, b: 352, op: '+', answer: '787' },
      { id: 'b70-p2', type: 'column', prompt: 'Đặt tính rồi tính (SGK trang 117).', a: 880, b: 54, op: '−', answer: '826' },
      {
        id: 'b70-p3', type: 'mcq', prompt: 'Đ, S? Các bạn đã đặt tính và ghi kết quả như bảng. Những phép tính nào sai? (SGK trang 119)', figure: BOARDS,
        check: { kind: 'findWrong' }, options: ['B, C', 'A, D', 'A, C'], answer: 'B, C', explain: '547 − 39 = 508 (không phải 157); 358 + 214 = 572 (không phải 562).',
      },
      {
        id: 'b70-p4', type: 'mcq', prompt: `Trong các phép tính ${MELONS.join(', ')}, những phép tính nào có kết quả bé hơn 400? (SGK trang 117)`,
        check: { kind: 'filterOps', exprs: MELONS, cmp: '<', n: 400 }, options: ['189 + 200, 570 − 300', '189 + 200, 640 − 240', '524 + 36, 570 − 300'], answer: '189 + 200, 570 − 300',
        explain: '189 + 200 = 389; 570 − 300 = 270; còn 640 − 240 = 400 không bé hơn 400.',
      },
      {
        id: 'b70-p5', type: 'fill', prompt: 'Số? (SGK trang 119)', figure: { type: 'chain', start: 525, steps: [['+', 400], ['−', 25]], hide: [2], range: 1000 },
        check: { kind: 'chain', node: 2 }, tokens: ['Số cuối cùng là', BLANK], answer: '900', explain: '525 + 400 = 925; 925 − 25 = 900.',
      },
      { id: 'b70-p6', type: 'fill', prompt: 'Tính (SGK trang 119).', tokens: ['216 + 65 − 81', '=', BLANK], answer: '200', explain: '216 + 65 = 281; 281 − 81 = 200.' },
      { id: 'b70-p7', type: 'mcq', prompt: 'Tổng của 564 và 82 là: (SGK trang 120)', check: { kind: 'namedOp', op: '+', a: 564, b: 82 }, options: ['646', '546', '482'], answer: '646' },
      {
        id: 'b70-p8', type: 'fill', prompt: 'Tìm chữ số thích hợp. Số trừ là số nào? (SGK trang 121)', figure: COL('751', '−', '?7', '72?'),
        check: { kind: 'digitPuzzle', part: 'b' }, tokens: ['Số trừ là', BLANK], answer: '27', explain: '1 không trừ được 7, lấy 11 trừ 7 bằng 4, viết 4, nhớ 1. 5 trừ 1 bằng 4, 4 trừ 2 bằng 2. Vậy 751 − 27 = 724.',
      },
    ],
    application: [
      {
        id: 'b70-a1', type: 'word', prompt: 'Mai cao 119 cm, Mi cao 98 cm. Hỏi Mai cao hơn Mi bao nhiêu xăng-ti-mét? (SGK trang 121)',
        answer: '21', unit: 'cm', explain: 'Mai cao hơn Mi: 119 − 98 = 21 (cm).',
      },
      {
        id: 'b70-a2', type: 'word', prompt: 'Tìm hiệu của số lớn nhất có ba chữ số khác nhau và số bé nhất có ba chữ số (SGK trang 121).',
        answer: '887', explain: 'Số lớn nhất có ba chữ số khác nhau là 987; số bé nhất có ba chữ số là 100. Hiệu là: 987 − 100 = 887.',
      },
    ],
    textbook: {
      pages: [117, 118, 119, 120, 121],
      focus: [
        { page: 117, label: 'Tính nhẩm; đặt tính; phép tính bé hơn 400, lớn hơn 560' },
        { page: 118, label: 'Tuyến đường bộ trên bản đồ' },
        { page: 119, label: 'Đ, S; đặt tính; sơ đồ; tính 216 + 65 − 81' },
        { page: 120, label: 'Trồng cây; chọn câu trả lời đúng' },
        { page: 121, label: 'Sơ đồ; Mai và Mi; tìm chữ số; hiệu hai số đặc biệt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-71': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 122, 123, 124, 125, 126.',
    objectives: [
      'Ôn tập phép nhân, phép chia; bảng nhân 2, bảng nhân 5; bảng chia 2, bảng chia 5.',
      'Viết tích thành tổng; từ phép nhân viết hai phép chia.',
      'Tìm thành phần chưa biết trong bảng thừa số – tích, số bị chia – số chia – thương.',
      'Giải bài toán có lời văn về phép nhân, phép chia.',
    ],
    warmUp: {
      text: 'Khởi động với bảng nhân 5.',
      question: { id: 'b71-w1', type: 'fill', prompt: 'Tính.', tokens: ['5 × 4', '=', BLANK], answer: '20' },
    },
    discovery: [
      {
        title: 'Phép nhân từ các nhóm bằng nhau',
        text: ['Có 5 nhóm, mỗi nhóm 4 quả cà chua: 4 × 5 = 20 (SGK trang 122).', 'Thừa số thứ nhất là số quả trong mỗi nhóm, thừa số thứ hai là số nhóm.'],
        figure: { type: 'equalGroups', groups: 5, each: 4, unit: 'nhóm', item: 'quả cà chua' },
        sgkPage: 122,
      },
      {
        title: 'Viết tích thành tổng',
        text: ['Mẫu (SGK trang 122): 3 × 4 = 3 + 3 + 3 + 3 = 12.', '9 × 2 = 9 + 9 = 18; 6 × 5 = 6 + 6 + 6 + 6 + 6 = 30.'],
        figure: { type: 'equalGroups', groups: 2, each: 9, unit: 'nhóm', item: 'chấm tròn' },
        sgkPage: 122,
      },
      {
        title: 'Từ phép nhân viết hai phép chia',
        text: ['2 × 9 = 18 nên 18 : 2 = 9 và 18 : 9 = 2 (SGK trang 123).', '5 × 7 = 35 nên 35 : 5 = 7 và 35 : 7 = 5.'],
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['2', '9', '18'], ['5', '7', '35'], ['2', '8', '16']] },
        sgkPage: 123,
      },
      {
        title: 'Ôn bảng nhân 5',
        text: ['Bảng nhân 5 giúp tìm tích nhanh (SGK trang 123): 5 × 2 = 10, 5 × 4 = 20, 5 × 8 = 40.'],
        figure: { type: 'factTable', op: '×', a: 5, from: 1, to: 10, highlight: 40 },
        sgkPage: 123,
      },
      {
        title: 'Ôn bảng chia 2',
        text: ['Bảng chia 2 giúp tìm thương nhanh (SGK trang 123): 6 : 2 = 3, 10 : 2 = 5, 16 : 2 = 8.'],
        figure: { type: 'factTable', op: ':', a: 2, from: 1, to: 10, highlight: 8 },
        sgkPage: 123,
      },
    ],
    theory: [
      'Trong phép nhân 3 × 5 = 15: 3 và 5 là thừa số, 15 là tích. 3 × 5 cũng gọi là tích (SGK Tập hai, Bài 38).',
      'Trong phép chia 10 : 2 = 5: 10 là số bị chia, 2 là số chia, 5 là thương. 10 : 2 cũng gọi là thương (SGK Tập hai, Bài 42).',
      'Từ một phép nhân viết được hai phép chia (SGK trang 30): 5 × 4 = 20 nên 20 : 5 = 4 và 20 : 4 = 5.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 123 – 126', text: '"Mỗi nhóm … có … nhóm" thì làm phép nhân (số trong mỗi nhóm × số nhóm); "chia đều", "chia thành … phần bằng nhau" thì làm phép chia.' },
    ],
    examples: [
      {
        title: 'Mỗi chùm 5 quả dừa',
        problem: 'Mỗi chùm có 5 quả dừa. Hỏi 4 chùm dừa như vậy có bao nhiêu quả? (SGK trang 123)',
        figure: { type: 'equalGroups', groups: 4, each: 5, unit: 'chùm', item: 'quả dừa' },
        steps: ['Mỗi chùm 5 quả, có 4 chùm: số quả trong mỗi chùm × số chùm.', 'Số quả dừa là: 5 × 4 = 20 (quả).'],
        answer: '4 chùm dừa có 20 quả.',
      },
      {
        title: 'Chia hộp bánh',
        problem: 'Cô giáo mua về cho lớp 15 hộp bánh. Cô chia đều bánh cho 5 tổ. Hỏi mỗi tổ được mấy hộp bánh? (SGK trang 123)',
        steps: ['Chia đều 15 hộp cho 5 tổ nên làm phép chia.', 'Mỗi tổ được: 15 : 5 = 3 (hộp bánh).'],
        answer: 'Mỗi tổ được 3 hộp bánh.',
      },
      {
        title: 'Con thỏ nào lấy nhiều cà rốt nhất?',
        problem: 'Mỗi con thỏ lấy các củ cà rốt ghi phép tính có kết quả là số ghi trên con thỏ (6, 8, 10). Các củ cà rốt ghi: 2 × 3, 2 × 5, 50 : 5, 16 : 2, 4 × 2, 20 : 2, 12 : 2, 30 : 5, 40 : 5, 2 × 4 (SGK trang 125).',
        steps: ['Bằng 6: 2 × 3, 12 : 2, 30 : 5 (3 củ).', 'Bằng 8: 16 : 2, 4 × 2, 40 : 5, 2 × 4 (4 củ).', 'Bằng 10: 2 × 5, 50 : 5, 20 : 2 (3 củ).'],
        answer: 'Con thỏ số 8 lấy được nhiều cà rốt nhất (4 củ).',
      },
      {
        title: 'Múa rồng',
        problem: 'Mỗi đợt thi múa rồng có 2 đội tham gia. Hỏi 4 đợt thi múa rồng như vậy có bao nhiêu đội tham gia? (SGK trang 124)',
        steps: ['Mỗi đợt 2 đội, có 4 đợt.', 'Số đội tham gia là: 2 × 4 = 8 (đội).'],
        answer: 'Có 8 đội tham gia.',
      },
    ],
    practice: [
      {
        id: 'b71-p1', type: 'match', prompt: 'Từ mỗi phép nhân, nối với một phép chia viết được (SGK trang 123).', check: { kind: 'mulDiv' },
        items: [{ left: '5 × 7 = 35', right: '35 : 5 = 7' }, { left: '2 × 8 = 16', right: '16 : 2 = 8' }, { left: '5 × 4 = 20', right: '20 : 5 = 4' }],
        rightOptions: ['16 : 2 = 8', '20 : 5 = 4', '35 : 5 = 7'],
      },
      {
        id: 'b71-p2', type: 'fill', prompt: 'Số? Tìm tích ở cột thứ hai (SGK trang 125).',
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['5', '3', '15'], ['5', '7', '?'], ['2', '9', '?']] },
        check: { kind: 'tableRow', row: 1 }, tokens: ['Tích là', BLANK], answer: '35',
      },
      {
        id: 'b71-p3', type: 'fill', prompt: 'Số? Tìm thương ở dòng cuối (SGK trang 125).',
        figure: { type: 'table', head: ['Số bị chia', 'Số chia', 'Thương'], rows: [['15', '5', '3'], ['35', '5', '?'], ['20', '2', '?']] },
        check: { kind: 'tableRow', row: 2 }, tokens: ['Thương là', BLANK], answer: '10',
      },
      {
        id: 'b71-p4', type: 'mcq', prompt: 'Viết tích 6 × 5 thành tổng các số hạng bằng nhau (SGK trang 122).', check: { kind: 'sumOf', a: 6, times: 5 },
        options: ['6 + 6 + 6 + 6 + 6', '5 + 5 + 5 + 5 + 5 + 5', '6 + 5'], answer: '6 + 6 + 6 + 6 + 6',
      },
      {
        id: 'b71-p5', type: 'match', prompt: 'Mỗi con ong sẽ đậu vào bông hoa có cùng kết quả (SGK trang 124).',
        items: [{ left: '2 × 3', right: '12 : 2' }, { left: '2 × 5', right: '20 : 2' }, { left: '2 × 4', right: '16 : 2' }, { left: '2 × 2', right: '8 : 2' }],
        rightOptions: ['8 : 2', '12 : 2', '16 : 2', '20 : 2'],
      },
      {
        id: 'b71-p6', type: 'fill', prompt: 'Số? (SGK trang 124)', figure: { type: 'chain', start: 5, steps: [['×', 6], ['−', 9]], hide: [2], range: 100 },
        check: { kind: 'chain', node: 2 }, tokens: ['Số cuối cùng là', BLANK], answer: '21', explain: '5 × 6 = 30; 30 − 9 = 21.',
      },
      {
        id: 'b71-p7', type: 'fill', prompt: 'Số? (SGK trang 126)', figure: { type: 'chain', start: 4, steps: [[':', 2], ['×', 5], ['−', 4]], hide: [3], range: 100 },
        check: { kind: 'chain', node: 3 }, tokens: ['Số cuối cùng là', BLANK], answer: '6', explain: '4 : 2 = 2; 2 × 5 = 10; 10 − 4 = 6.',
      },
      {
        id: 'b71-p8', type: 'fill', prompt: 'Rô-bốt đếm trong chuồng cả gà và thỏ có 8 cái chân. Hỏi trong chuồng có mấy con thỏ? (SGK trang 126)',
        check: { kind: 'legs', total: 8, legs: [2, 4], ask: 1, min: 1 }, tokens: ['Có', BLANK, 'con thỏ'], answer: '1',
        explain: 'Thỏ có 4 chân, gà có 2 chân. Có cả gà và thỏ: 1 con thỏ (4 chân) và 2 con gà (4 chân). Nếu có 2 con thỏ thì đủ 8 chân, không còn con gà nào.',
      },
    ],
    application: [
      {
        id: 'b71-a1', type: 'word', prompt: 'Trong ngày hội đua thuyền, mỗi đợt đua có 5 thuyền tham gia. Hỏi 3 đợt đua như vậy có tất cả bao nhiêu thuyền tham gia? (SGK trang 126)',
        check: { kind: 'mulWord', each: 5, groups: 3 }, answer: '15', unit: 'thuyền', explain: 'Số thuyền tham gia là: 5 × 3 = 15 (thuyền).',
      },
      {
        id: 'b71-a2', type: 'word', prompt: 'Bác thợ mộc cưa một thanh gỗ dài 20 dm thành 5 đoạn bằng nhau. Hỏi mỗi đoạn dài bao nhiêu đề-xi-mét? (SGK trang 124)',
        check: { kind: 'divWord', total: 20, by: 5 }, answer: '4', unit: 'dm', explain: 'Mỗi đoạn dài là: 20 : 5 = 4 (dm).',
      },
    ],
    textbook: {
      pages: [122, 123, 124, 125, 126],
      focus: [
        { page: 122, label: 'Tìm phép nhân thích hợp; viết tích thành tổng' },
        { page: 123, label: 'Từ phép nhân viết phép chia; dừa; hộp bánh; bảng nhân, chia' },
        { page: 124, label: 'Ong và hoa; sơ đồ; múa rồng; thanh gỗ' },
        { page: 125, label: 'Bảng thừa số – tích, số bị chia – thương; thỏ và cà rốt' },
        { page: 126, label: 'Sơ đồ; đua thuyền; gà và thỏ' },
      ],
    },
  },

  /* ================================================================ */
  'bai-72': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 127, 128, 129, 130.',
    objectives: [
      'Nhận biết đoạn thẳng, hình tứ giác, ba điểm thẳng hàng, đường gấp khúc.',
      'Nhận biết khối trụ, khối cầu.',
      'Tính độ dài đường gấp khúc, so sánh độ dài hai đường đi.',
      'Giải bài toán liên quan đến độ dài đường gấp khúc.',
    ],
    warmUp: {
      text: 'Khởi động: cộng độ dài hai đoạn thẳng.',
      question: { id: 'b72-w1', type: 'fill', prompt: 'Tính.', tokens: ['18 cm + 9 cm', '=', BLANK, 'cm'], answer: '27' },
    },
    discovery: [
      {
        title: 'Đếm đoạn thẳng',
        text: ['Hình tam giác ABC có thêm đoạn thẳng AD, điểm D nằm trên BC (SGK trang 127).', 'Các đoạn thẳng là AB, AC, AD, BD, DC và BC.'],
        figure: { ...TRI_AD, counts: { segments: 6 } },
        sgkPage: 127,
      },
      {
        title: 'Khối trụ, khối cầu',
        text: ['Hình B là khối trụ, hình E là khối cầu (SGK trang 127).', 'Hình A là khối lập phương, hình D là khối hộp chữ nhật; hình C là hình khác.'],
        figure: { ...SOLIDS5, labels: { cylinder: 'B', sphere: 'E' } },
        sgkPage: 127,
      },
      {
        title: 'Ba điểm thẳng hàng',
        text: ['Trong hình (SGK trang 128): ba điểm A, E, B thẳng hàng; A, G, C thẳng hàng; B, H, C thẳng hàng.', 'Đặt thước thẳng qua hai điểm, nếu điểm thứ ba cũng nằm trên mép thước thì ba điểm thẳng hàng.'],
        figure: { ...LINE3, collinear: [['A', 'E', 'B'], ['A', 'G', 'C'], ['B', 'H', 'C']], notCollinear: [['E', 'G', 'H']] },
        sgkPage: 128,
      },
      {
        title: 'Đường gấp khúc',
        text: ['Đường gấp khúc ABCD gồm ba đoạn thẳng AB, BC, CD (SGK trang 129).', 'Muốn tính độ dài đường gấp khúc, ta cộng độ dài các đoạn thẳng của nó.'],
        figure: PATH_ABCD,
        sgkPage: 129,
      },
      {
        title: 'Đếm hình tứ giác',
        text: ['Hình tam giác được chia bởi hai đoạn thẳng (SGK trang 127).', 'Đếm cả hình tứ giác nhỏ và hình tứ giác ghép từ nhiều phần.'],
        figure: QUAD_TRI,
        sgkPage: 127,
      },
    ],
    theory: [
      'Nối hai điểm bằng thước, ta được một đoạn thẳng (đã học ở Chủ đề 7).',
      'Độ dài đường gấp khúc là tổng độ dài các đoạn thẳng của nó (đã học ở Chủ đề 7).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 129, 130', text: 'Muốn biết đường nào ngắn hơn, tính độ dài từng đường rồi so sánh; ngắn hơn bao nhiêu thì lấy số lớn trừ số bé.' },
    ],
    examples: [
      {
        title: 'Đường nào ngắn hơn?',
        problem: 'Con ốc sên có thể bò tới bông hoa theo đường gấp khúc MAN hoặc MBN. Hỏi ốc sên bò theo đường nào ngắn hơn và ngắn hơn bao nhiêu xăng-ti-mét? (SGK trang 129)',
        figure: SNAIL,
        steps: ['Đường MAN dài: 12 + 27 = 39 (cm).', 'Đường MBN dài: 9 + 27 = 36 (cm).', 'So sánh: 36 cm < 39 cm; ngắn hơn: 39 − 36 = 3 (cm).'],
        answer: 'Đường MBN ngắn hơn, ngắn hơn 3 cm.',
      },
      {
        title: 'Kiến nào đi đường ngắn hơn?',
        problem: 'Kiến vàng đi theo đường MNPQO, kiến đỏ đi theo đường ABCDEGHO trên lưới ô vuông, mỗi cạnh ô vuông dài 1 cm (SGK trang 130). Đường của con kiến nào ngắn hơn?',
        steps: ['Đếm số cạnh ô vuông trên mỗi đoạn.', 'Kiến vàng: 1 + 5 + 7 + 3 = 16 (cm).', 'Kiến đỏ: 2 + 4 + 2 + 1 + 1 + 2 + 3 = 15 (cm).'],
        answer: 'Đường đi của kiến đỏ ngắn hơn (15 cm < 16 cm).',
      },
      {
        title: 'Ba điểm thẳng hàng',
        problem: 'Nêu tên ba điểm thẳng hàng trong hình MNPQ có hai đường chéo cắt nhau tại O (SGK trang 128).',
        figure: { ...KITE, collinear: [['N', 'O', 'Q'], ['M', 'O', 'P']] },
        steps: ['Đặt thước qua N và Q: điểm O nằm trên mép thước.', 'Đặt thước qua M và P: điểm O cũng nằm trên mép thước.'],
        answer: 'N, O, Q thẳng hàng; M, O, P thẳng hàng.',
      },
      {
        title: 'Đường gấp khúc ABC và BCD',
        problem: 'Tính độ dài các đường gấp khúc ABC và BCD (SGK trang 129).',
        figure: PATH_ABCD,
        steps: ['Đường gấp khúc ABC dài: 18 + 9 = 27 (cm).', 'Đường gấp khúc BCD dài: 9 + 14 = 23 (cm).'],
        answer: 'ABC dài 27 cm; BCD dài 23 cm.',
      },
    ],
    practice: [
      { id: 'b72-p1', type: 'fill', prompt: 'Có bao nhiêu đoạn thẳng trong hình? (SGK trang 127)', figure: TRI_AD, check: { kind: 'countSegments' }, tokens: ['Có', BLANK, 'đoạn thẳng'], answer: '6' },
      { id: 'b72-p2', type: 'fill', prompt: 'Có bao nhiêu hình tứ giác trong hình? (SGK trang 127)', figure: QUAD_TRI, check: { kind: 'countQuads' }, tokens: ['Có', BLANK, 'hình tứ giác'], answer: '3', explain: 'Một hình tứ giác nhỏ ở dưới bên trái và hai hình tứ giác ghép từ hai phần.' },
      { id: 'b72-p3', type: 'fill', prompt: 'Tính độ dài đường gấp khúc ABCD (SGK trang 129).', figure: PATH_ABCD, check: { kind: 'pathLength' }, tokens: ['Đường gấp khúc ABCD dài', BLANK, 'cm'], answer: '41', explain: '18 + 9 + 14 = 41 (cm).' },
      { id: 'b72-p4', type: 'mcq', prompt: 'Hình nào là khối trụ? (SGK trang 127)', figure: SOLIDS5, check: { kind: 'solidLabel', shape: 'cylinder' }, options: ['A', 'B', 'D'], answer: 'B' },
      { id: 'b72-p5', type: 'mcq', prompt: 'Hình nào là khối cầu? (SGK trang 127)', figure: SOLIDS5, check: { kind: 'solidLabel', shape: 'sphere' }, options: ['C', 'D', 'E'], answer: 'E' },
      {
        id: 'b72-p6', type: 'mcq', prompt: 'Ba điểm nào thẳng hàng? (SGK trang 128)',
        figure: { ...LINE3, collinear: [['A', 'G', 'C']], notCollinear: [['A', 'E', 'G'], ['E', 'G', 'H']] },
        options: ['A, G, C', 'A, E, G', 'E, G, H'], answer: 'A, G, C', explain: 'Đặt thước qua A và C: điểm G nằm trên mép thước.',
      },
      { id: 'b72-p7', type: 'operator', prompt: 'So sánh độ dài hai đường của ốc sên (SGK trang 129).', tokens: ['12 cm + 27 cm', BLANK, '9 cm + 27 cm'], options: SIGNS, answer: '>' },
      { id: 'b72-p8', type: 'fill', prompt: 'Tính độ dài đường gấp khúc MAN (SGK trang 129).', figure: { type: 'geo', w: 320, h: 150, points: { M: [30, 85, 'l'], A: [100, 25, 't'], N: [290, 90, 'r'] }, segments: [['M', 'A', '12 cm'], ['A', 'N', '27 cm']] }, check: { kind: 'pathLength' }, tokens: ['Đường MAN dài', BLANK, 'cm'], answer: '39' },
    ],
    application: [
      {
        id: 'b72-a1', type: 'word', prompt: 'Cây cầu là đường gấp khúc ABCD dài 160 m. Đoạn cầu là đường gấp khúc BCD dài 110 m. Hỏi đoạn cầu AB dài bao nhiêu mét? (SGK trang 130)',
        answer: '50', unit: 'm', explain: 'Đoạn cầu AB dài là: 160 − 110 = 50 (m).',
      },
      {
        id: 'b72-a2', type: 'word', assumed: true, prompt: 'Đường gấp khúc ABC dài 35 cm, trong đó đoạn AB dài 20 cm. Hỏi đoạn BC dài bao nhiêu xăng-ti-mét?',
        answer: '15', unit: 'cm', explain: 'Đoạn BC dài là: 35 − 20 = 15 (cm).',
      },
    ],
    textbook: {
      pages: [127, 128, 129, 130],
      focus: [
        { page: 127, label: 'Đoạn thẳng; đường cong; hình tứ giác; khối trụ, khối cầu' },
        { page: 128, label: 'Vẽ hình theo mẫu; ba điểm thẳng hàng; trồng cây thành hàng' },
        { page: 129, label: 'Đo đoạn thẳng; đường gấp khúc; ốc sên' },
        { page: 130, label: 'Hai con kiến trên lưới ô vuông; cây cầu' },
      ],
    },
  },

  /* ================================================================ */
  'bai-73': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 131, 132, 133.',
    objectives: [
      'Tính với các số đo khối lượng (kg), dung tích (l), độ dài (cm, dm, m, km).',
      'Đọc cân đĩa; chọn số đo phù hợp với đồ vật.',
      'Xem đồng hồ, xem lịch; so sánh thời gian.',
      'Giải bài toán liên quan đến đo lường.',
    ],
    warmUp: {
      text: 'Khởi động: cộng hai số đo khối lượng (SGK trang 131).',
      question: { id: 'b73-w1', type: 'fill', prompt: 'Tính.', tokens: ['35 kg + 28 kg', '=', BLANK, 'kg'], answer: '63' },
    },
    discovery: [
      {
        title: 'Tính với số đo',
        text: ['Cộng, trừ, nhân, chia số đo: tính như với các số rồi viết đơn vị ở kết quả (SGK trang 131).', 'Ví dụ: 2 kg × 10 = 20 kg; 30 l : 5 = 6 l; 20 dm : 5 = 4 dm.'],
        figure: { type: 'table', head: ['Phép tính', 'Kết quả'], rows: [['35 kg + 28 kg', '63 kg'], ['85 l − 27 l', '58 l'], ['5 cm × 4', '20 cm'], ['15 kg : 5', '3 kg']] },
        sgkPage: 131,
      },
      {
        title: 'Cân đĩa thăng bằng',
        text: ['Một đĩa cân có con mèo, đĩa kia có quả cân 1 kg và quả cân 3 kg; cân thăng bằng (SGK trang 131).', 'Con mèo nặng bằng tổng các quả cân: 1 kg + 3 kg = 4 kg.'],
        figure: CAT,
        sgkPage: 131,
      },
      {
        title: 'Chọn can nước',
        text: ['Có các can đựng đầy nước: 10 l, 2 l, 3 l, 5 l (SGK trang 131).', 'Muốn được 12 l bằng hai can: 10 l + 2 l = 12 l.'],
        figure: { type: 'table', head: ['Can', 'Số lít'], rows: [['Can xanh', '10 l'], ['Can xanh lá', '2 l'], ['Can vàng', '3 l'], ['Can cam', '5 l']] },
        sgkPage: 131,
      },
      {
        title: 'Chọn số đo phù hợp',
        text: ['Cột cờ trường em cao khoảng 5 m (SGK trang 132).', 'Chiếc gọt bút chì dài khoảng 5 cm.'],
        figure: { type: 'table', head: ['Đồ vật', 'Độ dài'], rows: [['Cột cờ (cao)', '5 m'], ['Chiếc gọt bút chì', '5 cm']] },
        sgkPage: 132,
      },
      {
        title: 'Xem đồng hồ, xem lịch',
        text: ['Đồng hồ C chỉ 4 giờ 15 phút; buổi chiều, 4 giờ 15 phút còn gọi là 16 giờ 15 phút (SGK trang 133).', 'Hôm nay là thứ Tư ngày 15 tháng 3 thì thứ Tư tuần sau là ngày 15 + 7 = 22 tháng 3.'],
        figure: { type: 'clocks', items: [{ h: 4, m: 15, label: 'C' }, { h: 16, m: 15, digital: true, label: 'E' }] },
        sgkPage: 133,
      },
    ],
    theory: [
      'Ki-lô-gam viết tắt là kg. Lít viết tắt là l (đã học ở Chủ đề 4).',
      'Khi cân thăng bằng, vật nặng bằng tổng các quả cân ở đĩa bên kia (đã học ở Chủ đề 4).',
      'Đề-xi-mét viết tắt là dm; mét viết tắt là m; ki-lô-mét viết tắt là km. 1 dm = 10 cm; 1 m = 100 cm; 1 km = 1 000 m (SGK trang 65, 69).',
      'Các buổi trong ngày: từ 13 giờ đến 18 giờ là buổi chiều, từ 19 giờ đến 21 giờ là buổi tối (bảng SGK Tập một, trang 112).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 131', text: 'Nếu cùng đĩa với vật còn có quả cân thì khối lượng của vật bằng tổng quả cân đĩa bên kia trừ đi quả cân cùng đĩa với vật.' },
    ],
    examples: [
      {
        title: 'Quả dưa nặng bao nhiêu?',
        problem: 'Quả dưa và quả cân 1 kg đặt ở một đĩa, đĩa kia có quả cân 3 kg; cân thăng bằng. Quả dưa cân nặng mấy ki-lô-gam? (SGK trang 131)',
        figure: MELON,
        steps: ['Quả dưa và quả cân 1 kg nặng bằng quả cân 3 kg.', 'Quả dưa nặng: 3 kg − 1 kg = 2 kg.'],
        answer: 'Quả dưa cân nặng 2 kg.',
      },
      {
        title: 'Ba can được 10 l',
        problem: 'Bạn Việt muốn lấy ba can để được 10 l nước thì lấy ba can nào? Các can: 10 l, 2 l, 3 l, 5 l (SGK trang 131).',
        steps: ['Nếu lấy can 10 l thì thêm hai can nữa sẽ quá 10 l, nên không lấy can 10 l.', 'Ba can còn lại: 2 l + 3 l + 5 l = 10 l.'],
        answer: 'Lấy ba can 2 l, 3 l và 5 l.',
      },
      {
        title: 'Cân voi',
        problem: 'Một chú voi con được cân theo cách xếp đá lên thuyền. Lần thứ nhất cân được 800 kg đá, lần thứ hai được 200 kg đá. Chú voi con cân nặng bao nhiêu ki-lô-gam? (SGK trang 132)',
        steps: ['Số đá cân nặng bao nhiêu thì con voi cân nặng bấy nhiêu.', '800 kg + 200 kg = 1 000 kg.'],
        answer: 'Chú voi con cân nặng 1 000 kg.',
      },
      {
        title: 'Ai đến lớp đúng giờ?',
        problem: 'Giờ vào học là 7 giờ 15 phút. Sóc đến lớp lúc 7 giờ, rùa đến lúc 7 giờ 15 phút, thỏ đến lúc 7 giờ 30 phút (SGK trang 133). Bạn nào đến sớm, bạn nào đúng giờ, bạn nào muộn?',
        steps: ['7 giờ sớm hơn 7 giờ 15 phút: sóc đến sớm.', 'Rùa đến lúc 7 giờ 15 phút: đúng giờ.', '7 giờ 30 phút muộn hơn 7 giờ 15 phút: thỏ đến muộn.'],
        answer: 'Sóc đến sớm, rùa đến đúng giờ, thỏ đến muộn.',
      },
    ],
    practice: [
      { id: 'b73-p1', type: 'fill', prompt: 'Tính (SGK trang 131).', tokens: ['72 kg − 15 kg', '=', BLANK, 'kg'], answer: '57' },
      { id: 'b73-p2', type: 'fill', prompt: 'Tính (SGK trang 131).', tokens: ['30 l : 5', '=', BLANK, 'l'], answer: '6' },
      { id: 'b73-p3', type: 'fill', prompt: 'Con mèo cân nặng mấy ki-lô-gam? (SGK trang 131)', figure: CAT, check: { kind: 'balanceWeight' }, tokens: ['Con mèo nặng', BLANK, 'kg'], answer: '4' },
      {
        id: 'b73-p4', type: 'mcq', prompt: 'Chọn số đo phù hợp: Đường từ nhà em đến trường dài khoảng … (SGK trang 132)',
        check: { kind: 'plausibleLength', object: 'đường từ nhà em đến trường' }, options: ['5 cm', '5 dm', '5 m', '5 km'], answer: '5 km',
      },
      {
        id: 'b73-p5', type: 'mcq', prompt: 'Chọn số đo phù hợp: Một cạnh bàn học lớp em dài khoảng … (SGK trang 132)',
        check: { kind: 'plausibleLength', object: 'cạnh bàn học' }, options: ['5 cm', '5 dm', '5 m', '5 km'], answer: '5 dm',
      },
      {
        id: 'b73-p6', type: 'mcq', prompt: 'Có các can đựng đầy nước: 10 l, 2 l, 3 l, 5 l. Bạn Mai muốn lấy hai can để được 12 l nước thì lấy hai can nào? (SGK trang 131)',
        check: { kind: 'pickSum', values: [10, 2, 3, 5], k: 2, target: 12 }, options: ['Can 10 l và can 2 l', 'Can 5 l và can 3 l', 'Can 10 l và can 3 l'], answer: 'Can 10 l và can 2 l',
      },
      {
        id: 'b73-p7', type: 'match', prompt: 'Vào buổi chiều hoặc buổi tối, nối mỗi đồng hồ kim với đồng hồ điện tử chỉ cùng giờ (SGK trang 133).', figure: CLOCKS4, check: { kind: 'clockMatch' },
        items: [{ left: 'A', right: '13:30' }, { left: 'B', right: '20:00' }, { left: 'C', right: '16:15' }, { left: 'D', right: '21:00' }],
        rightOptions: ['16:15', '13:30', '21:00', '20:00'],
      },
      {
        id: 'b73-p8', type: 'mcq', prompt: 'Giờ vào học là 7 giờ 15 phút. Sóc đến lớp lúc 7 giờ, rùa đến lúc 7 giờ 15 phút, thỏ đến lúc 7 giờ 30 phút. Bạn nào đến lớp muộn sau giờ vào học? (SGK trang 133)',
        check: { kind: 'maxOf', values: { Thỏ: '7 giờ 30 phút', Rùa: '7 giờ 15 phút', Sóc: '7 giờ' } }, options: ['Thỏ', 'Rùa', 'Sóc'], answer: 'Thỏ',
      },
    ],
    application: [
      {
        id: 'b73-a1', type: 'word', prompt: 'Hôm nay là thứ Tư ngày 15 tháng 3. Hỏi thứ Tư tuần sau, sinh nhật bạn Núi là ngày nào? (SGK trang 133)',
        answer: '22', unit: 'tháng 3', explain: 'Một tuần có 7 ngày. Thứ Tư tuần sau là ngày: 15 + 7 = 22.',
      },
      {
        id: 'b73-a2', type: 'word', assumed: true, prompt: 'Một con lợn cân nặng 85 kg, một con chó cân nặng 15 kg. Hỏi con lợn nặng hơn con chó bao nhiêu ki-lô-gam?',
        answer: '70', unit: 'kg', explain: 'Con lợn nặng hơn con chó: 85 − 15 = 70 (kg).',
      },
    ],
    textbook: {
      pages: [131, 132, 133],
      focus: [
        { page: 131, label: 'Tính với số đo; cân đĩa; chọn can nước' },
        { page: 132, label: 'Cân voi; chọn số đo phù hợp' },
        { page: 133, label: 'Tính; đồng hồ, lịch; đến lớp đúng giờ' },
      ],
    },
  },

  /* ================================================================ */
  'bai-74': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 134, 135.',
    objectives: [
      'Thu thập, phân loại, kiểm đếm các hình theo hình dạng và theo màu.',
      'Đọc biểu đồ tranh có hình biểu thị 10 đơn vị và 1 đơn vị.',
      'Dùng các từ chắc chắn, có thể, không thể khi lấy cùng lúc hai quả bóng.',
    ],
    warmUp: {
      text: 'Quan sát các hình Rô-bốt trang trí trên cây (SGK trang 134).',
      question: { id: 'b74-w1', type: 'fill', prompt: 'Có mấy hình tam giác?', figure: TREE, check: { kind: 'shapeCount', icon: 'triangle' }, tokens: ['Có', BLANK, 'hình tam giác'], answer: '6' },
    },
    discovery: [
      {
        title: 'Thu thập: các hình trên cây',
        text: ['Rô-bốt cắt giấy màu được các hình vuông, hình tròn, hình tam giác rồi trang trí lên cây (SGK trang 134).', 'Các hình còn lẫn lộn; muốn kiểm đếm, ta phân loại theo hình dạng hoặc theo màu.'],
        figure: TREE,
        sgkPage: 134,
      },
      {
        title: 'Kiểm đếm theo hình dạng',
        text: ['Hình vuông: 3 + 3 + 2 = 8 (hình); hình tròn: 8 + 3 = 11 (hình); hình tam giác: 6 hình.'],
        figure: { ...TREE, claims: { shapeCounts: { square: 8, circle: 11, triangle: 6 } } },
        sgkPage: 134,
      },
      {
        title: 'Kiểm đếm theo màu',
        text: ['Màu đỏ: 3 hình vuông và 6 hình tam giác, tất cả 3 + 6 = 9 (hình).', 'Màu vàng: 3 + 3 = 6 (hình); màu xanh: 2 + 8 = 10 (hình).'],
        figure: { ...TREE, claims: { colorCounts: { red: 9, yellow: 6, blue: 10 } } },
        sgkPage: 134,
      },
      {
        title: 'Biểu đồ: mỗi túi 10 quả',
        text: ['Ghi chú (SGK trang 135): mỗi túi là 10 quả, mỗi chấm là 1 quả.', 'Cam có 3 túi và 6 chấm: 30 + 6 = 36 (quả).'],
        figure: FRUIT,
        sgkPage: 135,
      },
      {
        title: 'Lấy 2 quả bóng trong hộp',
        text: ['Nam cho 2 quả bóng xanh và 1 quả bóng đỏ vào hộp; không nhìn vào hộp, Rô-bốt lấy ra 2 quả bóng (SGK trang 135).', 'Các cách lấy: 2 quả xanh; hoặc 1 quả xanh và 1 quả đỏ.'],
        figure: BOX74,
        sgkPage: 135,
      },
    ],
    theory: [
      'Đây là biểu đồ tranh (SGK trang 102).',
      'Mai chắc chắn lấy được bóng xanh. Việt có thể lấy được bóng xanh. Nam không thể lấy được bóng xanh (SGK trang 106).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 134', text: 'Cùng một nhóm hình có thể kiểm đếm theo nhiều cách: theo hình dạng, theo màu, hoặc theo cả hình dạng và màu.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 135', text: 'Khi lấy cùng lúc nhiều quả bóng, hãy liệt kê mọi cách lấy rồi xem sự việc luôn xảy ra, có lúc xảy ra hay không bao giờ xảy ra.' },
    ],
    examples: [
      {
        title: 'Kiểm đếm theo hình dạng',
        problem: 'Có bao nhiêu hình vuông, hình tròn, hình tam giác? (SGK trang 134)',
        figure: TREE,
        steps: ['Hình vuông: 3 màu đỏ, 3 màu vàng, 2 màu xanh: 3 + 3 + 2 = 8.', 'Hình tròn: 8 màu xanh, 3 màu vàng: 8 + 3 = 11. Hình tam giác: 6.'],
        answer: '8 hình vuông, 11 hình tròn, 6 hình tam giác.',
      },
      {
        title: 'Loại quả nào nhiều nhất?',
        problem: 'Quan sát biểu đồ (SGK trang 135). Loại quả nào có nhiều nhất?',
        figure: FRUIT,
        steps: ['Cam: 30 + 6 = 36 (quả); táo: 5 túi là 50 quả; xoài: 40 + 2 = 42 (quả).', 'So sánh: 50 > 42 > 36.'],
        answer: 'Táo có nhiều nhất.',
      },
      {
        title: 'Cửa hàng có tất cả bao nhiêu quả?',
        problem: 'Theo biểu đồ, cửa hàng có tất cả bao nhiêu quả cam, táo và xoài?',
        figure: FRUIT,
        steps: ['Cam 36 quả, táo 50 quả, xoài 42 quả.', '36 + 50 + 42 = 128 (quả).'],
        answer: 'Có tất cả 128 quả.',
      },
      {
        title: 'Có ít nhất 1 bóng xanh?',
        problem: 'Rô-bốt lấy ra 2 quả bóng. Khả năng "trong 2 quả lấy ra, có ít nhất 1 bóng xanh" là gì? (SGK trang 135)',
        figure: BOX74,
        steps: ['Mọi cách lấy 2 quả: xanh và xanh; xanh và đỏ (với mỗi quả xanh).', 'Cách nào cũng có ít nhất 1 quả xanh.'],
        answer: 'Chắc chắn.',
      },
    ],
    practice: [
      { id: 'b74-p1', type: 'fill', prompt: 'Có mấy hình vuông? (SGK trang 134)', figure: TREE, check: { kind: 'shapeCount', icon: 'square' }, tokens: ['Có', BLANK, 'hình vuông'], answer: '8' },
      { id: 'b74-p2', type: 'fill', prompt: 'Có mấy hình màu đỏ? (SGK trang 134)', figure: TREE, check: { kind: 'shapeCount', color: 'red' }, tokens: ['Có', BLANK, 'hình màu đỏ'], answer: '9' },
      { id: 'b74-p3', type: 'fill', prompt: 'Có mấy hình vuông màu đỏ? (SGK trang 134)', figure: TREE, check: { kind: 'shapeCount', icon: 'square', color: 'red' }, tokens: ['Có', BLANK, 'hình'], answer: '3' },
      { id: 'b74-p4', type: 'fill', prompt: 'Có mấy hình tam giác màu xanh? (SGK trang 134)', figure: TREE, check: { kind: 'shapeCount', icon: 'triangle', color: 'blue' }, tokens: ['Có', BLANK, 'hình'], answer: '0', explain: 'Hình tam giác nào cũng màu đỏ, không có hình tam giác màu xanh.' },
      { id: 'b74-p5', type: 'fill', prompt: 'Cửa hàng có bao nhiêu quả xoài? (SGK trang 135)', figure: FRUIT, check: { kind: 'pictoCount', label: 'Xoài' }, tokens: ['Có', BLANK, 'quả xoài'], answer: '42' },
      { id: 'b74-p6', type: 'mcq', prompt: 'Loại quả nào có ít nhất? (SGK trang 135)', figure: FRUIT, check: { kind: 'pictoMin' }, options: ['Cam', 'Táo', 'Xoài'], answer: 'Cam' },
      {
        id: 'b74-p7', type: 'mcq', prompt: 'Rô-bốt lấy ra 2 quả bóng. Khả năng "cả 2 quả lấy ra đều là bóng xanh" là: (SGK trang 135)', figure: BOX74,
        check: { kind: 'chance', box: 'Hộp', draw: 2, event: { all: 'xanh' } }, options: CH, answer: 'Có thể',
      },
      {
        id: 'b74-p8', type: 'mcq', prompt: 'Rô-bốt lấy ra 2 quả bóng. Khả năng "cả 2 quả lấy ra đều là bóng đỏ" là: (SGK trang 135)', figure: BOX74,
        check: { kind: 'chance', box: 'Hộp', draw: 2, event: { all: 'đỏ' } }, options: CH, answer: 'Không thể', explain: 'Trong hộp chỉ có 1 quả bóng đỏ.',
      },
    ],
    application: [
      {
        id: 'b74-a1', type: 'word', prompt: 'Theo biểu đồ (SGK trang 135), số quả táo nhiều hơn số quả xoài bao nhiêu quả?', figure: FRUIT,
        check: { kind: 'pictoDiff', a: 'Táo', b: 'Xoài' }, answer: '8', unit: 'quả', explain: 'Táo 50 quả, xoài 42 quả. Nhiều hơn: 50 − 42 = 8 (quả).',
      },
      {
        id: 'b74-a2', type: 'word', prompt: 'Theo hình trên cây (SGK trang 134), số hình tròn nhiều hơn số hình vuông bao nhiêu hình?', figure: TREE,
        check: { kind: 'shapeCount', icon: 'circle', minus: { icon: 'square' } }, answer: '3', unit: 'hình', explain: 'Hình tròn: 8 + 3 = 11; hình vuông: 3 + 3 + 2 = 8. Nhiều hơn: 11 − 8 = 3.',
      },
    ],
    textbook: {
      pages: [134, 135],
      focus: [
        { page: 134, label: 'Kiểm đếm các hình trên cây theo hình dạng, màu' },
        { page: 135, label: 'Biểu đồ quả cam, táo, xoài; lấy 2 quả bóng trong hộp' },
      ],
    },
  },

  /* ================================================================ */
  'bai-75': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 136, 137, 138.',
    objectives: [
      'Ôn tập đọc, viết, cấu tạo, so sánh các số trong phạm vi 1 000.',
      'Ôn tập cộng, trừ, nhân, chia; đọc bảng số liệu.',
      'Ôn tập hình học (hình tứ giác, đường gấp khúc) và dãy hình có quy luật.',
      'Giải bài toán có lời văn.',
    ],
    warmUp: {
      text: 'Khởi động: viết số theo cách đọc (SGK trang 136).',
      question: { id: 'b75-w1', type: 'fill', prompt: 'Viết số: bảy trăm linh bảy.', check: { kind: 'fromWords', words: 'bảy trăm linh bảy' }, tokens: ['Số', BLANK], answer: '707' },
    },
    discovery: [
      {
        title: 'Viết số theo cách đọc',
        text: ['Viết số theo cách đọc (SGK trang 136).', 'Đọc chữ số hàng trăm, hàng chục, hàng đơn vị rồi viết từng chữ số; hàng nào không có thì viết 0.'],
        figure: { type: 'table', head: ['Viết số', 'Đọc số'], rows: [['525', 'năm trăm hai mươi lăm'], ['444', 'bốn trăm bốn mươi tư'], ['707', 'bảy trăm linh bảy'], ['1 000', 'một nghìn']] },
        sgkPage: 136,
      },
      {
        title: 'Số gồm trăm, chục, đơn vị',
        text: ['357 gồm 3 trăm, 5 chục và 7 đơn vị (SGK trang 136).', 'Số gồm 8 trăm và 8 chục (0 đơn vị) là 880.'],
        figure: B(357),
        sgkPage: 136,
      },
      {
        title: 'Bảng số học sinh',
        text: ['Bảng cho biết số học sinh các khối lớp của trường Thắng Lợi (SGK trang 136).', 'Đọc bảng để so sánh, sắp xếp số học sinh các khối lớp.'],
        figure: GRADES,
        sgkPage: 136,
      },
      {
        title: 'Tìm tích',
        text: ['Tìm tích của hai thừa số (SGK trang 137): 2 × 5 = 10; 5 × 9 = 45; 5 × 10 = 50.'],
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['2', '5', '10'], ['5', '9', '45'], ['5', '10', '50']] },
        sgkPage: 137,
      },
      {
        title: 'Dãy hình có quy luật',
        text: ['Các quả bóng xếp theo thứ tự: đỏ, vàng, xanh rồi lặp lại (SGK trang 138).', 'Nhóm ba quả đỏ – vàng – xanh lặp lại nhiều lần.'],
        figure: BALLS,
        sgkPage: 138,
      },
    ],
    theory: [
      'Số 345 gồm 3 trăm, 4 chục và 5 đơn vị. Ta viết: 345 = 300 + 40 + 5 (SGK Tập hai, trang 55).',
      'Độ dài đường gấp khúc là tổng độ dài các đoạn thẳng của nó (đã học ở Chủ đề 7).',
      'Trong phép chia 10 : 2 = 5: 10 là số bị chia, 2 là số chia, 5 là thương (SGK Tập hai, Bài 42).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 138', text: '"Ít hơn" thì làm phép trừ: khu vườn B có ít hơn khu vườn A 108 cây nên khu vườn B có 345 − 108 = 237 (cây).' },
    ],
    examples: [
      {
        title: 'Hai con bò nặng bao nhiêu?',
        problem: 'Con bò A nặng 405 kg, con bò C nặng 389 kg. Hai con bò A và C cân nặng tất cả bao nhiêu ki-lô-gam? (SGK trang 137)',
        steps: ['Hỏi "tất cả" nên làm phép cộng.', '405 kg + 389 kg = 794 kg.'],
        answer: 'Con bò A và con bò C nặng tất cả 794 kg.',
      },
      {
        title: 'Nặng hơn bao nhiêu?',
        problem: 'Con bò B nặng 392 kg, con bò D nặng 358 kg. Con bò B nặng hơn con bò D bao nhiêu ki-lô-gam? (SGK trang 137)',
        steps: ['Hỏi "nặng hơn bao nhiêu" nên làm phép trừ.', '392 kg − 358 kg = 34 kg.'],
        answer: 'Con bò B nặng hơn con bò D 34 kg.',
      },
      {
        title: 'Thỏ và rùa',
        problem: 'Thỏ và rùa cùng xuất phát đi trên đường gấp khúc ABCD, từ A đến D. Khi thỏ đến D thì rùa mới đến C. Tính độ dài đường đi của rùa (A đến C) và của thỏ (A đến D). (SGK trang 138)',
        figure: RACE,
        steps: ['Rùa đi từ A đến C: 9 + 5 = 14 (m).', 'Thỏ đi từ A đến D: 9 + 5 + 38 = 52 (m).'],
        answer: 'Rùa đi 14 m, thỏ đi 52 m.',
      },
      {
        title: 'Tính lần lượt',
        problem: 'Tính: 350 + 42 − 105 (SGK trang 137).',
        steps: ['Tính từ trái sang phải: 350 + 42 = 392.', '392 − 105 = 287.'],
        answer: '350 + 42 − 105 = 287.',
      },
    ],
    practice: [
      { id: 'b75-p1', type: 'fill', prompt: 'Viết số, biết số đó gồm 1 trăm, 0 chục và 8 đơn vị (SGK trang 136).', check: { kind: 'compose', h: 1, t: 0, o: 8 }, tokens: ['Số', BLANK], answer: '108' },
      { id: 'b75-p2', type: 'fill', prompt: 'Viết số, biết số đó gồm 6 trăm, 6 chục và 6 đơn vị (SGK trang 136).', check: { kind: 'compose', h: 6, t: 6, o: 6 }, tokens: ['Số', BLANK], answer: '666' },
      {
        id: 'b75-p3', type: 'match', prompt: 'Mỗi số được viết thành tổng nào? (SGK trang 136)',
        items: [{ left: '440', right: '400 + 40' }, { left: '251', right: '200 + 50 + 1' }, { left: '307', right: '300 + 7' }, { left: '824', right: '800 + 20 + 4' }],
        rightOptions: ['300 + 7', '800 + 20 + 4', '400 + 40', '200 + 50 + 1'],
      },
      { id: 'b75-p4', type: 'order', prompt: 'Viết số học sinh các khối lớp Hai, Ba, Bốn và Năm theo thứ tự từ bé đến lớn (SGK trang 136).', numbers: ['340', '316', '295', '306'], direction: 'asc', answer: ['295', '306', '316', '340'] },
      { id: 'b75-p5', type: 'mcq', prompt: 'Trong các khối lớp Một, Hai, Ba và Bốn, khối lớp nào có nhiều học sinh nhất? (SGK trang 136)', figure: GRADES4, check: { kind: 'pictoMax' }, options: ['Một', 'Hai', 'Ba', 'Bốn'], answer: 'Hai' },
      {
        id: 'b75-p6', type: 'fill', prompt: 'Số? Tìm thương ở dòng thứ hai (SGK trang 137).',
        figure: { type: 'table', head: ['Số bị chia', 'Số chia', 'Thương'], rows: [['10', '2', '5'], ['30', '5', '?'], ['50', '5', '?']] },
        check: { kind: 'tableRow', row: 1 }, tokens: ['Thương là', BLANK], answer: '6',
      },
      { id: 'b75-p7', type: 'fill', prompt: 'Có mấy hình tứ giác trong hình? (SGK trang 138)', figure: TRAPEZOID, check: { kind: 'countQuads' }, tokens: ['Có', BLANK, 'hình tứ giác'], answer: '3', explain: 'Hình lớn và hai hình tứ giác ghép từ hai hình tam giác cạnh nhau.' },
      {
        id: 'b75-p8', type: 'mcq', prompt: 'Hình thích hợp đặt vào dấu "?" là: (SGK trang 138)', figure: BALLS,
        check: { kind: 'colorPattern', names: { red: 'Quả bóng đỏ', yellow: 'Quả bóng vàng', blue: 'Quả bóng xanh' } },
        options: ['Quả bóng đỏ', 'Quả bóng vàng', 'Quả bóng xanh'], answer: 'Quả bóng vàng',
      },
    ],
    application: [
      {
        id: 'b75-a1', type: 'word', prompt: 'Khu vườn A có 345 cây vải. Khu vườn B có ít hơn khu vườn A là 108 cây vải. Hỏi khu vườn B có bao nhiêu cây vải? (SGK trang 138)',
        answer: '237', unit: 'cây', explain: 'Khu vườn B có: 345 − 108 = 237 (cây vải).',
      },
      {
        id: 'b75-a2', type: 'word', prompt: 'Bà Năm ra cửa hàng mua 5 chai nước mắm, mỗi chai 2 l. Hỏi bà Năm đã mua bao nhiêu lít nước mắm? (SGK trang 137)',
        check: { kind: 'mulWord', each: 2, groups: 5 }, answer: '10', unit: 'l', explain: 'Bà Năm đã mua: 2 × 5 = 10 (l).',
      },
    ],
    textbook: {
      pages: [136, 137, 138],
      focus: [
        { page: 136, label: 'Viết số; số được viết thành tổng; số học sinh trường Thắng Lợi' },
        { page: 137, label: 'Bảng tích, thương; nước mắm; đặt tính; cân nặng con bò' },
        { page: 138, label: 'Hình tứ giác; dãy hình có quy luật; thỏ và rùa; khu vườn vải' },
      ],
    },
  },
};
