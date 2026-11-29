/**
 * CHỦ ĐỀ 7 – ÔN TẬP HỌC KÌ 1 (Bài 33 – Bài 36)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 124 – 137
 * (= trang PDF 125 – 138). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Đây là các bài ôn tập: SGK chỉ có phần "Luyện tập", KHÔNG phát biểu kiến thức mới.
 * Mục "Ghi nhớ" nhắc lại các câu SGK đã phát biểu ở bài trước (dạng chuỗi) và các
 * nhận xét rút ra từ bài tập (dạng { title: 'Nhận xét …', text }).
 *
 * Điểm suy ra từ hình (cần giáo viên xác nhận):
 *   – Tr.128 bài 4 (tháp gạch): quy luật "mỗi viên = tổng hai viên ngay bên dưới" suy ra từ
 *     các số SGK cho sẵn (5 = 2 + 3, 6 = 3 + 3, 11 = 5 + 6, 24 = 11 + 13).
 *   – Tr.132 bài 1: bập bênh được hiểu như cân đĩa (bên thấp xuống nặng hơn).
 *   – Tr.132 bài 3b: kim cân đồng hồ đọc là số 5 (đọc từ hình phóng to).
 * Hoạt động vẽ/ghép trên giấy (tr.129 bài 2a đo đoạn thẳng trong sách, tr.130 bài 5 vẽ theo
 * mẫu, tr.131 bài 4 ghép hình) không chuyển thành câu tương tác; có liên kết tới trang SGK.
 * Sơ đồ mũi tên dùng hình `chain`; số đếm hình (đoạn thẳng, tam giác, tứ giác) khai báo
 * trong `counts`/`check` để bộ kiểm tra tự tính lại từ toạ độ.
 */
import { BLANK } from '../sample/exerciseTypes.js';

/**
 * Dãy hình xếp theo quy luật tròn – vuông – tam giác (vẽ bằng hình `geo` để co giãn đều trên điện thoại).
 * Ô ở vị trí `gap` để trống, viền nét đứt.
 */
function shapePattern(count, gap) {
  const ring = (cx, cy, r) => Array.from({ length: 18 }, (_, i) => [Math.round(cx + r * Math.cos((i * Math.PI) / 9)), Math.round(cy + r * Math.sin((i * Math.PI) / 9))]);
  const polygons = [], points = {}, dashed = [];
  for (let i = 0; i < count; i++) {
    const cx = 30 + i * 50, cy = 35;
    if (i === gap) {
      Object.assign(points, { P1: [cx - 19, cy - 19, 'hide'], P2: [cx + 19, cy - 19, 'hide'], P3: [cx + 19, cy + 19, 'hide'], P4: [cx - 19, cy + 19, 'hide'] });
      dashed.push(['P1', 'P2'], ['P2', 'P3'], ['P3', 'P4'], ['P4', 'P1']);
      continue;
    }
    const kind = i % 3;
    if (kind === 0) polygons.push({ pts: ring(cx, cy, 18), fill: 'orange' });
    if (kind === 1) polygons.push({ pts: [[cx - 17, cy - 17], [cx + 17, cy - 17], [cx + 17, cy + 17], [cx - 17, cy + 17]], fill: 'green' });
    if (kind === 2) polygons.push({ pts: [[cx, cy - 19], [cx + 20, cy + 16], [cx - 20, cy + 16]], fill: 'blue' });
  }
  return { type: 'geo', w: 30 + count * 50 - 10, h: 70, polygons, points, dashed, caption: 'Ô viền nét đứt là chỗ cần đặt hình' };
}

