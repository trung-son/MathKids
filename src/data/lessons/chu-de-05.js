/**
 * CHỦ ĐỀ 5 – LÀM QUEN VỚI HÌNH PHẲNG (Bài 25 – Bài 28)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 98 – 111
 * (= trang PDF 99 – 112). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK phát biểu trực tiếp:
 *   – "Nối điểm B với điểm C, ta có đoạn thẳng BC."                                  (tr. 98)
 *   – "Đường gấp khúc MNPQ gồm ba đoạn thẳng MN, NP, PQ. Độ dài đường gấp khúc MNPQ
 *      là tổng độ dài các đoạn thẳng MN, NP và PQ."                                  (tr. 102)
 *   – Vẽ đoạn thẳng theo 4 bước.                                                     (tr. 108)
 * SGK CHỈ giới thiệu qua hình (không phát biểu thành lời): đường thẳng, đường cong,
 * ba điểm thẳng hàng, hình tứ giác → các mô tả này được ghi là "Nhận xét".
 * SGK không dùng từ "cạnh", "đỉnh" ở các bài này → nội dung cũng không dùng.
 * Toạ độ các khẳng định "thẳng hàng / không thẳng hàng" và số hình tứ giác được
 * bộ kiểm tra tự xác minh (npm run validate:lessons).
 */
import { BLANK } from '../sample/exerciseTypes.js';

/* Hình dùng lại */
const SQUARE_4_TRIANGLES = {
  type: 'geo', w: 200, h: 170,
  polygons: [
    { pts: [[25, 10], [165, 10], [95, 80]], fill: 'blue' },
    { pts: [[165, 10], [165, 150], [95, 80]], fill: 'green' },
    { pts: [[165, 150], [25, 150], [95, 80]], fill: 'orange' },
    { pts: [[25, 150], [25, 10], [95, 80]], fill: 'pink' },
  ],
};

