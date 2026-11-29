/**
 * CHỦ ĐỀ 2 – PHÉP CỘNG, PHÉP TRỪ TRONG PHẠM VI 20 (Bài 7 – Bài 14)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 26 – 56
 * (= trang PDF 27 – 57). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Nội dung viết lại bằng lời văn riêng; ví dụ và bài tập là bài mới.
 * Kiểm tra bằng: npm run validate:lessons
 */
import { BLANK } from '../sample/exerciseTypes.js';

export const TOPIC_02_LESSONS = {
  /* ================================================================ */
  'bai-7': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 26, 27, 28, 29, 30, 31, 32.',
    objectives: [
      'Cộng được hai số có một chữ số mà tổng lớn hơn 10 (cộng qua 10).',
      'Biết hai cách tính: đếm tiếp và tách số để làm tròn 10.',
      'Tính được dãy có hai phép tính cộng, trừ.',
      'Giải bài toán thực tế bằng phép cộng qua 10.',
    ],
    warmUp: {
      text: 'Cộng với 10 rất dễ! Hộp có 10 viên bi, bên ngoài có thêm 3 viên.',
      figure: { type: 'emoji', text: '🔟 ➕ 🔵🔵🔵' },
      question: { id: 'b7-w1', type: 'mcq', prompt: '10 + 3 = ?', options: ['7', '13', '103'], answer: '13', explain: '10 cộng với số nào thì chữ số hàng đơn vị là số đó: 10 + 3 = 13.' },
    },
    discovery: [
      {
        title: 'Cách 1: Đếm tiếp',
        text: ['Tính 8 + 4: bắt đầu từ 8, đếm thêm 4 bước.', '9, 10, 11, 12. Vậy 8 + 4 = 12.'],
        figure: { type: 'numberLine', from: 6, to: 14, highlight: { 8: 'a', 12: 'main' }, hops: { start: 8, count: 4 } },
        sgkPage: 26,
      },
      {
        title: 'Cách 2: Làm tròn 10',
        text: ['8 cần thêm 2 nữa để thành 10.', 'Tách 4 thành 2 và 2. Lấy 8 + 2 = 10, rồi 10 + 2 = 12.'],
        figure: { type: 'tenFrame', mode: 'add', a: 8, b: 4 },
        sgkPage: 26,
      },
      {
        title: 'Tách số hạng thứ nhất',
        text: ['Tính 3 + 9: số 9 chỉ cần thêm 1 là thành 10.', 'Tách 3 thành 1 và 2: 1 + 9 = 10, rồi 10 + 2 = 12.'],
        figure: { type: 'math', lines: ['3 + 9 = ?', 'Tách 3 = 1 + 2', '1 + 9 = 10', '10 + 2 = 12', '3 + 9 = 12'] },
        sgkPage: 28,
      },
      {
        title: 'Hai phép tính liền nhau',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['8 + 6 + 2', '= 14 + 2', '= 16'] },
        sgkPage: 28,
      },
      {
        title: 'Tách 14 que tính thành hai nhóm',
        text: [
          'Luyện tập 2b (SGK trang 29): Mai tách 14 que tính thành hai nhóm. Nhóm 1 có 10 que thì nhóm 2 có 4 que.',
          'Nhóm 1 bớt đi 1 que thì nhóm 2 thêm 1 que, tổng vẫn là 14: 10 + 4, 9 + 5, 8 + 6, 7 + 7.',
        ],
        figure: { type: 'math', lines: ['10 + 4 = 14', '9 + 5 = 14', '8 + 6 = 14', '7 + 7 = 14'] },
        sgkPage: 29,
      },
    ],
    theory: [
      'Cách đếm tiếp: bắt đầu từ số hạng thứ nhất, đếm thêm bằng số hạng thứ hai.',
      'Cách làm tròn 10: tách số hạng thứ hai thành hai phần. Một phần cộng với số hạng thứ nhất cho đủ 10, rồi cộng phần còn lại.',
      'Có thể tách số hạng thứ nhất nếu số hạng thứ hai gần 10 hơn.',
      '10 cộng với số có một chữ số: 10 + 4 = 14, 10 + 7 = 17.',
    ],
    examples: [
      {
        title: 'Làm tròn 10',
        problem: 'Tính 9 + 8.',
        figure: { type: 'tenFrame', mode: 'add', a: 9, b: 8 },
        steps: ['9 cần thêm 1 để thành 10.', 'Tách 8 = 1 + 7.', '9 + 1 = 10.', '10 + 7 = 17.'],
        answer: '9 + 8 = 17',
      },
      {
        title: 'Làm tròn 10',
        problem: 'Tính 7 + 4.',
        figure: { type: 'tenFrame', mode: 'add', a: 7, b: 4 },
        steps: ['7 cần thêm 3 để thành 10.', 'Tách 4 = 3 + 1.', '7 + 3 = 10.', '10 + 1 = 11.'],
        answer: '7 + 4 = 11',
      },
      {
        title: 'Tách số hạng thứ nhất',
        problem: 'Tính 6 + 8.',
        steps: ['8 cần thêm 2 để thành 10.', 'Tách 6 = 4 + 2.', '2 + 8 = 10.', '10 + 4 = 14.'],
        answer: '6 + 8 = 14',
      },
      {
        title: 'Bài toán',
        problem: 'Dưới ao có 8 con vịt, trên bờ có 5 con vịt. Hỏi có tất cả bao nhiêu con vịt?',
        steps: ['Muốn biết có tất cả, ta làm phép cộng: 8 + 5.', 'Tách 5 = 2 + 3: 8 + 2 = 10, 10 + 3 = 13.'],
        figure: { type: 'solution', lines: ['Số con vịt có tất cả là:', '8 + 5 = 13 (con)'], answer: 'Đáp số: 13 con vịt.' },
        answer: 'Có tất cả 13 con vịt.',
      },
    ],
    practice: [
      { id: 'b7-p1', type: 'fill', prompt: 'Tính.', tokens: ['9', '+', '7', '=', BLANK], answer: '16', hint: '9 cần thêm 1 để tròn 10. Tách 7 = 1 + 6.' },
      { id: 'b7-p2', type: 'fill', prompt: 'Tính 8 + 5 theo cách làm tròn 10: 8 + 2 = 10, rồi:', tokens: ['10', '+', BLANK, '=', '13'], answer: '3', explain: 'Tách 5 = 2 + 3. Phần còn lại là 3.' },
      { id: 'b7-p3', type: 'mcq', prompt: 'Để tính 7 + 5 bằng cách làm tròn 10, ta tách 5 thành:', options: ['3 + 2', '4 + 1', '5 + 0'], answer: '3 + 2', explain: '7 cần thêm 3 để thành 10, nên tách 5 = 3 + 2.' },
      {
        id: 'b7-p4', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '6 + 5', right: '11' }, { left: '8 + 7', right: '15' },
          { left: '9 + 3', right: '12' }, { left: '7 + 7', right: '14' },
        ],
        rightOptions: ['14', '11', '15', '12'],
      },
      { id: 'b7-p5', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['5', '+', '6', '+', '4', '=', BLANK], answer: '15', explain: '5 + 6 = 11, 11 + 4 = 15.' },
      { id: 'b7-p6', type: 'mcq', prompt: 'Phép tính nào có kết quả bằng 12?', options: ['6 + 5', '8 + 4', '9 + 4'], answer: '8 + 4' },
      { id: 'b7-p7', type: 'fill', prompt: 'Số?', tokens: ['9', '+', BLANK, '=', '15'], answer: '6', hint: '9 + 1 = 10, cần thêm bao nhiêu nữa để được 15?' },
      // Đợt 4 chuẩn hóa – SGK Toán 2 tập 1 trang 32, luyện tập bài 3b (các phép tính ghi ở bậc thang)
      {
        id: 'b7-p8', type: 'mcq',
        prompt: 'Các bậc thang ghi phép tính: 9 + 5, 7 + 4, 8 + 6, 6 + 7, 9 + 7. Hai phép tính nào có kết quả bằng nhau?',
        check: { kind: 'equalPair' },
        options: ['7 + 4 và 6 + 7', '9 + 5 và 8 + 6', '9 + 5 và 9 + 7'], answer: '9 + 5 và 8 + 6',
        explain: '9 + 5 = 14, 7 + 4 = 11, 8 + 6 = 14, 6 + 7 = 13, 9 + 7 = 16. Hai phép tính 9 + 5 và 8 + 6 cùng bằng 14 (SGK trang 32, bài 3b).',
      },
    ],
    application: [
      {
        id: 'b7-a1', type: 'word',
        prompt: 'Đội múa của lớp em có 9 bạn, đội hát có 4 bạn (không bạn nào ở cả hai đội). Hỏi cả hai đội có bao nhiêu bạn?',
        answer: '13', unit: 'bạn',
        explain: 'Cả hai đội có số bạn là: 9 + 4 = 13 (bạn).',
      },
      {
        id: 'b7-a2', type: 'word',
        prompt: 'Cây thứ nhất có 7 quả bưởi, cây thứ hai có 8 quả bưởi. Hỏi cả hai cây có bao nhiêu quả bưởi?',
        answer: '15', unit: 'quả bưởi',
        explain: 'Cả hai cây có số quả bưởi là: 7 + 8 = 15 (quả).',
      },
    ],
    textbook: {
      pages: [26, 27, 28, 29, 30, 31, 32],
      focus: [
        { page: 26, label: 'Khám phá: đếm tiếp và tách số (9 + 5)' },
        { page: 27, label: 'Hoạt động: tách số với 9 + 6, 8 + 6' },
        { page: 28, label: 'Hai cách tính 3 + 8; bảng cộng với 9; tính dãy' },
        { page: 29, label: 'Cộng với 7; tách 14 que tính' },
        { page: 30, label: 'Cộng với 8, với 6; bài toán quyên góp' },
        { page: 31, label: 'Chuỗi phép tính; hai phép tính cùng kết quả' },
        { page: 32, label: 'Luyện tập: hái nấm, bậc thang, xúc xắc' },
      ],
    },
  },

  /* ================================================================ */
  'bai-8': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 33, 34, 35.',
    objectives: [
      'Hoàn thành và ghi nhớ bảng cộng (qua 10).',
      'Tính nhẩm nhanh các phép cộng qua 10.',
      'Biết đổi chỗ hai số hạng thì tổng không thay đổi.',
      'So sánh kết quả các phép cộng; giải bài toán.',
    ],
    warmUp: {
      text: 'Nhớ lại cách làm tròn 10 ở bài trước nhé!',
      question: { id: 'b8-w1', type: 'mcq', prompt: '9 + 2 = ?', options: ['10', '11', '12'], answer: '11', explain: 'Tách 2 = 1 + 1: 9 + 1 = 10, 10 + 1 = 11.' },
    },
    discovery: [
      {
        title: 'Cộng với 9',
        text: ['Các phép cộng với 9 mà tổng lớn hơn 10.'],
        figure: { type: 'factTable', op: '+', a: 9, from: 2, to: 9 },
        sgkPage: 33,
      },
      {
        title: 'Cộng với 8 và với 7',
        text: ['8 cần thêm 2 để tròn 10, 7 cần thêm 3.', 'Em hãy đọc to từng phép tính.'],
        figure: { type: 'factTable', op: '+', a: 8, from: 3, to: 9 },
        sgkPage: 33,
      },
      {
        title: 'Cộng với 7, 6, 5…',
        text: ['Bảng cộng còn có 7 + 4, 6 + 5, 5 + 6, … đến 2 + 9.', 'Tổng nào cũng lớn hơn 10 và không quá 18.'],
        figure: { type: 'factTable', op: '+', a: 7, from: 4, to: 9 },
        sgkPage: 33,
      },
      {
        title: 'Nhận xét: đổi chỗ số hạng',
        text: ['Tính 9 + 4 rồi tính 4 + 9: hai tổng đều bằng 13.', 'Nhận xét rút ra từ ví dụ: đổi chỗ hai số hạng thì tổng không thay đổi.'],
        figure: { type: 'math', lines: ['9 + 4 = 13', '4 + 9 = 13', '→ 9 + 4 = 4 + 9'] },
        sgkPage: 35,
      },
      {
        title: 'Nhiều cách được cùng một tổng',
        text: ['Có nhiều phép cộng cùng bằng 12.'],
        figure: { type: 'math', lines: ['9 + 3 = 12', '8 + 4 = 12', '7 + 5 = 12', '6 + 6 = 12'] },
        sgkPage: 34,
      },
    ],
    theory: [
      'Bảng cộng (qua 10) gồm các phép cộng hai số có một chữ số mà tổng lớn hơn 10; các tổng từ 11 đến 18. Ví dụ: 9 + 2 = 11, 9 + 9 = 18.',
      'Nhận xét (rút ra từ các ví dụ như 9 + 4 và 4 + 9): đổi chỗ hai số hạng thì tổng không thay đổi, ví dụ 7 + 5 = 5 + 7.',
      'Thuộc bảng cộng giúp em tính nhẩm thật nhanh.',
    ],
    examples: [
      {
        title: 'Tính nhẩm',
        problem: 'Tính nhẩm 6 + 7.',
        steps: ['Nhớ bảng cộng: 6 + 7 = 13.', 'Nếu chưa nhớ, làm tròn 10: 6 + 4 = 10, 10 + 3 = 13.'],
        answer: '6 + 7 = 13',
      },
      {
        title: 'So sánh hai phép tính',
        problem: 'Điền dấu >, <, = : 7 + 6 ? 4 + 8',
        steps: ['7 + 6 = 13.', '4 + 8 = 12.', '13 > 12.'],
        answer: '7 + 6 > 4 + 8',
      },
      {
        title: 'Cộng rồi trừ',
        problem: 'Tính 6 + 9 − 5.',
        steps: ['Tính từ trái sang phải: 6 + 9 = 15.', '15 − 5 = 10.'],
        answer: '6 + 9 − 5 = 10',
      },
      {
        title: 'Tìm các phép cộng bằng 14',
        problem: 'Trong bảng cộng, những phép cộng nào có tổng bằng 14?',
        steps: ['Với 9: 9 + 5 = 14. Với 8: 8 + 6 = 14. Với 7: 7 + 7 = 14.', 'Đổi chỗ số hạng: 5 + 9 = 14 và 6 + 8 = 14.'],
        answer: '9 + 5, 8 + 6, 7 + 7, 6 + 8, 5 + 9',
      },
    ],
    practice: [
      { id: 'b8-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['7', '+', '8', '=', BLANK], answer: '15' },
      { id: 'b8-p2', type: 'fill', prompt: 'Số?', tokens: [BLANK, '+', '8', '=', '17'], answer: '9' },
      { id: 'b8-p3', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['8 + 5', BLANK, '5 + 8'], options: ['>', '<', '='], answer: '=', explain: 'Đổi chỗ hai số hạng thì tổng không đổi.' },
      { id: 'b8-p4', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['6 + 6', BLANK, '13'], options: ['>', '<', '='], answer: '<', explain: '6 + 6 = 12, mà 12 < 13.' },
      { id: 'b8-p5', type: 'mcq', prompt: 'Phép tính nào có kết quả lớn nhất?', options: ['7 + 6', '9 + 5', '8 + 4'], answer: '9 + 5', explain: '7 + 6 = 13, 9 + 5 = 14, 8 + 4 = 12.' },
      {
        id: 'b8-p6', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '4 + 7', right: '11' }, { left: '6 + 8', right: '14' },
          { left: '9 + 9', right: '18' }, { left: '5 + 8', right: '13' },
        ],
        rightOptions: ['13', '18', '11', '14'],
      },
      { id: 'b8-p7', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['7', '+', '9', '−', '6', '=', BLANK], answer: '10', explain: '7 + 9 = 16, 16 − 6 = 10.' },
      // Đợt 3 chuẩn hóa – SGK Toán 2 tập 1 trang 35, bài 4b (so sánh hai tổng)
      { id: 'b8-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['9 + 2', BLANK, '7 + 7'], options: ['>', '<', '='], answer: '<', explain: '9 + 2 = 11, 7 + 7 = 14. Vì 11 < 14 nên 9 + 2 < 7 + 7 (SGK trang 35, bài 4b).' },
    ],
    application: [
      {
        id: 'b8-a1', type: 'word',
        prompt: 'Tủ sách lớp em có 8 quyển truyện tranh và 9 quyển truyện cổ tích. Hỏi tủ sách có tất cả bao nhiêu quyển truyện?',
        answer: '17', unit: 'quyển',
        explain: 'Tủ sách có tất cả số quyển truyện là: 8 + 9 = 17 (quyển).',
      },
      {
        id: 'b8-a2', type: 'word',
        prompt: 'Xe thứ nhất chở 6 bạn, xe thứ hai chở 7 bạn đi tham quan. Hỏi hai xe chở tất cả bao nhiêu bạn?',
        answer: '13', unit: 'bạn',
        explain: 'Hai xe chở tất cả số bạn là: 6 + 7 = 13 (bạn).',
      },
    ],
    textbook: {
      pages: [33, 34, 35],
      focus: [
        { page: 33, label: 'Khám phá: bảng cộng (qua 10)' },
        { page: 34, label: 'Tìm cá cho mèo; đèn lồng; chuỗi phép tính' },
        { page: 35, label: 'Tìm tổ ong; so sánh; bài toán ca-bin' },
      ],
    },
  },

  /* ================================================================ */
  'bai-9': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 36, 37.',
    objectives: [
      'Nhận biết bài toán về thêm một số đơn vị (dùng phép cộng).',
      'Nhận biết bài toán về bớt một số đơn vị (dùng phép trừ).',
      'Biết tóm tắt bài toán và trình bày bài giải.',
    ],
    warmUp: {
      text: 'Trong giỏ có 5 quả cam, mẹ bỏ thêm vào 2 quả.',
      figure: { type: 'emoji', text: '🍊🍊🍊🍊🍊  ➕  🍊🍊' },
      question: { id: 'b9-w1', type: 'mcq', prompt: 'Số cam trong giỏ nhiều lên hay ít đi?', options: ['Nhiều lên', 'Ít đi', 'Không đổi'], answer: 'Nhiều lên' },
    },
    discovery: [
      {
        title: 'Đọc đề và tóm tắt',
        text: ['Trên bàn có 7 cái bánh, mẹ đặt thêm 5 cái bánh. Hỏi có tất cả bao nhiêu cái bánh?', 'Tìm xem bài cho biết gì, hỏi gì.'],
        figure: { type: 'summary', rows: [['Có', '7 cái bánh'], ['Thêm', '5 cái bánh'], ['Có tất cả', '… cái bánh?']] },
        sgkPage: 36,
      },
      {
        title: 'Thêm thì làm phép cộng',
        text: ['Có thêm thì số bánh nhiều lên.', 'Ta làm phép cộng: 7 + 5 = 12.'],
        figure: { type: 'solution', lines: ['Số cái bánh có tất cả là:', '7 + 5 = 12 (cái)'], answer: 'Đáp số: 12 cái bánh.' },
        sgkPage: 36,
      },
      {
        title: 'Bài giải mẫu của SGK',
        text: [
          'Bài toán (SGK trang 36): Trên khay có 8 quả trứng, Mai cho thêm 2 quả trứng. Hỏi có tất cả bao nhiêu quả trứng?',
          'Tóm tắt: Có 8 quả trứng; Thêm 2 quả trứng; Có tất cả … quả trứng? Bài giải gồm câu lời giải, phép tính (đơn vị trong ngoặc) và đáp số: 8 + 2 = 10.',
        ],
        figure: { type: 'solution', lines: ['Số quả trứng có tất cả là:', '8 + 2 = 10 (quả)'], answer: 'Đáp số: 10 quả trứng.' },
        sgkPage: 36,
      },
      {
        title: 'Bài toán bớt',
        text: ['Bến có 12 chiếc thuyền, 4 chiếc rời bến. Hỏi bến còn lại bao nhiêu chiếc thuyền?'],
        figure: { type: 'summary', rows: [['Có', '12 chiếc thuyền'], ['Rời bến', '4 chiếc thuyền'], ['Còn lại', '… chiếc thuyền?']] },
        sgkPage: 37,
      },
      {
        title: 'Bớt thì làm phép trừ',
        text: ['Bớt đi thì số thuyền ít đi.', 'Ta làm phép trừ: 12 − 4 = 8.'],
        figure: { type: 'solution', lines: ['Số chiếc thuyền còn lại là:', '12 − 4 = 8 (chiếc)'], answer: 'Đáp số: 8 chiếc thuyền.' },
        sgkPage: 37,
      },
    ],
    theory: [
      'Bài toán thêm (có thêm, bay đến, chạy đến, cắm thêm…): hỏi số có tất cả → làm phép cộng.',
      'Bài toán bớt (bay đi, rời đi, bán đi, cho bạn…): hỏi số còn lại → làm phép trừ.',
      'Tóm tắt: ghi số đã có, số thêm (hoặc bớt) và điều cần tìm.',
      'Bài giải gồm: câu lời giải, phép tính (đơn vị để trong ngoặc), đáp số.',
    ],
    examples: [
      {
        title: 'Bài toán thêm',
        problem: 'Hà có 6 bông hoa, Hà hái thêm 7 bông nữa. Hỏi Hà có tất cả bao nhiêu bông hoa?',
        figure: { type: 'summary', rows: [['Có', '6 bông hoa'], ['Thêm', '7 bông hoa'], ['Có tất cả', '… bông hoa?']] },
        steps: ['Hái thêm → số hoa nhiều lên → phép cộng.', 'Số bông hoa Hà có tất cả là: 6 + 7 = 13 (bông).', 'Đáp số: 13 bông hoa.'],
        answer: 'Hà có tất cả 13 bông hoa.',
      },
      {
        title: 'Bài toán bớt',
        problem: 'Trên cây có 15 quả táo, bé hái xuống 6 quả. Hỏi trên cây còn lại bao nhiêu quả táo?',
        figure: { type: 'summary', rows: [['Có', '15 quả táo'], ['Hái xuống', '6 quả táo'], ['Còn lại', '… quả táo?']] },
        steps: ['Hái xuống → số táo trên cây ít đi → phép trừ.', 'Số quả táo còn lại trên cây là: 15 − 6 = 9 (quả).', 'Đáp số: 9 quả táo.'],
        answer: 'Trên cây còn lại 9 quả táo.',
      },
      {
        title: 'Giải theo tóm tắt',
        problem: 'Giải bài toán theo tóm tắt sau.',
        figure: { type: 'summary', rows: [['Có', '8 con gà'], ['Thêm', '3 con gà'], ['Có tất cả', '… con gà?']] },
        steps: ['Có thêm → phép cộng.', 'Số con gà có tất cả là: 8 + 3 = 11 (con).'],
        answer: 'Đáp số: 11 con gà.',
      },
      {
        title: 'Bài toán bớt: bán đi',
        problem: 'Đàn lợn nhà An có 15 con, mẹ đã bán 5 con. Hỏi đàn lợn nhà An còn lại bao nhiêu con? (SGK trang 37, hoạt động)',
        figure: { type: 'summary', rows: [['Có', '15 con lợn'], ['Bán', '5 con lợn'], ['Còn lại', '… con lợn?']] },
        steps: ['Bán đi → số lợn ít đi → phép trừ.', 'Số con lợn còn lại là: 15 − 5 = 10 (con).'],
        answer: 'Đáp số: 10 con lợn.',
      },
    ],
    practice: [
      { id: 'b9-p1', type: 'mcq', prompt: 'Trong chuồng có 9 con thỏ, có thêm 4 con nữa. Muốn biết có tất cả bao nhiêu con, ta làm phép tính:', options: ['9 + 4', '9 − 4'], answer: '9 + 4' },
      { id: 'b9-p2', type: 'mcq', prompt: 'Có 14 quả bóng bay, 5 quả bay mất. Muốn biết còn lại bao nhiêu quả, ta làm phép tính:', options: ['14 + 5', '14 − 5'], answer: '14 − 5' },
      { id: 'b9-p3', type: 'mcq', prompt: 'Từ nào cho biết đây là bài toán bớt?', options: ['bay đến', 'bay đi', 'có thêm'], answer: 'bay đi' },
      {
        id: 'b9-p4', type: 'fill', prompt: 'Giải theo tóm tắt: số quyển vở còn lại là:',
        figure: { type: 'summary', rows: [['Có', '11 quyển vở'], ['Cho bạn', '2 quyển vở'], ['Còn lại', '… quyển vở?']] },
        tokens: ['11', '−', '2', '=', BLANK, 'quyển vở'], answer: '9',
      },
      { id: 'b9-p5', type: 'word', prompt: 'Có 10 bạn đang đá cầu, có thêm 6 bạn đến chơi cùng. Hỏi lúc đó có tất cả bao nhiêu bạn đá cầu?', answer: '16', unit: 'bạn', explain: 'Số bạn đá cầu có tất cả là: 10 + 6 = 16 (bạn).' },
      { id: 'b9-p6', type: 'word', prompt: 'Đàn vịt có 17 con, 8 con xuống ao bơi. Hỏi trên bờ còn lại bao nhiêu con vịt?', answer: '9', unit: 'con vịt', explain: 'Số con vịt còn lại trên bờ là: 17 − 8 = 9 (con).' },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 36, hoạt động 1
      { id: 'b9-p7', type: 'word', prompt: 'Lọ hoa có 9 bông hoa, Việt cắm thêm 6 bông hoa. Hỏi lọ hoa có tất cả bao nhiêu bông hoa?', answer: '15', unit: 'bông hoa', explain: 'Cắm thêm → phép cộng. Số bông hoa có tất cả là: 9 + 6 = 15 (bông). (SGK trang 36, hoạt động 1)' },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 37, luyện tập bài 2
      { id: 'b9-p8', type: 'word', prompt: 'Trên xe có 14 bạn, đến điểm dừng có 3 bạn xuống xe. Hỏi lúc đó trên xe còn lại bao nhiêu bạn?', answer: '11', unit: 'bạn', explain: 'Xuống xe → số bạn trên xe ít đi → phép trừ. Số bạn còn lại trên xe là: 14 − 3 = 11 (bạn). (SGK trang 37, bài 2)' },
    ],
    application: [
      {
        id: 'b9-a1', type: 'word',
        prompt: 'Bể cá nhà Minh có 8 con cá vàng, bố thả thêm 5 con. Hỏi bể có tất cả bao nhiêu con cá vàng?',
        answer: '13', unit: 'con cá',
        explain: 'Số con cá vàng có tất cả là: 8 + 5 = 13 (con).',
      },
      {
        id: 'b9-a2', type: 'word',
        prompt: 'Cửa hàng có 16 chiếc xe đạp, đã bán 7 chiếc. Hỏi cửa hàng còn lại bao nhiêu chiếc xe đạp?',
        answer: '9', unit: 'chiếc',
        explain: 'Số chiếc xe đạp còn lại là: 16 − 7 = 9 (chiếc).',
      },
    ],
    textbook: {
      pages: [36, 37],
      focus: [
        { page: 36, label: 'Giải bài toán về thêm một số đơn vị' },
        { page: 37, label: 'Giải bài toán về bớt một số đơn vị; luyện tập' },
      ],
    },
  },

  /* ================================================================ */
  'bai-10': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 38, 39, 40.',
    objectives: [
      'Củng cố phép cộng qua 10 trong phạm vi 20.',
      'Tính dãy hai phép tính; so sánh, tìm kết quả lớn nhất, bé nhất.',
      'Giải bài toán về thêm, bớt một số đơn vị.',
    ],
    warmUp: {
      text: 'Khởi động bằng một phép cộng nhé!',
      question: { id: 'b10-w1', type: 'mcq', prompt: 'Tổng của 7 và 4 là:', options: ['3', '11', '12'], answer: '11' },
    },
    discovery: [
      {
        title: 'Ôn lại: làm tròn 10',
        text: ['Tính 6 + 7: 6 cần thêm 4 để thành 10.', 'Tách 7 = 4 + 3, được 10 + 3 = 13.'],
        figure: { type: 'tenFrame', mode: 'add', a: 6, b: 7 },
        sgkPage: 38,
      },
      {
        title: 'Tìm kết quả lớn nhất',
        text: ['Tính từng phép tính, rồi so sánh các kết quả.'],
        figure: { type: 'math', lines: ['8 + 5 = 13', '6 + 9 = 15', '7 + 7 = 14', 'Lớn nhất: 6 + 9'] },
        sgkPage: 38,
      },
      {
        title: 'Cộng rồi trừ',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['9 + 4 − 3', '= 13 − 3', '= 10'] },
        sgkPage: 38,
      },
      {
        title: 'Thêm hay bớt?',
        text: ['Có thêm → phép cộng.', 'Bớt đi, rời đi → phép trừ.'],
        figure: { type: 'summary', rows: [['Có', '12 con chim'], ['Bay đi', '2 con chim'], ['Còn lại', '… con chim?']] },
        sgkPage: 39,
      },
      {
        title: 'Trò chơi “Bắt vịt”',
        text: [
          'Gieo xúc xắc, đi số ô bằng số chấm, nêu kết quả phép tính ở ô đi đến rồi bắt một con vịt ghi số bằng kết quả đó (SGK trang 40).',
          'Bốn ô đầu tiên từ ô xuất phát: 6 + 5 = 11, 9 + 3 = 12, 7 + 8 = 15, 8 + 8 = 16.',
        ],
        figure: { type: 'math', lines: ['6 + 5 = 11', '9 + 3 = 12', '7 + 8 = 15', '8 + 8 = 16'] },
        sgkPage: 40,
      },
    ],
    theory: [
      'Cộng qua 10: làm tròn 10 rồi cộng phần còn lại, hoặc dùng bảng cộng.',
      'Muốn tìm phép tính có kết quả lớn nhất (bé nhất): tính từng phép tính rồi so sánh.',
      'Bài toán thêm dùng phép cộng; bài toán bớt dùng phép trừ.',
    ],
    examples: [
      {
        title: 'Kết quả bé hơn 13',
        problem: 'Những phép tính nào có kết quả bé hơn 13: 6 + 5, 8 + 7, 9 + 3, 7 + 7?',
        steps: ['6 + 5 = 11; 8 + 7 = 15; 9 + 3 = 12; 7 + 7 = 14.', 'Các kết quả bé hơn 13 là 11 và 12.'],
        answer: '6 + 5 và 9 + 3',
      },
      {
        title: 'Chuỗi phép tính',
        problem: 'Bắt đầu từ 7, cộng 6, rồi trừ 5. Được số nào?',
        steps: ['7 + 6 = 13.', '13 − 5 = 8.'],
        answer: 'Được số 8.',
      },
      {
        title: 'Bài toán thêm',
        problem: 'Có 7 bạn đang chơi nhảy dây, có thêm 5 bạn đến chơi cùng. Hỏi có tất cả bao nhiêu bạn chơi nhảy dây?',
        steps: ['Có thêm → phép cộng.', 'Số bạn chơi nhảy dây là: 7 + 5 = 12 (bạn).'],
        answer: 'Đáp số: 12 bạn.',
      },
      {
        title: 'Bài toán bớt',
        problem: 'Trên cành có 13 con chim, 3 con bay đi. Hỏi trên cành còn lại bao nhiêu con chim?',
        steps: ['Bay đi → phép trừ.', 'Số con chim còn lại là: 13 − 3 = 10 (con).'],
        answer: 'Đáp số: 10 con chim.',
      },
    ],
    practice: [
      { id: 'b10-p1', type: 'fill', prompt: 'Tính.', tokens: ['8', '+', '8', '=', BLANK], answer: '16' },
      { id: 'b10-p2', type: 'fill', prompt: 'Tính.', tokens: ['4', '+', '9', '=', BLANK], answer: '13' },
      { id: 'b10-p3', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['6', '+', '5', '−', '1', '=', BLANK], answer: '10', explain: '6 + 5 = 11, 11 − 1 = 10.' },
      { id: 'b10-p4', type: 'mcq', prompt: 'Phép tính nào có kết quả bé hơn 12?', options: ['5 + 7', '9 + 2', '8 + 6'], answer: '9 + 2', explain: '5 + 7 = 12 (không bé hơn 12), 9 + 2 = 11, 8 + 6 = 14.' },
      {
        id: 'b10-p5', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '7 + 4', right: '11' }, { left: '9 + 6', right: '15' },
          { left: '5 + 8', right: '13' }, { left: '8 + 9', right: '17' },
        ],
        rightOptions: ['15', '17', '11', '13'],
      },
      { id: 'b10-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['9 + 7', BLANK, '8 + 8'], options: ['>', '<', '='], answer: '=', explain: '9 + 7 = 16 và 8 + 8 = 16.' },
      { id: 'b10-p7', type: 'word', prompt: 'Có 6 bạn đang chơi kéo co, có thêm 7 bạn chạy đến chơi cùng. Hỏi có tất cả bao nhiêu bạn chơi kéo co?', answer: '13', unit: 'bạn', explain: 'Số bạn chơi kéo co là: 6 + 7 = 13 (bạn).' },
      // Đợt 4 chuẩn hóa – SGK Toán 2 tập 1 trang 38, luyện tập bài 2 (hai quạt nào có chung ổ cắm điện?)
      {
        id: 'b10-p8', type: 'mcq',
        prompt: 'Năm chiếc quạt ghi phép tính: 9 + 5, 7 + 5, 4 + 9, 6 + 6, 8 + 3. Các ổ cắm ghi 14, 11, 12, 13. Mỗi quạt cắm vào ổ ghi đúng kết quả của nó. Hai quạt nào có chung ổ cắm điện?',
        check: { kind: 'equalPair' },
        options: ['9 + 5 và 4 + 9', '7 + 5 và 6 + 6', '6 + 6 và 8 + 3'], answer: '7 + 5 và 6 + 6',
        explain: '9 + 5 = 14, 7 + 5 = 12, 4 + 9 = 13, 6 + 6 = 12, 8 + 3 = 11. Hai quạt 7 + 5 và 6 + 6 cùng cắm vào ổ 12 (SGK trang 38, bài 2).',
      },
    ],
    application: [
      {
        id: 'b10-a1', type: 'word',
        prompt: 'Dưới gốc cây có 12 con kiến, sau đó 2 con bò đi chỗ khác. Hỏi dưới gốc cây còn lại bao nhiêu con kiến?',
        answer: '10', unit: 'con kiến',
        explain: 'Số con kiến còn lại là: 12 − 2 = 10 (con).',
      },
      {
        id: 'b10-a2', type: 'word',
        prompt: 'Bà trồng 9 cây cải ở luống thứ nhất và 9 cây cải ở luống thứ hai. Hỏi bà trồng tất cả bao nhiêu cây cải?',
        answer: '18', unit: 'cây cải',
        explain: 'Bà trồng tất cả số cây cải là: 9 + 9 = 18 (cây).',
      },
    ],
    textbook: {
      pages: [38, 39, 40],
      focus: [
        { page: 38, label: 'Bảng tổng; quạt và ổ cắm; toa tàu' },
        { page: 39, label: 'Khối lập phương; bài toán bóng rổ, cá sấu' },
        { page: 40, label: 'Trò chơi “Bắt vịt”' },
      ],
    },
  },

  /* ================================================================ */
  'bai-11': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 41, 42, 43, 44, 45, 46.',
    objectives: [
      'Trừ được số từ 11 đến 18 cho số có một chữ số mà hiệu bé hơn 10 (trừ qua 10).',
      'Biết tính bằng cách đếm lùi, tách số bị trừ, và cùng tìm thêm cách tính khác.',
      'Biết từ một phép cộng viết được hai phép trừ.',
      'Giải bài toán thực tế bằng phép trừ qua 10.',
    ],
    warmUp: {
      text: 'Trừ từ 10 là bước quan trọng nhất của bài hôm nay!',
      question: { id: 'b11-w1', type: 'mcq', prompt: '10 − 4 = ?', options: ['5', '6', '14'], answer: '6' },
    },
    discovery: [
      {
        title: 'Cách 1: Đếm lùi',
        text: ['Tính 12 − 4: bắt đầu từ 12, đếm lùi 4 bước.', '11, 10, 9, 8. Vậy 12 − 4 = 8.'],
        figure: { type: 'numberLine', from: 6, to: 13, highlight: { 12: 'a', 8: 'main' }, hops: { start: 12, count: 4, dir: -1 } },
        sgkPage: 41,
      },
      {
        title: 'Cách 2: Tách số bị trừ',
        text: ['Tách 12 = 10 + 2.', 'Lấy 10 − 4 = 6, rồi 6 + 2 = 8.'],
        figure: { type: 'tenFrame', mode: 'sub', whole: 12, take: 4 },
        sgkPage: 41,
      },
      {
        title: 'Tìm bông hoa cho ong đậu',
        text: [
          'Hoạt động 4 (SGK trang 43): mỗi chú ong ghi một phép trừ, mỗi bông hoa ghi một số 5, 6, 7. Ong đậu vào bông hoa ghi đúng hiệu của nó.',
          'Bông hoa 6 có 3 con ong đậu: 11 − 5 = 6, 12 − 6 = 6, 13 − 7 = 6. Đó là bông hoa có nhiều ong đậu nhất.',
        ],
        figure: { type: 'table', head: ['Số trên bông hoa', 'Ong đậu', 'Số ong'], /* trong mỗi phép trừ dùng dấu cách không ngắt dòng (U+00A0) để phép trừ nằm trọn trên một dòng */ rows: [['5', '13 − 8', '1'], ['6', '11 − 5; 12 − 6; 13 − 7', '3'], ['7', '12 − 5; 11 − 4', '2']] },
        sgkPage: 43,
      },
      {
        title: 'Cùng tìm cách tính',
        text: ['Em thử trừ dần: trừ trước cho được 10, rồi trừ tiếp.', '4 = 2 + 2, nên 12 − 2 = 10, rồi 10 − 2 = 8.'],
        figure: { type: 'math', lines: ['12 − 4 = ?', '12 − 2 = 10', '10 − 2 = 8', '12 − 4 = 8'] },
        sgkPage: 46,
      },
      {
        title: 'Cộng và trừ là “bạn” của nhau',
        text: ['Từ một phép cộng, em viết được hai phép trừ.'],
        figure: { type: 'math', lines: ['8 + 4 = 12', '12 − 8 = 4', '12 − 4 = 8'] },
        sgkPage: 46,
      },
    ],
    theory: [
      'Cách đếm lùi: bắt đầu từ số bị trừ, đếm lùi bằng số trừ.',
      'Cách tách số bị trừ: tách thành 10 và số đơn vị; lấy 10 trừ số trừ, rồi cộng thêm số đơn vị.',
      'Cùng tìm cách tính: cũng có thể trừ dần, trừ trước cho được 10 rồi trừ tiếp (12 − 2 − 2 cũng bằng 12 − 4).',
      'Từ một phép cộng viết được hai phép trừ: 7 + 5 = 12 nên 12 − 7 = 5 và 12 − 5 = 7.',
    ],
    examples: [
      {
        title: 'Tách số bị trừ',
        problem: 'Tính 16 − 9.',
        figure: { type: 'tenFrame', mode: 'sub', whole: 16, take: 9 },
        steps: ['Tách 16 = 10 + 6.', '10 − 9 = 1.', '1 + 6 = 7.'],
        answer: '16 − 9 = 7',
      },
      {
        title: 'Cùng tìm cách tính',
        problem: 'Tính 17 − 8 bằng cách trừ dần.',
        steps: ['Tách 8 = 7 + 1.', '17 − 7 = 10.', '10 − 1 = 9.'],
        answer: '17 − 8 = 9',
      },
      {
        title: 'Từ phép cộng viết phép trừ',
        problem: 'Biết 9 + 4 = 13. Viết hai phép trừ.',
        steps: ['Lấy tổng 13 trừ số hạng 9 được số hạng kia: 13 − 9 = 4.', 'Lấy 13 trừ số hạng 4: 13 − 4 = 9.'],
        answer: '13 − 9 = 4 và 13 − 4 = 9',
      },
      {
        title: 'Bài toán',
        problem: 'Mẹ làm 11 cái bánh, cả nhà đã ăn 3 cái. Hỏi còn lại bao nhiêu cái bánh?',
        steps: ['Đã ăn → số bánh ít đi → phép trừ 11 − 3.', 'Tách 11 = 10 + 1: 10 − 3 = 7, 7 + 1 = 8.'],
        figure: { type: 'solution', lines: ['Số cái bánh còn lại là:', '11 − 3 = 8 (cái)'], answer: 'Đáp số: 8 cái bánh.' },
        answer: 'Còn lại 8 cái bánh.',
      },
    ],
    practice: [
      { id: 'b11-p1', type: 'fill', prompt: 'Tính 13 − 6 bằng cách tách 13 = 10 + 3, 10 − 6 = 4, rồi:', tokens: ['4', '+', '3', '=', BLANK], answer: '7' },
      { id: 'b11-p2', type: 'fill', prompt: 'Tính.', tokens: ['11', '−', '7', '=', BLANK], answer: '4', hint: '11 = 10 + 1. Lấy 10 − 7 trước.' },
      { id: 'b11-p3', type: 'fill', prompt: 'Tính.', tokens: ['14', '−', '9', '=', BLANK], answer: '5' },
      { id: 'b11-p4', type: 'mcq', prompt: 'Tính 12 − 5 bằng cách trừ dần: 12 − 2 = 10, rồi lấy 10 trừ tiếp mấy?', options: ['2', '3', '5'], answer: '3', explain: '5 = 2 + 3. Đã trừ 2, còn phải trừ 3: 10 − 3 = 7.' },
      {
        id: 'b11-p5', type: 'match', prompt: 'Nối mỗi phép trừ với hiệu đúng.',
        items: [
          { left: '11 − 5', right: '6' }, { left: '13 − 4', right: '9' },
          { left: '15 − 7', right: '8' }, { left: '12 − 5', right: '7' },
        ],
        rightOptions: ['8', '6', '7', '9'],
      },
      { id: 'b11-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['16 − 8', BLANK, '9'], options: ['>', '<', '='], answer: '<', explain: '16 − 8 = 8, mà 8 < 9.' },
      { id: 'b11-p7', type: 'mcq', prompt: 'Biết 6 + 7 = 13. Vậy 13 − 6 = ?', options: ['6', '7', '19'], answer: '7' },
      // Đợt 4 chuẩn hóa – SGK Toán 2 tập 1 trang 45, luyện tập bài 3 (cánh diều)
      {
        id: 'b11-p8', type: 'mcq',
        prompt: 'Các cánh diều ghi phép trừ: 16 − 8, 18 − 9, 14 − 8, 15 − 7, 17 − 9. Cánh diều nào ghi phép trừ có hiệu lớn nhất?',
        check: { kind: 'maxOf', values: { '16 − 8': '16 − 8', '18 − 9': '18 − 9', '14 − 8': '14 − 8', '15 − 7': '15 − 7', '17 − 9': '17 − 9' } },
        options: ['16 − 8', '18 − 9', '14 − 8', '15 − 7', '17 − 9'], answer: '18 − 9',
        explain: '16 − 8 = 8, 18 − 9 = 9, 14 − 8 = 6, 15 − 7 = 8, 17 − 9 = 8. Hiệu lớn nhất là 9, ở cánh diều 18 − 9 (SGK trang 45, bài 3).',
      },
    ],
    application: [
      {
        id: 'b11-a1', type: 'word',
        prompt: 'Hà có 12 cái kẹp tóc, Hà tặng em 5 cái. Hỏi Hà còn lại bao nhiêu cái kẹp tóc?',
        answer: '7', unit: 'cái',
        explain: 'Số kẹp tóc Hà còn lại là: 12 − 5 = 7 (cái).',
      },
      {
        id: 'b11-a2', type: 'word',
        prompt: 'Lan đọc được 16 trang sách, Minh đọc được 9 trang. Hỏi Lan đọc nhiều hơn Minh bao nhiêu trang?',
        answer: '7', unit: 'trang',
        explain: 'Lan đọc nhiều hơn Minh số trang là: 16 − 9 = 7 (trang).',
      },
    ],
    textbook: {
      pages: [41, 42, 43, 44, 45, 46],
      focus: [
        { page: 41, label: 'Khám phá: đếm lùi và tách số (11 − 5)' },
        { page: 42, label: 'Tìm chuồng cho thỏ; tính 12 − 4, 13 − 6' },
        { page: 43, label: 'Ong và hoa; bài toán giấy màu' },
        { page: 44, label: 'Trừ với 14, 15; máy bay' },
        { page: 45, label: 'Bài toán quả ổi; cánh diều; so sánh' },
        { page: 46, label: 'Cộng – trừ liên quan; 13 − 3 − 4; vận động viên' },
      ],
    },
  },

  /* ================================================================ */
  'bai-12': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 47, 48, 49.',
    objectives: [
      'Hoàn thành và ghi nhớ bảng trừ (qua 10).',
      'Tính nhẩm nhanh các phép trừ qua 10.',
      'Dùng bảng cộng để nhớ bảng trừ.',
      'So sánh kết quả phép trừ; giải bài toán.',
    ],
    warmUp: {
      text: 'Cùng mở đầu bảng trừ nào!',
      question: { id: 'b12-w1', type: 'mcq', prompt: '11 − 2 = ?', options: ['8', '9', '13'], answer: '9', explain: '11 − 1 = 10, 10 − 1 = 9.' },
    },
    discovery: [
      {
        title: '11 trừ đi một số',
        text: ['Các phép trừ 11 trừ đi một số có một chữ số.'],
        figure: { type: 'factTable', op: '−', a: 11, from: 2, to: 9 },
        sgkPage: 47,
      },
      {
        title: '12, 13 trừ đi một số',
        text: ['Làm tương tự với 12, 13, … cho đến 18.'],
        figure: { type: 'factTable', op: '−', a: 13, from: 4, to: 9 },
        sgkPage: 47,
      },
      {
        title: 'Nhận xét từ bảng trừ',
        text: ['Nhìn ba dòng của bảng trừ 13 bên dưới.', 'Nhận xét rút ra từ bảng trừ: số bị trừ giữ nguyên, số trừ thêm 1 thì hiệu bớt đi 1.'],
        figure: { type: 'math', lines: ['13 − 4 = 9', '13 − 5 = 8', '13 − 6 = 7'] },
        sgkPage: 47,
      },
      {
        title: 'Những phép trừ có hiệu bằng 8',
        text: ['Nhiều phép trừ khác nhau có cùng một hiệu.'],
        figure: { type: 'math', lines: ['11 − 3 = 8', '12 − 4 = 8', '13 − 5 = 8', '14 − 6 = 8', '15 − 7 = 8'] },
        sgkPage: 48,
      },
      {
        title: 'Bạn nào không lấy được bóng?',
        text: ['Có 12 bạn và 9 quả bóng, mỗi bạn lấy một quả.', '9 bạn lấy được bóng. Số bạn không lấy được bóng là phần còn lại: 12 − 9 = 3.'],
        figure: { type: 'solution', lines: ['Số bạn không lấy được bóng là:', '12 − 9 = 3 (bạn)'], answer: 'Đáp số: 3 bạn.' },
        sgkPage: 49,
      },
    ],
    theory: [
      'Bảng trừ (qua 10) gồm các phép trừ có số bị trừ từ 11 đến 18, số trừ có một chữ số và hiệu bé hơn 10, từ 11 − 2 = 9 đến 18 − 9 = 9.',
      'Dùng bảng cộng để nhớ bảng trừ: 8 + 5 = 13 nên 13 − 5 = 8.',
      'Thuộc bảng trừ giúp em tính nhẩm thật nhanh.',
    ],
    examples: [
      {
        title: 'Dùng bảng cộng',
        problem: 'Tính nhẩm 15 − 6.',
        steps: ['Nghĩ: 6 cộng mấy bằng 15?', '6 + 9 = 15.', 'Vậy 15 − 6 = 9.'],
        answer: '15 − 6 = 9',
      },
      {
        title: 'Trừ hai lần',
        problem: 'Tính 15 − 5 − 4 và 15 − 9. Em có nhận xét gì?',
        steps: ['15 − 5 = 10, 10 − 4 = 6.', '15 − 9 = 6.', 'Hai kết quả bằng nhau vì 5 + 4 = 9.'],
        answer: '15 − 5 − 4 = 6 và 15 − 9 = 6',
      },
      {
        title: 'So sánh',
        problem: 'Điền dấu >, <, = : 13 − 8 ? 11 − 5',
        steps: ['13 − 8 = 5.', '11 − 5 = 6.', '5 < 6.'],
        answer: '13 − 8 < 11 − 5',
      },
      {
        title: 'Bài toán',
        problem: 'Bình có 11 viên bi xanh, Bình cho em 4 viên. Hỏi Bình còn lại bao nhiêu viên bi xanh?',
        steps: ['Cho em → bớt đi → phép trừ.', 'Số viên bi Bình còn lại là: 11 − 4 = 7 (viên bi).'],
        answer: 'Đáp số: 7 viên bi.',
      },
    ],
    practice: [
      { id: 'b12-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['17', '−', '8', '=', BLANK], answer: '9' },
      { id: 'b12-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['12', '−', '3', '=', BLANK], answer: '9' },
      { id: 'b12-p3', type: 'fill', prompt: 'Số?', tokens: ['15', '−', BLANK, '=', '7'], answer: '8', hint: '7 cộng mấy bằng 15?' },
      { id: 'b12-p4', type: 'mcq', prompt: 'Phép tính nào có kết quả bé nhất?', options: ['14 − 5', '12 − 7', '16 − 8'], answer: '12 − 7', explain: '14 − 5 = 9, 12 − 7 = 5, 16 − 8 = 8.' },
      { id: 'b12-p5', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['11 − 4', BLANK, '15 − 8'], options: ['>', '<', '='], answer: '=', explain: '11 − 4 = 7 và 15 − 8 = 7.' },
      { id: 'b12-p6', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['16', '−', '6', '−', '3', '=', BLANK], answer: '7' },
      {
        id: 'b12-p7', type: 'match', prompt: 'Nối mỗi phép trừ với hiệu đúng.',
        items: [
          { left: '14 − 8', right: '6' }, { left: '18 − 9', right: '9' },
          { left: '13 − 9', right: '4' }, { left: '11 − 6', right: '5' },
        ],
        rightOptions: ['5', '9', '6', '4'],
      },
      { id: 'b12-p8', type: 'mcq', prompt: 'Biết 9 + 8 = 17. Vậy 17 − 9 = ?', options: ['8', '9', '26'], answer: '8' },
    ],
    application: [
      {
        id: 'b12-a1', type: 'word',
        prompt: 'Có 14 bạn và 9 chiếc diều, mỗi bạn cầm một chiếc. Hỏi có bao nhiêu bạn không có diều?',
        answer: '5', unit: 'bạn',
        explain: 'Số bạn không có diều là: 14 − 9 = 5 (bạn).',
      },
      {
        id: 'b12-a2', type: 'word',
        prompt: 'Trong rổ có 18 quả trứng, mẹ lấy 9 quả để làm bánh. Hỏi trong rổ còn lại bao nhiêu quả trứng?',
        answer: '9', unit: 'quả trứng',
        explain: 'Số quả trứng còn lại là: 18 − 9 = 9 (quả).',
      },
    ],
    textbook: {
      pages: [47, 48, 49],
      focus: [
        { page: 47, label: 'Khám phá: bảng trừ (qua 10)' },
        { page: 48, label: 'Đèn ông sao; hộp thư' },
        { page: 49, label: 'Tính nhẩm; bài toán quả bóng; so sánh' },
      ],
    },
  },

  /* ================================================================ */
  'bai-13': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 50, 51, 52.',
    objectives: [
      'Giải bài toán về nhiều hơn một số đơn vị (dùng phép cộng).',
      'Giải bài toán về ít hơn một số đơn vị (dùng phép trừ).',
      'Phân biệt với bài toán “hơn, kém nhau bao nhiêu” (Bài 4).',
    ],
    warmUp: {
      text: 'Nhìn hai hàng bút nhé!',
      figure: { type: 'compare', rows: [{ label: 'Bút xanh', icon: '🖊️', count: 7 }, { label: 'Bút đỏ', icon: '🖍️', count: 5 }] },
      question: { id: 'b13-w1', type: 'mcq', prompt: 'Bút xanh nhiều hơn bút đỏ mấy cái?', options: ['2', '7', '12'], answer: '2', explain: '7 − 5 = 2.' },
    },
    discovery: [
      {
        title: 'Bài toán nhiều hơn',
        text: ['Tổ Một có 7 bạn, tổ Hai nhiều hơn tổ Một 4 bạn.', 'Tổ Hai có bằng tổ Một, lại thêm 4 bạn nữa.'],
        figure: { type: 'compare', rows: [{ label: 'Tổ Hai', icon: '🧒', count: 11, unknown: true }, { label: 'Tổ Một', icon: '🧒', count: 7 }], note: 'Nhiều hơn 4 bạn' },
        sgkPage: 50,
      },
      {
        title: 'Nhiều hơn → phép cộng',
        text: ['Lấy số của tổ Một cộng thêm 4.'],
        figure: { type: 'solution', lines: ['Số bạn của tổ Hai là:', '7 + 4 = 11 (bạn)'], answer: 'Đáp số: 11 bạn.' },
        sgkPage: 50,
      },
      {
        title: 'Bài toán ít hơn',
        text: ['Hồng có 12 cái nhãn vở, Lan ít hơn Hồng 5 cái.', 'Lan có bằng Hồng nhưng bớt đi 5 cái.'],
        figure: { type: 'compare', rows: [{ label: 'Hồng', icon: '🏷️', count: 12 }, { label: 'Lan', icon: '🏷️', count: 7, unknown: true }], note: 'Ít hơn 5 cái' },
        sgkPage: 51,
      },
      {
        title: 'Ít hơn → phép trừ',
        text: ['Lấy số của Hồng trừ đi 5.'],
        figure: { type: 'solution', lines: ['Số nhãn vở của Lan là:', '12 − 5 = 7 (cái)'], answer: 'Đáp số: 7 cái nhãn vở.' },
        sgkPage: 51,
      },
      {
        title: 'Giải bài toán theo tóm tắt',
        text: [
          'Luyện tập 1 (SGK trang 52): Tàu thứ nhất có 20 thùng hàng. Tàu thứ hai nhiều hơn tàu thứ nhất 8 thùng hàng. Hỏi tàu thứ hai có bao nhiêu thùng hàng?',
          'Đọc tóm tắt: “nhiều hơn” → phép cộng. Số thùng hàng tàu thứ hai chở là: 20 + 8 = 28 (thùng hàng).',
        ],
        figure: { type: 'summary', rows: [['Tàu thứ nhất', '20 thùng hàng'], ['Tàu thứ hai nhiều hơn', '8 thùng hàng'], ['Tàu thứ hai', '… thùng hàng?']] },
        sgkPage: 52,
      },
    ],
    theory: [
      'Biết số của A, và B nhiều hơn A một số đơn vị: số của B = số của A + số đơn vị nhiều hơn (phép cộng).',
      'Biết số của A, và B ít hơn A một số đơn vị: số của B = số của A − số đơn vị ít hơn (phép trừ).',
      'Khác với Bài 4: Bài 4 biết cả hai số và hỏi “hơn, kém nhau bao nhiêu” (lấy số lớn trừ số bé).',
    ],
    examples: [
      {
        title: 'Nhiều hơn',
        problem: 'Cây cam có 9 quả, cây quýt nhiều hơn cây cam 6 quả. Hỏi cây quýt có bao nhiêu quả?',
        figure: { type: 'summary', rows: [['Cây cam', '9 quả'], ['Cây quýt nhiều hơn', '6 quả'], ['Cây quýt', '… quả?']] },
        steps: ['“Nhiều hơn” → phép cộng.', 'Số quả trên cây quýt là: 9 + 6 = 15 (quả).'],
        answer: 'Đáp số: 15 quả.',
      },
      {
        title: 'Ít hơn',
        problem: 'Đội Đỏ có 14 bạn, đội Xanh ít hơn đội Đỏ 6 bạn. Hỏi đội Xanh có bao nhiêu bạn?',
        figure: { type: 'summary', rows: [['Đội Đỏ', '14 bạn'], ['Đội Xanh ít hơn', '6 bạn'], ['Đội Xanh', '… bạn?']] },
        steps: ['“Ít hơn” → phép trừ.', 'Số bạn của đội Xanh là: 14 − 6 = 8 (bạn).'],
        answer: 'Đáp số: 8 bạn.',
      },
      {
        title: 'Không nhầm với “hơn bao nhiêu”',
        problem: 'An có 8 viên bi, Bình có 11 viên bi. Hỏi Bình nhiều hơn An mấy viên bi?',
        steps: ['Bài cho biết cả hai số, hỏi hơn bao nhiêu → lấy số lớn trừ số bé.', '11 − 8 = 3.'],
        answer: 'Bình nhiều hơn An 3 viên bi.',
      },
      {
        title: 'Ít hơn (theo tóm tắt)',
        problem: 'Trong hội thi hát quan họ, thôn Thượng tham gia 9 tiết mục, thôn Hạ tham gia ít hơn thôn Thượng 3 tiết mục. Hỏi thôn Hạ tham gia bao nhiêu tiết mục? (SGK trang 51, hoạt động)',
        figure: { type: 'summary', rows: [['Thôn Thượng', '9 tiết mục'], ['Thôn Hạ ít hơn', '3 tiết mục'], ['Thôn Hạ', '… tiết mục?']] },
        steps: ['“Ít hơn” → phép trừ.', 'Số tiết mục thôn Hạ tham gia là: 9 − 3 = 6 (tiết mục).'],
        answer: 'Đáp số: 6 tiết mục.',
      },
    ],
    practice: [
      { id: 'b13-p1', type: 'mcq', prompt: 'Mai có 7 bông hoa, Hà nhiều hơn Mai 3 bông. Để tìm số hoa của Hà, ta làm phép tính:', options: ['7 + 3', '7 − 3'], answer: '7 + 3' },
      { id: 'b13-p2', type: 'mcq', prompt: 'Có 15 con gà, số vịt ít hơn số gà 6 con. Phép tính tìm số vịt là:', options: ['15 + 6', '15 − 6'], answer: '15 − 6' },
      {
        id: 'b13-p3', type: 'fill', prompt: 'Có 6 quả táo, số quả lê nhiều hơn số quả táo 4 quả. Số quả lê là:',
        figure: { type: 'compare', rows: [{ label: 'Lê', icon: '🍐', count: 10, unknown: true }, { label: 'Táo', icon: '🍎', count: 6 }], note: 'Nhiều hơn 4 quả' },
        tokens: ['6', '+', '4', '=', BLANK], answer: '10',
      },
      { id: 'b13-p4', type: 'mcq', prompt: 'Hùng có 11 viên bi, Dũng ít hơn Hùng 2 viên. Dũng có:', options: ['2 viên', '9 viên', '13 viên'], answer: '9 viên' },
      { id: 'b13-p5', type: 'word', prompt: 'Nhà Nam nuôi 8 con thỏ, nhà Hải nuôi nhiều hơn nhà Nam 5 con. Hỏi nhà Hải nuôi bao nhiêu con thỏ?', answer: '13', unit: 'con thỏ', explain: 'Số con thỏ nhà Hải nuôi là: 8 + 5 = 13 (con).' },
      { id: 'b13-p6', type: 'word', prompt: 'Thùng thứ nhất có 17 quả dưa, thùng thứ hai ít hơn thùng thứ nhất 9 quả. Hỏi thùng thứ hai có bao nhiêu quả dưa?', answer: '8', unit: 'quả dưa', explain: 'Số quả dưa ở thùng thứ hai là: 17 − 9 = 8 (quả).' },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 51, hoạt động 2
      { id: 'b13-p7', type: 'word', prompt: 'Trên sân có 14 con gà, số vịt nhiều hơn số gà là 5 con. Hỏi trên sân có bao nhiêu con vịt?', answer: '19', unit: 'con vịt', explain: '“Nhiều hơn” → phép cộng. Số con vịt trên sân là: 14 + 5 = 19 (con). (SGK trang 51, hoạt động 2)' },
      // Đợt 5 chuẩn hóa – SGK Toán 2 tập 1 trang 52, luyện tập bài 2
      { id: 'b13-p8', type: 'word', prompt: 'Trong ngày hội cồng chiêng, đội Một có 11 người tham gia, đội Hai có số người tham gia ít hơn đội Một là 4 người. Hỏi đội Hai có bao nhiêu người tham gia ngày hội?', answer: '7', unit: 'người', explain: '“Ít hơn” → phép trừ. Số người đội Hai tham gia là: 11 − 4 = 7 (người). (SGK trang 52, bài 2)' },
    ],
    application: [
      {
        id: 'b13-a1', type: 'word',
        prompt: 'Tuần trước lớp em trồng được 9 cây, tuần này trồng nhiều hơn tuần trước 4 cây. Hỏi tuần này lớp em trồng được bao nhiêu cây?',
        answer: '13', unit: 'cây',
        explain: 'Số cây tuần này lớp em trồng được là: 9 + 4 = 13 (cây).',
      },
      {
        id: 'b13-a2', type: 'word',
        prompt: 'Đội văn nghệ thôn Đông có 16 người, đội văn nghệ thôn Tây ít hơn thôn Đông 7 người. Hỏi đội thôn Tây có bao nhiêu người?',
        answer: '9', unit: 'người',
        explain: 'Số người của đội thôn Tây là: 16 − 7 = 9 (người).',
      },
    ],
    textbook: {
      pages: [50, 51, 52],
      focus: [
        { page: 50, label: 'Khám phá: bài toán về nhiều hơn' },
        { page: 51, label: 'Khám phá: bài toán về ít hơn' },
        { page: 52, label: 'Luyện tập: tàu chở hàng; ngày hội cồng chiêng' },
      ],
    },
  },

  /* ================================================================ */
  'bai-14': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 53, 54, 55, 56.',
    objectives: [
      'Củng cố bảng cộng và bảng trừ (qua 10).',
      'Thấy được mối liên hệ giữa phép cộng và phép trừ.',
      'Tính dãy phép tính; kiểm tra Đúng/Sai bằng cách tính.',
      'Chọn đúng phép tính cho bài toán thêm, bớt, nhiều hơn, ít hơn.',
    ],
    warmUp: {
      text: 'Đố vui!',
      question: { id: 'b14-w1', type: 'mcq', prompt: 'So sánh 8 + 7 và 7 + 8:', options: ['8 + 7 lớn hơn', '7 + 8 lớn hơn', 'Bằng nhau'], answer: 'Bằng nhau', explain: 'Đổi chỗ hai số hạng thì tổng không thay đổi.' },
    },
    discovery: [
      {
        title: 'Cộng và trừ đi cùng nhau',
        text: ['Biết một phép cộng, em tính ngay được hai phép trừ.'],
        figure: { type: 'math', lines: ['6 + 9 = 15', '15 − 6 = 9', '15 − 9 = 6'] },
        sgkPage: 53,
      },
      {
        title: 'Chuỗi phép tính',
        text: ['Bắt đầu từ 7: cộng 8, trừ 6, rồi cộng 4.'],
        figure: { type: 'math', lines: ['7 + 8 = 15', '15 − 6 = 9', '9 + 4 = 13'] },
        sgkPage: 54,
      },
      {
        title: 'Đúng hay sai?',
        text: ['Muốn biết đúng hay sai, em hãy tính lại.'],
        figure: { type: 'math', lines: ['Câu: “9 + 5 bằng 13”', 'Tính lại: 9 + 5 = 14', '14 khác 13 → Sai'] },
        sgkPage: 54,
      },
      {
        title: 'Chọn phép tính',
        text: ['Đọc kĩ câu hỏi để chọn phép cộng hay phép trừ.'],
        figure: {
          type: 'table',
          head: ['Bài toán hỏi', 'Phép tính'],
          rows: [['Có thêm, có tất cả', 'Cộng'], ['Bớt đi, còn lại', 'Trừ'], ['Nhiều hơn … đơn vị', 'Cộng'], ['Ít hơn … đơn vị', 'Trừ'], ['Hơn, kém nhau bao nhiêu', 'Trừ (lớn − bé)']],
        },
        sgkPage: 54,
      },
      {
        title: 'Trò chơi “Cầu thang – cầu trượt”',
        text: ['Mỗi ô ghi một phép cộng hoặc phép trừ (qua 10). Đi đến ô nào, em tính nhẩm kết quả ô đó bằng bảng cộng, bảng trừ.', 'Bốn ô đầu tiên từ ô xuất phát: 11 − 2 = 9, 12 − 4 = 8, 13 − 6 = 7, 14 − 8 = 6.'],
        figure: { type: 'math', lines: ['11 − 2 = 9', '12 − 4 = 8', '13 − 6 = 7', '14 − 8 = 6'] },
        sgkPage: 56,
      },
    ],
    theory: [
      'Từ một phép cộng viết được hai phép trừ.',
      'Dãy phép tính cộng, trừ: tính lần lượt từ trái sang phải.',
      'Muốn biết một câu đúng hay sai, em tính kết quả rồi so sánh.',
      'Thêm, nhiều hơn → cộng. Bớt, ít hơn, hơn kém bao nhiêu → trừ.',
    ],
    examples: [
      {
        title: 'Trừ rồi cộng',
        problem: 'Tính 16 − 7 + 5.',
        steps: ['16 − 7 = 9.', '9 + 5 = 14.'],
        answer: '16 − 7 + 5 = 14',
      },
      {
        title: 'Đúng hay sai?',
        problem: '13 − 5 > 9. Đúng hay sai?',
        steps: ['13 − 5 = 8.', '8 bé hơn 9, nên 8 > 9 là sai.'],
        answer: 'Sai',
      },
      {
        title: 'Bài toán ít hơn',
        problem: 'Nam gấp được 12 ngôi sao, Hà gấp được ít hơn Nam 4 ngôi sao. Hỏi Hà gấp được bao nhiêu ngôi sao?',
        steps: ['“Ít hơn” → phép trừ.', 'Số ngôi sao Hà gấp được là: 12 − 4 = 8 (ngôi sao).'],
        answer: 'Đáp số: 8 ngôi sao.',
      },
      {
        title: 'Kết quả lớn nhất',
        problem: 'Phép tính nào có kết quả lớn nhất: 9 + 6, 8 + 8, 7 + 6?',
        steps: ['9 + 6 = 15; 8 + 8 = 16; 7 + 6 = 13.', 'Số lớn nhất là 16.'],
        answer: '8 + 8',
      },
    ],
    practice: [
      { id: 'b14-p1', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['9', '+', '6', '=', BLANK], answer: '15' },
      { id: 'b14-p2', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['13', '−', '8', '=', BLANK], answer: '5' },
      { id: 'b14-p3', type: 'mcq', prompt: 'Đúng hay sai: 7 + 5 = 5 + 7', options: ['Đúng', 'Sai'], answer: 'Đúng' },
      { id: 'b14-p4', type: 'mcq', prompt: 'Đúng hay sai: 17 − 9 < 13 − 6', options: ['Đúng', 'Sai'], answer: 'Sai', explain: '17 − 9 = 8 và 13 − 6 = 7. 8 không bé hơn 7.' },
      {
        id: 'b14-p5', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '8 + 5', right: '13' }, { left: '15 − 6', right: '9' },
          { left: '9 + 7', right: '16' }, { left: '12 − 4', right: '8' },
        ],
        rightOptions: ['9', '16', '8', '13'],
      },
      { id: 'b14-p6', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['18', '−', '9', '+', '6', '=', BLANK], answer: '15' },
      { id: 'b14-p7', type: 'mcq', prompt: 'Phép tính nào có kết quả bé nhất?', options: ['14 − 6', '11 − 4', '16 − 7'], answer: '11 − 4', explain: '14 − 6 = 8, 11 − 4 = 7, 16 − 7 = 9.' },
      { id: 'b14-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['6 + 7', BLANK, '15 − 2'], options: ['>', '<', '='], answer: '=', explain: '6 + 7 = 13 và 15 − 2 = 13.' },
    ],
    application: [
      {
        id: 'b14-a1', type: 'word',
        prompt: 'Trong vườn có 7 cây hoa hồng và 9 cây hoa cúc. Hỏi trong vườn có tất cả bao nhiêu cây hoa?',
        answer: '16', unit: 'cây hoa',
        explain: 'Trong vườn có tất cả số cây hoa là: 7 + 9 = 16 (cây).',
      },
      {
        id: 'b14-a2', type: 'word',
        prompt: 'Trong hội thi vẽ tranh, Hoa vẽ được 13 bức tranh, Quân vẽ được ít hơn Hoa 5 bức. Hỏi Quân vẽ được bao nhiêu bức tranh?',
        answer: '8', unit: 'bức tranh',
        explain: 'Số bức tranh Quân vẽ được là: 13 − 5 = 8 (bức).',
      },
    ],
    textbook: {
      pages: [53, 54, 55, 56],
      focus: [
        { page: 53, label: 'Tính nhẩm; chuồng chim; bài toán sách vở' },
        { page: 54, label: 'Chuỗi phép tính; bài toán vẽ tranh; Đ/S' },
        { page: 55, label: 'Thức ăn cho con vật; trắc nghiệm; tính' },
        { page: 56, label: 'Trò chơi “Cầu thang – cầu trượt”' },
      ],
    },
  },
};