export const TOPIC_07_LESSONS = {
  /* ================================================================ */
  'bai-33': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 124, 125, 126, 127, 128.',
    objectives: [
      'Củng cố tính nhẩm cộng, trừ (qua 10) trong phạm vi 20.',
      'Củng cố đặt tính rồi tính cộng, trừ (có nhớ) trong phạm vi 100.',
      'Tính theo sơ đồ mũi tên; tính tổng các số hạng bằng nhau.',
      'Giải bài toán về nhiều hơn, ít hơn.',
    ],
    warmUp: {
      text: 'Khởi động bằng một phép tính nhẩm nhé!',
      question: { id: 'b33-w1', type: 'mcq', prompt: 'Tính nhẩm: 8 + 5 = ?', options: ['12', '13', '14'], answer: '13', explain: 'Tách 5 = 2 + 3: 8 + 2 = 10, 10 + 3 = 13.' },
    },
    discovery: [
      {
        title: 'Mỗi số là kết quả của những phép tính nào?',
        text: [
          'Tính từng phép tính rồi xếp vào số là kết quả.',
          'Số 5: 12 − 7 = 5, 14 − 9 = 5. Số 7: 12 − 5 = 7, 14 − 7 = 7.',
          'Số 11: 8 + 3 = 11, 9 + 2 = 11. Số 13: 8 + 5 = 13, 9 + 4 = 13.',
        ],
        figure: { type: 'table', head: ['Số', 'Phép tính'], rows: [['5', '12 − 7; 14 − 9'], ['7', '12 − 5; 14 − 7'], ['11', '8 + 3; 9 + 2'], ['13', '8 + 5; 9 + 4']] },
        sgkPage: 124,
      },
      {
        title: 'Tính theo sơ đồ mũi tên',
        text: [
          'Đi theo chiều mũi tên, tính lần lượt: 8 + 6 = 14, 14 − 5 = 9, 9 + 7 = 16, 16 − 7 = 9.',
          'Đường phía dưới: 8 + 5 = 13, 13 − 4 = 9. Cả hai đường đều đến số 9.',
        ],
        figure: { type: 'chain', start: 8, steps: [['+', 6], ['−', 5], ['+', 7], ['−', 7]] },
        sgkPage: 124,
      },
      {
        title: 'Đoàn tàu phép tính tròn chục',
        text: [
          'Mỗi toa tàu ghi một phép cộng hoặc phép trừ các số tròn chục. Tính kết quả từng toa (xem bảng).',
          'Toa có kết quả bé hơn 60: toa D (60 − 30 = 30) và toa E (70 − 20 = 50).',
          'Toa có kết quả lớn hơn 50 và bé hơn 100: toa A (80 − 20 = 60) và toa B (50 + 10 = 60).',
        ],
        figure: { type: 'table', head: ['Toa', 'Phép tính', 'Kết quả'], rows: [['A', '80 − 20', '60'], ['B', '50 + 10', '60'], ['C', '60 + 40', '100'], ['D', '60 − 30', '30'], ['E', '70 − 20', '50']] },
        sgkPage: 126,
      },
      {
        title: 'Tìm chỗ đỗ cho ô tô',
        text: [
          'Tính kết quả phép tính ghi trên mỗi ô tô: 28 + 15 = 43, 14 + 16 = 30, 34 + 16 = 50.',
          '72 − 45 = 27 (trừ có nhớ, xem hình đặt tính), 65 − 12 = 53.',
          'Ô tô đỗ vào chỗ ghi đúng kết quả của nó.',
        ],
        figure: { type: 'column', a: 72, b: 45, op: '−', result: 27, carry: true },
        sgkPage: 127,
      },
      {
        title: 'Tháp gạch',
        text: [
          'Quan sát các số SGK cho sẵn: 2 + 3 = 5, 3 + 3 = 6, 5 + 6 = 11. Mỗi viên gạch ghi tổng hai số ở hai viên ngay bên dưới.',
          'Hàng thứ hai: 3 + 4 = 7, 4 + 4 = 8. Hàng thứ ba: 6 + 7 = 13, 7 + 8 = 15.',
          'Hàng thứ tư: 11 + 13 = 24, 13 + 15 = 28. Viên trên cùng: 24 + 28 = 52.',
        ],
        figure: { type: 'math', lines: ['52', '24 · 28', '11 · 13 · 15', '5 · 6 · 7 · 8', '2 · 3 · 3 · 4 · 4'] },
        sgkPage: 128,
      },
    ],
    theory: [
      'Cộng qua 10: làm tròn 10 rồi cộng phần còn lại, hoặc dùng bảng cộng.',
      'Từ một phép cộng viết được hai phép trừ: 8 + 5 = 13 nên 13 − 8 = 5 và 13 − 5 = 8.',
      'Cộng có nhớ: cộng hàng đơn vị trước, được 10 hoặc hơn thì viết chữ số hàng đơn vị và nhớ 1; hàng chục cộng thêm 1 đã nhớ.',
      'Trừ có nhớ: hàng đơn vị không trừ được thì lấy thêm 1 chục rồi trừ, nhớ 1; hàng chục trừ đi 1 đã nhớ.',
      'Thêm, nhiều hơn → cộng. Bớt, ít hơn, hơn kém bao nhiêu → trừ.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 124, 128', text: 'Với sơ đồ mũi tên, ta tính lần lượt theo chiều mũi tên: kết quả của phép tính trước là số bắt đầu của phép tính sau.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm qua 10',
        problem: 'Tính nhẩm: 7 + 6 và 14 − 6.',
        figure: { type: 'tenFrame', mode: 'add', a: 7, b: 6 },
        steps: ['7 + 6: tách 6 thành 3 và 3; 7 + 3 = 10; 10 + 3 = 13.', '14 − 6: tách 14 thành 10 và 4; 10 − 6 = 4; 4 + 4 = 8.'],
        answer: '7 + 6 = 13; 14 − 6 = 8.',
      },
      {
        title: 'Đặt tính rồi tính',
        problem: 'Đặt tính rồi tính: 47 + 36 và 83 − 47.',
        figure: { type: 'column', a: 83, b: 47, op: '−', result: 36, carry: true },
        steps: [
          '47 + 36: 7 + 6 = 13, viết 3 nhớ 1; 4 cộng 3 bằng 7, thêm 1 bằng 8. Vậy 47 + 36 = 83.',
          '83 − 47: 3 không trừ được 7, lấy 13 trừ 7 bằng 6, viết 6 nhớ 1.',
          'Hàng chục: 8 trừ 1 bằng 7, rồi 7 trừ 4 bằng 3, viết 3. Vậy 83 − 47 = 36.',
        ],
        answer: '47 + 36 = 83; 83 − 47 = 36.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 15, steps: [['+', 9], ['−', 7], ['+', 30]], hide: [1, 2, 3], claims: [[1, 24], [2, 17], [3, 47]] },
        steps: ['15 + 9 = 24.', '24 − 7 = 17.', '17 + 30 = 47.'],
        answer: 'Các số cần điền lần lượt là 24, 17, 47.',
      },
      {
        title: 'Bài toán về ít hơn',
        problem: 'Tổ Một gom được 34 vỏ chai nhựa. Tổ Hai gom được ít hơn tổ Một 8 vỏ chai. Hỏi tổ Hai gom được bao nhiêu vỏ chai nhựa?',
        figure: { type: 'solution', lines: ['Số vỏ chai nhựa tổ Hai gom được là:', '34 − 8 = 26 (vỏ chai)'], answer: 'Đáp số: 26 vỏ chai.' },
        steps: ['“Ít hơn” nên làm phép trừ.', '34 − 8 = 26.'],
        answer: 'Tổ Hai gom được 26 vỏ chai nhựa.',
      },
    ],
    practice: [
      { id: 'b33-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['9 + 7', '=', BLANK], answer: '16' },
      { id: 'b33-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['15 − 8', '=', BLANK], answer: '7' },
      { id: 'b33-p3', type: 'mcq', prompt: 'Số 12 là kết quả của phép tính nào?', options: ['5 + 6', '8 + 4', '15 − 4'], answer: '8 + 4', explain: '5 + 6 = 11; 8 + 4 = 12; 15 − 4 = 11.' },
      { id: 'b33-p4', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['6 + 9', BLANK, '9 + 6'], options: ['>', '<', '='], answer: '=', explain: 'Đổi chỗ hai số hạng thì tổng không thay đổi.' },
      { id: 'b33-p5', type: 'column', prompt: 'Đặt tính rồi tính.', a: 56, b: 27, op: '+', answer: '83' },
      { id: 'b33-p6', type: 'column', prompt: 'Đặt tính rồi tính.', a: 70, b: 38, op: '−', answer: '32' },
      {
        id: 'b33-p7', type: 'fill', prompt: 'Tính theo sơ đồ. Số ở ô cuối cùng là bao nhiêu?',
        figure: { type: 'chain', start: 36, steps: [['−', 9], ['+', 25]], hide: [1, 2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Ô cuối cùng:', BLANK], answer: '52', explain: '36 − 9 = 27; 27 + 25 = 52.',
      },
      {
        id: 'b33-p8', type: 'match', prompt: 'Nối mỗi phép tính với kết quả.',
        items: [
          { left: '39 + 14', right: '53' }, { left: '61 − 25', right: '36' },
          { left: '45 + 45', right: '90' }, { left: '80 − 26', right: '54' },
        ],
        rightOptions: ['36', '90', '54', '53'],
      },
    ],
    application: [
      {
        id: 'b33-a1', type: 'word',
        prompt: 'Bể cá nhà Lan có 18 con cá vàng. Số cá bảy màu nhiều hơn số cá vàng 7 con. Hỏi bể có bao nhiêu con cá bảy màu?',
        answer: '25', unit: 'con', explain: 'Số cá bảy màu là: 18 + 7 = 25 (con).',
      },
      {
        id: 'b33-a2', type: 'word',
        prompt: 'Mỗi hộp có 15 cái bút chì màu. Hỏi 3 hộp như thế có tất cả bao nhiêu cái bút chì màu?',
        answer: '45', unit: 'cái', explain: '3 hộp có số bút chì màu là: 15 + 15 + 15 = 45 (cái).',
      },
    ],
    textbook: {
      pages: [124, 125, 126, 127, 128],
      focus: [
        { page: 124, label: 'Tính nhẩm trong phạm vi 20; mỗi số là kết quả của phép tính nào; sơ đồ mũi tên' },
        { page: 125, label: 'Bài toán nhiều hơn (học võ); sọt bưởi; điền dấu >, <, =' },
        { page: 126, label: 'Cân thăng bằng với túi gạo; bài toán ít hơn; đoàn tàu phép tính tròn chục' },
        { page: 127, label: 'Đặt tính rồi tính; tìm chỗ đỗ cho ô tô; đội đồng diễn' },
        { page: 128, label: 'Sơ đồ mũi tên; tổng các số hạng bằng nhau; bảng số; thanh gỗ; tháp gạch' },
      ],
    },
  },

  /* ================================================================ */
  'bai-34': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 129, 130, 131.',
    objectives: [
      'Củng cố nhận biết và đếm đoạn thẳng trong hình.',
      'Nhận biết hình tứ giác, hình tam giác; đếm hình trong hình ghép.',
      'Tìm ba điểm thẳng hàng.',
      'Đo, vẽ đoạn thẳng; tính độ dài đoạn thẳng và đường gấp khúc.',
    ],
    warmUp: {
      text: 'Nhớ lại bài “Điểm, đoạn thẳng” nhé!',
      question: { id: 'b34-w1', type: 'mcq', prompt: 'Nối hai điểm bằng thước, ta được:', options: ['một đoạn thẳng', 'một đường cong', 'một hình tứ giác'], answer: 'một đoạn thẳng' },
    },
    discovery: [
      {
        title: 'Đếm đoạn thẳng',
        text: ['Hình gồm 4 cạnh và 1 đoạn thẳng nối hai đỉnh đối nhau.', 'Có 5 đoạn thẳng: AB, BC, CD, DA và DB.'],
        figure: {
          type: 'geo', w: 270, h: 165,
          points: { A: [40, 20, 'tl'], B: [220, 45, 'tr'], C: [245, 140, 'br'], D: [20, 140, 'bl'] },
          segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['D', 'B']], counts: { segments: 5 },
        },
        sgkPage: 129,
      },
      {
        title: 'Tìm ba điểm thẳng hàng',
        text: ['M, R, N thẳng hàng; N, S, P thẳng hàng.', 'M, O, P thẳng hàng; N, O, Q thẳng hàng.'],
        figure: {
          type: 'geo', w: 340, h: 205,
          points: { M: [80, 20, 'tl'], R: [170, 20, 't'], N: [260, 20, 'tr'], O: [170, 80, 'b'], S: [290, 100, 'r'], Q: [20, 180, 'bl'], P: [320, 180, 'br'] },
          segments: [['M', 'N'], ['N', 'P'], ['P', 'Q'], ['Q', 'M'], ['M', 'P'], ['N', 'Q']],
          collinear: [['M', 'R', 'N'], ['N', 'S', 'P'], ['M', 'O', 'P'], ['N', 'O', 'Q']], notCollinear: [['R', 'O', 'S']],
        },
        sgkPage: 130,
      },
      {
        title: 'Tính độ dài đoạn thẳng BC',
        text: ['Điểm B nằm trên đoạn thẳng AC, nên đoạn AC gồm hai đoạn AB và BC.', 'AC dài 13 cm, AB dài 6 cm. BC dài: 13 − 6 = 7 (cm).'],
        figure: {
          type: 'geo', w: 330, h: 90, caption: 'Đoạn thẳng AC dài 13 cm',
          points: { A: [30, 55, 't'], B: [155, 55, 't'], C: [300, 55, 't'] },
          segments: [['A', 'B', '6 cm', -1], ['B', 'C']], collinear: [['A', 'B', 'C']],
        },
        sgkPage: 130,
      },
      {
        title: 'Đếm hình tam giác nhỏ',
        text: [
          'Bài 5 (SGK trang 131): các đoạn thẳng nối đỉnh A với cạnh BE chia hình lớn thành các hình tam giác nhỏ (tô màu).',
          'Có 3 hình tam giác nhỏ: ABC, ACD, ADE. Đếm các hình nhỏ trước, rồi mới đếm các hình ghép.',
        ],
        figure: {
          type: 'geo', w: 350, h: 175,
          polygons: [
            { pts: [[170, 30], [20, 150], [110, 150]], fill: 'blue' },
            { pts: [[170, 30], [110, 150], [210, 150]], fill: 'green' },
            { pts: [[170, 30], [210, 150], [330, 150]], fill: 'orange' },
          ],
          points: { A: [170, 30, 't'], B: [20, 150, 'bl'], C: [110, 150, 'b'], D: [210, 150, 'b'], E: [330, 150, 'br'] },
        },
        sgkPage: 131,
      },
      {
        title: 'Đếm hình tam giác trong hình ghép',
        text: [
          'Có 2 hình tam giác ghép từ 2 hình nhỏ: ABD, ACE. Và 1 hình tam giác lớn ABE.',
          'Tất cả: 3 + 2 + 1 = 6 hình tam giác.',
        ],
        figure: {
          type: 'geo', w: 350, h: 175,
          points: { A: [170, 30, 't'], B: [20, 150, 'bl'], C: [110, 150, 'b'], D: [210, 150, 'b'], E: [330, 150, 'br'] },
          segments: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'E']], counts: { triangles: 6 },
        },
        sgkPage: 131,
      },
    ],
    theory: [
      'Nối hai điểm bằng thước, ta được một đoạn thẳng.',
      'Độ dài đường gấp khúc là tổng độ dài các đoạn thẳng của nó.',
      'Vẽ đoạn thẳng có độ dài cho trước: chấm một điểm; đặt vạch 0 của thước trùng với điểm đó; chấm một điểm ở vạch cần vẽ; nối hai điểm.',
      { title: 'Nhận xét (ôn lại từ Bài 25, 26)', text: 'Ba điểm thẳng hàng là ba điểm cùng nằm trên một đường thẳng. Hình tứ giác được bao quanh bởi 4 đoạn thẳng; hình tam giác được bao quanh bởi 3 đoạn thẳng.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 131', text: 'Khi đếm hình trong hình ghép, đếm các hình nhỏ trước, rồi đếm các hình được ghép từ 2, 3, … hình nhỏ.' },
    ],
    examples: [
      {
        title: 'Hình có mấy đoạn thẳng?',
        problem: 'Hình bên có mấy đoạn thẳng?',
        figure: {
          type: 'geo', w: 320, h: 165,
          points: { A: [150, 30, 't'], B: [30, 140, 'bl'], M: [170, 140, 'b'], C: [290, 140, 'br'] },
          segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'M']], counts: { segments: 6 },
        },
        steps: ['Ba cạnh của hình tam giác lớn: AB, AC, BC.', 'Đoạn thẳng AM.', 'Điểm M chia BC thành hai đoạn: BM và MC.', '3 + 1 + 2 = 6.'],
        answer: 'Có 6 đoạn thẳng.',
      },
      {
        title: 'Đếm hình tứ giác',
        problem: 'Hai đường kẻ chia hình chữ nhật như hình. Có tất cả mấy hình tứ giác?',
        figure: {
          type: 'geo', w: 310, h: 160,
          points: { A: [20, 30, 'tl'], B: [110, 30, 't'], C: [200, 30, 't'], D: [290, 30, 'tr'], E: [20, 130, 'bl'], F: [110, 130, 'b'], G: [200, 130, 'b'], H: [290, 130, 'br'] },
          segments: [['A', 'D'], ['E', 'H'], ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H']], counts: { quads: 6 },
        },
        steps: ['3 hình tứ giác nhỏ: ABFE, BCGF, CDHG.', '2 hình ghép từ 2 hình nhỏ liền nhau: ACGE, BDHF.', '1 hình lớn: ADHE.', '3 + 2 + 1 = 6.'],
        answer: 'Có 6 hình tứ giác.',
      },
      {
        title: 'Độ dài đường gấp khúc',
        problem: 'Tính độ dài đường gấp khúc ABCD.',
        figure: { type: 'geo', w: 320, h: 140, points: { A: [20, 110, 'b'], B: [100, 30, 't'], C: [200, 110, 'b'], D: [300, 40, 't'] }, segments: [['A', 'B', '5 cm'], ['B', 'C', '8 cm'], ['C', 'D', '4 cm']] },
        steps: ['Đường gấp khúc ABCD gồm ba đoạn thẳng AB, BC, CD.', 'Cộng độ dài ba đoạn: 5 + 8 + 4 = 17.'],
        answer: 'Đường gấp khúc ABCD dài 17 cm.',
      },
      {
        title: 'Vẽ đoạn thẳng dài 6 cm',
        problem: 'Vẽ đoạn thẳng MN dài 6 cm.',
        figure: { type: 'ruler', max: 10, from: 0, to: 6, name: 'MN' },
        steps: ['Chấm điểm M.', 'Đặt vạch 0 của thước trùng với điểm M.', 'Chấm điểm N ở vạch 6.', 'Nối M với N.'],
        answer: 'Ta được đoạn thẳng MN dài 6 cm.',
      },
    ],
    practice: [
      {
        id: 'b34-p1', type: 'fill', prompt: 'Đường gấp khúc ABCDE gồm mấy đoạn thẳng?',
        figure: { type: 'geo', w: 320, h: 130, points: { A: [20, 100, 'b'], B: [90, 30, 't'], C: [160, 100, 'b'], D: [230, 30, 't'], E: [300, 100, 'b'] }, segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']] },
        check: { kind: 'countSegments' }, tokens: ['Có', BLANK, 'đoạn thẳng'], answer: '4', explain: 'Gồm 4 đoạn thẳng: AB, BC, CD, DE.',
      },
      {
        id: 'b34-p2', type: 'mcq', prompt: 'Trong các hình dưới đây, có mấy hình tứ giác?', check: { countSides: 4 },
        figure: {
          type: 'geo', w: 390, h: 120,
          polygons: [
            { pts: [[10, 40], [70, 40], [80, 100], [0, 100]], fill: 'blue' },
            { pts: [[95, 100], [125, 35], [155, 100]], fill: 'orange' },
            { pts: [[170, 40], [220, 40], [235, 70], [220, 100], [170, 100]], fill: 'green' },
            { pts: [[250, 45], [300, 35], [315, 100], [255, 95]], fill: 'pink' },
            { pts: [[330, 40], [380, 40], [380, 100], [330, 100]], fill: 'yellow' },
          ],
        },
        options: ['2', '3', '4'], answer: '3', explain: 'Hình tam giác có 3 cạnh, hình màu xanh lá có 5 cạnh; ba hình còn lại có 4 cạnh.',
      },
      {
        id: 'b34-p3', type: 'mcq', prompt: 'Ba điểm nào thẳng hàng?',
        figure: {
          type: 'geo', w: 300, h: 160,
          points: { A: [30, 30, 't'], C: [130, 80, 't'], D: [230, 130, 'b'], E: [240, 110, 'r'], B: [60, 120, 'b'] },
          collinear: [['A', 'C', 'D']], notCollinear: [['A', 'B', 'E'], ['B', 'C', 'E']],
        },
        options: ['A, C, D', 'A, B, E', 'B, C, E'], answer: 'A, C, D', explain: 'Đặt thước thẳng: A, C, D cùng nằm trên một đường thẳng.',
      },
      {
        id: 'b34-p4', type: 'fill', prompt: 'Đếm số hình tam giác trong hình (kể cả hình lớn).',
        figure: { type: 'geo', w: 320, h: 165, points: { A: [150, 30, 't'], B: [30, 140, 'bl'], D: [160, 140, 'b'], C: [290, 140, 'br'] }, segments: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D']] },
        check: { kind: 'countTriangles' }, tokens: ['Có', BLANK, 'hình tam giác'], answer: '3', explain: 'Hai hình nhỏ ABD, ADC và hình lớn ABC: 2 + 1 = 3.',
      },
      {
        id: 'b34-p5', type: 'fill', prompt: 'Tính độ dài đường gấp khúc PQRS.',
        figure: { type: 'geo', w: 320, h: 140, points: { P: [20, 100, 'b'], Q: [110, 30, 't'], R: [210, 110, 'b'], S: [300, 40, 't'] }, segments: [['P', 'Q', '12 cm'], ['Q', 'R', '9 cm'], ['R', 'S', '15 cm']] },
        check: { kind: 'pathLength' }, tokens: ['Đường gấp khúc PQRS dài', BLANK, 'cm'], answer: '36', explain: '12 + 9 + 15 = 36 (cm).',
      },
      {
        id: 'b34-p6', type: 'word', prompt: 'Đoạn thẳng AC dài 15 cm. Điểm B nằm trên đoạn thẳng AC, đoạn thẳng AB dài 9 cm. Hỏi đoạn thẳng BC dài bao nhiêu xăng-ti-mét?',
        answer: '6', unit: 'cm', explain: 'Độ dài đoạn thẳng BC là: 15 − 9 = 6 (cm).',
      },
      { id: 'b34-p7', type: 'fill', prompt: 'Đoạn thẳng CD dài bao nhiêu xăng-ti-mét?', figure: { type: 'ruler', max: 10, from: 0, to: 7, name: 'CD' }, tokens: ['Đoạn thẳng CD dài', BLANK, 'cm'], answer: '7' },
      {
        id: 'b34-p8', type: 'mcq', prompt: 'Các hình được xếp theo quy luật. Hình nào thích hợp đặt vào ô có viền nét đứt?',
        figure: shapePattern(9, 7),
        options: ['Hình tròn', 'Hình vuông', 'Hình tam giác'], answer: 'Hình vuông', explain: 'Các hình lặp lại theo thứ tự: tròn, vuông, tam giác. Sau hình tròn là hình vuông.',
      },
    ],
    application: [
      {
        id: 'b34-a1', type: 'word',
        prompt: 'Bác thợ uốn vừa hết một sợi dây thép thành hình tam giác có ba cạnh dài 12 cm, 15 cm và 20 cm. Hỏi sợi dây thép dài bao nhiêu xăng-ti-mét?',
        answer: '47', unit: 'cm', explain: 'Sợi dây thép dài là: 12 + 15 + 20 = 47 (cm).',
      },
      {
        id: 'b34-a2', type: 'mcq', prompt: 'Mai kẻ ba đoạn thẳng từ đỉnh A xuống cạnh BG như hình. Trong hình có tất cả mấy hình tam giác?',
        figure: {
          type: 'geo', w: 350, h: 175,
          points: { A: [170, 30, 't'], B: [20, 150, 'bl'], C: [95, 150, 'b'], D: [175, 150, 'b'], E: [255, 150, 'b'], G: [330, 150, 'br'] },
          segments: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['A', 'G'], ['B', 'G']],
        },
        check: { kind: 'countTriangles' }, options: ['6', '8', '10'], answer: '10',
        explain: '4 hình nhỏ, 3 hình ghép từ 2 hình, 2 hình ghép từ 3 hình và 1 hình lớn: 4 + 3 + 2 + 1 = 10.',
      },
    ],
    textbook: {
      pages: [129, 130, 131],
      focus: [
        { page: 129, label: 'Đếm đoạn thẳng; đo và so sánh các đoạn thẳng; hình nào là hình tứ giác' },
        { page: 130, label: 'Ba điểm thẳng hàng; vẽ theo mẫu trên lưới ô vuông; vẽ đoạn thẳng; tính độ dài BC' },
        { page: 131, label: 'Đường gấp khúc MNPQ; quy luật hình; ghép hình A thành hình B; đếm hình tam giác' },
      ],
    },
  },

  /* ================================================================ */
  'bai-35': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 132, 133, 134.',
    objectives: [
      'So sánh nặng hơn, nhẹ hơn.',
      'Cộng, trừ số đo ki-lô-gam (kg), lít (l).',
      'Đọc kết quả cân đĩa, cân đồng hồ; đong nước bằng ca 1 l.',
      'Giải bài toán có lời văn với số đo kg, l.',
    ],
    warmUp: {
      text: 'Nhớ lại đơn vị đo nhé!',
      question: { id: 'b35-w1', type: 'mcq', prompt: 'Ki-lô-gam viết tắt là:', options: ['kg', 'l', 'cm'], answer: 'kg' },
    },
    discovery: [
      {
        title: 'Ai nặng hơn?',
        text: [
          'Bập bênh thứ nhất: phía gấu bông thấp xuống, nên gấu bông nặng hơn thỏ bông.',
          'Bập bênh thứ hai: phía thỏ bông thấp xuống, nên thỏ bông nặng hơn sóc bông.',
          'Gấu bông nặng hơn thỏ bông, thỏ bông lại nặng hơn sóc bông, nên sóc bông nhẹ hơn gấu bông.',
        ],
        figure: { type: 'balance', left: ['🧸'], right: ['🐰'], tilt: 'left', caption: 'Giống như cân đĩa: bên nào thấp xuống thì bên đó nặng hơn.' },
        sgkPage: 132,
      },
      {
        title: 'Cân con thỏ',
        text: ['Cân thăng bằng: con thỏ nặng bằng hai quả cân 1 kg và 2 kg.', '1 kg + 2 kg = 3 kg. Con thỏ cân nặng 3 kg.'],
        figure: { type: 'balance', left: [{ kg: 1 }, { kg: 2 }], right: ['🐇'], tilt: 'equal' },
        sgkPage: 132,
      },
      {
        title: 'Cân túi gạo bằng cân đồng hồ',
        text: ['Trên đĩa cân có túi gạo và quả cân 1 kg. Kim chỉ số 5: cả hai nặng 5 kg.', '5 kg − 1 kg = 4 kg. Túi gạo cân nặng 4 kg.'],
        figure: { type: 'dial', value: 5, max: 8, label: 'Túi gạo và quả cân 1 kg' },
        sgkPage: 132,
      },
      {
        title: 'Đong nước bằng ca 1 l',
        text: ['Rót hết nước ở bình A được đầy 8 ca 1 l: bình A chứa 8 l nước.', 'Bình B rót được đầy 5 ca 1 l: bình B chứa 5 l nước.', 'Cả hai bình: 8 l + 5 l = 13 l.'],
        figure: { type: 'liters', items: [{ label: 'Bình A', jugs: [1, 1, 1, 1, 1, 1, 1, 1] }, { label: 'Bình B', jugs: [1, 1, 1, 1, 1] }] },
        sgkPage: 133,
      },
      {
        title: 'Giải bài toán theo tóm tắt',
        text: ['Tóm tắt (SGK): Có 18 thùng nước mắm. Thêm 4 thùng nước mắm. Có tất cả: … thùng nước mắm?', 'Tóm tắt có “thêm” và hỏi “có tất cả” nên em làm phép cộng: 18 + 4 = 22.'],
        figure: { type: 'solution', lines: ['Số thùng nước mắm có tất cả là:', '18 + 4 = 22 (thùng)'], answer: 'Đáp số: 22 thùng nước mắm.' },
        sgkPage: 134,
      },
    ],
    theory: [
      'Ki-lô-gam viết tắt là kg. Lít viết tắt là l.',
      'Khi cân thăng bằng, vật nặng bằng tổng các quả cân ở đĩa bên kia.',
      'Cân đồng hồ: kim chỉ vào số nào thì vật nặng bấy nhiêu ki-lô-gam.',
      'Đong bằng ca 1 l: rót được đầy mấy ca 1 l thì có bấy nhiêu lít.',
      'Cộng, trừ số đo kg hoặc l: tính như với các số rồi ghi đơn vị ở kết quả.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 132', text: 'Khi trên cân đồng hồ có cả vật và quả cân, kim chỉ khối lượng của cả hai. Muốn biết vật nặng bao nhiêu, lấy số kim chỉ trừ đi khối lượng quả cân.' },
    ],
    examples: [
      {
        title: 'Cộng, trừ số đo ki-lô-gam',
        problem: 'Tính: 27 kg + 36 kg và 52 kg − 27 kg.',
        figure: { type: 'column', a: 52, b: 27, op: '−', result: 25, carry: true },
        steps: ['27 + 36 = 63, ghi kg ở kết quả: 27 kg + 36 kg = 63 kg.', '52 − 27 = 25 (đặt tính như hình), ghi kg: 52 kg − 27 kg = 25 kg.'],
        answer: '27 kg + 36 kg = 63 kg; 52 kg − 27 kg = 25 kg.',
      },
      {
        title: 'Tính lần lượt với số đo lít',
        problem: 'Tính: 18 l + 7 l − 9 l.',
        steps: ['Tính từ trái sang phải: 18 l + 7 l = 25 l.', '25 l − 9 l = 16 l.'],
        answer: '18 l + 7 l − 9 l = 16 l.',
      },
      {
        title: 'Cân đồng hồ có quả cân',
        assumed: true,
        problem: 'Đặt quả bí và quả cân 2 kg lên cân đồng hồ, kim chỉ như hình. Quả bí nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'dial', value: 6, max: 8, label: 'Quả bí và quả cân 2 kg' },
        steps: ['Kim chỉ số 6: quả bí và quả cân nặng 6 kg.', 'Bớt khối lượng quả cân: 6 kg − 2 kg = 4 kg.'],
        answer: 'Quả bí nặng 4 kg.',
      },
      {
        title: 'Rót vừa đầy ba can',
        problem: 'Thùng có 12 l nước. Múc hết nước rót vào đầy ba can. Chọn bộ can phù hợp: A (5 l, 4 l, 2 l); B (6 l, 4 l, 2 l); C (3 l, 5 l, 6 l).',
        steps: ['Bộ A: 5 l + 4 l + 2 l = 11 l (còn thừa nước).', 'Bộ B: 6 l + 4 l + 2 l = 12 l (vừa hết).', 'Bộ C: 3 l + 5 l + 6 l = 14 l (không đủ nước để rót đầy).'],
        answer: 'Chọn bộ B.',
      },
    ],
    practice: [
      {
        id: 'b35-p1', type: 'mcq', assumed: true, prompt: 'Cân nghiêng như hình. Câu nào đúng?',
        figure: { type: 'balance', left: ['🍍'], right: ['🍎', '🍎'], tilt: 'left' },
        options: ['Quả dứa nặng hơn hai quả táo', 'Quả dứa nhẹ hơn hai quả táo', 'Quả dứa nặng bằng hai quả táo'], answer: 'Quả dứa nặng hơn hai quả táo',
        explain: 'Đĩa có quả dứa thấp xuống nên quả dứa nặng hơn.',
      },
      { id: 'b35-p2', type: 'fill', prompt: 'Tính.', tokens: ['46 kg + 28 kg', '=', BLANK, 'kg'], answer: '74' },
      { id: 'b35-p3', type: 'fill', prompt: 'Tính.', tokens: ['71 l − 35 l', '=', BLANK, 'l'], answer: '36' },
      {
        id: 'b35-p4', type: 'fill', assumed: true, prompt: 'Cân thăng bằng. Quả dưa hấu cân nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'balance', left: [{ kg: 5 }, { kg: 2 }], right: ['🍉'], tilt: 'equal' }, check: { kind: 'balanceWeight' },
        tokens: ['Quả dưa hấu cân nặng', BLANK, 'kg'], answer: '7', explain: '5 kg + 2 kg = 7 kg.',
      },
      {
        id: 'b35-p5', type: 'fill', assumed: true, prompt: 'Trên cân có túi đường và quả cân 1 kg, kim chỉ như hình. Túi đường nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'dial', value: 7, max: 8, label: 'Túi đường và quả cân 1 kg' }, check: { kind: 'dial', minus: 1 },
        tokens: ['Túi đường nặng', BLANK, 'kg'], answer: '6', explain: '7 kg − 1 kg = 6 kg.',
      },
      { id: 'b35-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['30 kg − 12 kg', BLANK, '20 kg'], options: ['>', '<', '='], answer: '<', explain: '30 kg − 12 kg = 18 kg, mà 18 kg < 20 kg.' },
      {
        id: 'b35-p7', type: 'order', prompt: 'Sắp xếp theo thứ tự từ bé đến lớn.',
        numbers: ['45 l', '19 l + 30 l', '60 l − 18 l'], direction: 'asc', answer: ['60 l − 18 l', '45 l', '19 l + 30 l'],
        explain: '60 l − 18 l = 42 l; 19 l + 30 l = 49 l.',
      },
      {
        id: 'b35-p8', type: 'mcq', prompt: 'Rót hết nước trong bình vào đầy các ca như hình. Bình chứa bao nhiêu lít nước?',
        figure: { type: 'liters', items: [{ label: 'Nước trong bình', jugs: [2, 2, 2, 1] }] },
        options: ['4 l', '7 l', '8 l'], answer: '7 l', explain: '2 l + 2 l + 2 l + 1 l = 7 l.',
      },
    ],
    application: [
      {
        id: 'b35-a1', type: 'mcq',
        prompt: 'Ba bao gạo nặng 15 kg, 19 kg và 13 kg. Xe đẩy chỉ chở được nhiều nhất 30 kg. Hai bao nào có thể chở cùng một lượt?',
        options: ['15 kg và 19 kg', '15 kg và 13 kg', '19 kg và 13 kg'], answer: '15 kg và 13 kg',
        explain: '15 kg + 13 kg = 28 kg (chở được). 15 kg + 19 kg = 34 kg và 19 kg + 13 kg = 32 kg đều quá 30 kg.',
      },
      {
        id: 'b35-a2', type: 'word',
        prompt: 'Một can có 20 l dầu. Bác Tư bán đi 7 l, sau đó bán thêm 5 l. Hỏi can còn lại bao nhiêu lít dầu?',
        answer: '8', unit: 'l', explain: 'Can còn lại số lít dầu là: 20 − 7 − 5 = 8 (l).',
      },
    ],
    textbook: {
      pages: [132, 133, 134],
      focus: [
        { page: 132, label: 'Đ/S: gấu, thỏ, sóc trên bập bênh; tính với kg; cân con thỏ, cân túi gạo' },
        { page: 133, label: 'Con lợn tăng cân; ba con dê qua sông; bình A, bình B và ca 1 l' },
        { page: 134, label: 'Tính với l; rót 15 l vào ba can; giải bài toán theo tóm tắt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-36': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 135, 136, 137.',
    objectives: [
      'Ôn số trên tia số; xem lịch, xem đồng hồ.',
      'Đặt tính rồi tính cộng, trừ (có nhớ) trong phạm vi 100.',
      'Tính và so sánh độ dài các đường gấp khúc.',
      'Đếm hình tứ giác trong hình ghép; giải bài toán nhiều hơn, ít hơn.',
    ],
    warmUp: {
      text: 'Ôn nhanh thứ tự các số nhé!',
      question: { id: 'b36-w1', type: 'mcq', prompt: 'Số liền sau của 39 là:', options: ['38', '40', '49'], answer: '40' },
    },
    discovery: [
      {
        title: 'Số trên tia số',
        text: ['Trên tia số, mỗi vạch hơn vạch đứng trước 1 đơn vị.', 'Đếm tiếp từ 36: 37, 38, 39, 40, 41. Số ở ô “?” là 41.'],
        figure: { type: 'numberLine', from: 34, to: 44, hide: [41] },
        sgkPage: 135,
      },
      {
        title: 'Ngày 22 tháng 12 là thứ mấy?',
        assumed: true,
        text: ['Ngày 19 tháng 12 là thứ Hai.', 'Đếm tiếp: ngày 20 là thứ Ba, ngày 21 là thứ Tư, ngày 22 là thứ Năm.'],
        figure: { type: 'calendar', month: 12, days: 31, start: 3, mark: [19, 22], claims: [[19, 'Thứ Hai'], [20, 'Thứ Ba'], [21, 'Thứ Tư'], [22, 'Thứ Năm']] },
        sgkPage: 135,
      },
      {
        title: 'Đồng hồ cho mỗi hoạt động',
        text: ['Nam đi học lúc 7 giờ 15 phút: đồng hồ 07:15.', '2 giờ chiều là 14:00; 4 giờ 30 phút chiều là 16:30; 8 giờ tối là 20:00.'],
        figure: {
          type: 'clocks',
          items: [{ h: 7, m: 15, digital: true, label: 'Đi học' }, { h: 14, m: 0, digital: true, label: 'Tập vẽ' }, { h: 16, m: 30, digital: true, label: 'Đá bóng' }, { h: 20, m: 0, digital: true, label: 'Xem phim' }],
        },
        sgkPage: 135,
      },
      {
        title: 'Đường nào ngắn hơn?',
        text: ['Đường ABC: 52 cm + 38 cm = 90 cm.', 'Đường MNPQ: 39 cm + 23 cm + 35 cm = 97 cm.', '90 cm < 97 cm nên đường ABC ngắn hơn.'],
        figure: { type: 'bars', unit: 'cm', items: [{ label: 'ABC', value: 90, color: 'green' }, { label: 'MNPQ', value: 97, color: 'yellow' }] },
        sgkPage: 136,
      },
      {
        title: 'Đếm hình tứ giác',
        text: [
          'Hình tứ giác ABEG.',
          'Ghép ABEG với hình tam giác BCE: hình tứ giác ACEG. Ghép hai hình tam giác BCE và CDE: hình tứ giác BCDE.',
          'Hình lớn ACDG. Tất cả có 4 hình tứ giác.',
        ],
        figure: {
          type: 'geo', w: 340, h: 175,
          points: { A: [80, 30, 'tl'], B: [190, 30, 't'], C: [250, 30, 'tr'], D: [320, 150, 'br'], E: [200, 150, 'b'], G: [20, 150, 'bl'] },
          segments: [['A', 'C'], ['G', 'D'], ['A', 'G'], ['C', 'D'], ['B', 'E'], ['C', 'E']], counts: { quads: 4, triangles: 2 },
        },
        sgkPage: 137,
      },
    ],
    theory: [
      'Dãy có dấu cộng, trừ: tính lần lượt từ trái sang phải.',
      'Độ dài đường gấp khúc là tổng độ dài các đoạn thẳng của nó.',
      'Các buổi trong ngày: từ 13 giờ đến 18 giờ là buổi chiều, từ 19 giờ đến 21 giờ là buổi tối (bảng SGK trang 112).',
      'Thêm, nhiều hơn → cộng. Bớt, ít hơn, hơn kém bao nhiêu → trừ.',
      { title: 'Nhận xét rút ra từ tờ lịch (ôn lại từ Bài 30)', text: 'Các ngày liền nhau trong tháng có thứ liền nhau: thứ Hai, thứ Ba, thứ Tư, …; các ngày cùng thứ cách nhau 7 ngày.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 136', text: 'Muốn biết đường đi nào ngắn hơn, tính độ dài từng đường rồi so sánh.' },
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: 'Đặt tính rồi tính: 9 + 56 và 64 − 38.',
        figure: { type: 'column', a: 64, b: 38, op: '−', result: 26, carry: true },
        steps: [
          '9 + 56: 9 + 6 = 15, viết 5 nhớ 1; 5 thêm 1 bằng 6, viết 6. Vậy 9 + 56 = 65.',
          '64 − 38: 4 không trừ được 8, lấy 14 trừ 8 bằng 6, viết 6 nhớ 1.',
          'Hàng chục: 6 trừ 1 bằng 5, rồi 5 trừ 3 bằng 2, viết 2. Vậy 64 − 38 = 26.',
        ],
        answer: '9 + 56 = 65; 64 − 38 = 26.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 45, steps: [['−', 8], ['+', 16], ['−', 30]], hide: [1, 2, 3], claims: [[1, 37], [2, 53], [3, 23]] },
        steps: ['45 − 8 = 37.', '37 + 16 = 53.', '53 − 30 = 23.'],
        answer: 'Các số cần điền lần lượt là 37, 53, 23.',
      },
      {
        title: 'Giờ buổi chiều trên đồng hồ điện tử',
        problem: 'Đồng hồ chỉ giờ Lan đi đá cầu vào buổi chiều. Đồng hồ điện tử lúc đó hiện như thế nào?',
        figure: { type: 'clock', h: 5, m: 30 },
        steps: ['Kim dài chỉ số 6: 30 phút. Kim ngắn ở giữa số 5 và số 6: 5 giờ 30 phút.', 'Theo bảng các buổi, 5 giờ chiều là 17 giờ.'],
        answer: 'Đồng hồ điện tử hiện 17:30.',
      },
      {
        title: 'Đếm hình tứ giác',
        problem: 'Trong hình có mấy hình tứ giác?',
        figure: {
          type: 'geo', w: 320, h: 170,
          points: { A: [20, 30, 'tl'], E: [140, 30, 't'], B: [300, 30, 'tr'], C: [300, 140, 'br'], F: [140, 140, 'b'], D: [20, 140, 'bl'] },
          segments: [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C'], ['E', 'F'], ['E', 'C']], counts: { quads: 4, triangles: 2 },
        },
        steps: ['Hình tứ giác nhỏ: AEFD.', 'Ghép AEFD với hình tam giác EFC: AECD. Ghép hai hình tam giác EFC và EBC: EBCF.', 'Hình lớn: ABCD.', '1 + 2 + 1 = 4.'],
        answer: 'Có 4 hình tứ giác.',
      },
    ],
    practice: [
      {
        id: 'b36-p1', type: 'mcq', prompt: 'Số thích hợp với ô “?” trên tia số là:',
        figure: { type: 'numberLine', from: 55, to: 65, hide: [62] }, check: { kind: 'numberLine' },
        options: ['61', '62', '63'], answer: '62', explain: 'Đếm tiếp từ 55: …, 60, 61, 62.',
      },
      {
        id: 'b36-p2', type: 'mcq', assumed: true, prompt: 'Trên tờ lịch tháng 11 dưới đây, ngày 8 là thứ Bảy. Ngày 11 (ô “?”) là thứ mấy?',
        figure: { type: 'calendar', month: 11, days: 30, start: 5, hide: [11], mark: [8], claims: [[8, 'Thứ Bảy']] }, check: { kind: 'weekday', day: 11 },
        options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư'], answer: 'Thứ Ba', explain: 'Ngày 9 là Chủ nhật, ngày 10 là thứ Hai, ngày 11 là thứ Ba.',
      },
      {
        id: 'b36-p3', type: 'match', prompt: 'Nối giờ trên đồng hồ điện tử với cách gọi theo buổi.', check: { kind: 'matchTime' },
        items: [
          { left: '15:00', right: '3 giờ chiều' }, { left: '19:30', right: '7 giờ 30 phút tối' },
          { left: '09:15', right: '9 giờ 15 phút sáng' }, { left: '22:00', right: '10 giờ đêm' },
        ],
        rightOptions: ['9 giờ 15 phút sáng', '10 giờ đêm', '3 giờ chiều', '7 giờ 30 phút tối'],
      },
      { id: 'b36-p4', type: 'column', prompt: 'Đặt tính rồi tính.', a: 27, b: 68, op: '+', answer: '95' },
      { id: 'b36-p5', type: 'column', prompt: 'Đặt tính rồi tính.', a: 92, b: 46, op: '−', answer: '46' },
      {
        id: 'b36-p6', type: 'fill', prompt: 'Tính theo sơ đồ. Số ở ô cuối cùng là bao nhiêu?',
        figure: { type: 'chain', start: 60, steps: [['−', 15], ['+', 8]], hide: [1, 2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Ô cuối cùng:', BLANK], answer: '53', explain: '60 − 15 = 45; 45 + 8 = 53.',
      },
      {
        id: 'b36-p7', type: 'mcq', prompt: 'Trong hình có mấy hình tứ giác?',
        figure: {
          type: 'geo', w: 330, h: 170,
          points: { A: [70, 30, 'tl'], E: [150, 30, 't'], B: [260, 30, 'tr'], C: [320, 140, 'br'], F: [170, 140, 'b'], D: [10, 140, 'bl'] },
          segments: [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C'], ['E', 'F']],
        },
        check: { kind: 'countQuads' }, options: ['2', '3', '4'], answer: '3', explain: 'Hai hình nhỏ AEFD, EBCF và hình lớn ABCD: 2 + 1 = 3.',
      },
      {
        id: 'b36-p8', type: 'fill', prompt: 'Tính độ dài đường gấp khúc ABCD.',
        figure: { type: 'geo', w: 320, h: 140, points: { A: [20, 110, 'b'], B: [110, 35, 't'], C: [210, 110, 'b'], D: [300, 35, 't'] }, segments: [['A', 'B', '15 cm'], ['B', 'C', '20 cm'], ['C', 'D', '25 cm']] },
        check: { kind: 'pathLength' }, tokens: ['Đường gấp khúc ABCD dài', BLANK, 'cm'], answer: '60', explain: '15 + 20 + 25 = 60 (cm).',
      },
    ],
    application: [
      {
        id: 'b36-a1', type: 'word', assumed: true,
        prompt: 'Cây hoa hồng cao 58 cm. Cây hoa cúc thấp hơn cây hoa hồng 19 cm. Hỏi cây hoa cúc cao bao nhiêu xăng-ti-mét?',
        answer: '39', unit: 'cm', explain: 'Cây hoa cúc cao là: 58 − 19 = 39 (cm).',
      },
      {
        id: 'b36-a2', type: 'mcq', prompt: 'Hai đồng hồ nào chỉ cùng một thời điểm vào buổi chiều?',
        figure: {
          type: 'clocks',
          items: [{ h: 4, m: 30, label: 'A' }, { h: 16, m: 30, digital: true, label: 'B' }, { h: 6, m: 0, label: 'C' }, { h: 15, m: 0, digital: true, label: 'D' }],
        },
        options: ['A và B', 'C và D', 'A và D'], answer: 'A và B',
        explain: 'Đồng hồ A chỉ 4 giờ 30 phút; buổi chiều là 16 giờ 30 phút, giống đồng hồ B. Đồng hồ D chỉ 15 giờ, tức 3 giờ chiều.',
      },
    ],
    textbook: {
      pages: [135, 136, 137],
      focus: [
        { page: 135, label: 'Tia số; ngày 19 tháng 12 là thứ Hai; đồng hồ cho mỗi bức tranh; đặt tính rồi tính' },
        { page: 136, label: 'Rô-bốt và Mi; hai đường đi của kiến; hai đồng hồ cùng giờ; đường gấp khúc ABCD' },
        { page: 137, label: 'Quả mít, can nước; quyên góp sách; sơ đồ mũi tên; đếm hình tứ giác' },
      ],
    },
  },
};
