/**
 * CHỦ ĐỀ 4 – PHÉP CỘNG, PHÉP TRỪ (CÓ NHỚ) TRONG PHẠM VI 100 (Bài 19 – Bài 24)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 72 – 97
 * (= trang PDF 73 – 98). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Cách diễn đạt các bước tính theo mẫu SGK:
 *   Cộng: "5 cộng 7 bằng 12, viết 2, nhớ 1. 3 thêm 1 bằng 4, viết 4."           (tr. 72)
 *         "6 cộng 7 bằng 13, viết 3, nhớ 1. 3 thêm 1 bằng 4, 4 cộng 1 bằng 5…"  (tr. 76)
 *   Trừ:  "2 không trừ được 7, lấy 12 trừ 7 bằng 5, viết 5, nhớ 1. 3 trừ 1 bằng 2…" (tr. 83)
 *         "… 4 trừ 1 bằng 3, 3 trừ 1 bằng 2, viết 2."                            (tr. 89)
 * Nội dung viết lại bằng lời văn riêng; ví dụ và bài tập là bài mới.
 * Nhận xét rút ra từ ví dụ được ghi dạng { title: "Nhận xét …", text }.
 * Kiểm tra bằng: npm run validate:lessons
 */
import { BLANK } from '../sample/exerciseTypes.js';

