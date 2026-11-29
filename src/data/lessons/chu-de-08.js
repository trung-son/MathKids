/**
 * CHỦ ĐỀ 8 – PHÉP NHÂN, PHÉP CHIA (Bài 37 – Bài 45)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 4 – 33
 * (= trang PDF 5 – 34). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Quy ước SGK (tr.4, 5, 7, 27): "Mỗi đĩa có 2 quả cam, 3 đĩa" → 2 × 3 (số trong mỗi nhóm × số nhóm).
 * Bộ kiểm tra xác minh quy ước này qua hình `equalGroups` và các kiểm tra `mulExpr`, `mulWord`.
 *
 * SGK phát biểu trực tiếp (ghi dạng chuỗi trong "Ghi nhớ"):
 *   – Chuyển 2 + 2 + 2 = 6 thành phép nhân 2 × 3 = 6; đọc "Hai nhân ba bằng sáu"; dấu × là dấu nhân. (tr.4)
 *   – 3 × 5 = 15: 3, 5 là thừa số, 15 là tích; 3 × 5 cũng gọi là tích.                          (tr.7)
 *   – "Hai được lấy một lần là hai, ta có hai nhân một bằng hai."                                  (tr.9)
 *   – 6 : 3 = 2 (chia đều thành 3 phần), 6 : 2 = 3 (chia thành các phần, mỗi phần 2); dấu : là dấu chia. (tr.15)
 *   – 10 : 2 = 5: 10 là số bị chia, 2 là số chia, 5 là thương; 10 : 2 cũng gọi là thương.            (tr.18)
 *   – "Lập bảng chia 2 từ bảng nhân 2", "Lập bảng chia 5 từ bảng nhân 5".                          (tr.21, 24)
 *   – Các ô "Nhận xét" của SGK (tr.4, 8, 9, 12, 15) được ghi kèm chữ "SGK nhận xét".
 * Rút ra từ bài tập (ghi dạng { title: 'Nhận xét …' }): đổi chỗ thừa số (SGK chỉ nêu 5 × 3 = 3 × 5),
 * nhân/chia với 1 và chia cho chính nó (tr.29, 30 chỉ có bài tập), quan hệ đếm thêm 2/5 với bảng nhân.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const TABLE_MUL_DIV = (a) => ({
  type: 'table', head: [`Bảng nhân ${a}`, `Bảng chia ${a}`],
  rows: Array.from({ length: 10 }, (_, i) => [`${a} × ${i + 1} = ${a * (i + 1)}`, `${a * (i + 1)} : ${a} = ${i + 1}`]),
});
const ADD_STEPS = (n, times) => Array.from({ length: times }, () => ['+', n]);

export const TOPIC_08_LESSONS = {
  /* ================================================================ */
  'bai-37': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 4, 5, 6.',
    objectives: [
      'Nhận biết phép nhân từ phép cộng các số hạng bằng nhau.',
      'Đọc, viết phép nhân; biết dấu × là dấu nhân.',
      'Viết phép cộng các số hạng bằng nhau thành phép nhân và ngược lại.',
      'Tìm phép nhân phù hợp với hình vẽ, tình huống.',
    ],
    warmUp: {
      text: 'Cùng ôn phép cộng nhé!',
      question: { id: 'b37-w1', type: 'mcq', prompt: 'Tính: 2 + 2 + 2 = ?', options: ['4', '6', '8'], answer: '6', explain: '2 + 2 + 2 = 6.' },
    },
    discovery: [
      {
        title: 'Mỗi đĩa có 2 quả cam',
        text: [
          'Mỗi đĩa có 2 quả cam. 3 đĩa như vậy có tất cả 6 quả cam: 2 + 2 + 2 = 6.',
          'Ta chuyển 2 + 2 + 2 = 6 thành phép nhân: 2 × 3 = 6.',
          'Đọc là: Hai nhân ba bằng sáu. Dấu × là dấu nhân.',
        ],
        figure: { type: 'equalGroups', groups: 3, each: 2, unit: 'đĩa', item: 'quả cam', expr: '2 × 3 = 6' },
        sgkPage: 4,
      },
      {
        title: 'Mỗi đĩa có 3 quả cam',
        text: [
          'Mỗi đĩa có 3 quả cam. 2 đĩa như vậy có tất cả 6 quả cam: 3 + 3 = 6.',
          'Ta chuyển 3 + 3 = 6 thành phép nhân: 3 × 2 = 6. Đọc là: Ba nhân hai bằng sáu.',
        ],
        figure: { type: 'equalGroups', groups: 2, each: 3, unit: 'đĩa', item: 'quả cam', expr: '3 × 2 = 6' },
        sgkPage: 4,
      },
      {
        title: 'Nhận xét của SGK',
        text: ['SGK nhận xét: 2 × 3 = 2 + 2 + 2 và 3 × 2 = 3 + 3.', 'Số 2 được lấy 3 lần nên viết 2 × 3. Số 3 được lấy 2 lần nên viết 3 × 2.'],
        figure: { type: 'math', lines: ['2 × 3 = 2 + 2 + 2 = 6', '3 × 2 = 3 + 3 = 6'] },
        sgkPage: 4,
      },
      {
        title: 'Tìm phép nhân thích hợp',
        text: ['Mỗi bể có 4 con cá. Có 5 bể như vậy.', 'Số 4 được lấy 5 lần: 4 + 4 + 4 + 4 + 4 = 20. Phép nhân thích hợp: 4 × 5 = 20.'],
        figure: { type: 'equalGroups', groups: 5, each: 4, unit: 'bể', item: 'con cá', expr: '4 × 5 = 20', color: 'red' },
        sgkPage: 5,
      },
      {
        title: 'Tìm phép nhân phù hợp với câu hỏi',
        text: [
          'Mẫu SGK: mỗi bàn có 2 cái ghế, có 6 bàn. Số 2 được lấy 6 lần: 2 × 6 = 12 cái ghế.',
          'Mỗi quạt có 4 cánh, có 4 quạt: 4 × 4 = 16. Mỗi hộp có 6 bút chì màu, có 3 hộp: 6 × 3 = 18. Mỗi con thỏ có 2 tai, có 5 con thỏ: 2 × 5 = 10.',
        ],
        figure: { type: 'table', head: ['Câu hỏi', 'Phép tính', 'Kết quả'], rows: [['Có bao nhiêu cái ghế?', '2 × 6', '12'], ['Có bao nhiêu cánh quạt?', '4 × 4', '16'], ['Có bao nhiêu bút chì màu?', '6 × 3', '18'], ['Có bao nhiêu cái tai thỏ?', '2 × 5', '10']] },
        sgkPage: 6,
      },
    ],
    theory: [
      'Phép cộng các số hạng bằng nhau chuyển được thành phép nhân. Ví dụ: 2 + 2 + 2 = 6 chuyển thành 2 × 3 = 6.',
      '2 × 3 = 6 đọc là: Hai nhân ba bằng sáu. Dấu × là dấu nhân.',
      'SGK nhận xét: 2 × 3 = 2 + 2 + 2; 3 × 2 = 3 + 3.',
      { title: 'Nhận xét rút ra từ các ví dụ SGK trang 4, 5', text: 'Khi mỗi nhóm có số đồ vật bằng nhau, ta viết phép nhân: số đồ vật ở mỗi nhóm × số nhóm. Ví dụ: mỗi đĩa 2 quả cam, có 3 đĩa → 2 × 3.' },
    ],
    examples: [
      {
        title: 'Viết thành phép nhân',
        problem: 'Viết 5 + 5 + 5 + 5 = 20 thành phép nhân.',
        figure: { type: 'equalGroups', groups: 4, each: 5, unit: 'nhóm', item: 'chấm tròn', expr: '5 × 4 = 20', color: 'blue' },
        steps: ['Số hạng 5 được lấy 4 lần.', 'Viết thành phép nhân: 5 × 4 = 20.'],
        answer: '5 + 5 + 5 + 5 = 20 viết thành 5 × 4 = 20.',
      },
      {
        title: 'Viết thành phép cộng',
        problem: 'Viết phép nhân 4 × 2 = 8 thành phép cộng các số hạng bằng nhau.',
        steps: ['4 × 2: số 4 được lấy 2 lần.', 'Viết: 4 × 2 = 4 + 4 = 8.'],
        answer: '4 + 4 = 8.',
      },
      {
        title: 'Tính bằng cách cộng',
        problem: 'Tính 6 × 3 (theo mẫu: 5 × 4 = 5 + 5 + 5 + 5 = 20).',
        steps: ['6 × 3 là 6 được lấy 3 lần: 6 × 3 = 6 + 6 + 6.', '6 + 6 + 6 = 18.'],
        answer: '6 × 3 = 18.',
      },
      {
        title: 'Phép nhân từ hình vẽ',
        problem: 'Mỗi túi có 3 quả táo. Có 4 túi như vậy. Viết phép nhân để tìm số quả táo.',
        figure: { type: 'equalGroups', groups: 4, each: 3, unit: 'túi', item: 'quả táo', color: 'red' },
        steps: ['Mỗi túi 3 quả táo: số được lấy là 3.', 'Có 4 túi: 3 được lấy 4 lần.', '3 × 4 = 3 + 3 + 3 + 3 = 12.'],
        answer: '3 × 4 = 12. Có 12 quả táo.',
      },
    ],
    practice: [
      { id: 'b37-p1', type: 'fill', prompt: 'Viết 3 + 3 + 3 + 3 + 3 = 15 thành phép nhân.', tokens: ['3', '×', BLANK, '=', '15'], answer: '5', explain: 'Số 3 được lấy 5 lần: 3 × 5 = 15.' },
      { id: 'b37-p2', type: 'fill', prompt: 'Tính 2 × 4 bằng cách viết thành phép cộng: 2 × 4 = 2 + 2 + 2 + 2.', tokens: ['2 + 2 + 2 + 2', '=', BLANK], answer: '8', explain: '2 × 4 = 2 + 2 + 2 + 2 = 8.' },
      {
        id: 'b37-p3', type: 'mcq', prompt: 'Mỗi lọ có 5 bông hoa. Có 3 lọ như vậy. Phép nhân nào thích hợp?',
        figure: { type: 'equalGroups', groups: 3, each: 5, unit: 'lọ', item: 'bông hoa', color: 'red', hideCaption: true }, check: { kind: 'mulExpr', each: 5, groups: 3 },
        options: ['5 × 3 = 15', '3 × 5 = 15', '5 + 3 = 8'], answer: '5 × 3 = 15',
        explain: 'Số bông hoa ở mỗi lọ (5) được lấy 3 lần, nên viết 5 × 3 (như SGK: số ở mỗi nhóm viết trước).',
      },
      {
        id: 'b37-p4', type: 'fill', prompt: 'Mỗi hộp có 4 cái bánh. Có 2 hộp. Có tất cả bao nhiêu cái bánh?',
        figure: { type: 'equalGroups', groups: 2, each: 4, unit: 'hộp', item: 'cái bánh', color: 'purple', hideCaption: true }, check: { kind: 'groups' },
        tokens: ['4 × 2', '=', BLANK], answer: '8', explain: '4 × 2 = 4 + 4 = 8.',
      },
      {
        id: 'b37-p5', type: 'match', prompt: 'Nối mỗi phép cộng với phép nhân tương ứng.', check: { kind: 'repeatAdd' },
        items: [
          { left: '5 + 5 + 5', right: '5 × 3' }, { left: '2 + 2 + 2 + 2', right: '2 × 4' },
          { left: '4 + 4', right: '4 × 2' }, { left: '3 + 3 + 3 + 3 + 3', right: '3 × 5' },
        ],
        rightOptions: ['4 × 2', '3 × 5', '5 × 3', '2 × 4'],
      },
      { id: 'b37-p6', type: 'mcq', prompt: 'Phép nhân 2 × 5 = 10 đọc là:', options: ['Hai nhân năm bằng mười', 'Năm nhân hai bằng mười', 'Hai cộng năm bằng mười'], answer: 'Hai nhân năm bằng mười' },
      { id: 'b37-p7', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['3 × 2', BLANK, '3 + 3'], options: ['>', '<', '='], answer: '=', explain: '3 × 2 = 3 + 3 = 6.' },
      { id: 'b37-p8', type: 'order', prompt: 'Sắp xếp các phép nhân theo kết quả từ bé đến lớn.', numbers: ['2 × 3', '5 × 2', '4 × 2'], direction: 'asc', answer: ['2 × 3', '4 × 2', '5 × 2'], explain: '2 × 3 = 6; 4 × 2 = 8; 5 × 2 = 10.' },
    ],
    application: [
      { id: 'b37-a1', type: 'word', prompt: 'Mỗi bạn có 2 bàn tay. Hỏi 4 bạn có tất cả bao nhiêu bàn tay?', check: { kind: 'mulWord', each: 2, groups: 4 }, answer: '8', unit: 'bàn tay', explain: '4 bạn có số bàn tay là: 2 × 4 = 8 (bàn tay).' },
      {
        id: 'b37-a2', type: 'mcq', prompt: 'Mỗi chiếc xe đạp có 2 bánh xe. Phép nhân nào cho biết số bánh xe của 5 chiếc xe đạp?',
        check: { kind: 'mulExpr', each: 2, groups: 5 }, options: ['2 × 5', '5 × 2', '5 + 2'], answer: '2 × 5', explain: 'Mỗi xe 2 bánh, có 5 xe: 2 được lấy 5 lần, viết 2 × 5.',
      },
    ],
    textbook: {
      pages: [4, 5, 6],
      focus: [
        { page: 4, label: 'Khám phá: mỗi đĩa có 2 quả cam, 3 quả cam; nhận xét 2 × 3 = 2 + 2 + 2' },
        { page: 5, label: 'Hoạt động: chậu hoa; tìm phép nhân thích hợp với bể cá' },
        { page: 6, label: 'Luyện tập: viết phép nhân, phép cộng; ghế, cánh quạt, bút chì, tai thỏ; tính theo mẫu' },
      ],
    },
  },

  /* ================================================================ */
  'bai-38': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 7, 8.',
    objectives: [
      'Biết tên gọi các thành phần của phép nhân: thừa số, tích.',
      'Tìm tích khi biết hai thừa số (viết thành tổng các số hạng bằng nhau).',
      'So sánh các tích.',
      'Giải bài toán có một bước tính với phép nhân.',
    ],
    warmUp: {
      text: 'Ôn bài Phép nhân nhé!',
      question: { id: 'b38-w1', type: 'mcq', prompt: 'Viết 4 + 4 + 4 thành phép nhân:', check: { kind: 'mulExpr', each: 4, groups: 3 }, options: ['4 × 3', '3 × 4', '4 + 3'], answer: '4 × 3' },
    },
    discovery: [
      {
        title: 'Có tất cả bao nhiêu con cá?',
        text: ['Mỗi bể có 3 con cá, có 5 bể: 3 × 5 = 15.', 'Có tất cả 15 con cá.'],
        figure: { type: 'equalGroups', groups: 5, each: 3, unit: 'bể', item: 'con cá', expr: '3 × 5 = 15', color: 'blue' },
        sgkPage: 7,
      },
      {
        title: 'Thừa số và tích',
        text: ['Trong phép nhân 3 × 5 = 15: 3 là thừa số, 5 là thừa số, 15 là tích.', '3 × 5 cũng gọi là tích.'],
        figure: { type: 'parts', expr: [['3', 'Thừa số'], '×', ['5', 'Thừa số'], '=', ['15', 'Tích']] },
        sgkPage: 7,
      },
      {
        title: 'Tìm tích bằng phép cộng',
        text: ['Tìm tích, biết hai thừa số là 2 và 4 (mẫu SGK).', '2 × 4 = 2 + 2 + 2 + 2 = 8.'],
        figure: { type: 'math', lines: ['2 × 4 = 2 + 2 + 2 + 2 = 8', '2 × 4 = 8'] },
        sgkPage: 8,
      },
      {
        title: 'Đếm theo hàng',
        text: ['Bài 3 (SGK trang 8): 15 quả bóng xếp thành 3 hàng, 5 cột.', 'Mỗi hàng có 5 quả bóng, có 3 hàng: 5 × 3 = 15.'],
        figure: { type: 'equalGroups', groups: 3, each: 5, unit: 'hàng', item: 'quả bóng', expr: '5 × 3 = 15', color: 'green' },
        sgkPage: 8,
      },
      {
        title: 'Đếm theo cột – nhận xét 5 × 3 = 3 × 5',
        text: ['Cũng những quả bóng ấy, đếm theo cột: mỗi cột có 3 quả bóng, có 5 cột: 3 × 5 = 15.', 'Đếm theo hàng hay theo cột đều được 15 quả bóng. SGK nhận xét: 5 × 3 = 3 × 5.'],
        figure: { type: 'equalGroups', groups: 5, each: 3, unit: 'cột', item: 'quả bóng', expr: '3 × 5 = 15', color: 'green' },
        sgkPage: 8,
      },
    ],
    theory: [
      'Trong phép nhân 3 × 5 = 15: 3 và 5 là thừa số, 15 là tích. 3 × 5 cũng gọi là tích.',
      'Tìm tích (theo mẫu SGK trang 8): 2 × 4 = 2 + 2 + 2 + 2 = 8.',
      'SGK nhận xét: 5 × 3 = 3 × 5.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 8', text: 'SGK cho 5 × 3 = 3 × 5 và bài tập so sánh 2 × 4 với 4 × 2. Ta thấy: đổi chỗ hai thừa số thì tích không thay đổi (SGK chưa phát biểu thành quy tắc).' },
    ],
    examples: [
      {
        title: 'Gọi tên các thành phần',
        problem: 'Trong phép nhân 4 × 5 = 20, đâu là thừa số, đâu là tích?',
        figure: { type: 'parts', expr: [['4', 'Thừa số'], '×', ['5', 'Thừa số'], '=', ['20', 'Tích']] },
        steps: ['Hai số được nhân với nhau là thừa số: 4 và 5.', 'Kết quả của phép nhân là tích: 20.'],
        answer: 'Thừa số là 4 và 5; tích là 20.',
      },
      {
        title: 'Tìm tích',
        problem: 'Tìm tích, biết hai thừa số là 5 và 3.',
        steps: ['Tích là 5 × 3.', '5 × 3 = 5 + 5 + 5 = 15.'],
        answer: 'Tích là 15.',
      },
      {
        title: 'Hoàn thành bảng',
        problem: 'Tìm tích còn thiếu trong bảng.',
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['5', '2', '10'], ['2', '6', '?'], ['4', '3', '?']] },
        steps: ['2 × 6 = 2 + 2 + 2 + 2 + 2 + 2 = 12.', '4 × 3 = 4 + 4 + 4 = 12.'],
        answer: 'Hai tích cần điền đều là 12.',
      },
      {
        title: 'So sánh hai tích',
        problem: 'Chọn dấu >, <, = thích hợp: 3 × 4 ? 4 × 3.',
        steps: ['3 × 4 = 3 + 3 + 3 + 3 = 12.', '4 × 3 = 4 + 4 + 4 = 12.', 'Hai tích bằng nhau.'],
        answer: '3 × 4 = 4 × 3.',
      },
    ],
    practice: [
      { id: 'b38-p1', type: 'mcq', check: { kind: 'partName', expr: '6 × 2 = 12', number: 12 }, prompt: 'Trong phép nhân 6 × 2 = 12, số 12 gọi là:', options: ['Thừa số', 'Tích', 'Tổng'], answer: 'Tích' },
      { id: 'b38-p2', type: 'mcq', check: { kind: 'partValue', expr: '5 × 4 = 20', part: 'Thừa số' }, prompt: 'Trong phép nhân 5 × 4 = 20, các thừa số là:', options: ['5 và 4', '5 và 20', '4 và 20'], answer: '5 và 4' },
      { id: 'b38-p3', type: 'fill', prompt: 'Tìm tích, biết hai thừa số là 2 và 5.', tokens: ['2 × 5', '=', BLANK], answer: '10', explain: '2 × 5 = 2 + 2 + 2 + 2 + 2 = 10.' },
      {
        id: 'b38-p4', type: 'fill', prompt: 'Số? (tìm tích còn thiếu trong bảng)',
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['2', '3', '6'], ['3', '4', '?']] }, check: { kind: 'tableRow', row: 1 },
        tokens: ['Tích cần điền:', BLANK], answer: '12', explain: '3 × 4 = 3 + 3 + 3 + 3 = 12.',
      },
      {
        id: 'b38-p5', type: 'match', prompt: 'Nối mỗi phép nhân với tích của nó.',
        items: [
          { left: '2 × 7', right: '14' }, { left: '5 × 3', right: '15' },
          { left: '4 × 4', right: '16' }, { left: '3 × 6', right: '18' },
        ],
        rightOptions: ['16', '14', '18', '15'],
      },
      { id: 'b38-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['5 × 2', BLANK, '9'], options: ['>', '<', '='], answer: '>', explain: '5 × 2 = 10, mà 10 > 9.' },
      { id: 'b38-p7', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['4 × 3', BLANK, '3 × 4'], options: ['>', '<', '='], answer: '=', explain: '4 × 3 = 12 và 3 × 4 = 12.' },
      {
        id: 'b38-p8', type: 'fill', prompt: 'Mỗi hàng có 2 cái ghế, có 4 hàng. Tính tích 2 × 4.',
        figure: { type: 'equalGroups', groups: 4, each: 2, unit: 'hàng', item: 'cái ghế', color: 'green', hideCaption: true }, check: { kind: 'groups' },
        tokens: ['2 × 4', '=', BLANK], answer: '8',
      },
    ],
    application: [
      { id: 'b38-a1', type: 'word', prompt: 'Mỗi túi có 5 quả cam. Hỏi 4 túi như vậy có bao nhiêu quả cam?', check: { kind: 'mulWord', each: 5, groups: 4 }, answer: '20', unit: 'quả', explain: '4 túi có số quả cam là: 5 × 4 = 20 (quả).' },
      { id: 'b38-a2', type: 'mcq', prompt: 'Một phép nhân có hai thừa số đều là 2. Tích của phép nhân đó là:', options: ['2', '4', '22'], answer: '4', explain: '2 × 2 = 2 + 2 = 4.' },
    ],
    textbook: {
      pages: [7, 8],
      focus: [
        { page: 7, label: 'Khám phá: thừa số, tích; hoạt động: bảng thừa số – tích, đếm chấm trên xúc xắc' },
        { page: 8, label: 'Luyện tập: tìm tích theo mẫu; quả bóng theo hàng, theo cột; nhận xét 5 × 3 = 3 × 5' },
      ],
    },
  },

  /* ================================================================ */
  'bai-39': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 9, 10, 11.',
    objectives: [
      'Lập được bảng nhân 2.',
      'Thuộc bảng nhân 2 để tính nhẩm.',
      'Đếm thêm 2.',
      'Giải bài toán có một bước tính với bảng nhân 2.',
    ],
    warmUp: {
      text: 'Khởi động bằng phép cộng các số 2!',
      question: { id: 'b39-w1', type: 'mcq', prompt: 'Tính: 2 + 2 + 2 + 2 = ?', options: ['6', '8', '10'], answer: '8', explain: '2 + 2 + 2 + 2 = 8.' },
    },
    discovery: [
      {
        title: 'Hai được lấy một lần, hai lần, ba lần',
        text: ['Hai được lấy một lần là hai: 2 × 1 = 2.', '2 × 2 = 2 + 2 = 4. Hai nhân hai bằng bốn.', '2 × 3 = 2 + 2 + 2 = 6. Hai nhân ba bằng sáu.'],
        figure: { type: 'equalGroups', groups: 3, each: 2, unit: 'mặt xúc xắc', item: 'chấm', expr: '2 × 3 = 6', color: 'blue' },
        sgkPage: 9,
      },
      {
        title: 'Thêm 2 vào kết quả',
        text: ['SGK nhận xét: 2 × 2 = 4; 2 × 3 = 6.', 'Thêm 2 vào kết quả của 2 × 2 ta được kết quả của 2 × 3: 4 + 2 = 6.'],
        figure: { type: 'chain', start: 2, steps: ADD_STEPS(2, 4) },
        sgkPage: 9,
      },
      {
        title: 'Bảng nhân 2',
        text: ['Hoàn thành bảng nhân 2: từ 2 × 1 = 2 đến 2 × 10 = 20.', 'Hai nhân mười bằng hai mươi.'],
        figure: { type: 'factTable', op: '×', a: 2, from: 1, to: 10 },
        sgkPage: 9,
      },
      {
        title: 'Đếm thêm 2',
        text: ['Đếm thêm 2: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20.', 'Hai, bốn, sáu, …, mười tám, hai mươi.'],
        figure: { type: 'chain', start: 2, steps: ADD_STEPS(2, 9) },
        sgkPage: 10,
      },
      {
        title: 'Bài toán: càng cua',
        text: ['Một con cua có 2 cái càng. Hỏi 5 con cua có bao nhiêu cái càng?', 'Số 2 được lấy 5 lần: 2 × 5 = 10. Tương tự, 7 con cua có 2 × 7 = 14 cái càng.'],
        figure: { type: 'solution', lines: ['Số càng của 5 con cua là:', '2 × 5 = 10 (cái càng)'], answer: 'Đáp số: 10 cái càng.' },
        sgkPage: 11,
      },
    ],
    theory: [
      'Hai được lấy một lần là hai, ta có hai nhân một bằng hai: 2 × 1 = 2.',
      'SGK nhận xét: 2 × 2 = 4; 2 × 3 = 6. Thêm 2 vào kết quả của 2 × 2 ta được kết quả của 2 × 3.',
      'Bảng nhân 2: 2 × 1 = 2; 2 × 2 = 4; 2 × 3 = 6; 2 × 4 = 8; 2 × 5 = 10; 2 × 6 = 12; 2 × 7 = 14; 2 × 8 = 16; 2 × 9 = 18; 2 × 10 = 20.',
      { title: 'Nhận xét rút ra từ bảng nhân 2 và bài tập SGK trang 10', text: 'Các kết quả của bảng nhân 2 là các số đếm thêm 2: 2, 4, 6, …, 18, 20. Mỗi kết quả hơn kết quả liền trước 2 đơn vị.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm 2 × 7',
        problem: 'Tính nhẩm: 2 × 7.',
        figure: { type: 'factTable', op: '×', a: 2, from: 5, to: 8, hide: [7] },
        steps: ['Nhớ bảng nhân 2: 2 × 6 = 12.', 'Thêm 2 vào kết quả: 12 + 2 = 14.'],
        answer: '2 × 7 = 14.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 2, steps: [['×', 6], ['−', 10], ['×', 9]], hide: [1, 2, 3], claims: [[1, 12], [2, 2], [3, 18]] },
        steps: ['2 × 6 = 12.', '12 − 10 = 2.', '2 × 9 = 18.'],
        answer: 'Các số cần điền lần lượt là 12, 2, 18.',
      },
      {
        title: 'Bài toán có phép nhân',
        problem: 'Mỗi con chim có 2 cánh. Hỏi 6 con chim có bao nhiêu cái cánh?',
        figure: { type: 'solution', lines: ['Số cánh của 6 con chim là:', '2 × 6 = 12 (cái cánh)'], answer: 'Đáp số: 12 cái cánh.' },
        steps: ['Mỗi con có 2 cánh, có 6 con: 2 được lấy 6 lần.', '2 × 6 = 12.'],
        answer: '6 con chim có 12 cái cánh.',
      },
      {
        title: 'Lập phép nhân',
        problem: 'Từ các số 2, 9 và 18, lập một phép nhân thích hợp.',
        figure: { type: 'cards', digits: [2, 9, 18] },
        steps: ['Trong bảng nhân 2 có 2 × 9 = 18.', 'Hai thừa số là 2 và 9, tích là 18.'],
        answer: '2 × 9 = 18.',
      },
    ],
    practice: [
      { id: 'b39-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['2 × 8', '=', BLANK], answer: '16' },
      { id: 'b39-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['2 × 6', '=', BLANK], answer: '12' },
      {
        id: 'b39-p3', type: 'fill', prompt: 'Hoàn thành bảng nhân 2: điền số vào ô “?”.',
        figure: { type: 'factTable', op: '×', a: 2, from: 6, to: 10, hide: [9] }, check: { kind: 'fact', k: 9 },
        tokens: ['2 × 9', '=', BLANK], answer: '18',
      },
      {
        id: 'b39-p4', type: 'match', prompt: 'Nối mỗi phép nhân với kết quả.',
        items: [
          { left: '2 × 3', right: '6' }, { left: '2 × 5', right: '10' },
          { left: '2 × 7', right: '14' }, { left: '2 × 10', right: '20' },
        ],
        rightOptions: ['14', '6', '20', '10'],
      },
      {
        id: 'b39-p5', type: 'fill', prompt: 'Đếm thêm 2 rồi nêu số còn thiếu.',
        figure: { type: 'chain', start: 10, steps: ADD_STEPS(2, 4), hide: [3] }, check: { kind: 'chain', node: 3 },
        tokens: ['Số còn thiếu là', BLANK], answer: '16', explain: '10, 12, 14, 16, 18.',
      },
      { id: 'b39-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['2 × 4', BLANK, '2 × 5'], options: ['>', '<', '='], answer: '<', explain: '2 × 4 = 8; 2 × 5 = 10; 8 < 10.' },
      { id: 'b39-p7', type: 'order', prompt: 'Sắp xếp theo kết quả từ bé đến lớn.', numbers: ['2 × 9', '2 × 3', '2 × 6', '2 × 1'], direction: 'asc', answer: ['2 × 1', '2 × 3', '2 × 6', '2 × 9'] },
      { id: 'b39-p8', type: 'mcq', check: { kind: 'valueIs', value: 16 }, prompt: 'Phép nhân nào có tích bằng 16?', options: ['2 × 6', '2 × 8', '2 × 9'], answer: '2 × 8', explain: '2 × 6 = 12; 2 × 8 = 16; 2 × 9 = 18.' },
    ],
    application: [
      { id: 'b39-a1', type: 'word', prompt: 'Mỗi đôi đũa có 2 chiếc. Hỏi 7 đôi đũa có bao nhiêu chiếc đũa?', check: { kind: 'mulWord', each: 2, groups: 7 }, answer: '14', unit: 'chiếc', explain: '7 đôi đũa có số chiếc đũa là: 2 × 7 = 14 (chiếc).' },
      { id: 'b39-a2', type: 'word', prompt: 'Mỗi con gà có 2 chân. Hỏi 9 con gà có bao nhiêu cái chân?', check: { kind: 'mulWord', each: 2, groups: 9 }, answer: '18', unit: 'cái chân', explain: '9 con gà có số chân là: 2 × 9 = 18 (cái chân).' },
    ],
    textbook: {
      pages: [9, 10, 11],
      focus: [
        { page: 9, label: 'Khám phá: lập bảng nhân 2; nhận xét thêm 2 vào kết quả' },
        { page: 10, label: 'Hoạt động: tính nhẩm hạt dẻ, bảng thừa số; luyện tập: sơ đồ mũi tên, đếm thêm 2' },
        { page: 11, label: 'Lập phép nhân từ thừa số và tích; bài toán càng cua' },
      ],
    },
  },

  /* ================================================================ */
  'bai-40': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 12, 13, 14.',
    objectives: [
      'Lập được bảng nhân 5.',
      'Thuộc bảng nhân 5 để tính nhẩm.',
      'Đếm thêm 5.',
      'Giải bài toán có một bước tính với bảng nhân 5.',
    ],
    warmUp: {
      text: 'Khởi động bằng phép cộng các số 5!',
      question: { id: 'b40-w1', type: 'mcq', prompt: 'Tính: 5 + 5 + 5 = ?', options: ['10', '15', '20'], answer: '15', explain: '5 + 5 + 5 = 15.' },
    },
    discovery: [
      {
        title: 'Năm được lấy một lần, hai lần, ba lần',
        text: ['Năm được lấy một lần là năm: 5 × 1 = 5.', '5 × 2 = 5 + 5 = 10. Năm nhân hai bằng mười.', '5 × 3 = 5 + 5 + 5 = 15. Năm nhân ba bằng mười lăm.'],
        figure: { type: 'equalGroups', groups: 3, each: 5, unit: 'mặt xúc xắc', item: 'chấm', expr: '5 × 3 = 15', color: 'blue' },
        sgkPage: 12,
      },
      {
        title: 'Thêm 5 vào kết quả',
        text: ['SGK nhận xét: 5 × 2 = 10; 5 × 3 = 15.', 'Thêm 5 vào kết quả của 5 × 2 ta được kết quả của 5 × 3: 10 + 5 = 15.'],
        figure: { type: 'chain', start: 5, steps: ADD_STEPS(5, 4) },
        sgkPage: 12,
      },
      {
        title: 'Bảng nhân 5',
        text: ['Hoàn thành bảng nhân 5: từ 5 × 1 = 5 đến 5 × 10 = 50.', 'Năm nhân mười bằng năm mươi.'],
        figure: { type: 'factTable', op: '×', a: 5, from: 1, to: 10 },
        sgkPage: 12,
      },
      {
        title: 'Tìm cánh hoa cho ong đậu',
        text: ['Mỗi chú ong mang một phép nhân trong bảng nhân 5, mỗi cánh hoa ghi một số.', 'Ong đậu vào cánh hoa ghi kết quả phép nhân của nó. Mẫu SGK: ong 5 × 3 đậu vào cánh hoa 15.'],
        figure: { type: 'table', head: ['Phép tính', 'Kết quả'], rows: [['5 × 3', '15'], ['5 × 4', '20'], ['5 × 6', '30'], ['5 × 7', '35'], ['5 × 8', '40'], ['5 × 9', '45']] },
        sgkPage: 13,
      },
      {
        title: 'Đếm thêm 5',
        text: ['Đếm thêm 5: 5, 10, 15, 20, 25, 30, 35, 40, 45, 50.', 'Năm, mười, mười lăm, …, bốn mươi lăm, năm mươi.'],
        figure: { type: 'chain', start: 5, steps: ADD_STEPS(5, 9) },
        sgkPage: 14,
      },
    ],
    theory: [
      'Năm được lấy một lần là năm, ta có năm nhân một bằng năm: 5 × 1 = 5.',
      'SGK nhận xét: 5 × 2 = 10; 5 × 3 = 15. Thêm 5 vào kết quả của 5 × 2 ta được kết quả của 5 × 3.',
      'Bảng nhân 5: 5 × 1 = 5; 5 × 2 = 10; 5 × 3 = 15; 5 × 4 = 20; 5 × 5 = 25; 5 × 6 = 30; 5 × 7 = 35; 5 × 8 = 40; 5 × 9 = 45; 5 × 10 = 50.',
      { title: 'Nhận xét rút ra từ bảng nhân 5 và bài tập SGK trang 14', text: 'Các kết quả của bảng nhân 5 là các số đếm thêm 5: 5, 10, 15, …, 45, 50. Mỗi kết quả hơn kết quả liền trước 5 đơn vị.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm 5 × 7',
        problem: 'Tính nhẩm: 5 × 7.',
        figure: { type: 'factTable', op: '×', a: 5, from: 5, to: 8, hide: [7] },
        steps: ['Nhớ bảng nhân 5: 5 × 6 = 30.', 'Thêm 5 vào kết quả: 30 + 5 = 35.'],
        answer: '5 × 7 = 35.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 5, steps: [['×', 6], ['−', 25], ['×', 9]], hide: [1, 2, 3], claims: [[1, 30], [2, 5], [3, 45]] },
        steps: ['5 × 6 = 30.', '30 − 25 = 5.', '5 × 9 = 45.'],
        answer: 'Các số cần điền lần lượt là 30, 5, 45.',
      },
      {
        title: 'Bài toán có phép nhân',
        problem: 'Mỗi bàn tay có 5 ngón tay. Hỏi 4 bàn tay có bao nhiêu ngón tay?',
        figure: { type: 'solution', lines: ['Số ngón tay của 4 bàn tay là:', '5 × 4 = 20 (ngón tay)'], answer: 'Đáp số: 20 ngón tay.' },
        steps: ['Mỗi bàn tay 5 ngón, có 4 bàn tay: 5 được lấy 4 lần.', '5 × 4 = 20.'],
        answer: '4 bàn tay có 20 ngón tay.',
      },
      {
        title: 'Phép tính nào có kết quả lớn nhất?',
        problem: 'Trong các phép tính 5 × 4, 2 × 9, 5 × 3, phép tính nào có kết quả lớn nhất?',
        steps: ['5 × 4 = 20; 2 × 9 = 18; 5 × 3 = 15.', 'So sánh: 20 > 18 > 15.'],
        answer: 'Phép tính 5 × 4 có kết quả lớn nhất.',
      },
    ],
    practice: [
      { id: 'b40-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['5 × 6', '=', BLANK], answer: '30' },
      { id: 'b40-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['5 × 9', '=', BLANK], answer: '45' },
      {
        id: 'b40-p3', type: 'fill', prompt: 'Hoàn thành bảng nhân 5: điền số vào ô “?”.',
        figure: { type: 'factTable', op: '×', a: 5, from: 6, to: 10, hide: [8] }, check: { kind: 'fact', k: 8 },
        tokens: ['5 × 8', '=', BLANK], answer: '40',
      },
      {
        id: 'b40-p4', type: 'match', prompt: 'Nối mỗi phép nhân với kết quả.',
        items: [
          { left: '5 × 2', right: '10' }, { left: '5 × 5', right: '25' },
          { left: '5 × 7', right: '35' }, { left: '5 × 10', right: '50' },
        ],
        rightOptions: ['35', '50', '10', '25'],
      },
      {
        id: 'b40-p5', type: 'fill', prompt: 'Đếm thêm 5 rồi nêu số còn thiếu.',
        figure: { type: 'chain', start: 25, steps: ADD_STEPS(5, 4), hide: [2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Số còn thiếu là', BLANK], answer: '35', explain: '25, 30, 35, 40, 45.',
      },
      { id: 'b40-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['5 × 3', BLANK, '2 × 8'], options: ['>', '<', '='], answer: '<', explain: '5 × 3 = 15; 2 × 8 = 16; 15 < 16.' },
      { id: 'b40-p7', type: 'order', prompt: 'Sắp xếp theo kết quả từ bé đến lớn.', numbers: ['5 × 2', '5 × 9', '2 × 7', '5 × 6'], direction: 'asc', answer: ['5 × 2', '2 × 7', '5 × 6', '5 × 9'], explain: '5 × 2 = 10; 2 × 7 = 14; 5 × 6 = 30; 5 × 9 = 45.' },
      { id: 'b40-p8', type: 'mcq', check: { kind: 'valueIs', value: 25 }, prompt: 'Phép nhân nào có tích bằng 25?', options: ['5 × 4', '5 × 5', '2 × 10'], answer: '5 × 5', explain: '5 × 4 = 20; 5 × 5 = 25; 2 × 10 = 20.' },
    ],
    application: [
      { id: 'b40-a1', type: 'word', prompt: 'Mỗi hộp có 5 cái bánh. Hỏi 6 hộp như vậy có bao nhiêu cái bánh?', check: { kind: 'mulWord', each: 5, groups: 6 }, answer: '30', unit: 'cái', explain: '6 hộp có số cái bánh là: 5 × 6 = 30 (cái).' },
      { id: 'b40-a2', type: 'word', prompt: 'Mỗi tuần em đi học 5 ngày. Hỏi 3 tuần em đi học bao nhiêu ngày?', check: { kind: 'mulWord', each: 5, groups: 3 }, answer: '15', unit: 'ngày', explain: '3 tuần em đi học số ngày là: 5 × 3 = 15 (ngày).' },
    ],
    textbook: {
      pages: [12, 13, 14],
      focus: [
        { page: 12, label: 'Khám phá: lập bảng nhân 5; nhận xét thêm 5 vào kết quả' },
        { page: 13, label: 'Hoạt động: bảng tính, ong đậu cánh hoa; luyện tập: bảng thừa số, sơ đồ mũi tên' },
        { page: 14, label: 'Đếm thêm 5; toa tàu có kết quả lớn nhất, bé nhất; ống hút tre' },
      ],
    },
  },

  /* ================================================================ */
  'bai-41': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 15, 16, 17.',
    objectives: [
      'Nhận biết phép chia qua chia đều và chia thành các nhóm bằng nhau.',
      'Đọc, viết phép chia; biết dấu : là dấu chia.',
      'Từ một phép nhân viết được hai phép chia.',
      'Tính với số đo đại lượng (cm, kg, l) có phép nhân, phép chia.',
    ],
    warmUp: {
      text: 'Ôn phép nhân trước khi học phép chia!',
      question: { id: 'b41-w1', type: 'mcq', prompt: 'Tính: 2 × 3 = ?', options: ['5', '6', '8'], answer: '6', explain: '2 × 3 = 2 + 2 + 2 = 6.' },
    },
    discovery: [
      {
        title: 'Chia đều 6 quả cam vào 3 đĩa',
        text: [
          'Cho vào mỗi đĩa 1 quả cam, còn lại 3 quả cam. Cho thêm vào mỗi đĩa 1 quả cam thì vừa hết cam.',
          '6 quả cam chia đều vào 3 đĩa, mỗi đĩa có 2 quả. Ta có phép chia: 6 : 3 = 2.',
          'Đọc là: Sáu chia ba bằng hai. Dấu : là dấu chia.',
        ],
        figure: { type: 'equalGroups', groups: 3, each: 2, unit: 'đĩa', item: 'quả cam', expr: '6 : 3 = 2' },
        sgkPage: 15,
      },
      {
        title: 'Mỗi đĩa 2 quả cam',
        text: [
          'Lần một cho 2 quả cam vào 1 đĩa, lần hai cho tiếp 2 quả, lần ba cho tiếp 2 quả thì vừa hết cam.',
          '6 quả cam chia vào các đĩa, mỗi đĩa 2 quả, được 3 đĩa: 6 : 2 = 3.',
          'Đọc là: Sáu chia hai bằng ba.',
        ],
        figure: { type: 'equalGroups', groups: 3, each: 2, unit: 'đĩa', item: 'quả cam', expr: '6 : 2 = 3' },
        sgkPage: 15,
      },
      {
        title: 'Từ phép nhân đến phép chia',
        text: ['SGK nhận xét: từ 2 × 3 = 6 ta có hai phép chia: 6 : 3 = 2 và 6 : 2 = 3.', 'Mẫu SGK trang 16: 2 × 4 = 8 nên 8 : 2 = 4 và 8 : 4 = 2.'],
        figure: { type: 'math', lines: ['2 × 3 = 6', '6 : 3 = 2', '6 : 2 = 3'] },
        sgkPage: 15,
      },
      {
        title: 'Chọn phép tính thích hợp',
        text: [
          'Ba bài toán cùng có 15 bông hoa, 5 bông và 3 lọ, nhưng hỏi khác nhau nên phép tính khác nhau.',
          'Hỏi có tất cả bao nhiêu bông: 5 × 3 = 15. Hỏi cắm được mấy lọ (mỗi lọ 5 bông): 15 : 5 = 3. Hỏi mỗi lọ mấy bông (chia đều vào 3 lọ): 15 : 3 = 5.',
        ],
        figure: { type: 'table', head: ['Bài toán', 'Phép tính', 'Kết quả'], rows: [['Mỗi lọ có 5 bông hoa. 3 lọ có tất cả bao nhiêu bông?', '5 × 3', '15'], ['Cắm 15 bông, mỗi lọ 5 bông. Được mấy lọ?', '15 : 5', '3'], ['Chia đều 15 bông vào 3 lọ. Mỗi lọ mấy bông?', '15 : 3', '5']] },
        sgkPage: 16,
      },
      {
        title: 'Nhân, chia với số đo',
        text: ['Mẫu SGK trang 17: 2 cm × 5 = 10 cm.', '10 cm : 5 = 2 cm.'],
        figure: { type: 'math', lines: ['2 cm × 5 = 10 cm', '10 cm : 5 = 2 cm'] },
        sgkPage: 17,
      },
    ],
    theory: [
      '6 quả cam chia đều vào 3 đĩa, mỗi đĩa có 2 quả: 6 : 3 = 2. Đọc là: Sáu chia ba bằng hai. Dấu : là dấu chia.',
      '6 quả cam chia vào các đĩa, mỗi đĩa 2 quả, được 3 đĩa: 6 : 2 = 3.',
      'SGK nhận xét: từ 2 × 3 = 6 ta có 6 : 3 = 2 và 6 : 2 = 3.',
      'Tính với số đo (theo mẫu SGK trang 17): 2 cm × 5 = 10 cm; 10 cm : 5 = 2 cm.',
      { title: 'Nhận xét rút ra từ các hoạt động SGK trang 15, 16', text: 'Phép chia dùng khi chia đều thành các phần bằng nhau (tìm số ở mỗi phần), hoặc khi chia thành các nhóm có số lượng cho trước (tìm số nhóm).' },
    ],
    examples: [
      {
        title: 'Chia đều',
        problem: 'Có 8 cái kẹo chia đều cho 2 bạn. Mỗi bạn được mấy cái kẹo?',
        figure: { type: 'equalGroups', groups: 2, each: 4, unit: 'bạn', item: 'cái kẹo', expr: '8 : 2 = 4', color: 'purple' },
        steps: ['Chia đều 8 cái kẹo thành 2 phần bằng nhau.', 'Mỗi phần có 4 cái: 8 : 2 = 4.'],
        answer: 'Mỗi bạn được 4 cái kẹo.',
      },
      {
        title: 'Chia thành các nhóm',
        problem: 'Có 10 cái kẹo, xếp vào các túi, mỗi túi 2 cái. Xếp được mấy túi?',
        figure: { type: 'equalGroups', groups: 5, each: 2, unit: 'túi', item: 'cái kẹo', expr: '10 : 2 = 5', color: 'purple' },
        steps: ['Mỗi lần lấy 2 cái kẹo cho vào 1 túi.', 'Lấy 5 lần thì vừa hết: 10 : 2 = 5.'],
        answer: 'Xếp được 5 túi kẹo.',
      },
      {
        title: 'Từ phép nhân viết hai phép chia',
        problem: 'Từ phép nhân 5 × 4 = 20, viết hai phép chia.',
        steps: ['Lấy tích 20 chia cho thừa số 5, được thừa số kia: 20 : 5 = 4.', 'Lấy tích 20 chia cho thừa số 4, được 5: 20 : 4 = 5.'],
        answer: '20 : 5 = 4 và 20 : 4 = 5.',
      },
      {
        title: 'Tính với ki-lô-gam',
        problem: 'Tính: 5 kg × 3 và 15 kg : 3.',
        steps: ['5 × 3 = 15, ghi kg: 5 kg × 3 = 15 kg.', 'Vì 5 × 3 = 15 nên 15 : 3 = 5, ghi kg: 15 kg : 3 = 5 kg.'],
        answer: '5 kg × 3 = 15 kg; 15 kg : 3 = 5 kg.',
      },
    ],
    practice: [
      {
        id: 'b41-p1', type: 'mcq', prompt: 'Có 10 quả táo chia đều vào 2 đĩa. Phép chia nào cho biết số táo ở mỗi đĩa?',
        figure: { type: 'equalGroups', groups: 2, each: 5, unit: 'đĩa', item: 'quả táo', color: 'red', hideCaption: true }, check: { kind: 'divExpr', total: 10, by: 2 },
        options: ['10 : 2 = 5', '10 : 5 = 2', '2 × 5 = 10'], answer: '10 : 2 = 5', explain: 'Chia đều 10 quả vào 2 đĩa: 10 : 2 = 5.',
      },
      {
        id: 'b41-p2', type: 'mcq', prompt: 'Có 10 quả táo xếp vào các đĩa, mỗi đĩa 5 quả. Phép chia nào cho biết số đĩa?',
        check: { kind: 'divExpr', total: 10, by: 5 },
        options: ['10 : 2 = 5', '10 : 5 = 2', '5 × 2 = 10'], answer: '10 : 5 = 2', explain: 'Mỗi đĩa 5 quả: 10 : 5 = 2 (đĩa).',
      },
      { id: 'b41-p3', type: 'fill', prompt: 'Từ 2 × 5 = 10, viết phép chia:', tokens: ['10 : 2', '=', BLANK], answer: '5' },
      { id: 'b41-p4', type: 'fill', prompt: 'Từ 2 × 5 = 10, viết phép chia thứ hai:', tokens: ['10 : 5', '=', BLANK], answer: '2' },
      {
        id: 'b41-p5', type: 'match', prompt: 'Nối mỗi phép nhân với một phép chia lập được từ nó.', check: { kind: 'mulDiv' },
        items: [
          { left: '5 × 3 = 15', right: '15 : 3 = 5' }, { left: '2 × 4 = 8', right: '8 : 2 = 4' },
          { left: '5 × 2 = 10', right: '10 : 5 = 2' }, { left: '2 × 7 = 14', right: '14 : 7 = 2' },
        ],
        rightOptions: ['10 : 5 = 2', '14 : 7 = 2', '15 : 3 = 5', '8 : 2 = 4'],
      },
      { id: 'b41-p6', type: 'fill', prompt: 'Tính.', tokens: ['3 kg × 5', '=', BLANK, 'kg'], answer: '15' },
      { id: 'b41-p7', type: 'fill', prompt: 'Tính.', tokens: ['20 l : 5', '=', BLANK, 'l'], answer: '4', explain: 'Vì 5 × 4 = 20 nên 20 : 5 = 4.' },
      { id: 'b41-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['10 : 2', BLANK, '10 : 5'], options: ['>', '<', '='], answer: '>', explain: '10 : 2 = 5; 10 : 5 = 2; 5 > 2.' },
    ],
    application: [
      { id: 'b41-a1', type: 'word', prompt: 'Có 12 quả cam chia đều vào 2 túi. Hỏi mỗi túi có mấy quả cam?', check: { kind: 'divWord', total: 12, by: 2 }, answer: '6', unit: 'quả', explain: 'Mỗi túi có số quả cam là: 12 : 2 = 6 (quả).' },
      { id: 'b41-a2', type: 'word', prompt: 'Có 20 bông hoa cắm vào các lọ, mỗi lọ 5 bông. Hỏi cắm được mấy lọ hoa?', check: { kind: 'divWord', total: 20, by: 5 }, answer: '4', unit: 'lọ', explain: 'Số lọ hoa cắm được là: 20 : 5 = 4 (lọ).' },
    ],
    textbook: {
      pages: [15, 16, 17],
      focus: [
        { page: 15, label: 'Khám phá: chia đều 6 quả cam vào 3 đĩa; mỗi đĩa 2 quả; nhận xét từ phép nhân' },
        { page: 16, label: 'Hoạt động: chọn phép tính, viết hai phép chia theo mẫu; luyện tập: bảng nhân, chia' },
        { page: 17, label: 'Tính với cm, kg, l theo mẫu; sóc chia hạt dẻ; chia gạo vào túi' },
      ],
    },
  },

  /* ================================================================ */
  'bai-42': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 18, 19, 20.',
    objectives: [
      'Biết tên gọi các thành phần của phép chia: số bị chia, số chia, thương.',
      'Tìm thương khi biết số bị chia và số chia.',
      'Từ một phép nhân lập được hai phép chia.',
      'Giải bài toán có một bước tính với phép chia.',
    ],
    warmUp: {
      text: 'Ôn bài Phép chia nhé!',
      question: { id: 'b42-w1', type: 'mcq', prompt: 'Tính: 8 : 2 = ?', options: ['3', '4', '6'], answer: '4', explain: 'Vì 2 × 4 = 8 nên 8 : 2 = 4.' },
    },
    discovery: [
      {
        title: 'Chia đều 10 bông hoa vào 2 lọ',
        text: ['Chia đều 10 bông hoa vào 2 lọ: 10 : 2 = 5.', 'Mỗi lọ có 5 bông hoa.'],
        figure: { type: 'equalGroups', groups: 2, each: 5, unit: 'lọ', item: 'bông hoa', expr: '10 : 2 = 5', color: 'red' },
        sgkPage: 18,
      },
      {
        title: 'Số bị chia, số chia, thương',
        text: ['Trong phép chia 10 : 2 = 5: 10 là số bị chia, 2 là số chia, 5 là thương.', '10 : 2 cũng gọi là thương.'],
        figure: { type: 'parts', expr: [['10', 'Số bị chia'], ':', ['2', 'Số chia'], '=', ['5', 'Thương']] },
        sgkPage: 18,
      },
      {
        title: 'Gọi tên trong bảng',
        text: ['Mỗi phép chia đều có số bị chia, số chia và thương.', 'Ví dụ: 20 : 5 = 4 có số bị chia 20, số chia 5, thương 4.'],
        figure: {
          type: 'table', head: ['Phép chia', 'Số bị chia', 'Số chia', 'Thương'],
          rows: [['12 : 2 = 6', '12', '2', '6'], ['20 : 5 = 4', '20', '5', '4'], ['16 : 2 = 8', '16', '2', '8'], ['15 : 5 = 3', '15', '5', '3']],
        },
        sgkPage: 18,
      },
      {
        title: 'Từ phép nhân lập phép chia',
        text: ['2 × 8 = 16 nên 16 : 2 = 8 (số bị chia 16, số chia 2, thương 8).', 'Và 16 : 8 = 2 (số bị chia 16, số chia 8, thương 2).'],
        figure: { type: 'math', lines: ['2 × 8 = 16', '16 : 2 = 8', '16 : 8 = 2'] },
        sgkPage: 19,
      },
      {
        title: 'Lập phép chia từ số bị chia, số chia, thương',
        text: ['SGK cho: số bị chia 10 và 15; số chia 5 và 2; thương 3 và 5. Cần ghép sao cho số bị chia : số chia = thương.', 'Thử 10 : 5 = 2, nhưng không có thương 2. Thử 10 : 2 = 5, có thương 5 nên đúng. Còn lại 15 : 5 = 3.'],
        figure: { type: 'table', head: ['Số bị chia', 'Số chia', 'Thương'], rows: [['10', '2', '5'], ['15', '5', '3']] },
        sgkPage: 20,
      },
    ],
    theory: [
      'Trong phép chia 10 : 2 = 5: 10 là số bị chia, 2 là số chia, 5 là thương. 10 : 2 cũng gọi là thương.',
      'Từ một phép nhân lập được hai phép chia (SGK trang 19): 2 × 8 = 16 nên 16 : 2 = 8 và 16 : 8 = 2.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 19', text: 'Muốn tìm thương, ta lấy số bị chia chia cho số chia. Ví dụ: số bị chia là 10, số chia là 2 thì thương là 10 : 2 = 5.' },
    ],
    examples: [
      {
        title: 'Gọi tên các thành phần',
        problem: 'Nêu số bị chia, số chia và thương trong phép chia 15 : 5 = 3.',
        figure: { type: 'parts', expr: [['15', 'Số bị chia'], ':', ['5', 'Số chia'], '=', ['3', 'Thương']] },
        steps: ['Số đứng trước dấu chia là số bị chia: 15.', 'Số đứng sau dấu chia là số chia: 5.', 'Kết quả là thương: 3.'],
        answer: 'Số bị chia 15, số chia 5, thương 3.',
      },
      {
        title: 'Tìm thương',
        problem: 'Tìm thương, biết số bị chia là 14, số chia là 2.',
        steps: ['Thương là 14 : 2.', 'Vì 2 × 7 = 14 nên 14 : 2 = 7.'],
        answer: 'Thương là 7.',
      },
      {
        title: 'Lập phép chia từ thẻ số',
        problem: 'Từ ba thẻ số 4, 8, 2, lập hai phép chia.',
        figure: { type: 'cards', digits: [4, 8, 2] },
        steps: ['Ta có phép nhân 2 × 4 = 8.', 'Từ đó lập hai phép chia: 8 : 2 = 4 và 8 : 4 = 2.'],
        answer: '8 : 2 = 4 và 8 : 4 = 2.',
      },
      {
        title: 'Bài toán có phép chia',
        problem: 'Có 12 cái bút chia đều cho 2 bạn. Hỏi mỗi bạn được mấy cái bút?',
        figure: { type: 'solution', lines: ['Mỗi bạn được số cái bút là:', '12 : 2 = 6 (cái bút)'], answer: 'Đáp số: 6 cái bút.' },
        steps: ['Chia đều 12 cái bút thành 2 phần: 12 : 2.', 'Vì 2 × 6 = 12 nên 12 : 2 = 6.'],
        answer: 'Mỗi bạn được 6 cái bút.',
      },
    ],
    practice: [
      { id: 'b42-p1', type: 'mcq', check: { kind: 'partName', expr: '18 : 2 = 9', number: 18 }, prompt: 'Trong phép chia 18 : 2 = 9, số 18 gọi là:', options: ['Số chia', 'Số bị chia', 'Thương'], answer: 'Số bị chia' },
      { id: 'b42-p2', type: 'mcq', check: { kind: 'partValue', expr: '20 : 5 = 4', part: 'Thương' }, prompt: 'Trong phép chia 20 : 5 = 4, thương là:', options: ['20', '5', '4'], answer: '4' },
      { id: 'b42-p3', type: 'fill', prompt: 'Tìm thương, biết số bị chia là 16, số chia là 2.', tokens: ['16 : 2', '=', BLANK], answer: '8', explain: 'Vì 2 × 8 = 16 nên 16 : 2 = 8.' },
      {
        id: 'b42-p4', type: 'fill', prompt: 'Số? (tìm thương còn thiếu trong bảng)',
        figure: { type: 'table', head: ['Số bị chia', 'Số chia', 'Thương'], rows: [['10', '2', '5'], ['20', '5', '?']] }, check: { kind: 'tableRow', row: 1 },
        tokens: ['Thương cần điền:', BLANK], answer: '4', explain: 'Vì 5 × 4 = 20 nên 20 : 5 = 4.',
      },
      {
        id: 'b42-p5', type: 'match', prompt: 'Nối mỗi phép chia với thương của nó.',
        items: [
          { left: '14 : 2', right: '7' }, { left: '25 : 5', right: '5' },
          { left: '12 : 2', right: '6' }, { left: '40 : 5', right: '8' },
        ],
        rightOptions: ['5', '8', '7', '6'],
      },
      { id: 'b42-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['10 : 2', BLANK, '2 × 3'], options: ['>', '<', '='], answer: '<', explain: '10 : 2 = 5; 2 × 3 = 6; 5 < 6.' },
      { id: 'b42-p7', type: 'mcq', check: { kind: 'divExpr', total: 15, by: 5 }, prompt: 'Phép chia nào có số bị chia là 15 và số chia là 5?', options: ['15 : 5 = 3', '5 : 15 = 3', '15 : 3 = 5'], answer: '15 : 5 = 3' },
      { id: 'b42-p8', type: 'fill', prompt: 'Từ 5 × 7 = 35, lập phép chia có số chia là 5.', tokens: ['35 : 5', '=', BLANK], answer: '7' },
    ],
    application: [
      { id: 'b42-a1', type: 'word', prompt: 'Có 18 học sinh xếp đều thành 2 hàng. Hỏi mỗi hàng có bao nhiêu học sinh?', check: { kind: 'divWord', total: 18, by: 2 }, answer: '9', unit: 'học sinh', explain: 'Mỗi hàng có số học sinh là: 18 : 2 = 9 (học sinh).' },
      {
        id: 'b42-a2', type: 'mcq', prompt: 'Từ ba số 5, 3, 15 lập được phép chia nào?',
        options: ['15 : 5 = 3', '5 : 3 = 15', '3 : 5 = 15'], answer: '15 : 5 = 3', explain: 'Vì 5 × 3 = 15 nên 15 : 5 = 3 (và 15 : 3 = 5).',
      },
    ],
    textbook: {
      pages: [18, 19, 20],
      focus: [
        { page: 18, label: 'Khám phá: số bị chia, số chia, thương; hoạt động: bảng tên gọi, chọn phép tính' },
        { page: 19, label: 'Luyện tập: từ phép nhân lập phép chia; tìm thương' },
        { page: 20, label: 'Lập phép chia từ thẻ số 2, 6, 3; lập phép chia từ số bị chia, số chia, thương' },
      ],
    },
  },

  /* ================================================================ */
  'bai-43': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 21, 22, 23.',
    objectives: [
      'Lập được bảng chia 2 từ bảng nhân 2.',
      'Thuộc bảng chia 2 để tính nhẩm.',
      'Tính theo sơ đồ có phép nhân, phép chia.',
      'Giải bài toán có một bước tính với bảng chia 2.',
    ],
    warmUp: {
      text: 'Ôn bảng nhân 2 nhé!',
      question: { id: 'b43-w1', type: 'mcq', prompt: 'Tính nhẩm: 2 × 6 = ?', options: ['8', '12', '14'], answer: '12' },
    },
    discovery: [
      {
        title: 'Từ 2 × 4 = 8 đến 8 : 2 = 4',
        text: ['Mỗi đĩa có 2 quả cam, 4 đĩa có 8 quả cam: 2 × 4 = 8.', '8 quả cam chia vào các đĩa, mỗi đĩa 2 quả, được 4 đĩa: 8 : 2 = 4.'],
        figure: { type: 'equalGroups', groups: 4, each: 2, unit: 'đĩa', item: 'quả cam', expr: '8 : 2 = 4' },
        sgkPage: 21,
      },
      {
        title: 'Lập bảng chia 2 từ bảng nhân 2',
        text: ['Mỗi dòng của bảng nhân 2 cho một dòng của bảng chia 2.', 'Ví dụ: 2 × 7 = 14 nên 14 : 2 = 7.'],
        figure: TABLE_MUL_DIV(2),
        sgkPage: 21,
      },
      {
        title: 'Tính nhẩm với bảng chia 2',
        text: ['12 : 2 = 6 vì 2 × 6 = 12.', '20 : 2 = 10 vì 2 × 10 = 20.'],
        figure: { type: 'factTable', op: ':', a: 2, from: 5, to: 10 },
        sgkPage: 22,
      },
      {
        title: 'Đàn gà có mấy con?',
        text: ['Có tất cả 20 cái chân gà. Mỗi con gà có 2 chân.', 'Số con gà là: 20 : 2 = 10 (con).'],
        figure: { type: 'equalGroups', groups: 10, each: 2, unit: 'con gà', item: 'cái chân', expr: '20 : 2 = 10', color: 'red' },
        sgkPage: 22,
      },
      {
        title: 'Mèo câu cá',
        text: ['Mèo câu được những con cá ghi phép tính có kết quả là số trên áo của nó.', 'Mèo số 10 câu được 3 con cá: 5 × 2 = 10, 2 × 5 = 10, 20 : 2 = 10. Đó là con mèo câu được nhiều cá nhất; mỗi con mèo còn lại câu được 2 con cá.'],
        figure: { type: 'table', head: ['Số trên áo mèo', 'Cá câu được', 'Số cá'], rows: [['4', '8 : 2; 2 × 2', '2'], ['2', '2 × 1; 4 : 2', '2'], ['10', '5 × 2; 2 × 5; 20 : 2', '3'], ['8', '2 × 4; 16 : 2', '2']] },
        sgkPage: 23,
      },
    ],
    theory: [
      'Lập bảng chia 2 từ bảng nhân 2: 2 × 4 = 8 nên 8 : 2 = 4.',
      'Bảng chia 2: 2 : 2 = 1; 4 : 2 = 2; 6 : 2 = 3; 8 : 2 = 4; 10 : 2 = 5; 12 : 2 = 6; 14 : 2 = 7; 16 : 2 = 8; 18 : 2 = 9; 20 : 2 = 10.',
      { title: 'Nhận xét rút ra từ bảng chia 2', text: 'Trong bảng chia 2, các số bị chia là các số đếm thêm 2 (2, 4, 6, …, 20); các thương lần lượt là 1, 2, 3, …, 10.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm 16 : 2',
        problem: 'Tính nhẩm: 16 : 2.',
        figure: { type: 'factTable', op: ':', a: 2, from: 6, to: 9, hide: [8] },
        steps: ['Nhớ bảng nhân 2: 2 × 8 = 16.', 'Vậy 16 : 2 = 8.'],
        answer: '16 : 2 = 8.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 12, steps: [[':', 2], ['−', 2], [':', 2]], hide: [1, 2, 3], claims: [[1, 6], [2, 4], [3, 2]] },
        steps: ['12 : 2 = 6.', '6 − 2 = 4.', '4 : 2 = 2.'],
        answer: 'Các số cần điền lần lượt là 6, 4, 2.',
      },
      {
        title: 'Có mấy đôi giày?',
        problem: 'Có 14 chiếc giày, mỗi đôi có 2 chiếc. Hỏi có mấy đôi giày?',
        figure: { type: 'solution', lines: ['Số đôi giày là:', '14 : 2 = 7 (đôi)'], answer: 'Đáp số: 7 đôi giày.' },
        steps: ['Chia 14 chiếc giày thành các đôi, mỗi đôi 2 chiếc: 14 : 2.', 'Vì 2 × 7 = 14 nên 14 : 2 = 7.'],
        answer: 'Có 7 đôi giày.',
      },
      {
        title: 'Phép tính nào có kết quả là 4?',
        problem: 'Trong các phép tính 8 : 2, 2 × 2, 4 : 2, 2 × 5, phép tính nào có kết quả là 4?',
        steps: ['8 : 2 = 4; 2 × 2 = 4.', '4 : 2 = 2; 2 × 5 = 10.'],
        answer: 'Có hai phép tính: 8 : 2 và 2 × 2.',
      },
    ],
    practice: [
      { id: 'b43-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['10 : 2', '=', BLANK], answer: '5' },
      { id: 'b43-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['18 : 2', '=', BLANK], answer: '9' },
      {
        id: 'b43-p3', type: 'fill', prompt: 'Hoàn thành bảng chia 2: điền số vào ô “?”.',
        figure: { type: 'factTable', op: ':', a: 2, from: 3, to: 7, hide: [6] }, check: { kind: 'fact', k: 6 },
        tokens: ['12 : 2', '=', BLANK], answer: '6',
      },
      {
        id: 'b43-p4', type: 'match', prompt: 'Nối mỗi phép chia với kết quả.',
        items: [
          { left: '4 : 2', right: '2' }, { left: '8 : 2', right: '4' },
          { left: '14 : 2', right: '7' }, { left: '20 : 2', right: '10' },
        ],
        rightOptions: ['7', '10', '2', '4'],
      },
      {
        id: 'b43-p5', type: 'fill', prompt: 'Tính theo sơ đồ. Số ở ô cuối cùng là bao nhiêu?',
        figure: { type: 'chain', start: 20, steps: [[':', 2], [':', 2]], hide: [1, 2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Ô cuối cùng:', BLANK], answer: '5', explain: '20 : 2 = 10; 10 : 2 = 5.',
      },
      { id: 'b43-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['16 : 2', BLANK, '2 × 4'], options: ['>', '<', '='], answer: '=', explain: '16 : 2 = 8; 2 × 4 = 8.' },
      { id: 'b43-p7', type: 'order', prompt: 'Sắp xếp theo kết quả từ bé đến lớn.', numbers: ['18 : 2', '6 : 2', '12 : 2', '2 : 2'], direction: 'asc', answer: ['2 : 2', '6 : 2', '12 : 2', '18 : 2'], explain: '2 : 2 = 1; 6 : 2 = 3; 12 : 2 = 6; 18 : 2 = 9.' },
      { id: 'b43-p8', type: 'mcq', check: { kind: 'valueIs', value: 7 }, prompt: 'Phép chia nào có thương bằng 7?', options: ['12 : 2', '14 : 2', '16 : 2'], answer: '14 : 2', explain: '12 : 2 = 6; 14 : 2 = 7; 16 : 2 = 8.' },
    ],
    application: [
      { id: 'b43-a1', type: 'word', prompt: 'Mẹ có 16 chiếc tất, ghép thành từng đôi, mỗi đôi 2 chiếc. Hỏi được mấy đôi tất?', check: { kind: 'divWord', total: 16, by: 2 }, answer: '8', unit: 'đôi', explain: 'Số đôi tất là: 16 : 2 = 8 (đôi).' },
      { id: 'b43-a2', type: 'word', prompt: 'Có 10 bạn chia đều thành 2 đội kéo co. Hỏi mỗi đội có mấy bạn?', check: { kind: 'divWord', total: 10, by: 2 }, answer: '5', unit: 'bạn', explain: 'Mỗi đội có số bạn là: 10 : 2 = 5 (bạn).' },
    ],
    textbook: {
      pages: [21, 22, 23],
      focus: [
        { page: 21, label: 'Khám phá: lập bảng chia 2 từ bảng nhân 2; hoạt động: bảng chia' },
        { page: 22, label: 'Tính nhẩm (rùa, thỏ); đàn gà 20 cái chân; luyện tập: bảng, sơ đồ chia 2' },
        { page: 23, label: 'Mèo câu cá; Mai lấy đũa cho cả nhà' },
      ],
    },
  },

  /* ================================================================ */
  'bai-44': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 24, 25, 26.',
    objectives: [
      'Lập được bảng chia 5 từ bảng nhân 5.',
      'Thuộc bảng chia 5 để tính nhẩm.',
      'Tính theo sơ đồ có phép nhân, phép chia.',
      'Giải bài toán có một bước tính với bảng chia 5.',
    ],
    warmUp: {
      text: 'Ôn bảng nhân 5 nhé!',
      question: { id: 'b44-w1', type: 'mcq', prompt: 'Tính nhẩm: 5 × 4 = ?', options: ['9', '20', '25'], answer: '20' },
    },
    discovery: [
      {
        title: 'Từ 5 × 2 = 10 đến 10 : 5 = 2',
        text: ['Mỗi đĩa có 5 quả cam, 2 đĩa có 10 quả cam: 5 × 2 = 10.', '10 quả cam chia vào các đĩa, mỗi đĩa 5 quả, được 2 đĩa: 10 : 5 = 2.'],
        figure: { type: 'equalGroups', groups: 2, each: 5, unit: 'đĩa', item: 'quả cam', expr: '10 : 5 = 2' },
        sgkPage: 24,
      },
      {
        title: 'Lập bảng chia 5 từ bảng nhân 5',
        text: ['Mỗi dòng của bảng nhân 5 cho một dòng của bảng chia 5.', 'Ví dụ: 5 × 9 = 45 nên 45 : 5 = 9.'],
        figure: TABLE_MUL_DIV(5),
        sgkPage: 24,
      },
      {
        title: 'Quan sát bảng chia 5',
        text: [
          'Nhìn cột “Bảng chia 5” (SGK trang 24): các số bị chia là 5, 10, 15, …, 50, chính là các số đếm thêm 5.',
          'Số chia luôn là 5, các thương lần lượt là 1, 2, 3, …, 10. Ví dụ: 35 : 5 = 7 thì 40 : 5 = 8.',
        ],
        figure: { type: 'chain', start: 5, steps: ADD_STEPS(5, 9) },
        sgkPage: 24,
      },
      {
        title: 'Bó hoa cúc',
        text: ['Cửa hàng có 40 bông hoa cúc, bó thành các bó, mỗi bó 5 bông.', 'Số bó hoa là: 40 : 5 = 8 (bó).'],
        figure: { type: 'equalGroups', groups: 8, each: 5, unit: 'bó', item: 'bông hoa', expr: '40 : 5 = 8', color: 'green' },
        sgkPage: 25,
      },
      {
        title: 'Chọn tấm thẻ nào?',
        text: ['Trò chơi SGK: mỗi mặt xúc xắc ứng với hai tấm thẻ có cùng kết quả.', 'Ví dụ: mặt 3 chấm ứng với 6 : 2 = 3 và 15 : 5 = 3.'],
        figure: {
          type: 'table', nowrap: true, head: ['Số chấm', 'Thẻ thứ nhất', 'Thẻ thứ hai'],
          rows: [['1', '2 : 2 = 1', '5 : 5 = 1'], ['2', '2 × 1 = 2', '4 : 2 = 2'], ['3', '6 : 2 = 3', '15 : 5 = 3'], ['4', '2 × 2 = 4', '20 : 5 = 4'], ['5', '5 × 1 = 5', '25 : 5 = 5'], ['6', '2 × 3 = 6', '30 : 5 = 6']],
        },
        sgkPage: 26,
      },
    ],
    theory: [
      'Lập bảng chia 5 từ bảng nhân 5: 5 × 2 = 10 nên 10 : 5 = 2.',
      'Bảng chia 5: 5 : 5 = 1; 10 : 5 = 2; 15 : 5 = 3; 20 : 5 = 4; 25 : 5 = 5; 30 : 5 = 6; 35 : 5 = 7; 40 : 5 = 8; 45 : 5 = 9; 50 : 5 = 10.',
      { title: 'Nhận xét rút ra từ bảng chia 5', text: 'Trong bảng chia 5, các số bị chia là các số đếm thêm 5 (5, 10, 15, …, 50); các thương lần lượt là 1, 2, 3, …, 10.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm 35 : 5',
        problem: 'Tính nhẩm: 35 : 5.',
        figure: { type: 'factTable', op: ':', a: 5, from: 6, to: 8, hide: [7] },
        steps: ['Nhớ bảng nhân 5: 5 × 7 = 35.', 'Vậy 35 : 5 = 7.'],
        answer: '35 : 5 = 7.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 45, steps: [[':', 5], ['×', 2]], hide: [1, 2], claims: [[1, 9], [2, 18]] },
        steps: ['45 : 5 = 9.', '9 × 2 = 18 (vì 2 × 9 = 18).'],
        answer: 'Các số cần điền lần lượt là 9, 18.',
      },
      {
        title: 'Xếp bánh vào hộp',
        problem: 'Có 25 cái bánh xếp vào các hộp, mỗi hộp 5 cái. Hỏi xếp được mấy hộp?',
        figure: { type: 'solution', lines: ['Số hộp bánh xếp được là:', '25 : 5 = 5 (hộp)'], answer: 'Đáp số: 5 hộp.' },
        steps: ['Mỗi hộp 5 cái: chia 25 cái bánh thành các nhóm 5 cái.', 'Vì 5 × 5 = 25 nên 25 : 5 = 5.'],
        answer: 'Xếp được 5 hộp bánh.',
      },
      {
        title: 'Chia đều cho 5 bạn',
        problem: 'Có 30 quyển vở chia đều cho 5 bạn. Hỏi mỗi bạn được mấy quyển vở?',
        figure: { type: 'equalGroups', groups: 5, each: 6, unit: 'bạn', item: 'quyển vở', expr: '30 : 5 = 6', color: 'blue' },
        steps: ['Chia đều 30 quyển vở thành 5 phần: 30 : 5.', 'Vì 5 × 6 = 30 nên 30 : 5 = 6.'],
        answer: 'Mỗi bạn được 6 quyển vở.',
      },
    ],
    practice: [
      { id: 'b44-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['20 : 5', '=', BLANK], answer: '4' },
      { id: 'b44-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['45 : 5', '=', BLANK], answer: '9' },
      {
        id: 'b44-p3', type: 'fill', prompt: 'Hoàn thành bảng chia 5: điền số vào ô “?”.',
        figure: { type: 'factTable', op: ':', a: 5, from: 6, to: 10, hide: [8] }, check: { kind: 'fact', k: 8 },
        tokens: ['40 : 5', '=', BLANK], answer: '8',
      },
      {
        id: 'b44-p4', type: 'match', prompt: 'Nối mỗi phép chia với kết quả.',
        items: [
          { left: '15 : 5', right: '3' }, { left: '25 : 5', right: '5' },
          { left: '30 : 5', right: '6' }, { left: '50 : 5', right: '10' },
        ],
        rightOptions: ['6', '3', '10', '5'],
      },
      {
        id: 'b44-p5', type: 'fill', prompt: 'Tính theo sơ đồ. Số ở ô cuối cùng là bao nhiêu?',
        figure: { type: 'chain', start: 5, steps: [['×', 6], [':', 5]], hide: [1, 2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Ô cuối cùng:', BLANK], answer: '6', explain: '5 × 6 = 30; 30 : 5 = 6.',
      },
      { id: 'b44-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['25 : 5', BLANK, '10 : 2'], options: ['>', '<', '='], answer: '=', explain: '25 : 5 = 5; 10 : 2 = 5.' },
      { id: 'b44-p7', type: 'order', prompt: 'Sắp xếp theo kết quả từ bé đến lớn.', numbers: ['50 : 5', '10 : 5', '30 : 5', '45 : 5'], direction: 'asc', answer: ['10 : 5', '30 : 5', '45 : 5', '50 : 5'], explain: '10 : 5 = 2; 30 : 5 = 6; 45 : 5 = 9; 50 : 5 = 10.' },
      { id: 'b44-p8', type: 'mcq', check: { kind: 'valueIs', value: 4 }, prompt: 'Phép chia nào có thương bằng 4?', options: ['15 : 5', '20 : 5', '25 : 5'], answer: '20 : 5', explain: '15 : 5 = 3; 20 : 5 = 4; 25 : 5 = 5.' },
    ],
    application: [
      { id: 'b44-a1', type: 'word', prompt: 'Có 45 bạn tham gia trò chơi, chia thành các đội, mỗi đội 5 bạn. Hỏi có mấy đội?', check: { kind: 'divWord', total: 45, by: 5 }, answer: '9', unit: 'đội', explain: 'Số đội là: 45 : 5 = 9 (đội).' },
      { id: 'b44-a2', type: 'word', prompt: 'Có 20 l nước mắm rót đều vào 5 can. Hỏi mỗi can có bao nhiêu lít nước mắm?', check: { kind: 'divWord', total: 20, by: 5 }, answer: '4', unit: 'l', explain: 'Mỗi can có số lít nước mắm là: 20 : 5 = 4 (l).' },
    ],
    textbook: {
      pages: [24, 25, 26],
      focus: [
        { page: 24, label: 'Khám phá: lập bảng chia 5 từ bảng nhân 5; hoạt động: bảng chia' },
        { page: 25, label: 'Tính nhẩm (múa lân); bó hoa cúc; luyện tập: sơ đồ, đèn ông sao' },
        { page: 26, label: 'Trò chơi: Chọn tấm thẻ nào?' },
      ],
    },
  },

  /* ================================================================ */
  'bai-45': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 27 – 33.',
    objectives: [
      'Củng cố bảng nhân 2, bảng nhân 5; bảng chia 2, bảng chia 5.',
      'Tìm phép nhân, phép chia phù hợp với hình vẽ, tình huống.',
      'Tính theo sơ đồ; so sánh kết quả các phép tính.',
      'Giải bài toán có một bước tính với phép nhân hoặc phép chia.',
    ],
    warmUp: {
      text: 'Ôn tên gọi thành phần phép nhân nhé!',
      question: { id: 'b45-w1', type: 'mcq', check: { kind: 'partValue', expr: '2 × 9 = 18', part: 'Tích' }, prompt: 'Trong phép nhân 2 × 9 = 18, tích là:', options: ['2', '9', '18'], answer: '18' },
    },
    discovery: [
      {
        title: 'Tìm phép nhân thích hợp',
        text: ['Mỗi đĩa có 5 quả cam, có 4 đĩa: 5 × 4 = 20.', 'Tương tự: mỗi đĩa 3 quả táo, 5 đĩa: 3 × 5 = 15; mỗi đĩa 6 quả dâu, 3 đĩa: 6 × 3 = 18.'],
        figure: { type: 'equalGroups', groups: 4, each: 5, unit: 'đĩa', item: 'quả cam', expr: '5 × 4 = 20' },
        sgkPage: 27,
      },
      {
        title: 'Ong đậu bông hoa nào?',
        text: ['Mỗi con ong đậu vào bông hoa ghi kết quả phép tính của nó.', 'Bông hoa 10 có nhiều ong đậu nhất (4 con).'],
        figure: {
          type: 'table', nowrap: true, head: ['Con ong', 'Đậu bông hoa'],
          rows: [['5 × 2 = 10', '10'], ['50 : 5 = 10', '10'], ['20 : 2 = 10', '10'], ['2 × 5 = 10', '10'], ['5 : 5 = 1', '1'], ['2 : 2 = 1', '1'], ['4 : 2 = 2', '2'], ['10 : 5 = 2', '2']],
        },
        sgkPage: 29,
      },
      {
        title: 'Nhân với 1, chia cho 1',
        text: ['Bài tập SGK có: 2 × 1 = 2, 5 × 1 = 5; 2 : 1 = 2, 5 : 1 = 5.', 'Và: 2 : 2 = 1, 5 : 5 = 1.'],
        figure: { type: 'math', lines: ['2 × 1 = 2', '5 × 1 = 5', '2 : 1 = 2', '5 : 5 = 1'] },
        sgkPage: 30,
      },
      {
        title: 'Viết tích thành tổng',
        text: ['Mẫu SGK: 8 × 3 = 8 + 8 + 8 = 24.', 'Vậy 8 × 3 = 24.'],
        figure: { type: 'math', lines: ['8 × 3 = 8 + 8 + 8 = 24', '8 × 3 = 24'] },
        sgkPage: 30,
      },
      {
        title: 'Tính theo sơ đồ',
        text: ['2 × 7 = 14.', '14 − 5 = 9.'],
        figure: { type: 'chain', start: 2, steps: [['×', 7], ['−', 5]] },
        sgkPage: 31,
      },
    ],
    theory: [
      'Từ một phép nhân viết được hai phép chia (SGK trang 30): 5 × 4 = 20 nên 20 : 5 = 4 và 20 : 4 = 5.',
      'Viết tích thành tổng (theo mẫu SGK trang 30): 8 × 3 = 8 + 8 + 8 = 24.',
      'Lập bảng chia 2, bảng chia 5 từ bảng nhân 2, bảng nhân 5 (SGK trang 21, 24).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 29, 30', text: 'Một số nhân với 1 thì bằng chính số đó (2 × 1 = 2, 5 × 1 = 5); một số chia cho 1 thì bằng chính số đó (2 : 1 = 2); một số chia cho chính nó thì bằng 1 (5 : 5 = 1). SGK chỉ cho các bài tập, chưa phát biểu thành quy tắc.' },
    ],
    examples: [
      {
        title: 'Tính nhẩm phép nhân và phép chia',
        problem: 'Tính nhẩm: 5 × 6 và 30 : 5.',
        steps: ['Bảng nhân 5: 5 × 6 = 30.', 'Bảng chia 5: 30 : 5 = 6.'],
        answer: '5 × 6 = 30; 30 : 5 = 6.',
      },
      {
        title: 'So sánh',
        problem: 'Chọn dấu >, <, = thích hợp: 2 × 5 ? 20 : 2.',
        steps: ['2 × 5 = 10.', '20 : 2 = 10.', '10 = 10.'],
        answer: '2 × 5 = 20 : 2.',
      },
      {
        title: 'Tính theo sơ đồ',
        problem: 'Số nào thích hợp với mỗi ô “?” trong sơ đồ?',
        figure: { type: 'chain', start: 50, steps: [[':', 5], [':', 2], ['×', 9]], hide: [1, 2, 3], claims: [[1, 10], [2, 5], [3, 45]] },
        steps: ['50 : 5 = 10.', '10 : 2 = 5.', '5 × 9 = 45.'],
        answer: 'Các số cần điền lần lượt là 10, 5, 45.',
      },
      {
        title: 'Bài toán có phép nhân',
        problem: 'Mỗi chuồng có 2 con thỏ. Hỏi 8 chuồng như vậy có bao nhiêu con thỏ?',
        figure: { type: 'solution', lines: ['Số con thỏ ở 8 chuồng là:', '2 × 8 = 16 (con)'], answer: 'Đáp số: 16 con thỏ.' },
        steps: ['Mỗi chuồng 2 con, có 8 chuồng: 2 được lấy 8 lần.', '2 × 8 = 16.'],
        answer: '8 chuồng có 16 con thỏ.',
      },
    ],
    practice: [
      {
        id: 'b45-p1', type: 'fill', prompt: 'Số? (tìm tích còn thiếu trong bảng)',
        figure: { type: 'table', head: ['Thừa số', 'Thừa số', 'Tích'], rows: [['2', '6', '12'], ['5', '7', '?']] }, check: { kind: 'tableRow', row: 1 },
        tokens: ['Tích cần điền:', BLANK], answer: '35',
      },
      {
        id: 'b45-p2', type: 'fill', prompt: 'Số? (tìm thương còn thiếu trong bảng)',
        figure: { type: 'table', head: ['Số bị chia', 'Số chia', 'Thương'], rows: [['14', '2', '7'], ['45', '5', '?']] }, check: { kind: 'tableRow', row: 1 },
        tokens: ['Thương cần điền:', BLANK], answer: '9',
      },
      {
        id: 'b45-p3', type: 'match', prompt: 'Nối mỗi phép tính với kết quả.',
        items: [
          { left: '2 × 6', right: '12' }, { left: '25 : 5', right: '5' },
          { left: '18 : 2', right: '9' }, { left: '5 × 8', right: '40' },
        ],
        rightOptions: ['9', '40', '12', '5'],
      },
      { id: 'b45-p4', type: 'fill', prompt: 'Số?', tokens: ['2', '×', BLANK, '=', '2'], answer: '1', explain: '2 × 1 = 2.' },
      { id: 'b45-p5', type: 'fill', prompt: 'Số?', tokens: [BLANK, ':', '5', '=', '1'], answer: '5', explain: '5 : 5 = 1.' },
      { id: 'b45-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['2 × 9', BLANK, '20'], options: ['>', '<', '='], answer: '<', explain: '2 × 9 = 18, mà 18 < 20.' },
      {
        id: 'b45-p7', type: 'fill', prompt: 'Tính theo sơ đồ. Số ở ô cuối cùng là bao nhiêu?',
        figure: { type: 'chain', start: 5, steps: [['×', 8], [':', 5]], hide: [1, 2] }, check: { kind: 'chain', node: 2 },
        tokens: ['Ô cuối cùng:', BLANK], answer: '8', explain: '5 × 8 = 40; 40 : 5 = 8.',
      },
      { id: 'b45-p8', type: 'mcq', prompt: 'Viết tích 6 × 3 thành tổng các số hạng bằng nhau:', check: { kind: 'sumOf', a: 6, times: 3 }, options: ['6 + 6 + 6', '3 + 3 + 3', '6 + 3'], answer: '6 + 6 + 6', explain: '6 × 3 = 6 + 6 + 6 = 18.' },
    ],
    application: [
      { id: 'b45-a1', type: 'word', prompt: 'Có 30 quả trứng xếp vào các khay, mỗi khay 5 quả. Hỏi xếp được mấy khay trứng?', check: { kind: 'divWord', total: 30, by: 5 }, answer: '6', unit: 'khay', explain: 'Số khay trứng xếp được là: 30 : 5 = 6 (khay).' },
      { id: 'b45-a2', type: 'word', prompt: 'Mỗi bình có 5 bông hoa. Hỏi 7 bình như vậy có bao nhiêu bông hoa?', check: { kind: 'mulWord', each: 5, groups: 7 }, answer: '35', unit: 'bông', explain: '7 bình có số bông hoa là: 5 × 7 = 35 (bông).' },
    ],
    textbook: {
      pages: [27, 28, 29, 30, 31, 32, 33],
      focus: [
        { page: 27, label: 'Tìm phép nhân thích hợp; tính nhẩm; trò chơi ô ăn quan' },
        { page: 28, label: 'Sơ đồ mây – mặt trời; luyện tập: đường đua tính nhẩm, chuồng chim bồ câu' },
        { page: 29, label: '35 bạn cắm trại; sơ đồ nhân với 1; ong đậu hoa; số? với 1' },
        { page: 30, label: 'Sơ đồ bướm, ong; so sánh; tính nhẩm; viết tích thành tổng' },
        { page: 31, label: 'Sơ đồ hoa sen, lá; cắm hoa sinh nhật' },
        { page: 32, label: 'Bảng thừa số – tích, số bị chia – số chia – thương; chia vải; sơ đồ' },
        { page: 33, label: 'Trò chơi: Đường đến kho báu' },
      ],
    },
  },
};