export const TOPIC_05_LESSONS = {
  /* ================================================================ */
  'bai-25': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 98, 99, 100, 101.',
    objectives: [
      'Nhận biết điểm, đoạn thẳng; đọc tên điểm và đoạn thẳng.',
      'Dùng thước đo độ dài đoạn thẳng theo đơn vị xăng-ti-mét.',
      'Nhận biết đường thẳng, đường cong.',
      'Nhận biết ba điểm thẳng hàng và dùng thước để kiểm tra.',
    ],
    warmUp: {
      text: 'Nhìn quanh em: có những mép thẳng tắp, cũng có những đường cong cong.',
      question: { id: 'b25-w1', type: 'mcq', prompt: 'Vật nào có dạng đường cong?', options: ['Mép thước kẻ', 'Vành chiếc nón lá', 'Mép quyển sách'], answer: 'Vành chiếc nón lá' },
    },
    discovery: [
      {
        title: 'Điểm',
        text: ['Mỗi chấm nhỏ là một điểm.', 'Ta đặt tên điểm bằng chữ cái in hoa: điểm A, điểm B, điểm C.'],
        figure: { type: 'geo', w: 320, h: 110, points: { A: [50, 65, 't'], B: [150, 45, 't'], C: [260, 80, 't'] } },
        sgkPage: 98,
      },
      {
        title: 'Đoạn thẳng',
        text: ['Dùng thước nối điểm M với điểm N.', 'Ta được đoạn thẳng MN.'],
        figure: { type: 'geo', w: 320, h: 90, points: { M: [50, 55, 't'], N: [270, 55, 't'] }, segments: [['M', 'N']] },
        sgkPage: 98,
      },
      {
        title: 'Đo độ dài đoạn thẳng',
        text: ['Đặt vạch 0 của thước trùng với điểm C.', 'Điểm D ở vạch 6, nên đoạn thẳng CD dài 6 cm.'],
        figure: { type: 'ruler', max: 10, from: 0, to: 6, name: 'CD' },
        sgkPage: 99,
      },
      {
        title: 'Đường thẳng và đường cong',
        text: ['Đường thẳng AB được vẽ kéo dài qua hai điểm A và B.', 'Đường a uốn cong: đó là đường cong a.'],
        figure: {
          type: 'geo', w: 320, h: 165, points: { A: [90, 40, 't'], B: [230, 40, 't'] }, lines: [['A', 'B']],
          curves: [{ d: 'M 60 140 Q 160 70 260 140', name: 'a', at: [160, 160] }],
        },
        sgkPage: 100,
      },
      {
        title: 'Ba điểm thẳng hàng',
        text: ['Ba điểm P, Q, R cùng nằm trên một đường thẳng: ba điểm P, Q, R thẳng hàng.', 'Điểm S không nằm trên đường thẳng đó.'],
        figure: {
          type: 'geo', w: 320, h: 140, points: { P: [40, 100, 'b'], Q: [150, 70, 'b'], R: [260, 40, 'b'], S: [120, 30, 't'] },
          lines: [['P', 'R']], collinear: [['P', 'Q', 'R']], notCollinear: [['P', 'Q', 'S']],
        },
        sgkPage: 100,
      },
    ],
    theory: [
      'Ta dùng chữ cái in hoa để đặt tên điểm: điểm A, điểm B, …',
      'Nối hai điểm bằng thước, ta được một đoạn thẳng. Ví dụ: nối điểm B với điểm C, ta có đoạn thẳng BC.',
      'Đo độ dài đoạn thẳng: đặt vạch 0 của thước trùng với một đầu đoạn thẳng; đầu kia ở vạch nào thì đoạn thẳng dài bấy nhiêu xăng-ti-mét.',
      { title: 'Nhận xét quan sát từ hình vẽ SGK', text: 'Đường thẳng được vẽ kéo dài qua hai điểm, không dừng ở hai điểm đó. Đường cong là đường không thẳng, như hình cầu vồng.' },
      { title: 'Nhận xét quan sát từ hình vẽ SGK', text: 'Ba điểm thẳng hàng là ba điểm cùng nằm trên một đường thẳng. Có thể đặt thước thẳng để kiểm tra.' },
    ],
    examples: [
      {
        title: 'Kể tên điểm và đoạn thẳng',
        problem: 'Kể tên các điểm và các đoạn thẳng trong hình.',
        figure: { type: 'geo', w: 320, h: 140, points: { A: [40, 45, 't'], B: [150, 45, 't'], C: [60, 115, 'b'], D: [250, 95, 'b'], E: [275, 35, 't'] }, segments: [['A', 'B'], ['C', 'D']] },
        steps: ['Các điểm: A, B, C, D, E.', 'A nối với B → đoạn thẳng AB; C nối với D → đoạn thẳng CD.', 'Điểm E không nối với điểm nào.'],
        answer: 'Có 5 điểm và 2 đoạn thẳng: AB, CD.',
      },
      {
        title: 'Đo đoạn thẳng',
        problem: 'Đoạn thẳng EG dài bao nhiêu xăng-ti-mét?',
        figure: { type: 'ruler', max: 10, from: 0, to: 4, name: 'EG' },
        steps: ['Vạch 0 của thước trùng với điểm E.', 'Điểm G ở vạch 4.'],
        answer: 'Đoạn thẳng EG dài 4 cm.',
      },
      {
        title: 'Đường thẳng hay đường cong?',
        problem: 'Trong hình, đâu là đường thẳng, đâu là đường cong?',
        figure: {
          type: 'geo', w: 320, h: 160, points: { M: [70, 40, 't'], N: [210, 60, 't'] }, lines: [['M', 'N']],
          curves: [{ d: 'M 60 130 C 110 80, 190 170, 260 110', name: 'y', at: [280, 110] }],
        },
        steps: ['Đường đi qua M và N, thẳng và được vẽ kéo dài hai phía → đường thẳng MN.', 'Đường y uốn lượn → đường cong y.'],
        answer: 'Đường thẳng MN và đường cong y.',
      },
      {
        title: 'Ba điểm thẳng hàng',
        problem: 'Trong bốn điểm A, B, C, D, ba điểm nào thẳng hàng?',
        figure: {
          type: 'geo', w: 300, h: 160, points: { A: [40, 120, 'b'], B: [140, 90, 'b'], C: [240, 60, 'b'], D: [200, 130, 'b'] },
          collinear: [['A', 'B', 'C']], notCollinear: [['A', 'B', 'D'], ['B', 'C', 'D']],
        },
        steps: ['Đặt thước thẳng đi qua A và C: điểm B cũng nằm sát mép thước.', 'Điểm D lệch xuống dưới, không nằm trên mép thước.'],
        answer: 'Ba điểm A, B, C thẳng hàng.',
      },
    ],
    practice: [
      { id: 'b25-p1', type: 'mcq', prompt: 'Trong hình có mấy điểm?', figure: { type: 'geo', w: 300, h: 130, points: { A: [50, 50, 't'], B: [150, 50, 't'], C: [90, 110, 'b'], D: [250, 90, 'b'] }, segments: [['A', 'B']] }, options: ['3', '4', '5'], answer: '4' },
      { id: 'b25-p2', type: 'mcq', prompt: 'Dùng thước nối điểm K với điểm L, ta được:', options: ['Đoạn thẳng KL', 'Đường cong KL', 'Điểm KL'], answer: 'Đoạn thẳng KL' },
      { id: 'b25-p3', type: 'fill', prompt: 'Đo độ dài đoạn thẳng AB.', figure: { type: 'ruler', max: 10, from: 0, to: 7, name: 'AB' }, tokens: ['AB dài', BLANK, 'cm'], answer: '7' },
      { id: 'b25-p4', type: 'order', prompt: 'Đoạn thẳng MN dài 7 cm, PQ dài 3 cm, HK dài 5 cm. Sắp xếp các độ dài theo thứ tự từ bé đến lớn.', numbers: ['7 cm', '3 cm', '5 cm'], direction: 'asc', answer: ['3 cm', '5 cm', '7 cm'], explain: 'Từ ngắn đến dài: PQ (3 cm), HK (5 cm), MN (7 cm).' },
      { id: 'b25-p5', type: 'operator', prompt: 'Đoạn thẳng MN dài 6 cm, đoạn thẳng PQ dài 8 cm. So sánh độ dài:', tokens: ['6 cm', BLANK, '8 cm'], options: ['>', '<', '='], answer: '<' },
      {
        id: 'b25-p6', type: 'match', prompt: 'Nối mỗi hình ảnh với hình em đã học.',
        items: [
          { left: 'Chấm mực nhỏ trên trang giấy', right: 'Điểm' },
          { left: 'Dây phơi căng thẳng giữa hai cái cọc', right: 'Đoạn thẳng' },
          { left: 'Đường viền của chiếc đĩa tròn', right: 'Đường cong' },
          { left: 'Vạch kẻ thẳng giữa đường, kéo dài mãi', right: 'Đường thẳng' },
        ],
        rightOptions: ['Đường cong', 'Điểm', 'Đường thẳng', 'Đoạn thẳng'],
      },
      {
        id: 'b25-p7', type: 'mcq', prompt: 'Ba điểm nào thẳng hàng?',
        figure: {
          type: 'geo', w: 300, h: 150, points: { E: [40, 40, 't'], G: [150, 80, 't'], H: [260, 120, 'b'], K: [220, 40, 't'] },
          collinear: [['E', 'G', 'H']], notCollinear: [['E', 'G', 'K'], ['G', 'H', 'K']],
        },
        options: ['E, G, H', 'E, G, K', 'G, H, K'], answer: 'E, G, H', hint: 'Đặt thước đi qua hai điểm rồi xem điểm thứ ba có nằm sát mép thước không.',
      },
      { id: 'b25-p8', type: 'word', prompt: 'Đoạn thẳng AB dài 9 cm, đoạn thẳng CD dài 4 cm. Hỏi đoạn thẳng AB dài hơn đoạn thẳng CD bao nhiêu xăng-ti-mét?', answer: '5', unit: 'cm', explain: 'Đoạn thẳng AB dài hơn đoạn thẳng CD là: 9 − 4 = 5 (cm).' },
    ],
    application: [
      {
        id: 'b25-a1', type: 'word',
        prompt: 'Hà dùng thước đo được chiếc bút chì dài 15 cm, chiếc bút sáp dài 8 cm. Hỏi bút chì dài hơn bút sáp bao nhiêu xăng-ti-mét?',
        answer: '7', unit: 'cm',
        explain: 'Bút chì dài hơn bút sáp là: 15 − 8 = 7 (cm).',
      },
      {
        id: 'b25-a2', type: 'mcq',
        prompt: 'Ba bạn đứng xếp hàng. Muốn kiểm tra ba bạn có đứng thẳng hàng không, em có thể dùng gì?',
        options: ['Một sợi dây căng thẳng', 'Một cái cân đĩa', 'Một ca 1 lít'], answer: 'Một sợi dây căng thẳng',
        explain: 'Sợi dây căng thẳng giống như mép thước thẳng: ba bạn cùng chạm sợi dây thì đứng thẳng hàng.',
      },
    ],
    textbook: {
      pages: [98, 99, 100, 101],
      focus: [
        { page: 98, label: 'Khám phá: điểm, đoạn thẳng; kể tên điểm, đoạn thẳng' },
        { page: 99, label: 'Kể tên đoạn thẳng; đo độ dài đoạn thẳng bằng thước' },
        { page: 100, label: 'Khám phá: đường thẳng, đường cong, ba điểm thẳng hàng' },
        { page: 101, label: 'Đ/S ba điểm thẳng hàng; tìm trong hình vẽ và sân trường' },
      ],
    },
  },

  /* ================================================================ */
  'bai-26': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 102, 103, 104, 105.',
    objectives: [
      'Nhận biết đường gấp khúc; đọc tên đường gấp khúc và các đoạn thẳng của nó.',
      'Tính độ dài đường gấp khúc.',
      'Nhận biết hình tứ giác qua hình ảnh; đếm số hình tứ giác.',
      'Tìm đồ vật có dạng đường gấp khúc, hình tứ giác.',
    ],
    warmUp: {
      text: 'Đếm các đoạn thẳng trong hình nhé!',
      figure: { type: 'geo', w: 320, h: 120, points: { A: [30, 90, 'b'], B: [110, 30, 't'], C: [190, 90, 'b'], D: [290, 40, 't'] }, segments: [['A', 'B'], ['B', 'C'], ['C', 'D']] },
      question: { id: 'b26-w1', type: 'mcq', prompt: 'Hình vẽ gồm mấy đoạn thẳng nối tiếp nhau?', options: ['2', '3', '4'], answer: '3' },
    },
    discovery: [
      {
        title: 'Đường gấp khúc',
        text: ['Đường gấp khúc MNPQ gồm ba đoạn thẳng: MN, NP, PQ.', 'Đọc tên theo thứ tự các điểm: M, N, P, Q.'],
        figure: { type: 'geo', w: 320, h: 140, points: { M: [30, 110, 'b'], N: [100, 40, 't'], P: [220, 100, 'b'], Q: [290, 40, 't'] }, segments: [['M', 'N', '3 cm'], ['N', 'P', '4 cm'], ['P', 'Q', '2 cm']] },
        sgkPage: 102,
      },
      {
        title: 'Độ dài đường gấp khúc',
        text: ['Độ dài đường gấp khúc MNPQ là tổng độ dài các đoạn thẳng MN, NP và PQ.'],
        figure: { type: 'math', lines: ['MN = 3 cm, NP = 4 cm, PQ = 2 cm', '3 cm + 4 cm + 2 cm = 9 cm'] },
        sgkPage: 102,
      },
      {
        title: 'Hình tứ giác',
        text: ['Các hình dưới đây đều là hình tứ giác.', 'Hình tứ giác có thể to, nhỏ và có nhiều dáng khác nhau.'],
        figure: {
          type: 'geo', w: 320, h: 120,
          polygons: [
            { pts: [[20, 30], [90, 30], [90, 100], [20, 100]], fill: 'blue' },
            { pts: [[110, 45], [200, 45], [200, 100], [110, 100]], fill: 'green' },
            { pts: [[215, 100], [235, 35], [280, 35], [305, 100]], fill: 'orange' },
          ],
        },
        sgkPage: 102,
      },
      {
        title: 'Hình nào là hình tứ giác?',
        text: ['Hình màu xanh ở giữa là hình tứ giác.', 'Hai hình màu hồng là hình tam giác, không phải hình tứ giác.'],
        figure: {
          type: 'geo', w: 320, h: 120,
          polygons: [
            { pts: [[20, 100], [60, 30], [100, 100]], fill: 'pink' },
            { pts: [[120, 40], [190, 30], [200, 100], [130, 90]], fill: 'blue' },
            { pts: [[220, 100], [300, 100], [260, 40]], fill: 'pink' },
          ],
        },
        sgkPage: 103,
      },
      {
        title: 'Đồ vật quanh em',
        text: ['Khung cửa sổ, bức tranh, quyển vở có dạng hình tứ giác.', 'Cái giá sách bậc thang có dạng đường gấp khúc.'],
        figure: { type: 'emoji', text: '🪟  🖼️  📒' },
        sgkPage: 104,
      },
    ],
    theory: [
      'Đường gấp khúc MNPQ gồm ba đoạn thẳng MN, NP, PQ. Đọc tên đường gấp khúc theo thứ tự các điểm.',
      'Độ dài đường gấp khúc là tổng độ dài các đoạn thẳng của nó. Ví dụ: 3 cm + 4 cm + 2 cm = 9 cm.',
      'Nhận biết hình tứ giác qua hình dạng: hình tứ giác có thể to, nhỏ, có nhiều dáng khác nhau.',
      { title: 'Nhận xét quan sát từ các hình SGK', text: 'Mỗi hình tứ giác đều được bao quanh bởi 4 đoạn thẳng; hình tam giác được bao quanh bởi 3 đoạn thẳng.' },
    ],
    examples: [
      {
        title: 'Các đoạn thẳng của đường gấp khúc',
        problem: 'Đường gấp khúc ABCDE gồm những đoạn thẳng nào?',
        figure: { type: 'geo', w: 320, h: 130, points: { A: [25, 100, 'b'], B: [95, 35, 't'], C: [165, 100, 'b'], D: [235, 35, 't'], E: [300, 95, 'b'] }, segments: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']] },
        steps: ['Đi lần lượt từ A đến E: A → B → C → D → E.', 'Mỗi lần nối hai điểm liền nhau được một đoạn thẳng.'],
        answer: 'Gồm 4 đoạn thẳng: AB, BC, CD, DE.',
      },
      {
        title: 'Tính độ dài đường gấp khúc',
        problem: 'Tính độ dài đường gấp khúc ABCD.',
        figure: { type: 'geo', w: 320, h: 130, points: { A: [30, 100, 'b'], B: [150, 100, 'b'], C: [210, 40, 't'], D: [300, 90, 'b'] }, segments: [['A', 'B', '6 cm'], ['B', 'C', '3 cm'], ['C', 'D', '5 cm']] },
        steps: ['Đường gấp khúc ABCD gồm ba đoạn: AB dài 6 cm, BC dài 3 cm, CD dài 5 cm.', 'Cộng độ dài các đoạn: 6 + 3 + 5 = 14.'],
        answer: 'Độ dài đường gấp khúc ABCD là 14 cm.',
      },
      {
        title: 'Đếm hình tứ giác',
        problem: 'Trong hình có mấy hình tứ giác?',
        figure: {
          type: 'geo', w: 320, h: 120,
          polygons: [
            { pts: [[15, 40], [85, 40], [85, 100], [15, 100]], fill: 'blue' },
            { pts: [[100, 100], [140, 35], [180, 100]], fill: 'pink' },
            { pts: [[195, 40], [255, 30], [265, 100], [200, 95]], fill: 'green' },
            { pts: [[275, 50], [310, 50], [310, 105], [275, 105]], fill: 'orange' },
          ],
        },
        steps: ['Hình thứ nhất, thứ ba và thứ tư đều có 4 đoạn thẳng bao quanh → hình tứ giác.', 'Hình thứ hai có 3 đoạn thẳng bao quanh → hình tam giác.'],
        answer: 'Có 3 hình tứ giác.',
      },
      {
        title: 'Đường gấp khúc dài hơn',
        problem: 'Con kiến bò theo đường gấp khúc gồm hai đoạn dài 25 cm và 36 cm. Hỏi con kiến bò được bao nhiêu xăng-ti-mét?',
        figure: { type: 'column', a: 25, b: 36, op: '+', result: 61, carry: true },
        steps: ['Độ dài đường gấp khúc là tổng độ dài hai đoạn: 25 + 36.', '5 cộng 6 bằng 11, viết 1, nhớ 1; 2 thêm 1 bằng 3, 3 cộng 3 bằng 6, viết 6.'],
        answer: 'Con kiến bò được 61 cm.',
      },
    ],
    practice: [
      {
        id: 'b26-p1', type: 'fill', prompt: 'Tính độ dài đường gấp khúc ABCD.',
        figure: { type: 'geo', w: 320, h: 130, points: { A: [25, 100, 'b'], B: [110, 35, 't'], C: [200, 95, 'b'], D: [295, 40, 't'] }, segments: [['A', 'B', '4 cm'], ['B', 'C', '2 cm'], ['C', 'D', '5 cm']] },
        tokens: ['4 cm', '+', '2 cm', '+', '5 cm', '=', BLANK, 'cm'], answer: '11',
      },
      { id: 'b26-p2', type: 'mcq', prompt: 'Đường gấp khúc EGH gồm mấy đoạn thẳng?', figure: { type: 'geo', w: 320, h: 120, points: { E: [40, 95, 'b'], G: [160, 35, 't'], H: [280, 95, 'b'] }, segments: [['E', 'G'], ['G', 'H']] }, options: ['1', '2', '3'], answer: '2', explain: 'Gồm hai đoạn thẳng: EG và GH.' },
      {
        id: 'b26-p3', type: 'mcq', prompt: 'Trong hình có mấy hình tứ giác?', check: { countSides: 4 },
        figure: {
          type: 'geo', w: 360, h: 120,
          polygons: [
            { pts: [[10, 40], [70, 40], [70, 100], [10, 100]], fill: 'blue' },
            { pts: [[85, 100], [115, 35], [145, 100]], fill: 'pink' },
            { pts: [[160, 45], [220, 35], [225, 100], [165, 92]], fill: 'green' },
            { pts: [[240, 40], [290, 40], [265, 100]], fill: 'pink' },
            { pts: [[300, 100], [312, 40], [340, 40], [352, 100]], fill: 'orange' },
          ],
        },
        options: ['2', '3', '4'], answer: '3',
      },
      { id: 'b26-p4', type: 'column', prompt: 'Đường gấp khúc gồm hai đoạn dài 38 cm và 47 cm. Đặt tính rồi tính độ dài đường gấp khúc (cm).', a: 38, b: 47, op: '+', answer: '85' },
      { id: 'b26-p5', type: 'operator', prompt: 'Đường gấp khúc thứ nhất gồm hai đoạn 3 cm và 4 cm; đường thứ hai gồm hai đoạn 2 cm và 6 cm. So sánh độ dài hai đường:', tokens: ['3 cm + 4 cm', BLANK, '2 cm + 6 cm'], options: ['>', '<', '='], answer: '<', explain: '3 cm + 4 cm = 7 cm; 2 cm + 6 cm = 8 cm. 7 cm < 8 cm.' },
      {
        id: 'b26-p6', type: 'match', prompt: 'Nối độ dài các đoạn của mỗi đường gấp khúc với độ dài của đường gấp khúc đó.',
        items: [
          { left: '3 cm + 5 cm', right: '8 cm' }, { left: '4 cm + 4 cm + 2 cm', right: '10 cm' },
          { left: '6 cm + 6 cm', right: '12 cm' }, { left: '2 cm + 3 cm + 4 cm', right: '9 cm' },
        ],
        rightOptions: ['10 cm', '9 cm', '12 cm', '8 cm'],
      },
      { id: 'b26-p7', type: 'order', prompt: 'Mỗi ô ghi độ dài các đoạn của một đường gấp khúc. Sắp xếp theo độ dài đường gấp khúc từ ngắn đến dài.', numbers: ['5 cm + 4 cm', '3 cm + 3 cm + 2 cm', '6 cm + 1 cm'], direction: 'asc', answer: ['6 cm + 1 cm', '3 cm + 3 cm + 2 cm', '5 cm + 4 cm'], explain: '6 cm + 1 cm = 7 cm; 3 cm + 3 cm + 2 cm = 8 cm; 5 cm + 4 cm = 9 cm.' },
      { id: 'b26-p8', type: 'mcq', prompt: 'Đồ vật nào có dạng hình tứ giác?', options: ['Khung cửa sổ', 'Quả bóng', 'Chiếc đĩa tròn'], answer: 'Khung cửa sổ' },
    ],
    application: [
      {
        id: 'b26-a1', type: 'word',
        prompt: 'Ốc sên bò từ nhà đến gốc cây dài 15 cm, từ gốc cây đến bông hoa dài 24 cm, rồi từ bông hoa đến tảng đá dài 11 cm. Hỏi ốc sên đã bò bao nhiêu xăng-ti-mét?',
        answer: '50', unit: 'cm',
        explain: 'Ốc sên đã bò là: 15 + 24 + 11 = 50 (cm).',
      },
      {
        id: 'b26-a2', type: 'mcq',
        prompt: 'Đường A gồm hai đoạn 4 cm và 5 cm. Đường B gồm ba đoạn 3 cm, 3 cm và 4 cm. Đường nào dài hơn?',
        options: ['Đường A', 'Đường B'], answer: 'Đường B',
        explain: 'Đường A: 4 cm + 5 cm = 9 cm. Đường B: 3 cm + 3 cm + 4 cm = 10 cm.',
      },
    ],
    textbook: {
      pages: [102, 103, 104, 105],
      focus: [
        { page: 102, label: 'Khám phá: đường gấp khúc MNPQ và độ dài; hình tứ giác' },
        { page: 103, label: 'Kể tên đường gấp khúc; đếm hình tứ giác; tính độ dài ABCD' },
        { page: 104, label: 'Đồ vật dạng gấp khúc, tứ giác; đếm tứ giác trong hình ghép' },
        { page: 105, label: 'Đường chạy qua bãi cỏ; tính độ dài; đường nào dài hơn' },
      ],
    },
  },

  /* ================================================================ */
  'bai-27': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 106, 107, 108, 109.',
    objectives: [
      'Gấp, cắt giấy để tạo hình vuông, hình chữ nhật, hình tam giác; ghép, xếp thành hình mới.',
      'Vẽ đoạn thẳng có độ dài cho trước bằng thước (theo 4 bước).',
      'Đo độ dài đoạn thẳng.',
    ],
    warmUp: {
      text: 'Ôn lại tên các hình đã học ở lớp 1.',
      figure: { type: 'geo', w: 200, h: 120, polygons: [{ pts: [[55, 15], [145, 15], [145, 105], [55, 105]], fill: 'blue' }] },
      question: { id: 'b27-w1', type: 'mcq', prompt: 'Hình này là hình gì?', options: ['Hình vuông', 'Hình tam giác', 'Hình tròn'], answer: 'Hình vuông' },
    },
    discovery: [
      {
        title: 'Gấp, cắt hình vuông',
        text: ['Gấp chéo tờ giấy hình chữ nhật theo nét đứt chéo, cho mép trên trùng với mép bên trái.', 'Cắt theo nét đứt ngang: được một hình vuông và một hình chữ nhật nhỏ.'],
        figure: {
          type: 'geo', w: 320, h: 190,
          polygons: [{ pts: [[100, 10], [220, 10], [220, 180], [100, 180]], fill: 'blue' }],
          points: { F1: [100, 10, 'hide'], F2: [220, 130, 'hide'], C1: [100, 130, 'hide'], C2: [220, 130, 'hide'] },
          dashed: [['F1', 'F2'], ['C1', 'C2']],
        },
        sgkPage: 106,
      },
      {
        title: 'Cắt hình vuông thành 4 hình tam giác',
        text: ['Gấp hình vuông theo hai đường chéo rồi cắt ra.', 'Được 4 hình tam giác giống nhau, dùng để xếp thành nhiều hình mới.'],
        figure: SQUARE_4_TRIANGLES,
        sgkPage: 106,
      },
      {
        title: 'Cắt, ghép thành hình vuông',
        text: ['Mẫu SGK: băng giấy gồm 4 ô vuông. Cắt theo nét đứt ở giữa được hai phần, mỗi phần có 2 ô vuông.', 'Đặt hai phần sát vào nhau, phần này ở trên phần kia, thì ghép được một hình vuông.'],
        figure: {
          type: 'geo',
          w: 330,
          h: 120,
          polygons: [
            { pts: [[10, 40], [50, 40], [50, 80], [10, 80]], fill: 'blue' },
            { pts: [[50, 40], [90, 40], [90, 80], [50, 80]], fill: 'blue' },
            { pts: [[90, 40], [130, 40], [130, 80], [90, 80]], fill: 'green' },
            { pts: [[130, 40], [170, 40], [170, 80], [130, 80]], fill: 'green' },
            { pts: [[240, 20], [280, 20], [280, 60], [240, 60]], fill: 'blue' },
            { pts: [[280, 20], [320, 20], [320, 60], [280, 60]], fill: 'blue' },
            { pts: [[240, 60], [280, 60], [280, 100], [240, 100]], fill: 'green' },
            { pts: [[280, 60], [320, 60], [320, 100], [280, 100]], fill: 'green' },
          ],
          points: { K1: [90, 26, 'hide'], K2: [90, 94, 'hide'] },
          dashed: [['K1', 'K2']],
          caption: 'Băng 4 ô vuông cắt ở giữa (nét đứt), ghép hai phần thành hình vuông',
        },
        sgkPage: 107,
      },
      {
        title: 'Vẽ đoạn thẳng dài 5 cm',
        text: ['Bước 1: Chấm một điểm A. Bước 2: Đặt vạch 0 của thước trùng với điểm A.', 'Bước 3: Chấm điểm B tại vạch 5. Bước 4: Nối A với B, được đoạn thẳng AB dài 5 cm.'],
        figure: { type: 'ruler', max: 10, from: 0, to: 5, name: 'AB' },
        sgkPage: 108,
      },
      {
        title: 'Đo đoạn thẳng',
        text: ['Đặt vạch 0 trùng với điểm C, đọc số ở điểm D.', 'Điểm D ở vạch 8: đoạn thẳng CD dài 8 cm.'],
        figure: { type: 'ruler', max: 10, from: 0, to: 8, name: 'CD' },
        sgkPage: 109,
      },
    ],
    theory: [
      'Có thể gấp, cắt giấy để được hình vuông, hình chữ nhật, hình tam giác rồi ghép, xếp thành hình mới.',
      'Vẽ đoạn thẳng có độ dài cho trước (4 bước): chấm một điểm; đặt vạch 0 của thước trùng với điểm đó; chấm một điểm ở vạch cần vẽ; nối hai điểm.',
      'Đo đoạn thẳng: đặt vạch 0 trùng với một đầu, đọc số ở đầu kia.',
    ],
    examples: [
      {
        title: 'Vẽ đoạn thẳng',
        problem: 'Vẽ đoạn thẳng MN dài 6 cm.',
        figure: { type: 'ruler', max: 10, from: 0, to: 6, name: 'MN' },
        steps: ['Bước 1: Chấm điểm M.', 'Bước 2: Đặt vạch 0 của thước trùng với điểm M.', 'Bước 3: Chấm điểm N tại vạch 6.', 'Bước 4: Nối M với N.'],
        answer: 'Được đoạn thẳng MN dài 6 cm.',
      },
      {
        title: 'Đo đoạn thẳng',
        problem: 'Đoạn thẳng PQ dài bao nhiêu xăng-ti-mét?',
        figure: { type: 'ruler', max: 10, from: 0, to: 9, name: 'PQ' },
        steps: ['Vạch 0 trùng với điểm P.', 'Điểm Q ở vạch 9.'],
        answer: 'Đoạn thẳng PQ dài 9 cm.',
      },
      {
        title: 'Ghép hai hình tam giác',
        problem: 'Cắt một hình vuông theo một đường chéo được hai hình tam giác. Ghép lại như cũ thì được hình gì?',
        figure: { type: 'geo', w: 200, h: 160, polygons: [{ pts: [[30, 15], [160, 15], [160, 145]], fill: 'blue' }, { pts: [[30, 15], [160, 145], [30, 145]], fill: 'green' }] },
        steps: ['Hai hình tam giác vừa khít nhau theo đường cắt.', 'Ghép lại đúng chỗ cũ thì được lại hình vuông ban đầu.'],
        answer: 'Được hình vuông.',
      },
      {
        title: 'Vẽ nối tiếp hai đoạn thẳng',
        problem: 'Vẽ đoạn thẳng AB dài 5 cm, rồi vẽ tiếp đoạn thẳng BC dài 3 cm để được đường gấp khúc ABC. Đường gấp khúc ABC dài bao nhiêu?',
        figure: { type: 'geo', w: 300, h: 130, points: { A: [30, 100, 'b'], B: [180, 100, 'b'], C: [260, 40, 't'] }, segments: [['A', 'B', '5 cm'], ['B', 'C', '3 cm']] },
        steps: ['Đường gấp khúc ABC gồm hai đoạn AB và BC.', '5 cm + 3 cm = 8 cm.'],
        answer: 'Đường gấp khúc ABC dài 8 cm.',
      },
    ],
    practice: [
      { id: 'b27-p1', type: 'mcq', prompt: 'Khi vẽ đoạn thẳng dài 8 cm, vạch 0 của thước phải đặt ở đâu?', options: ['Trùng với điểm vừa chấm', 'Ở giữa đoạn thẳng', 'Ở vạch số 8'], answer: 'Trùng với điểm vừa chấm' },
      { id: 'b27-p2', type: 'fill', prompt: 'Đo độ dài đoạn thẳng EG.', figure: { type: 'ruler', max: 10, from: 0, to: 4, name: 'EG' }, tokens: ['EG dài', BLANK, 'cm'], answer: '4' },
      {
        id: 'b27-p3', type: 'mcq', prompt: 'Bạn Tú đo đoạn thẳng AB như hình và nói: “AB dài 6 cm”. Tú nói đúng hay sai?',
        figure: { type: 'ruler', max: 10, from: 1, to: 6, name: 'AB' },
        options: ['Đúng', 'Sai'], answer: 'Sai',
        explain: 'Điểm A không đặt ở vạch 0 nên không đọc ngay số ở điểm B được. Phải đặt vạch 0 trùng với điểm A rồi mới đọc số ở điểm B.',
      },
      { id: 'b27-p4', type: 'mcq', prompt: 'Cắt hình vuông theo hai đường chéo thì được mấy hình tam giác?', figure: SQUARE_4_TRIANGLES, check: { countSides: 3 }, options: ['2', '3', '4'], answer: '4' },
      { id: 'b27-p5', type: 'word', prompt: 'Em vẽ đoạn thẳng AB dài 7 cm, rồi vẽ đoạn thẳng CD dài hơn đoạn thẳng AB 4 cm. Hỏi đoạn thẳng CD dài bao nhiêu xăng-ti-mét?', answer: '11', unit: 'cm', explain: 'Đoạn thẳng CD dài là: 7 + 4 = 11 (cm).' },
      { id: 'b27-p6', type: 'operator', prompt: 'Vẽ nối tiếp một đoạn 5 cm với một đoạn 5 cm trên cùng một đường thẳng, được một đoạn thẳng dài hơn. So sánh với đoạn thẳng 9 cm:', tokens: ['5 cm + 5 cm', BLANK, '9 cm'], options: ['>', '<', '='], answer: '>', explain: '5 cm + 5 cm = 10 cm, mà 10 cm > 9 cm.' },
      {
        id: 'b27-p7', type: 'match', prompt: 'Nối mỗi bước vẽ đoạn thẳng với việc cần làm.',
        items: [
          { left: 'Bước 1', right: 'Chấm một điểm' }, { left: 'Bước 2', right: 'Đặt vạch 0 trùng với điểm đó' },
          { left: 'Bước 3', right: 'Chấm điểm ở vạch cần vẽ' }, { left: 'Bước 4', right: 'Nối hai điểm' },
        ],
        rightOptions: ['Nối hai điểm', 'Chấm điểm ở vạch cần vẽ', 'Chấm một điểm', 'Đặt vạch 0 trùng với điểm đó'],
      },
      { id: 'b27-p8', type: 'column', prompt: 'Lan nối hai dải ruy băng dài 26 cm và 18 cm (không chồng lên nhau). Đặt tính rồi tính độ dài dải ruy băng sau khi nối (cm).', a: 26, b: 18, op: '+', answer: '44' },
    ],
    application: [
      {
        id: 'b27-a1', type: 'word',
        prompt: 'Mai có một băng giấy dài 30 cm. Mai cắt đi một đoạn dài 12 cm. Hỏi băng giấy còn lại dài bao nhiêu xăng-ti-mét?',
        answer: '18', unit: 'cm',
        explain: 'Băng giấy còn lại dài là: 30 − 12 = 18 (cm).',
      },
      {
        id: 'b27-a2', type: 'mcq', prompt: 'Hình ngôi nhà được ghép từ những hình nào?',
        figure: { type: 'geo', w: 220, h: 170, polygons: [{ pts: [[60, 70], [160, 70], [160, 160], [60, 160]], fill: 'blue' }, { pts: [[50, 70], [110, 15], [170, 70]], fill: 'orange' }] },
        options: ['Một hình vuông và một hình tam giác', 'Hai hình vuông', 'Ba hình tam giác'], answer: 'Một hình vuông và một hình tam giác',
      },
    ],
    textbook: {
      pages: [106, 107, 108, 109],
      focus: [
        { page: 106, label: 'Gấp, cắt hình vuông; cắt 4 hình tam giác và xếp hình' },
        { page: 107, label: 'Cắt, ghép thành hình vuông; ghép hai hình' },
        { page: 108, label: 'Khám phá: vẽ đoạn thẳng theo 4 bước; vẽ đoạn thẳng AB, CD' },
        { page: 109, label: 'Đo độ dài đoạn thẳng; đo các đoạn thẳng ở hình ngôi nhà' },
      ],
    },
  },

  /* ================================================================ */
  'bai-28': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 110, 111.',
    objectives: [
      'Củng cố nhận biết đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng.',
      'Kể tên các đoạn thẳng tạo bởi ba điểm thẳng hàng.',
      'Đếm hình tứ giác trong hình ghép.',
      'Tính độ dài đường gấp khúc trong tình huống thực tế.',
    ],
    warmUp: {
      text: 'Ôn lại bài trước nhé!',
      question: { id: 'b28-w1', type: 'mcq', prompt: 'Ba điểm cùng nằm trên một đường thẳng được gọi là:', options: ['Ba điểm thẳng hàng', 'Đường gấp khúc', 'Đoạn thẳng'], answer: 'Ba điểm thẳng hàng' },
    },
    discovery: [
      {
        title: 'Nhận biết các hình đã học',
        text: ['BC là đoạn thẳng (dừng ở hai điểm B và C). DE là đường thẳng (kéo dài hai phía).', 'x là đường cong. A là một điểm.'],
        figure: {
          type: 'geo', w: 340, h: 160,
          points: { B: [30, 35, 'b'], C: [130, 35, 'b'], A: [60, 100, 't'], D: [170, 135, 'b'], E: [300, 85, 't'] },
          segments: [['B', 'C']], lines: [['D', 'E']],
          curves: [{ d: 'M 170 30 C 210 0, 250 60, 300 20', name: 'x', at: [235, 62] }],
        },
        sgkPage: 110,
      },
      {
        title: 'Ba điểm M, N, P có thẳng hàng không?',
        text: [
          'Cũng trong hình vẽ bài 1 (SGK trang 110), câu c) ghi: “Ba điểm M, N, P thẳng hàng”. Đường thẳng MN đi qua hai điểm M và N.',
          'Ba điểm thẳng hàng phải cùng nằm trên một đường thẳng. Điểm P không nằm trên đường thẳng MN, nên ba điểm M, N, P không thẳng hàng: câu c) sai.',
        ],
        figure: { type: 'geo', w: 300, h: 130, points: { N: [60, 30, 't'], M: [240, 105, 'b'], P: [80, 105, 'b'] }, lines: [['N', 'M']], notCollinear: [['M', 'N', 'P']] },
        sgkPage: 110,
      },
      {
        title: 'Ba điểm thẳng hàng và các đoạn thẳng',
        text: ['A, B, C thẳng hàng, B ở giữa.', 'Có 3 đoạn thẳng: AB, BC và AC.'],
        figure: { type: 'geo', w: 320, h: 90, points: { A: [40, 50, 't'], B: [160, 50, 't'], C: [280, 50, 't'] }, segments: [['A', 'C']], collinear: [['A', 'B', 'C']] },
        sgkPage: 110,
      },
      {
        title: 'Đếm hình tứ giác trong hình ghép',
        text: ['Đường kẻ chia hình chữ nhật thành 2 hình tứ giác nhỏ.', 'Cả hình lớn cũng là một hình tứ giác. Vậy có 3 hình tứ giác.'],
        figure: {
          type: 'geo', w: 300, h: 140,
          polygons: [{ pts: [[30, 20], [270, 20], [270, 120], [30, 120]], fill: 'blue' }],
          points: { P: [140, 20, 'hide'], Q: [170, 120, 'hide'] }, segments: [['P', 'Q']],
        },
        sgkPage: 111,
      },
      {
        title: 'Quãng đường gấp khúc',
        text: ['Kiến đi từ A qua B, C rồi đến D.', 'Quãng đường kiến đi: 15 cm + 25 cm + 20 cm = 60 cm.'],
        figure: { type: 'geo', w: 320, h: 140, points: { A: [30, 110, 'b'], B: [110, 40, 't'], C: [220, 110, 'b'], D: [295, 50, 't'] }, segments: [['A', 'B', '15 cm'], ['B', 'C', '25 cm'], ['C', 'D', '20 cm']] },
        sgkPage: 111,
      },
    ],
    theory: [
      { title: 'Nhận xét (ôn lại từ Bài 25)', text: 'Đoạn thẳng dừng ở hai điểm; đường thẳng được vẽ kéo dài hai phía; đường cong là đường không thẳng; ba điểm thẳng hàng cùng nằm trên một đường thẳng.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 110', text: 'Với ba điểm thẳng hàng A, B, C (B ở giữa), ta có 3 đoạn thẳng: AB, BC và AC.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 111', text: 'Khi đếm hình tứ giác trong hình ghép, đếm các hình nhỏ rồi đếm cả những hình được ghép từ nhiều hình nhỏ.' },
      'Độ dài đường gấp khúc (quãng đường gồm nhiều đoạn) là tổng độ dài các đoạn thẳng.',
    ],
    examples: [
      {
        title: 'Đúng hay sai?',
        problem: 'Bạn Bi nói: “Trong hình có đường thẳng MN”. Bi nói đúng hay sai?',
        figure: { type: 'geo', w: 260, h: 80, points: { M: [40, 45, 't'], N: [200, 45, 't'] }, segments: [['M', 'N']] },
        steps: ['Đường nối M và N dừng ở hai điểm M, N, không được vẽ kéo dài.', 'Đó là đoạn thẳng MN.'],
        answer: 'Sai. Đó là đoạn thẳng MN.',
      },
      {
        title: 'Kể tên các đoạn thẳng',
        problem: 'Ba điểm E, G, H thẳng hàng như hình. Kể tên các đoạn thẳng.',
        figure: { type: 'geo', w: 320, h: 90, points: { E: [40, 50, 't'], G: [140, 50, 't'], H: [280, 50, 't'] }, segments: [['E', 'H']], collinear: [['E', 'G', 'H']] },
        steps: ['Nối E với G: đoạn thẳng EG.', 'Nối G với H: đoạn thẳng GH. Nối E với H: đoạn thẳng EH.'],
        answer: 'Có 3 đoạn thẳng: EG, GH, EH.',
      },
      {
        title: 'Đếm hình tứ giác',
        problem: 'Trong hình có mấy hình tứ giác?',
        figure: {
          type: 'geo', w: 240, h: 140,
          polygons: [{ pts: [[40, 20], [200, 20], [200, 120], [40, 120]], fill: 'green' }],
          points: { P: [120, 20, 'hide'], Q: [120, 120, 'hide'] }, segments: [['P', 'Q']],
        },
        steps: ['Đường kẻ chia hình thành 2 hình tứ giác nhỏ.', 'Hình lớn bên ngoài cũng là một hình tứ giác.', '2 + 1 = 3.'],
        answer: 'Có 3 hình tứ giác.',
      },
      {
        title: 'Đường gấp khúc 4 đoạn',
        problem: 'Đường gấp khúc ABCDE gồm 4 đoạn, mỗi đoạn dài 5 cm. Tính độ dài đường gấp khúc.',
        figure: { type: 'geo', w: 340, h: 130, points: { A: [20, 100, 'b'], B: [95, 40, 't'], C: [170, 100, 'b'], D: [245, 40, 't'], E: [320, 100, 'b'] }, segments: [['A', 'B', '5 cm'], ['B', 'C', '5 cm'], ['C', 'D', '5 cm'], ['D', 'E', '5 cm']] },
        steps: ['Cộng độ dài 4 đoạn: 5 + 5 + 5 + 5.', '5 + 5 + 5 + 5 = 20.'],
        answer: 'Đường gấp khúc ABCDE dài 20 cm.',
      },
    ],
    practice: [
      {
        id: 'b28-p1', type: 'mcq', prompt: 'Đúng hay sai: Hình vẽ BC dưới đây là một đường thẳng.',
        figure: { type: 'geo', w: 260, h: 80, points: { B: [40, 45, 't'], C: [210, 45, 't'] }, segments: [['B', 'C']] },
        options: ['Đúng', 'Sai'], answer: 'Sai', explain: 'BC dừng ở hai điểm B và C nên là đoạn thẳng BC.',
      },
      { id: 'b28-p2', type: 'mcq', prompt: 'Ba điểm A, B, C thẳng hàng, B ở giữa A và C. Có tất cả mấy đoạn thẳng nối hai trong ba điểm đó?', options: ['2', '3', '4'], answer: '3', explain: 'Có 3 đoạn thẳng: AB, BC, AC.' },
      {
        id: 'b28-p3', type: 'mcq', prompt: 'Mỗi điểm là chỗ một bạn đứng trên sân. Ba bạn nào đứng thẳng hàng?',
        figure: {
          type: 'geo', w: 320, h: 150, points: { A: [30, 30, 't'], B: [130, 70, 't'], C: [230, 110, 'b'], D: [60, 120, 'b'], E: [250, 30, 't'] },
          collinear: [['A', 'B', 'C']], notCollinear: [['A', 'D', 'E'], ['B', 'D', 'E']],
        },
        options: ['A, B, C', 'A, D, E', 'B, D, E'], answer: 'A, B, C',
      },
      {
        id: 'b28-p4', type: 'fill', prompt: 'Đếm số hình tứ giác trong hình (kể cả hình lớn).',
        figure: {
          type: 'geo', w: 300, h: 150,
          polygons: [{ pts: [[30, 20], [270, 20], [270, 130], [30, 130]], fill: 'orange' }],
          points: { P: [30, 60, 'hide'], Q: [270, 90, 'hide'] }, segments: [['P', 'Q']],
        },
        tokens: ['Có', BLANK, 'hình tứ giác'], answer: '3', explain: '2 hình tứ giác nhỏ (trên và dưới) và 1 hình lớn: 2 + 1 = 3.',
      },
      { id: 'b28-p5', type: 'column', prompt: 'Đường gấp khúc gồm hai đoạn dài 46 cm và 27 cm. Đặt tính rồi tính độ dài đường gấp khúc (cm).', a: 46, b: 27, op: '+', answer: '73' },
      { id: 'b28-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['20 cm + 30 cm + 10 cm', BLANK, '50 cm'], options: ['>', '<', '='], answer: '>', explain: '20 cm + 30 cm + 10 cm = 60 cm, mà 60 cm > 50 cm.' },
      {
        id: 'b28-p7', type: 'match', prompt: 'Nối độ dài các đoạn của mỗi đường gấp khúc với độ dài của nó.',
        items: [
          { left: '12 cm + 8 cm', right: '20 cm' }, { left: '25 cm + 25 cm', right: '50 cm' },
          { left: '30 cm + 9 cm', right: '39 cm' }, { left: '17 cm + 6 cm', right: '23 cm' },
        ],
        rightOptions: ['39 cm', '23 cm', '50 cm', '20 cm'],
      },
      { id: 'b28-p8', type: 'order', prompt: 'Mỗi ô ghi độ dài các đoạn của một đường gấp khúc. Sắp xếp theo độ dài từ ngắn đến dài.', numbers: ['10 cm + 15 cm', '12 cm + 9 cm', '8 cm + 8 cm + 8 cm'], direction: 'asc', answer: ['12 cm + 9 cm', '8 cm + 8 cm + 8 cm', '10 cm + 15 cm'], explain: '12 cm + 9 cm = 21 cm; 8 cm + 8 cm + 8 cm = 24 cm; 10 cm + 15 cm = 25 cm.' },
    ],
    application: [
      {
        id: 'b28-a1', type: 'word',
        prompt: 'Chú kiến đi từ tổ đến bông hoa dài 18 cm, từ bông hoa đến chiếc lá dài 27 cm, rồi từ chiếc lá về tổ dài 15 cm. Hỏi chú kiến đã đi tất cả bao nhiêu xăng-ti-mét?',
        answer: '60', unit: 'cm',
        explain: 'Chú kiến đã đi tất cả là: 18 + 27 + 15 = 60 (cm).',
      },
      {
        id: 'b28-a2', type: 'word',
        prompt: 'Đường gấp khúc ABC dài 40 cm, trong đó đoạn thẳng AB dài 15 cm. Hỏi đoạn thẳng BC dài bao nhiêu xăng-ti-mét?',
        answer: '25', unit: 'cm',
        explain: 'Đoạn thẳng BC dài là: 40 − 15 = 25 (cm).',
      },
    ],
    textbook: {
      pages: [110, 111],
      focus: [
        { page: 110, label: 'Đ/S: đoạn thẳng, đường thẳng, ba điểm thẳng hàng, đường cong; kể tên đoạn thẳng' },
        { page: 111, label: 'Đếm hình tứ giác; ba bạn đứng thẳng hàng; quãng đường ốc sên' },
      ],
    },
  },
};