export const TOPIC_04_LESSONS = {
  /* ================================================================ */
  'bai-19': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 72, 73, 74, 75.',
    objectives: [
      'Đặt tính và tính phép cộng có nhớ số có hai chữ số với số có một chữ số.',
      'Hiểu vì sao phải “nhớ 1”: 10 que lẻ gộp thành 1 bó (1 chục).',
      'Tính được dãy có hai phép cộng.',
      'Giải bài toán có lời văn bằng phép cộng có nhớ.',
    ],
    warmUp: {
      text: 'Ôn lại bảng cộng qua 10 nhé!',
      question: { id: 'b19-w1', type: 'mcq', prompt: '8 + 5 = ?', options: ['3', '12', '13'], answer: '13' },
    },
    discovery: [
      {
        title: 'Bài toán',
        text: ['Lan có 27 cái kẹo, mẹ cho thêm 8 cái. Lan có bao nhiêu cái kẹo?', 'Ta tính 27 + 8. 7 que lẻ và 8 que lẻ được 15 que: gộp 10 que thành 1 bó.'],
        figure: { type: 'regroup', mode: 'add', a: 27, b: 8 },
        sgkPage: 72,
      },
      {
        title: 'Đặt tính',
        text: ['Viết 27, rồi viết 8 thẳng cột với 7 (hàng đơn vị).', 'Kẻ vạch ngang, viết dấu + bên trái.'],
        figure: { type: 'column', a: 27, b: 8, op: '+', result: 35, carry: true },
        sgkPage: 72,
      },
      {
        title: 'Tính từ phải sang trái',
        text: ['Hàng đơn vị trước, rồi đến hàng chục.'],
        figure: { type: 'math', lines: ['7 cộng 8 bằng 15, viết 5, nhớ 1.', '2 thêm 1 bằng 3, viết 3.', '27 + 8 = 35'] },
        sgkPage: 72,
      },
      {
        title: 'Kết quả là số tròn chục',
        text: ['Tính 46 + 4: 6 cộng 4 bằng 10, viết 0, nhớ 1.', '4 thêm 1 bằng 5, viết 5. Vậy 46 + 4 = 50.'],
        figure: { type: 'column', a: 46, b: 4, op: '+', result: 50, carry: true },
        sgkPage: 73,
      },
      {
        title: 'Hai phép cộng liền nhau',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['36 + 7 + 5', '= 43 + 5', '= 48'] },
        sgkPage: 75,
      },
    ],
    theory: [
      'Đặt tính: viết số có một chữ số thẳng cột với chữ số hàng đơn vị của số có hai chữ số.',
      'Cộng hàng đơn vị trước. Nếu được 10 hoặc nhiều hơn 10 thì viết chữ số hàng đơn vị của kết quả và nhớ 1 sang hàng chục.',
      'Hàng chục: lấy chữ số hàng chục thêm 1 (số đã nhớ), rồi viết kết quả.',
      'Nhớ 1 vì 10 đơn vị gộp lại thành 1 chục.',
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: '48 + 6',
        figure: { type: 'column', a: 48, b: 6, op: '+', result: 54, carry: true },
        steps: ['8 cộng 6 bằng 14, viết 4, nhớ 1.', '4 thêm 1 bằng 5, viết 5.'],
        answer: '48 + 6 = 54',
      },
      {
        title: 'Đặt tính rồi tính',
        problem: '59 + 3',
        figure: { type: 'column', a: 59, b: 3, op: '+', result: 62, carry: true },
        steps: ['9 cộng 3 bằng 12, viết 2, nhớ 1.', '5 thêm 1 bằng 6, viết 6.'],
        answer: '59 + 3 = 62',
      },
      {
        title: 'Kết quả tròn chục',
        problem: '75 + 5',
        figure: { type: 'column', a: 75, b: 5, op: '+', result: 80, carry: true },
        steps: ['5 cộng 5 bằng 10, viết 0, nhớ 1.', '7 thêm 1 bằng 8, viết 8.'],
        answer: '75 + 5 = 80',
      },
      {
        title: 'Bài toán',
        problem: 'Trong hộp có 26 cái bút chì màu, Hà bỏ thêm vào hộp 9 cái. Hỏi trong hộp có tất cả bao nhiêu cái bút chì màu?',
        steps: ['Có thêm → phép cộng 26 + 9.', '6 cộng 9 bằng 15, viết 5, nhớ 1; 2 thêm 1 bằng 3, viết 3.'],
        figure: { type: 'solution', lines: ['Trong hộp có tất cả số bút chì màu là:', '26 + 9 = 35 (cái)'], answer: 'Đáp số: 35 cái bút chì màu.' },
        answer: 'Có tất cả 35 cái bút chì màu.',
      },
    ],
    practice: [
      { id: 'b19-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 38, b: 4, op: '+', answer: '42' },
      { id: 'b19-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 67, b: 8, op: '+', answer: '75' },
      { id: 'b19-p3', type: 'fill', prompt: 'Tính.', tokens: ['56', '+', '7', '=', BLANK], answer: '63', hint: '6 cộng 7 bằng 13, viết 3, nhớ 1.' },
      { id: 'b19-p4', type: 'fill', prompt: 'Tính.', tokens: ['85', '+', '5', '=', BLANK], answer: '90', explain: '5 cộng 5 bằng 10, viết 0, nhớ 1; 8 thêm 1 bằng 9.' },
      {
        id: 'b19-p5', type: 'mcq', prompt: 'Khi đặt tính 49 + 6, ở hàng đơn vị ta làm thế nào?',
        options: ['9 cộng 6 bằng 15, viết 5, nhớ 1', '9 cộng 6 bằng 15, viết 15', '9 cộng 6 bằng 15, viết 1, nhớ 5'],
        answer: '9 cộng 6 bằng 15, viết 5, nhớ 1',
      },
      {
        id: 'b19-p6', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '18 + 5', right: '23' }, { left: '29 + 7', right: '36' },
          { left: '64 + 8', right: '72' }, { left: '77 + 6', right: '83' },
        ],
        rightOptions: ['72', '36', '83', '23'],
      },
      { id: 'b19-p7', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['29 + 6', '47 + 5', '18 + 9', '39 + 4'], direction: 'asc', answer: ['18 + 9', '29 + 6', '39 + 4', '47 + 5'], explain: '18 + 9 = 27; 29 + 6 = 35; 39 + 4 = 43; 47 + 5 = 52.' },
      { id: 'b19-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['37 + 5', BLANK, '43'], options: ['>', '<', '='], answer: '<', explain: '37 + 5 = 42, mà 42 < 43.' },
    ],
    application: [
      {
        id: 'b19-a1', type: 'word',
        prompt: 'Buổi sáng cửa hàng bán được 45 quả dưa, buổi chiều bán được nhiều hơn buổi sáng 8 quả. Hỏi buổi chiều cửa hàng bán được bao nhiêu quả dưa?',
        answer: '53', unit: 'quả dưa',
        explain: 'Buổi chiều cửa hàng bán được số quả dưa là: 45 + 8 = 53 (quả).',
      },
      {
        id: 'b19-a2', type: 'word',
        prompt: 'Trên cành có 37 con chim, có thêm 6 con chim bay đến. Hỏi trên cành có tất cả bao nhiêu con chim?',
        answer: '43', unit: 'con chim',
        explain: 'Trên cành có tất cả số con chim là: 37 + 6 = 43 (con).',
      },
    ],
    textbook: {
      pages: [72, 73, 74, 75],
      focus: [
        { page: 72, label: 'Khám phá: 35 + 7 (bảng chục – đơn vị, đặt tính)' },
        { page: 73, label: 'Chum nước; đoàn tàu; tìm lá cho quả' },
        { page: 74, label: 'Vỏ ốc; ngọn hải đăng; bao thóc' },
        { page: 75, label: 'Tìm kết quả bị mất; chọn kết quả đúng; sóc nhặt hạt dẻ' },
      ],
    },
  },

  /* ================================================================ */
  'bai-20': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 76, 77, 78, 79.',
    objectives: [
      'Đặt tính và tính phép cộng có nhớ hai số có hai chữ số.',
      'Biết cộng hàng chục có thêm 1 đã nhớ.',
      'Tính dãy phép cộng; so sánh, kiểm tra phép tính đúng sai.',
      'Giải bài toán có lời văn bằng phép cộng có nhớ.',
    ],
    warmUp: {
      text: 'Nhớ lại bài trước: cộng có nhớ với số có một chữ số.',
      question: { id: 'b20-w1', type: 'mcq', prompt: '28 + 5 = ?', options: ['23', '33', '213'], answer: '33', explain: '8 cộng 5 bằng 13, viết 3, nhớ 1; 2 thêm 1 bằng 3.' },
    },
    discovery: [
      {
        title: 'Bài toán',
        text: ['Hà có 28 viên bi, Minh có 15 viên bi. Cả hai bạn có bao nhiêu viên bi?', 'Ta tính 28 + 15. 8 que và 5 que được 13 que: gộp 10 que thành 1 bó.'],
        figure: { type: 'regroup', mode: 'add', a: 28, b: 15 },
        sgkPage: 76,
      },
      {
        title: 'Đặt tính',
        text: ['Viết 28, rồi viết 15 sao cho chục thẳng chục, đơn vị thẳng đơn vị.'],
        figure: { type: 'column', a: 28, b: 15, op: '+', result: 43, carry: true },
        sgkPage: 76,
      },
      {
        title: 'Tính từ phải sang trái',
        text: ['Ở hàng chục, nhớ cộng thêm 1 đã nhớ.'],
        figure: { type: 'math', lines: ['8 cộng 5 bằng 13, viết 3, nhớ 1.', '2 thêm 1 bằng 3, 3 cộng 1 bằng 4, viết 4.', '28 + 15 = 43'] },
        sgkPage: 76,
      },
      {
        title: 'Kết quả là số tròn chục',
        text: ['Tính 37 + 23: 7 cộng 3 bằng 10, viết 0, nhớ 1.', '3 thêm 1 bằng 4, 4 cộng 2 bằng 6, viết 6. Vậy 37 + 23 = 60.'],
        figure: { type: 'column', a: 37, b: 23, op: '+', result: 60, carry: true },
        sgkPage: 77,
      },
      {
        title: 'Đổi chỗ hai số hạng',
        text: ['Tính 38 + 25 và 25 + 38: cả hai đều bằng 63.', 'Nhận xét rút ra từ ví dụ: đổi chỗ hai số hạng thì tổng không thay đổi.'],
        figure: { type: 'math', lines: ['38 + 25 = 63', '25 + 38 = 63'] },
        sgkPage: 78,
      },
    ],
    theory: [
      'Đặt tính: chục thẳng cột với chục, đơn vị thẳng cột với đơn vị.',
      'Cộng hàng đơn vị trước. Nếu được 10 hoặc nhiều hơn 10 thì viết chữ số hàng đơn vị của kết quả và nhớ 1.',
      'Hàng chục: lấy chữ số hàng chục của số hạng thứ nhất thêm 1 (số đã nhớ), rồi cộng với chữ số hàng chục của số hạng thứ hai.',
      { title: 'Nhận xét rút ra từ ví dụ', text: '38 + 25 và 25 + 38 có cùng kết quả: đổi chỗ hai số hạng thì tổng không thay đổi.' },
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: '46 + 37',
        figure: { type: 'column', a: 46, b: 37, op: '+', result: 83, carry: true },
        steps: ['6 cộng 7 bằng 13, viết 3, nhớ 1.', '4 thêm 1 bằng 5, 5 cộng 3 bằng 8, viết 8.'],
        answer: '46 + 37 = 83',
      },
      {
        title: 'Kết quả tròn chục',
        problem: '54 + 26',
        figure: { type: 'column', a: 54, b: 26, op: '+', result: 80, carry: true },
        steps: ['4 cộng 6 bằng 10, viết 0, nhớ 1.', '5 thêm 1 bằng 6, 6 cộng 2 bằng 8, viết 8.'],
        answer: '54 + 26 = 80',
      },
      {
        title: 'Đúng hay sai?',
        problem: 'Bạn Nam tính 39 + 24 được 53. Nam tính đúng hay sai?',
        steps: ['9 cộng 4 bằng 13, viết 3, nhớ 1.', '3 thêm 1 bằng 4, 4 cộng 2 bằng 6, viết 6. Được 63.', 'Nam quên cộng 1 đã nhớ.'],
        answer: 'Sai. 39 + 24 = 63',
      },
      {
        title: 'Bài toán',
        problem: 'Con kiến bò đoạn thứ nhất dài 27 cm, đoạn thứ hai dài 45 cm. Hỏi con kiến bò tất cả bao nhiêu xăng-ti-mét?',
        steps: ['Cộng độ dài hai đoạn: 27 cm + 45 cm.', '7 cộng 5 bằng 12, viết 2, nhớ 1; 2 thêm 1 bằng 3, 3 cộng 4 bằng 7, viết 7.'],
        figure: { type: 'solution', lines: ['Con kiến bò tất cả là:', '27 + 45 = 72 (cm)'], answer: 'Đáp số: 72 cm.' },
        answer: 'Con kiến bò tất cả 72 cm.',
      },
    ],
    practice: [
      { id: 'b20-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 45, b: 38, op: '+', answer: '83' },
      { id: 'b20-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 19, b: 56, op: '+', answer: '75' },
      { id: 'b20-p3', type: 'fill', prompt: 'Tính.', tokens: ['67', '+', '24', '=', BLANK], answer: '91', hint: 'Hàng chục: 6 thêm 1 bằng 7, rồi 7 cộng 2.' },
      { id: 'b20-p4', type: 'fill', prompt: 'Tính.', tokens: ['33', '+', '47', '=', BLANK], answer: '80' },
      { id: 'b20-p5', type: 'mcq', prompt: 'Phép tính nào đúng?', options: ['28 + 35 bằng 53', '28 + 35 bằng 63', '28 + 35 bằng 513'], answer: '28 + 35 bằng 63', explain: '8 cộng 5 bằng 13, viết 3, nhớ 1; 2 thêm 1 bằng 3, 3 cộng 3 bằng 6.' },
      { id: 'b20-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['26 + 45', BLANK, '45 + 26'], options: ['>', '<', '='], answer: '=', explain: 'Đổi chỗ hai số hạng thì tổng không thay đổi (cả hai bằng 71).' },
      {
        id: 'b20-p7', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '17 + 25', right: '42' }, { left: '38 + 38', right: '76' },
          { left: '49 + 16', right: '65' }, { left: '55 + 35', right: '90' },
        ],
        rightOptions: ['65', '90', '42', '76'],
      },
      { id: 'b20-p8', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['36 + 29', '24 + 48', '18 + 27'], direction: 'asc', answer: ['18 + 27', '36 + 29', '24 + 48'], explain: '18 + 27 = 45; 36 + 29 = 65; 24 + 48 = 72.' },
    ],
    application: [
      {
        id: 'b20-a1', type: 'word',
        prompt: 'Ngày thứ nhất Lan gấp được 38 ngôi sao, ngày thứ hai Lan gấp được 24 ngôi sao. Hỏi cả hai ngày Lan gấp được bao nhiêu ngôi sao?',
        answer: '62', unit: 'ngôi sao',
        explain: 'Cả hai ngày Lan gấp được số ngôi sao là: 38 + 24 = 62 (ngôi sao).',
      },
      {
        id: 'b20-a2', type: 'word',
        prompt: 'Từ tổ đến bông hoa, con ong bay 48 cm. Từ bông hoa đến chiếc lá, ong bay tiếp 29 cm. Hỏi con ong đã bay tất cả bao nhiêu xăng-ti-mét?',
        answer: '77', unit: 'cm',
        explain: 'Con ong đã bay tất cả là: 48 + 29 = 77 (cm).',
      },
    ],
    textbook: {
      pages: [76, 77, 78, 79],
      focus: [
        { page: 76, label: 'Khám phá: 36 + 17; đặt lại que tính' },
        { page: 77, label: 'Con tàu ghi phép tính đúng; thùng hàng; bưu thiếp' },
        { page: 78, label: 'Kiến đỏ; tàu ngầm; con đường ngắn nhất' },
        { page: 79, label: 'Bóng bay Đ/S; chuỗi phép tính; bài toán viên bi' },
      ],
    },
  },

  /* ================================================================ */
  'bai-21': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 80, 81, 82.',
    objectives: [
      'Củng cố phép cộng có nhớ trong phạm vi 100.',
      'Cộng với số đo ki-lô-gam, lít, xăng-ti-mét.',
      'So sánh độ dài các đường đi bằng cách cộng.',
      'Giải bài toán có lời văn bằng phép cộng có nhớ.',
    ],
    warmUp: {
      text: 'Khởi động bằng một phép cộng có nhớ.',
      question: { id: 'b21-w1', type: 'mcq', prompt: '46 + 7 = ?', options: ['43', '53', '413'], answer: '53' },
    },
    discovery: [
      {
        title: 'Ôn: cộng với số có một chữ số',
        text: ['8 cộng 6 bằng 14, viết 4, nhớ 1.', '5 thêm 1 bằng 6, viết 6.'],
        figure: { type: 'column', a: 58, b: 6, op: '+', result: 64, carry: true },
        sgkPage: 80,
      },
      {
        title: 'Ôn: cộng hai số có hai chữ số',
        text: ['7 cộng 8 bằng 15, viết 5, nhớ 1.', '3 thêm 1 bằng 4, 4 cộng 4 bằng 8, viết 8.'],
        figure: { type: 'column', a: 37, b: 48, op: '+', result: 85, carry: true },
        sgkPage: 80,
      },
      {
        title: 'Cộng với số đo',
        text: ['Tính như với các số, rồi viết đơn vị.'],
        figure: { type: 'math', lines: ['29 kg + 18 kg = 47 kg', '36 l + 36 l = 72 l'] },
        sgkPage: 80,
      },
      {
        title: 'Đường nào dài hơn?',
        text: ['Đường A gồm hai đoạn 27 cm và 35 cm: 27 cm + 35 cm = 62 cm.', 'Đường B dài 58 cm. 62 cm > 58 cm nên đường A dài hơn.'],
        figure: { type: 'bars', unit: 'cm', items: [{ label: 'Đường A', value: 62, color: 'blue' }, { label: 'Đường B', value: 58, color: 'yellow' }] },
        sgkPage: 81,
      },
      {
        title: 'Mực nước ở ba bể cá',
        text: ['Hình vẽ cho biết: mực nước ở bể B cao hơn bể A 6 cm.', 'Bạn Nam bỏ thêm đá cảnh vào bể B, mực nước ở bể B tăng thêm 5 cm. Lúc này bể B cao hơn bể A: 6 cm + 5 cm = 11 cm.'],
        figure: { type: 'math', lines: ['Lúc đầu: B cao hơn A 6 cm', 'Bể B tăng thêm 5 cm', '6 cm + 5 cm = 11 cm'] },
        sgkPage: 82,
      },
    ],
    theory: [
      'Cộng có nhớ: cộng hàng đơn vị trước, được 10 hoặc hơn thì viết chữ số hàng đơn vị và nhớ 1; hàng chục cộng thêm 1 đã nhớ.',
      'Cộng số đo (kg, l, cm): tính như cộng các số rồi ghi đơn vị.',
      {
        title: 'Nhận xét rút ra từ bài tập SGK trang 81',
        text: 'Từ bài tập so sánh các đường bay (SGK trang 81), ta thấy: muốn biết một đường đi gồm nhiều đoạn dài bao nhiêu, ta cộng độ dài các đoạn. Đây là nhận xét rút ra từ bài tập, không phải quy tắc SGK phát biểu trực tiếp.',
      },
    ],
    examples: [
      {
        title: 'Nặng hơn',
        problem: 'Con bê cân nặng 39 kg, con nghé nặng hơn con bê 16 kg. Hỏi con nghé cân nặng bao nhiêu ki-lô-gam?',
        steps: ['“Nặng hơn” → phép cộng 39 + 16.', '9 cộng 6 bằng 15, viết 5, nhớ 1; 3 thêm 1 bằng 4, 4 cộng 1 bằng 5, viết 5.', 'Con nghé nặng: 39 + 16 = 55 (kg).'],
        answer: 'Con nghé nặng 55 kg.',
      },
      {
        title: 'Đọc cân',
        assumed: true,
        problem: 'Con lợn nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'balance', left: ['🐷'], right: [{ kg: 18 }, { kg: 7 }], tilt: 'equal' },
        steps: ['Cân thăng bằng nên con lợn nặng bằng hai quả cân.', '18 kg + 7 kg = 25 kg.'],
        answer: 'Con lợn nặng 25 kg.',
      },
      {
        title: 'Hai xô nước',
        problem: 'Mỗi xô có 27 l nước. Bạn Tùng xách 2 xô. Hỏi Tùng xách bao nhiêu lít nước?',
        steps: ['Cộng số lít ở hai xô: 27 l + 27 l.', '7 cộng 7 bằng 14, viết 4, nhớ 1; 2 thêm 1 bằng 3, 3 cộng 2 bằng 5, viết 5.'],
        answer: 'Tùng xách 54 l nước.',
      },
      {
        title: 'Đường nào ngắn hơn?',
        problem: 'Đường thứ nhất gồm hai đoạn 28 cm và 34 cm. Đường thứ hai dài 59 cm. Đường nào ngắn hơn?',
        steps: ['Đường thứ nhất: 28 cm + 34 cm = 62 cm.', '59 cm < 62 cm.'],
        answer: 'Đường thứ hai ngắn hơn.',
      },
    ],
    practice: [
      { id: 'b21-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 45, b: 7, op: '+', answer: '52' },
      { id: 'b21-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 26, b: 57, op: '+', answer: '83' },
      { id: 'b21-p3', type: 'fill', prompt: 'Tính.', tokens: ['48 kg', '+', '25 kg', '=', BLANK, 'kg'], answer: '73' },
      { id: 'b21-p4', type: 'fill', prompt: 'Tính.', tokens: ['19 l', '+', '19 l', '=', BLANK, 'l'], answer: '38' },
      {
        id: 'b21-p5', type: 'mcq',
        prompt: 'Đường A gồm hai đoạn 24 cm và 38 cm. Đường B dài 59 cm. Đường C gồm hai đoạn 17 cm và 46 cm. Đường nào dài nhất?',
        options: ['Đường A', 'Đường B', 'Đường C'], answer: 'Đường C',
        explain: 'Đường A: 24 cm + 38 cm = 62 cm. Đường C: 17 cm + 46 cm = 63 cm. Đường B: 59 cm.',
      },
      {
        id: 'b21-p6', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '27 + 9', right: '36' }, { left: '45 + 45', right: '90' },
          { left: '58 + 14', right: '72' }, { left: '66 + 7', right: '73' },
        ],
        rightOptions: ['73', '36', '72', '90'],
      },
      { id: 'b21-p7', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['55 + 8', '47 + 19', '39 + 23'], direction: 'asc', answer: ['39 + 23', '55 + 8', '47 + 19'], explain: '39 + 23 = 62; 55 + 8 = 63; 47 + 19 = 66.' },
      { id: 'b21-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['38 + 46', BLANK, '29 + 55'], options: ['>', '<', '='], answer: '=', explain: '38 + 46 = 84 và 29 + 55 = 84.' },
    ],
    application: [
      {
        id: 'b21-a1', type: 'word',
        prompt: 'Nam có 36 viên bi, Hùng có 47 viên bi. Hỏi cả hai bạn có tất cả bao nhiêu viên bi?',
        answer: '83', unit: 'viên bi',
        explain: 'Cả hai bạn có tất cả số viên bi là: 36 + 47 = 83 (viên bi).',
      },
      {
        id: 'b21-a2', type: 'word',
        prompt: 'Mực nước ở bể A cao 18 cm. Mực nước ở bể B cao hơn bể A 7 cm. Hỏi mực nước ở bể B cao bao nhiêu xăng-ti-mét?',
        answer: '25', unit: 'cm',
        explain: 'Mực nước ở bể B cao là: 18 + 7 = 25 (cm).',
      },
    ],
    textbook: {
      pages: [80, 81, 82],
      focus: [
        { page: 80, label: 'Đặt tính; con bê – con nghé; con lợn trên cân; xô nước' },
        { page: 81, label: 'Chuột túi nhảy xa; đường bay dài nhất' },
        { page: 82, label: 'Bài toán viên bi; mực nước ba bể cá' },
      ],
    },
  },

  /* ================================================================ */
  'bai-22': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 83, 84, 85, 86, 87, 88.',
    objectives: [
      'Đặt tính và tính phép trừ có nhớ số có hai chữ số cho số có một chữ số.',
      'Biết khi “không trừ được” thì lấy thêm 1 chục rồi trừ, nhớ 1.',
      'Trừ được số tròn chục cho số có một chữ số.',
      'Giải bài toán có lời văn bằng phép trừ có nhớ.',
    ],
    warmUp: {
      text: 'Ôn lại bảng trừ qua 10 nhé!',
      question: { id: 'b22-w1', type: 'mcq', prompt: '13 − 6 = ?', options: ['7', '8', '19'], answer: '7' },
    },
    discovery: [
      {
        title: 'Bài toán',
        text: ['Có 31 quả bóng, 6 quả bị bay mất. Còn lại bao nhiêu quả bóng?', 'Ta tính 31 − 6. 1 que không bớt được 6 que: tháo 1 bó thành 10 que, được 11 que.'],
        figure: { type: 'regroup', mode: 'sub', a: 31, b: 6 },
        sgkPage: 83,
      },
      {
        title: 'Đặt tính',
        text: ['Viết 31, rồi viết 6 thẳng cột với 1 (hàng đơn vị).', 'Viết dấu − bên trái, kẻ vạch ngang.'],
        figure: { type: 'column', a: 31, b: 6, op: '−', result: 25, carry: true },
        sgkPage: 83,
      },
      {
        title: 'Tính từ phải sang trái',
        text: ['Hàng đơn vị: không trừ được thì lấy thêm 1 chục.'],
        figure: { type: 'math', lines: ['1 không trừ được 6, lấy 11 trừ 6 bằng 5, viết 5, nhớ 1.', '3 trừ 1 bằng 2 (bớt 1 chục đã lấy sang hàng đơn vị), viết 2.', '31 − 6 = 25'] },
        sgkPage: 83,
      },
      {
        title: 'Số tròn chục trừ đi một số',
        text: ['Tính 50 − 3: 0 không trừ được 3, lấy 10 trừ 3 bằng 7, viết 7, nhớ 1.', '5 trừ 1 bằng 4, viết 4. Vậy 50 − 3 = 47.'],
        figure: { type: 'column', a: 50, b: 3, op: '−', result: 47, carry: true },
        sgkPage: 84,
      },
      {
        title: 'Trừ rồi cộng',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['52 − 7 + 15', '= 45 + 15', '= 60'] },
        sgkPage: 87,
      },
    ],
    theory: [
      'Đặt tính: viết số có một chữ số thẳng cột với chữ số hàng đơn vị.',
      'Trừ hàng đơn vị trước. Nếu không trừ được (ví dụ 2 không trừ được 7) thì lấy thêm 1 chục (lấy 12 trừ 7), viết kết quả và nhớ 1.',
      'Trong phép trừ, “nhớ 1” nghĩa là đã lấy 1 chục ở hàng chục sang hàng đơn vị.',
      'Hàng chục: chữ số hàng chục của số bị trừ bớt đi 1 (vì 1 chục đã lấy sang hàng đơn vị), rồi viết kết quả.',
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: '44 − 8',
        figure: { type: 'column', a: 44, b: 8, op: '−', result: 36, carry: true },
        steps: ['4 không trừ được 8, lấy 14 trừ 8 bằng 6, viết 6, nhớ 1.', '4 trừ 1 bằng 3, viết 3.'],
        answer: '44 − 8 = 36',
      },
      {
        title: 'Số tròn chục',
        problem: '70 − 4',
        figure: { type: 'column', a: 70, b: 4, op: '−', result: 66, carry: true },
        steps: ['0 không trừ được 4, lấy 10 trừ 4 bằng 6, viết 6, nhớ 1.', '7 trừ 1 bằng 6, viết 6.'],
        answer: '70 − 4 = 66',
      },
      {
        title: 'Đặt tính rồi tính',
        problem: '93 − 7',
        figure: { type: 'column', a: 93, b: 7, op: '−', result: 86, carry: true },
        steps: ['3 không trừ được 7, lấy 13 trừ 7 bằng 6, viết 6, nhớ 1.', '9 trừ 1 bằng 8, viết 8.'],
        answer: '93 − 7 = 86',
      },
      {
        title: 'Bài toán',
        problem: 'Vườn nhà Bình có 41 cây cam và cây bưởi, trong đó có 8 cây bưởi. Hỏi vườn có bao nhiêu cây cam?',
        steps: ['Biết tất cả và một phần → tìm phần còn lại: 41 − 8.', '1 không trừ được 8, lấy 11 trừ 8 bằng 3, viết 3, nhớ 1; 4 trừ 1 bằng 3, viết 3.'],
        figure: { type: 'solution', lines: ['Vườn có số cây cam là:', '41 − 8 = 33 (cây)'], answer: 'Đáp số: 33 cây cam.' },
        answer: 'Vườn có 33 cây cam.',
      },
    ],
    practice: [
      { id: 'b22-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 52, b: 6, op: '−', answer: '46' },
      { id: 'b22-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 80, b: 3, op: '−', answer: '77' },
      { id: 'b22-p3', type: 'fill', prompt: 'Tính.', tokens: ['61', '−', '4', '=', BLANK], answer: '57', hint: '1 không trừ được 4, lấy 11 trừ 4.' },
      { id: 'b22-p4', type: 'fill', prompt: 'Tính.', tokens: ['34', '−', '9', '=', BLANK], answer: '25' },
      {
        id: 'b22-p5', type: 'mcq', prompt: 'Khi đặt tính 43 − 7, ở hàng đơn vị ta làm thế nào?',
        options: ['3 không trừ được 7, lấy 13 trừ 7 bằng 6, viết 6, nhớ 1', '7 trừ 3 bằng 4, viết 4', '3 trừ 7 bằng 4, viết 4'],
        answer: '3 không trừ được 7, lấy 13 trừ 7 bằng 6, viết 6, nhớ 1',
      },
      {
        id: 'b22-p6', type: 'match', prompt: 'Nối mỗi phép trừ với hiệu đúng.',
        items: [
          { left: '25 − 8', right: '17' }, { left: '42 − 6', right: '36' },
          { left: '70 − 9', right: '61' }, { left: '53 − 5', right: '48' },
        ],
        rightOptions: ['48', '61', '17', '36'],
      },
      { id: 'b22-p7', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['40 − 7', '62 − 9', '35 − 6'], direction: 'asc', answer: ['35 − 6', '40 − 7', '62 − 9'], explain: '35 − 6 = 29; 40 − 7 = 33; 62 − 9 = 53.' },
      { id: 'b22-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['56 − 8', BLANK, '50'], options: ['>', '<', '='], answer: '<', explain: '56 − 8 = 48, mà 48 < 50.' },
    ],
    application: [
      {
        id: 'b22-a1', type: 'word',
        prompt: 'Anh cân nặng 32 kg, em nhẹ hơn anh 7 kg. Hỏi em cân nặng bao nhiêu ki-lô-gam?',
        answer: '25', unit: 'kg',
        explain: 'Em cân nặng là: 32 − 7 = 25 (kg).',
      },
      {
        id: 'b22-a2', type: 'word',
        prompt: 'Tủ sách của lớp có 35 quyển truyện, các bạn đã mượn về nhà 8 quyển. Hỏi tủ sách còn lại bao nhiêu quyển truyện?',
        answer: '27', unit: 'quyển',
        explain: 'Tủ sách còn lại số quyển truyện là: 35 − 8 = 27 (quyển).',
      },
    ],
    textbook: {
      pages: [83, 84, 85, 86, 87, 88],
      focus: [
        { page: 83, label: 'Khám phá: 32 − 7 (tháo 1 bó, đặt tính)' },
        { page: 84, label: 'Tính; Mai An Tiêm thả dưa; cắm hoa vào lọ' },
        { page: 85, label: 'Đường về nhà sóc; vườn hoa hồng và hoa cúc' },
        { page: 86, label: 'Chuỗi phép tính; cánh cửa; ô tô che số; Mai và Mi' },
        { page: 87, label: 'Bảng số bị trừ – số trừ – hiệu; chú lùn; chọn kết quả' },
        { page: 88, label: 'Bức tranh bị đổ mực; rô-bốt đi theo kết quả' },
      ],
    },
  },

  /* ================================================================ */
  'bai-23': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 89, 90, 91, 92, 93, 94.',
    objectives: [
      'Đặt tính và tính phép trừ có nhớ hai số có hai chữ số.',
      'Biết trừ hàng chục có trừ đi 1 đã nhớ.',
      'Tính nhẩm số tròn chục; so sánh, kiểm tra phép tính đúng sai.',
      'Giải bài toán có lời văn bằng phép trừ có nhớ.',
    ],
    warmUp: {
      text: 'Nhớ lại bài trước: trừ có nhớ cho số có một chữ số.',
      question: { id: 'b23-w1', type: 'mcq', prompt: '40 − 7 = ?', options: ['33', '37', '47'], answer: '33', explain: '0 không trừ được 7, lấy 10 trừ 7 bằng 3, nhớ 1; 4 trừ 1 bằng 3.' },
    },
    discovery: [
      {
        title: 'Bài toán',
        text: ['Có 43 quả trứng, mẹ đã dùng 17 quả. Còn lại bao nhiêu quả trứng?', 'Ta tính 43 − 17. 3 que không bớt được 7 que: tháo 1 bó thành 10 que.'],
        figure: { type: 'regroup', mode: 'sub', a: 43, b: 17 },
        sgkPage: 89,
      },
      {
        title: 'Đặt tính',
        text: ['Viết 43, rồi viết 17 sao cho chục thẳng chục, đơn vị thẳng đơn vị.'],
        figure: { type: 'column', a: 43, b: 17, op: '−', result: 26, carry: true },
        sgkPage: 89,
      },
      {
        title: 'Tính từ phải sang trái',
        text: ['Trong phép trừ, “nhớ 1” nghĩa là đã lấy 1 chục ở hàng chục sang hàng đơn vị.', 'Ở hàng chục: trước hết bớt 1 chục đã lấy đó, sau đó mới trừ chữ số hàng chục của số trừ.'],
        figure: { type: 'math', lines: ['3 không trừ được 7, lấy 13 trừ 7 bằng 6, viết 6, nhớ 1.', '4 trừ 1 bằng 3 (bớt 1 chục đã lấy sang hàng đơn vị).', '3 trừ 1 bằng 2 (trừ 1 chục của số trừ 17), viết 2.', '43 − 17 = 26'] },
        sgkPage: 89,
      },
      {
        title: 'Số tròn chục trừ',
        text: ['Tính 60 − 28: 0 không trừ được 8, lấy 10 trừ 8 bằng 2, viết 2, nhớ 1.', '6 trừ 1 bằng 5 (bớt 1 chục đã lấy), 5 trừ 2 bằng 3 (trừ 2 chục của 28), viết 3. Vậy 60 − 28 = 32.'],
        figure: { type: 'column', a: 60, b: 28, op: '−', result: 32, carry: true },
        sgkPage: 90,
      },
      {
        title: 'Tính nhẩm với 100',
        text: ['100 là 10 chục. 10 chục − 3 chục = 7 chục.'],
        figure: { type: 'math', lines: ['100 − 30 = ?', '10 chục − 3 chục = 7 chục', '100 − 30 = 70'] },
        sgkPage: 91,
      },
    ],
    theory: [
      'Đặt tính: chục thẳng cột với chục, đơn vị thẳng cột với đơn vị.',
      'Trừ hàng đơn vị trước. Nếu không trừ được thì lấy thêm 1 chục rồi trừ, viết kết quả và nhớ 1.',
      'Trong phép trừ, “nhớ 1” nghĩa là đã lấy 1 chục ở hàng chục của số bị trừ đổi thành 10 đơn vị.',
      'Hàng chục: trước hết bớt 1 (là 1 chục đã lấy sang hàng đơn vị), sau đó mới trừ chữ số hàng chục của số trừ. Ví dụ 63 − 28: 6 trừ 1 bằng 5, rồi 5 trừ 2 bằng 3.',
      'Tính nhẩm số tròn chục: coi mỗi số là số chục, ví dụ 100 − 30: 10 chục − 3 chục = 7 chục.',
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: '63 − 28',
        figure: { type: 'column', a: 63, b: 28, op: '−', result: 35, carry: true },
        steps: ['Hàng đơn vị: 3 không trừ được 8, lấy 1 chục sang được 13; 13 trừ 8 bằng 5, viết 5, nhớ 1.', 'Hàng chục: 6 trừ 1 bằng 5 (bớt 1 chục đã lấy sang hàng đơn vị).', '5 trừ 2 bằng 3 (trừ 2 chục của số trừ 28), viết 3.'],
        answer: '63 − 28 = 35',
      },
      {
        title: 'Số tròn chục',
        problem: '70 − 46',
        figure: { type: 'column', a: 70, b: 46, op: '−', result: 24, carry: true },
        steps: ['0 không trừ được 6, lấy 10 trừ 6 bằng 4, viết 4, nhớ 1.', '7 trừ 1 bằng 6 (bớt 1 chục đã lấy), 6 trừ 4 bằng 2 (trừ 4 chục của 46), viết 2.'],
        answer: '70 − 46 = 24',
      },
      {
        title: 'Đúng hay sai?',
        problem: 'Bạn Lan tính 52 − 18 được 44. Lan tính đúng hay sai?',
        steps: ['2 không trừ được 8, lấy 12 trừ 8 bằng 4, viết 4, nhớ 1.', '5 trừ 1 bằng 4 (bớt 1 chục đã lấy), 4 trừ 1 bằng 3 (trừ 1 chục của 18), viết 3. Được 34.', 'Lan quên bớt 1 chục đã lấy sang hàng đơn vị.'],
        answer: 'Sai. 52 − 18 = 34',
      },
      {
        title: 'Bài toán',
        problem: 'Đàn vịt có 45 con, có 27 con xuống ao bơi. Hỏi trên bờ còn lại bao nhiêu con vịt?',
        steps: ['Tìm số còn lại → phép trừ 45 − 27.', '5 không trừ được 7, lấy 15 trừ 7 bằng 8, viết 8, nhớ 1; 4 trừ 1 bằng 3 (bớt 1 chục đã lấy), 3 trừ 2 bằng 1 (trừ 2 chục của 27), viết 1.'],
        figure: { type: 'solution', lines: ['Trên bờ còn lại số con vịt là:', '45 − 27 = 18 (con)'], answer: 'Đáp số: 18 con vịt.' },
        answer: 'Trên bờ còn lại 18 con vịt.',
      },
    ],
    practice: [
      { id: 'b23-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 81, b: 35, op: '−', answer: '46' },
      { id: 'b23-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 50, b: 24, op: '−', answer: '26' },
      { id: 'b23-p3', type: 'fill', prompt: 'Tính.', tokens: ['74', '−', '38', '=', BLANK], answer: '36', hint: 'Hàng chục: 7 trừ 1 bằng 6 (bớt 1 chục đã lấy), rồi 6 trừ 3 (3 chục của 38).' },
      { id: 'b23-p4', type: 'fill', prompt: 'Tính nhẩm.', tokens: ['100', '−', '60', '=', BLANK], answer: '40', explain: '10 chục − 6 chục = 4 chục.' },
      { id: 'b23-p5', type: 'mcq', prompt: 'Phép tính nào đúng?', options: ['62 − 27 bằng 45', '62 − 27 bằng 35', '62 − 27 bằng 25'], answer: '62 − 27 bằng 35', explain: '2 không trừ được 7, lấy 12 trừ 7 bằng 5, nhớ 1; 6 trừ 1 bằng 5 (bớt 1 chục đã lấy), 5 trừ 2 bằng 3 (trừ 2 chục của 27).' },
      {
        id: 'b23-p6', type: 'match', prompt: 'Nối mỗi phép trừ với hiệu đúng.',
        items: [
          { left: '41 − 26', right: '15' }, { left: '90 − 45', right: '45' },
          { left: '73 − 48', right: '25' }, { left: '64 − 37', right: '27' },
        ],
        rightOptions: ['27', '45', '15', '25'],
      },
      { id: 'b23-p7', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['52 − 17', '80 − 26', '45 − 29'], direction: 'asc', answer: ['45 − 29', '52 − 17', '80 − 26'], explain: '45 − 29 = 16; 52 − 17 = 35; 80 − 26 = 54.' },
      { id: 'b23-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['61 − 25', BLANK, '70 − 25'], options: ['>', '<', '='], answer: '<', explain: '61 − 25 = 36 và 70 − 25 = 45. 36 < 45.' },
    ],
    application: [
      {
        id: 'b23-a1', type: 'word',
        prompt: 'Thùng có 50 l nước, mẹ đã dùng 23 l để tưới rau. Hỏi trong thùng còn lại bao nhiêu lít nước?',
        answer: '27', unit: 'l',
        explain: 'Trong thùng còn lại số lít nước là: 50 − 23 = 27 (l).',
      },
      {
        id: 'b23-a2', type: 'word',
        prompt: 'Lớp 2A có 34 học sinh, trong đó có 17 bạn nữ. Hỏi lớp 2A có bao nhiêu bạn nam?',
        answer: '17', unit: 'bạn',
        explain: 'Lớp 2A có số bạn nam là: 34 − 17 = 17 (bạn).',
      },
    ],
    textbook: {
      pages: [89, 90, 91, 92, 93, 94],
      focus: [
        { page: 89, label: 'Khám phá: 42 − 15 (tháo 1 bó, đặt tính)' },
        { page: 90, label: 'Tính; cây khế; rô-bốt cầm phép tính đúng' },
        { page: 91, label: 'So sánh; đường của nhím; tính nhẩm 100 − 40; bình xăng' },
        { page: 92, label: 'Rô-bốt khối lập phương; tìm quần cho áo' },
        { page: 93, label: 'Tìm chữ số; toà nhà; chọn kết quả; mèo câu cá' },
        { page: 94, label: 'Hộp quà; chìa khoá; bài toán đàn gà' },
      ],
    },
  },

  /* ================================================================ */
  'bai-24': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 95, 96, 97.',
    objectives: [
      'Củng cố phép cộng, phép trừ có nhớ trong phạm vi 100.',
      'Tính chuỗi phép tính và dãy có hai dấu phép tính.',
      'Chọn phép tính có kết quả thoả mãn điều kiện; tìm chữ số thích hợp.',
      'Giải bài toán có lời văn bằng phép cộng hoặc phép trừ.',
    ],
    warmUp: {
      text: 'Khởi động với một phép trừ có nhớ.',
      question: { id: 'b24-w1', type: 'mcq', prompt: '50 − 8 = ?', options: ['42', '48', '58'], answer: '42' },
    },
    discovery: [
      {
        title: 'Chuỗi phép tính',
        text: ['Bắt đầu từ 76: cộng 8, trừ 9, rồi trừ 28.'],
        figure: { type: 'math', lines: ['76 + 8 = 84', '84 − 9 = 75', '75 − 28 = 47'] },
        sgkPage: 95,
      },
      {
        title: 'Còn lại bao nhiêu?',
        text: ['Cuốn truyện có 42 trang, Lan đã đọc 15 trang.', 'Số trang chưa đọc là phần còn lại: 42 − 15.'],
        figure: { type: 'solution', lines: ['Số trang Lan chưa đọc là:', '42 − 15 = 27 (trang)'], answer: 'Đáp số: 27 trang.' },
        sgkPage: 95,
      },
      {
        title: 'Kết quả ở giữa hai số',
        text: ['Tìm phép tính có kết quả lớn hơn 25 và bé hơn 30.', 'Tính từng phép tính rồi so sánh.'],
        figure: { type: 'math', lines: ['43 − 16 = 27', '61 − 26 = 35', '40 − 18 = 22', 'Chỉ có 27 lớn hơn 25 và bé hơn 30.'] },
        sgkPage: 95,
      },
      {
        title: 'Dãy có hai dấu phép tính',
        text: ['Tính lần lượt từ trái sang phải.'],
        figure: { type: 'math', lines: ['36 + 54 − 40', '= 90 − 40', '= 50'] },
        sgkPage: 96,
      },
      {
        title: 'Trò chơi “Cặp tấm thẻ anh em”',
        text: ['Một nhóm thẻ ghi phép trừ, một nhóm thẻ ghi số. Thẻ phép tính và thẻ ghi đúng kết quả của nó là một cặp tấm thẻ anh em.', 'Tính từng phép trừ để tìm thẻ anh em của nó.'],
        figure: { type: 'table', head: ['Phép tính', 'Kết quả'], rows: [['30 − 5', '25'], ['35 − 8', '27'], ['40 − 12', '28'], ['52 − 15', '37'], ['100 − 20', '80']] },
        sgkPage: 97,
      },
    ],
    theory: [
      'Cộng có nhớ: hàng đơn vị được 10 hoặc hơn thì viết chữ số hàng đơn vị, nhớ 1; hàng chục cộng thêm 1 đã nhớ.',
      'Trừ có nhớ: hàng đơn vị không trừ được thì lấy thêm 1 chục rồi trừ, nhớ 1; hàng chục trừ đi 1 đã nhớ.',
      'Dãy có dấu cộng, trừ: tính lần lượt từ trái sang phải.',
      'Muốn so sánh hoặc chọn phép tính: tính kết quả từng phép tính trước.',
    ],
    examples: [
      {
        title: 'Đặt tính rồi tính',
        problem: '51 − 19',
        figure: { type: 'column', a: 51, b: 19, op: '−', result: 32, carry: true },
        steps: ['1 không trừ được 9, lấy 11 trừ 9 bằng 2, viết 2, nhớ 1.', '5 trừ 1 bằng 4 (bớt 1 chục đã lấy), 4 trừ 1 bằng 3 (trừ 1 chục của 19), viết 3.'],
        answer: '51 − 19 = 32',
      },
      {
        title: 'Tìm chữ số',
        problem: 'Tìm chữ số thích hợp: 71 − 8 > 6?',
        steps: ['Tính trước: 71 − 8 = 63.', 'Cần số 6? bé hơn 63: đó là 60, 61, 62.'],
        answer: 'Chữ số cần điền là 0, 1 hoặc 2.',
      },
      {
        title: 'Ghép thẻ số',
        problem: 'Ghép hai trong ba thẻ 5, 5, 2 được các số có hai chữ số. Số bé nhất và số lớn nhất là số nào?',
        figure: { type: 'cards', digits: [5, 5, 2] },
        steps: ['Các số ghép được: 55, 52, 25.', 'Bé nhất là 25, lớn nhất là 55.'],
        answer: 'Số bé nhất là 25, số lớn nhất là 55.',
      },
      {
        title: 'Bài toán',
        problem: 'Bố hái được 64 quả cam, mẹ hái được ít hơn bố 18 quả. Hỏi mẹ hái được bao nhiêu quả cam?',
        steps: ['“Ít hơn” → phép trừ 64 − 18.', '4 không trừ được 8, lấy 14 trừ 8 bằng 6, viết 6, nhớ 1; 6 trừ 1 bằng 5 (bớt 1 chục đã lấy), 5 trừ 1 bằng 4 (trừ 1 chục của 18), viết 4.'],
        figure: { type: 'solution', lines: ['Mẹ hái được số quả cam là:', '64 − 18 = 46 (quả)'], answer: 'Đáp số: 46 quả cam.' },
        answer: 'Mẹ hái được 46 quả cam.',
      },
    ],
    practice: [
      { id: 'b24-p1', type: 'column', prompt: 'Đặt tính rồi tính.', a: 46, b: 9, op: '−', answer: '37' },
      { id: 'b24-p2', type: 'column', prompt: 'Đặt tính rồi tính.', a: 73, b: 47, op: '−', answer: '26' },
      { id: 'b24-p3', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['67', '+', '5', '−', '29', '=', BLANK], answer: '43', explain: '67 + 5 = 72; 72 − 29 = 43.' },
      { id: 'b24-p4', type: 'fill', prompt: 'Tính từ trái sang phải.', tokens: ['90', '−', '40', '−', '35', '=', BLANK], answer: '15', explain: '90 − 40 = 50; 50 − 35 = 15.' },
      { id: 'b24-p5', type: 'mcq', prompt: 'Phép tính nào có kết quả lớn hơn 20 nhưng bé hơn 30?', options: ['45 − 18', '52 − 34', '60 − 25'], answer: '45 − 18', explain: '45 − 18 = 27; 52 − 34 = 18; 60 − 25 = 35.' },
      {
        id: 'b24-p6', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '30 − 6', right: '24' }, { left: '52 − 25', right: '27' },
          { left: '41 − 8', right: '33' }, { left: '90 − 18', right: '72' },
        ],
        rightOptions: ['33', '72', '24', '27'],
      },
      { id: 'b24-p7', type: 'order', prompt: 'Tính rồi sắp xếp các phép tính theo thứ tự kết quả từ bé đến lớn.', numbers: ['62 − 37', '35 + 8', '71 − 49'], direction: 'asc', answer: ['71 − 49', '62 − 37', '35 + 8'], explain: '71 − 49 = 22; 62 − 37 = 25; 35 + 8 = 43.' },
      { id: 'b24-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['44 − 17', BLANK, '19 + 8'], options: ['>', '<', '='], answer: '=', explain: '44 − 17 = 27 và 19 + 8 = 27.' },
    ],
    application: [
      {
        id: 'b24-a1', type: 'word',
        prompt: 'Bó que thứ nhất có 37 que tính, bó thứ hai có 45 que tính. Hỏi cả hai bó có tất cả bao nhiêu que tính?',
        answer: '82', unit: 'que tính',
        explain: 'Cả hai bó có tất cả số que tính là: 37 + 45 = 82 (que tính).',
      },
      {
        id: 'b24-a2', type: 'word',
        prompt: 'Thư viện có 60 quyển sách thiếu nhi, các bạn đã mượn 26 quyển. Hỏi thư viện còn lại bao nhiêu quyển sách thiếu nhi?',
        answer: '34', unit: 'quyển',
        explain: 'Thư viện còn lại số quyển sách thiếu nhi là: 60 − 26 = 34 (quyển).',
      },
    ],
    textbook: {
      pages: [95, 96, 97],
      focus: [
        { page: 95, label: 'Đặt tính; chuỗi phép tính; cầu thang nhà sóc; nhãn vở' },
        { page: 96, label: 'Ghép thẻ số; tính; ong về tổ; hai cây tre' },
        { page: 97, label: 'Tìm chữ số; trò chơi “Cặp tấm thẻ anh em”' },
      ],
    },
  },
};
