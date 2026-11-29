/**
 * CHỦ ĐỀ 3 – LÀM QUEN VỚI KHỐI LƯỢNG, DUNG TÍCH (Bài 15 – Bài 18)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 57 – 71
 * (= trang PDF 58 – 72). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * Nội dung viết lại bằng lời văn riêng; ví dụ và bài tập là bài mới.
 * Các câu "nhận xét" suy ra từ hoạt động/tình huống được ghi dạng { title: "Nhận xét …", text }.
 * Mục có số liệu cân nặng giả định được gắn `assumed: true` (hiện nhãn "Tình huống giả định").
 * Kiểm tra bằng: npm run validate:lessons
 */
import { BLANK } from '../sample/exerciseTypes.js';

export const TOPIC_03_LESSONS = {
  /* ================================================================ */
  'bai-15': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 57, 58, 59, 60, 61.',
    objectives: [
      'Nhận biết vật nặng hơn, nhẹ hơn, nặng bằng nhau khi quan sát cân đĩa.',
      'Biết ki-lô-gam và cách viết tắt kg; đọc, viết số đo ki-lô-gam.',
      'Biết cân một vật bằng các quả cân.',
      'Cộng, trừ với số đo ki-lô-gam và giải bài toán có số đo ki-lô-gam.',
    ],
    warmUp: {
      text: 'Em thử nhấc một quyển vở và một cặp sách đầy sách nhé. Vật nào làm tay em mỏi hơn?',
      figure: { type: 'emoji', text: '📒   🎒' },
      question: { id: 'b15-w1', type: 'mcq', prompt: 'Vật nào nặng hơn?', options: ['Quyển vở', 'Cặp sách đầy sách'], answer: 'Cặp sách đầy sách' },
    },
    discovery: [
      {
        title: 'Nặng hơn, nhẹ hơn', assumed: true,
        text: ['Quả dưa hấu ở đĩa bên trái, quả cam ở đĩa bên phải.', 'Đĩa có quả dưa hấu thấp xuống: dưa hấu nặng hơn cam, cam nhẹ hơn dưa hấu.'],
        figure: { type: 'balance', left: ['🍉'], right: ['🍊'], tilt: 'left' },
        sgkPage: 57,
      },
      {
        title: 'Nặng bằng nhau', assumed: true,
        text: ['Khi cân thăng bằng (hai đĩa ngang nhau), hai bên nặng bằng nhau.', 'Quả dưa lê nặng bằng 2 quả lê.'],
        figure: { type: 'balance', left: ['🍈'], right: ['🍐', '🍐'], tilt: 'equal' },
        sgkPage: 57,
      },
      {
        title: 'Ki-lô-gam', assumed: true,
        text: ['Đây là quả cân 1 ki-lô-gam.', 'Ki-lô-gam viết tắt là kg. Gói muối làm cân thăng bằng với quả cân 1 kg, nên gói muối cân nặng 1 kg.'],
        figure: { type: 'balance', left: ['🧂'], right: [{ kg: 1 }], tilt: 'equal', caption: 'Gói muối cân nặng 1 kg.' },
        sgkPage: 59,
      },
      {
        title: 'Cân bằng nhiều quả cân', assumed: true,
        text: ['Túi khoai thăng bằng với quả cân 2 kg và quả cân 1 kg.', 'Túi khoai cân nặng 2 kg + 1 kg = 3 kg.'],
        figure: { type: 'balance', left: ['🥔'], right: [{ kg: 2 }, { kg: 1 }], tilt: 'equal' },
        sgkPage: 60,
      },
      {
        title: 'Cộng, trừ với ki-lô-gam',
        text: ['Tính như với các số, rồi viết kg sau kết quả.'],
        figure: { type: 'math', lines: ['6 kg + 3 kg = 9 kg', '15 kg − 5 kg = 10 kg'] },
        sgkPage: 61,
      },
    ],
    theory: [
      {
        title: 'Nhận xét quan sát từ hoạt động cân đĩa',
        text: 'Khi cân hai vật trên cân đĩa, ta thấy: đĩa nào thấp xuống thì vật ở đĩa đó nặng hơn; cân thăng bằng thì hai bên nặng bằng nhau.',
      },
      'Ki-lô-gam viết tắt là kg. Ví dụ: 2 kg đọc là “hai ki-lô-gam”.',
      'Khi cân thăng bằng, vật nặng bằng tổng các quả cân ở đĩa bên kia.',
      'Cộng, trừ số đo ki-lô-gam: tính như cộng, trừ các số rồi ghi kg ở kết quả.',
    ],
    examples: [
      {
        title: 'Đọc kết quả cân', assumed: true,
        problem: 'Cặp sách nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'balance', left: ['🎒'], right: [{ kg: 2 }, { kg: 2 }], tilt: 'equal' },
        steps: ['Cân thăng bằng, nên cặp sách nặng bằng các quả cân ở đĩa bên kia.', 'Có 2 quả cân 2 kg: 2 kg + 2 kg = 4 kg.'],
        answer: 'Cặp sách nặng 4 kg.',
      },
      {
        title: 'Con nào nặng hơn?', assumed: true,
        problem: 'Nhìn cân, con mèo và con thỏ, con nào nặng hơn?',
        figure: { type: 'balance', left: ['🐱'], right: ['🐰'], tilt: 'left' },
        steps: ['Đĩa có con mèo thấp xuống.', 'Vậy con mèo nặng hơn, con thỏ nhẹ hơn.'],
        answer: 'Con mèo nặng hơn con thỏ.',
      },
      {
        title: 'Tính với ki-lô-gam',
        problem: 'Tính: 25 kg + 14 kg và 48 kg − 16 kg.',
        steps: ['25 + 14 = 39, viết 39 kg.', '48 − 16 = 32, viết 32 kg.'],
        answer: '25 kg + 14 kg = 39 kg; 48 kg − 16 kg = 32 kg',
      },
      {
        title: 'Bài toán',
        problem: 'Bao gạo nặng 20 kg, bao ngô nặng 15 kg. Hỏi cả hai bao nặng bao nhiêu ki-lô-gam?',
        steps: ['Tìm cả hai bao → phép cộng: 20 kg + 15 kg.', '20 + 15 = 35.'],
        figure: { type: 'solution', lines: ['Cả hai bao nặng là:', '20 + 15 = 35 (kg)'], answer: 'Đáp số: 35 kg.' },
        answer: 'Cả hai bao nặng 35 kg.',
      },
    ],
    practice: [
      { id: 'b15-p1', assumed: true, type: 'mcq', prompt: 'Vật nào nặng hơn?', figure: { type: 'balance', left: ['🍍'], right: ['🍋', '🍋'], tilt: 'left' }, options: ['Quả dứa', 'Hai quả chanh'], answer: 'Quả dứa', explain: 'Đĩa có quả dứa thấp xuống nên quả dứa nặng hơn.' },
      { id: 'b15-p2', assumed: true, type: 'mcq', prompt: 'Quả dưa lê nặng bằng mấy quả táo?', figure: { type: 'balance', left: ['🍈'], right: ['🍎', '🍎', '🍎'], tilt: 'equal' }, options: ['2', '3', '4'], answer: '3', explain: 'Cân thăng bằng, bên kia có 3 quả táo.' },
      { id: 'b15-p3', assumed: true, type: 'fill', prompt: 'Quả bí đỏ cân nặng:', figure: { type: 'balance', left: ['🎃'], right: [{ kg: 2 }, { kg: 2 }, { kg: 1 }], tilt: 'equal' }, tokens: [BLANK, 'kg'], answer: '5', explain: '2 kg + 2 kg + 1 kg = 5 kg.' },
      { id: 'b15-p4', type: 'fill', prompt: 'Tính.', tokens: ['32 kg', '+', '15 kg', '=', BLANK, 'kg'], answer: '47' },
      { id: 'b15-p5', type: 'fill', prompt: 'Tính.', tokens: ['17 kg', '−', '9 kg', '=', BLANK, 'kg'], answer: '8' },
      { id: 'b15-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['5 kg + 3 kg', BLANK, '9 kg'], options: ['>', '<', '='], answer: '<', explain: '5 kg + 3 kg = 8 kg, mà 8 kg < 9 kg.' },
      { id: 'b15-p7', type: 'mcq', prompt: 'Ki-lô-gam viết tắt là:', options: ['kg', 'l', 'cm'], answer: 'kg' },
      // Đợt 3 chuẩn hóa – SGK Toán 2 tập 1 trang 61, luyện tập bài 4a (ba chú rô-bốt đi cân)
      {
        id: 'b15-p8', type: 'word',
        prompt: 'Ba chú rô-bốt rủ nhau đi cân. Rô-bốt A cân nặng 32 kg, rô-bốt B nặng hơn rô-bốt A là 2 kg. Hỏi rô-bốt B cân nặng bao nhiêu ki-lô-gam?',
        answer: '34', unit: 'kg',
        explain: '“Nặng hơn” → phép cộng. Rô-bốt B cân nặng là: 32 + 2 = 34 (kg). (SGK trang 61, bài 4a)',
      },
    ],
    application: [
      {
        id: 'b15-a1', type: 'word',
        prompt: 'Mẹ mua 2 kg cam và 3 kg táo. Hỏi mẹ mua tất cả bao nhiêu ki-lô-gam hoa quả?',
        answer: '5', unit: 'kg',
        explain: 'Mẹ mua tất cả số ki-lô-gam hoa quả là: 2 kg + 3 kg = 5 kg.',
      },
      {
        id: 'b15-a2', type: 'word',
        prompt: 'Con chó nặng 12 kg, con mèo nhẹ hơn con chó 8 kg. Hỏi con mèo nặng bao nhiêu ki-lô-gam?',
        answer: '4', unit: 'kg',
        explain: '“Nhẹ hơn” → phép trừ. Con mèo nặng là: 12 kg − 8 kg = 4 kg.',
      },
    ],
    textbook: {
      pages: [57, 58, 59, 60, 61],
      focus: [
        { page: 57, label: 'Khám phá: nặng hơn, nhẹ hơn, nặng bằng' },
        { page: 58, label: 'Hoạt động: so sánh nặng – nhẹ trên cân' },
        { page: 59, label: 'Khám phá: ki-lô-gam, quả cân 1 kg' },
        { page: 60, label: 'Đ/S với quả cân 1 kg; đọc số kg; cân hộp A, B, C' },
        { page: 61, label: 'Luyện tập: tính với kg; ngỗng, gà; bài toán rô-bốt' },
      ],
    },
  },

  /* ================================================================ */
  'bai-16': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 62, 63, 64, 65.',
    objectives: [
      'So sánh được vật nào đựng nhiều nước hơn, ít nước hơn.',
      'Biết lít và cách viết tắt l; đọc, viết số đo lít.',
      'Biết đong nước bằng ca 1 lít, chai 1 lít.',
      'Cộng, trừ với số đo lít và giải bài toán có số đo lít.',
    ],
    warmUp: {
      text: 'Cái xô to và chiếc cốc nhỏ.',
      figure: { type: 'emoji', text: '🪣   🥛' },
      question: { id: 'b16-w1', type: 'mcq', prompt: 'Cái nào đựng được nhiều nước hơn?', options: ['Cái xô', 'Chiếc cốc'], answer: 'Cái xô' },
    },
    discovery: [
      {
        title: 'Nhiều hơn, ít hơn',
        text: ['Rót hết nước trong bình ra các cốc, được đầy 4 cốc.', 'Lượng nước trong bình bằng lượng nước ở 4 cốc. Bình đựng nhiều nước hơn một cốc.'],
        figure: { type: 'emoji', text: '🫖 ➡️ 🥛🥛🥛🥛' },
        sgkPage: 62,
      },
      {
        title: 'So sánh bằng số cốc',
        text: ['Bình A rót được 3 cốc, bình B rót được 5 cốc.', 'Bình B nhiều nước hơn bình A: 5 − 3 = 2 cốc.'],
        figure: { type: 'compare', rows: [{ label: 'Bình B', icon: '🥛', count: 5 }, { label: 'Bình A', icon: '🥛', count: 3 }], note: 'Nhiều hơn 2 cốc' },
        sgkPage: 63,
      },
      {
        title: 'Lít',
        text: ['Ca 1 lít, chai 1 lít dùng để đong nước.', 'Lít viết tắt là l. Ví dụ: 1 l đọc là “một lít”.'],
        figure: { type: 'liters', items: [{ label: 'Ca', jugs: [1] }] },
        sgkPage: 62,
      },
      {
        title: 'Đong bằng ca 1 lít',
        text: ['Rót nước từ can ra, được đầy 3 ca 1 l.', 'Vậy can có 3 l nước.'],
        figure: { type: 'liters', items: [{ label: 'Can', jugs: [1, 1, 1] }] },
        sgkPage: 62,
      },
      {
        title: 'Cộng, trừ với lít',
        text: ['Tính như với các số, rồi viết l sau kết quả.'],
        figure: { type: 'math', lines: ['7 l + 5 l = 12 l', '14 l − 6 l = 8 l'] },
        sgkPage: 64,
      },
    ],
    theory: [
      'Lít viết tắt là l. Ví dụ: 10 l đọc là “mười lít”.',
      'Đong bằng ca 1 l: rót được đầy mấy ca 1 l thì có bấy nhiêu lít.',
      {
        title: 'Nhận xét từ hoạt động đong nước',
        text: 'Khi rót nước ra các cốc có dung tích như nhau, bình nào rót được nhiều cốc hơn thì bình đó đựng nhiều nước hơn.',
      },
      'Cộng, trừ số đo lít: tính như cộng, trừ các số rồi ghi l ở kết quả.',
    ],
    examples: [
      {
        title: 'Xô đựng bao nhiêu lít?',
        problem: 'Rót hết nước trong xô được các ca như hình. Xô đựng bao nhiêu lít nước?',
        figure: { type: 'liters', items: [{ label: 'Xô', jugs: [2, 2, 1] }] },
        steps: ['Cộng số lít ở các ca: 2 l + 2 l + 1 l.', '2 + 2 + 1 = 5.'],
        answer: 'Xô đựng 5 l nước.',
      },
      {
        title: 'Còn lại bao nhiêu lít?',
        problem: 'Can có 10 l nước, rót ra 4 l. Trong can còn lại bao nhiêu lít?',
        steps: ['Rót ra → bớt đi → phép trừ.', '10 l − 4 l = 6 l.'],
        answer: 'Trong can còn lại 6 l nước.',
      },
      {
        title: 'Bình nào ít nước hơn?',
        problem: 'Bình A rót được 6 cốc, bình B rót được 9 cốc (các cốc như nhau). Bình nào ít nước hơn và ít hơn mấy cốc?',
        figure: { type: 'compare', rows: [{ label: 'Bình B', icon: '🥛', count: 9 }, { label: 'Bình A', icon: '🥛', count: 6 }] },
        steps: ['6 cốc ít hơn 9 cốc, nên bình A ít nước hơn.', '9 − 6 = 3.'],
        answer: 'Bình A ít hơn bình B 3 cốc nước.',
      },
      {
        title: 'Viết số đo',
        problem: 'Viết số đo: “hai mươi lăm lít”.',
        steps: ['“Hai mươi lăm” viết là 25.', 'Thêm đơn vị lít viết tắt l.'],
        answer: '25 l',
      },
    ],
    practice: [
      { id: 'b16-p1', type: 'fill', prompt: 'Thùng đựng bao nhiêu lít nước?', figure: { type: 'liters', items: [{ label: 'Thùng', jugs: [5, 3] }] }, tokens: ['5 l', '+', '3 l', '=', BLANK, 'l'], answer: '8' },
      { id: 'b16-p2', type: 'fill', prompt: 'Tính.', tokens: ['9 l', '+', '6 l', '=', BLANK, 'l'], answer: '15' },
      { id: 'b16-p3', type: 'fill', prompt: 'Tính.', tokens: ['16 l', '−', '8 l', '=', BLANK, 'l'], answer: '8' },
      { id: 'b16-p4', type: 'mcq', prompt: '“Mười hai lít” viết là:', options: ['12 l', '12 kg', '21 l'], answer: '12 l' },
      { id: 'b16-p5', type: 'mcq', prompt: 'Hai bình rót ra được số cốc như hình. Bình nào đựng nhiều nước hơn?', figure: { type: 'compare', rows: [{ label: 'Bình xanh', icon: '🥛', count: 7 }, { label: 'Bình đỏ', icon: '🥛', count: 4 }] }, options: ['Bình xanh', 'Bình đỏ'], answer: 'Bình xanh' },
      { id: 'b16-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['4 l + 4 l', BLANK, '8 l'], options: ['>', '<', '='], answer: '=' },
      { id: 'b16-p7', type: 'mcq', prompt: 'Muốn đo lượng nước trong can, ta dùng đơn vị nào?', options: ['kg', 'l'], answer: 'l' },
      // Đợt 3 chuẩn hóa – SGK Toán 2 tập 1 trang 65, luyện tập bài 4b (bình, ấm, xô, can và các ca bên cạnh)
      {
        id: 'b16-p8', type: 'mcq',
        prompt: 'Mỗi đồ vật đựng số lít nước bằng tổng số lít nước ở các ca bên cạnh (như hình). Đồ vật nào đựng nhiều nước nhất?',
        figure: { type: 'liters', items: [{ label: 'Bình', jugs: [1, 1] }, { label: 'Ấm', jugs: [1, 1, 1] }, { label: 'Xô', jugs: [2, 2, 1] }, { label: 'Can', jugs: [3, 2, 2] }] },
        check: { kind: 'litersMax' },
        options: ['Bình', 'Ấm', 'Xô', 'Can'], answer: 'Can',
        explain: 'Bình: 1 l + 1 l = 2 l. Ấm: 1 l + 1 l + 1 l = 3 l. Xô: 2 l + 2 l + 1 l = 5 l. Can: 3 l + 2 l + 2 l = 7 l. Can đựng nhiều nước nhất (SGK trang 65, bài 4b).',
      },
    ],
    application: [
      {
        id: 'b16-a1', type: 'word',
        prompt: 'Trong can có 18 l dầu, bác đã rót 9 l dầu ra các chai. Hỏi trong can còn lại bao nhiêu lít dầu?',
        answer: '9', unit: 'l',
        explain: 'Trong can còn lại số lít dầu là: 18 − 9 = 9 (l).',
      },
      {
        id: 'b16-a2', type: 'word',
        prompt: 'Thùng thứ nhất có 20 l nước, thùng thứ hai có 15 l nước. Hỏi cả hai thùng có bao nhiêu lít nước?',
        answer: '35', unit: 'l',
        explain: 'Cả hai thùng có số lít nước là: 20 + 15 = 35 (l).',
      },
    ],
    textbook: {
      pages: [62, 63, 64, 65],
      focus: [
        { page: 62, label: 'Khám phá: nhiều hơn, ít hơn; ca 1 lít, chai 1 lít' },
        { page: 63, label: 'Hoạt động: đọc số lít; so sánh bằng số cốc' },
        { page: 64, label: 'Luyện tập: tính với l; cộng các ca; nước còn lại' },
        { page: 65, label: 'Đồ vật đựng bao nhiêu lít; bài toán nước mắm' },
      ],
    },
  },

  /* ================================================================ */
  'bai-17': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 66, 67, 68, 69.',
    objectives: [
      'Làm quen với cân đĩa, cân đồng hồ, cân bàn đồng hồ; đọc được kết quả cân.',
      'Đoán vật nặng hơn, nhẹ hơn rồi kiểm tra bằng cân.',
      'Thực hành đong nước bằng ca 1 l, chai 1 l, cốc; so sánh lượng nước.',
      'Giải bài toán thực tế có số đo ki-lô-gam, lít.',
    ],
    warmUp: {
      text: 'Đoán trước khi cân nhé!',
      question: { id: 'b17-w1', type: 'mcq', prompt: 'Em đoán: quả dưa hấu và chùm nho nhỏ, cái nào nặng hơn?', options: ['Quả dưa hấu', 'Chùm nho nhỏ'], answer: 'Quả dưa hấu' },
    },
    discovery: [
      {
        title: 'Cân đĩa', assumed: true,
        text: ['Đặt vật lên một đĩa, đặt quả cân lên đĩa kia.', 'Khi cân thăng bằng, vật nặng bằng các quả cân.'],
        figure: { type: 'balance', left: ['🧂'], right: [{ kg: 1 }], tilt: 'equal', caption: 'Gói muối cân nặng 1 kg.' },
        sgkPage: 66,
      },
      {
        title: 'Cân đồng hồ', assumed: true,
        text: ['Đặt vật lên đĩa cân.', 'Kim chỉ vào số nào thì vật nặng bấy nhiêu ki-lô-gam.'],
        figure: { type: 'dial', value: 3, max: 10, label: 'Túi cam cân nặng 3 kg.' },
        sgkPage: 66,
      },
      {
        title: 'Cân bàn đồng hồ', assumed: true,
        text: ['Loại cân này dùng để cân người.', 'Em đứng lên cân rồi đọc số ở ô hiển thị, chỗ kim đỏ chỉ vào.'],
        figure: { type: 'bathScale', value: 22, label: 'Bạn Hà cân nặng 22 kg.' },
        sgkPage: 66,
      },
      {
        title: 'Đong nước',
        text: ['Rót nước từ bình ra ca 1 l: được đầy 4 ca.', 'Vậy bình có 4 l nước.'],
        figure: { type: 'liters', items: [{ label: 'Bình', jugs: [1, 1, 1, 1] }] },
        sgkPage: 66,
      },
      {
        title: 'Đoán rồi kiểm tra', assumed: true,
        text: ['Em đoán quả dứa nặng hơn quả cam.', 'Đặt lên cân để kiểm tra: đĩa có quả dứa thấp xuống, em đoán đúng!'],
        figure: { type: 'balance', left: ['🍍'], right: ['🍊'], tilt: 'left' },
        sgkPage: 67,
      },
    ],
    theory: [
      'Có nhiều loại cân: cân đĩa, cân đồng hồ, cân bàn đồng hồ (để cân người).',
      'Cân đồng hồ: kim chỉ vào số nào thì vật nặng bấy nhiêu ki-lô-gam.',
      'Đong bằng ca 1 l: đổ đầy mấy ca thì có bấy nhiêu lít.',
      'So sánh lượng nước bằng số cốc rót được (các cốc giống nhau).',
    ],
    examples: [
      {
        title: 'Đọc cân đồng hồ', assumed: true,
        problem: 'Quả dưa hấu nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'dial', value: 4, max: 10 },
        steps: ['Nhìn kim màu đỏ.', 'Kim chỉ vào số 4.'],
        answer: 'Quả dưa hấu nặng 4 kg.',
      },
      {
        title: 'Nặng hơn mấy ki-lô-gam?',
        problem: 'Túi gạo nặng 5 kg, túi muối nặng 1 kg. Túi gạo nặng hơn túi muối mấy ki-lô-gam?',
        steps: ['Hỏi “nặng hơn bao nhiêu” → lấy số lớn trừ số bé.', '5 kg − 1 kg = 4 kg.'],
        answer: 'Túi gạo nặng hơn túi muối 4 kg.',
      },
      {
        title: 'Ai nặng nhất?', assumed: true,
        problem: 'Lan cân nặng 24 kg, Hoa 21 kg, Minh 26 kg. Bạn nào nặng nhất, bạn nào nhẹ nhất?',
        figure: { type: 'table', head: ['Tên', 'Lan', 'Hoa', 'Minh'], rows: [['Cân nặng', '24 kg', '21 kg', '26 kg']] },
        steps: ['So sánh 24, 21, 26.', '26 lớn nhất, 21 bé nhất.'],
        answer: 'Minh nặng nhất, Hoa nhẹ nhất.',
      },
      {
        title: 'Đong nước vào chậu',
        problem: 'Dùng ca 1 l, đổ 4 ca nước vào chậu xanh và 6 ca nước vào chậu đỏ. Cả hai chậu có bao nhiêu lít nước?',
        steps: ['Chậu xanh có 4 l, chậu đỏ có 6 l.', '4 l + 6 l = 10 l.'],
        answer: 'Cả hai chậu có 10 l nước.',
      },
    ],
    practice: [
      { id: 'b17-p1', assumed: true, type: 'fill', prompt: 'Quả bí cân nặng bao nhiêu ki-lô-gam?', figure: { type: 'dial', value: 7, max: 10 }, tokens: [BLANK, 'kg'], answer: '7' },
      { id: 'b17-p2', assumed: true, type: 'mcq', prompt: 'Bạn Nam đứng lên cân. Nam cân nặng:', figure: { type: 'bathScale', value: 25 }, options: ['20 kg', '25 kg', '30 kg'], answer: '25 kg' },
      { id: 'b17-p3', type: 'mcq', prompt: 'Muốn biết một bạn học sinh nặng bao nhiêu, ta dùng:', options: ['Cân bàn đồng hồ', 'Ca 1 lít', 'Thước kẻ'], answer: 'Cân bàn đồng hồ' },
      { id: 'b17-p4', type: 'mcq', prompt: 'Em đoán: cái bút chì và cặp sách đầy sách, vật nào nặng hơn?', options: ['Cái bút chì', 'Cặp sách đầy sách'], answer: 'Cặp sách đầy sách' },
      { id: 'b17-p5', type: 'fill', prompt: 'Chậu có bao nhiêu lít nước?', figure: { type: 'liters', items: [{ label: 'Chậu', jugs: [1, 1, 1, 1, 1, 1] }] }, tokens: [BLANK, 'l'], answer: '6' },
      { id: 'b17-p6', type: 'mcq', prompt: 'Rót nước từ hai bình ra các cốc giống nhau. Bình của ai nhiều nước hơn, nhiều hơn mấy cốc?', figure: { type: 'compare', rows: [{ label: 'Bình Nam', icon: '🥛', count: 8 }, { label: 'Bình Hà', icon: '🥛', count: 6 }] }, options: ['Nam, 2 cốc', 'Hà, 2 cốc', 'Nam, 14 cốc'], answer: 'Nam, 2 cốc', explain: '8 − 6 = 2.' },
      { id: 'b17-p7', type: 'word', prompt: 'Bình A rót được 8 cốc nước, bình B rót được 5 cốc nước. Hỏi cả hai bình rót được bao nhiêu cốc nước?', answer: '13', unit: 'cốc', explain: 'Cả hai bình rót được số cốc nước là: 8 + 5 = 13 (cốc).' },
      // Đợt 3 chuẩn hóa – SGK Toán 2 tập 1 trang 68, hoạt động 1b (bốn bạn cân kiểm tra sức khoẻ)
      {
        id: 'b17-p8', type: 'mcq',
        prompt: 'Bốn bạn cân kiểm tra sức khoẻ: Mai cân nặng 23 kg, Nam cân nặng 25 kg, Việt cân nặng 24 kg, Rô-bốt cân nặng 20 kg. Bạn nào cân nhẹ nhất?',
        figure: { type: 'table', head: ['Tên', 'Cân nặng'], rows: [['Mai', '23 kg'], ['Nam', '25 kg'], ['Việt', '24 kg'], ['Rô-bốt', '20 kg']] },
        check: { kind: 'maxOf', mode: 'min', values: { Mai: 23, Nam: 25, Việt: 24, 'Rô-bốt': 20 } },
        options: ['Mai', 'Nam', 'Việt', 'Rô-bốt'], answer: 'Rô-bốt',
        explain: '20 kg < 23 kg < 24 kg < 25 kg. Rô-bốt cân nhẹ nhất, Nam cân nặng nhất (SGK trang 68, hoạt động 1b).',
      },
    ],
    application: [
      {
        id: 'b17-a1', type: 'word',
        prompt: 'Dùng ca 1 l, Minh đổ 7 ca nước vào bể cá, sau đó đổ thêm 4 ca nữa. Hỏi bể có bao nhiêu lít nước?',
        answer: '11', unit: 'l',
        explain: 'Bể có số lít nước là: 7 + 4 = 11 (l).',
      },
      {
        id: 'b17-a2', type: 'word',
        prompt: 'Bố cân nặng 65 kg, Minh cân nặng 25 kg. Hỏi bố nặng hơn Minh bao nhiêu ki-lô-gam?',
        answer: '40', unit: 'kg',
        explain: 'Bố nặng hơn Minh số ki-lô-gam là: 65 − 25 = 40 (kg).',
      },
    ],
    textbook: {
      pages: [66, 67, 68, 69],
      focus: [
        { page: 66, label: 'Khám phá: các loại cân; đong nước bằng ca, chai' },
        { page: 67, label: 'Hoạt động: đoán nặng – nhẹ; đọc cân đồng hồ' },
        { page: 68, label: 'Cân sức khoẻ; tập cân đồ vật' },
        { page: 69, label: 'So sánh số cốc nước; bài toán ca 1 lít' },
      ],
    },
  },

  /* ================================================================ */
  'bai-18': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 70, 71.',
    objectives: [
      'Củng cố cộng, trừ với số đo ki-lô-gam và lít.',
      'So sánh nặng – nhẹ bằng cân (cầu) thăng bằng.',
      'Giải bài toán có số đo ki-lô-gam, lít.',
      'Chọn đồ vật để được tổng số ki-lô-gam cho trước.',
    ],
    warmUp: {
      text: 'Ôn lại hai đơn vị đã học: ki-lô-gam (kg) và lít (l).',
      question: { id: 'b18-w1', type: 'mcq', prompt: 'Muốn biết quả dưa nặng bao nhiêu, ta dùng đơn vị nào?', options: ['kg', 'l'], answer: 'kg' },
    },
    discovery: [
      {
        title: 'Tính với kg và l',
        text: ['Tính như với các số rồi ghi đơn vị.'],
        figure: { type: 'math', lines: ['30 kg + 20 kg = 50 kg', '9 l + 4 l = 13 l', '70 l − 50 l = 20 l'] },
        sgkPage: 70,
      },
      {
        title: 'Cân thăng bằng', assumed: true,
        text: ['Con chó ở một bên, hai con mèo ở bên kia, cân thăng bằng.', 'Con chó nặng bằng 2 con mèo.'],
        figure: { type: 'balance', left: ['🐶'], right: ['🐱', '🐱'], tilt: 'equal' },
        sgkPage: 70,
      },
      {
        title: 'Thay vật nặng bằng nhau', assumed: true,
        text: ['Con lợn nặng bằng 2 con chó. Mỗi con chó nặng bằng 2 con mèo.', 'Suy luận từ tình huống cầu thăng bằng: thay mỗi con chó bằng 2 con mèo, nên con lợn nặng bằng 2 + 2 = 4 con mèo.'],
        figure: { type: 'balance', left: ['🐷'], right: ['🐶', '🐶'], tilt: 'equal' },
        sgkPage: 70,
      },
      {
        title: 'Chọn túi cho đủ số ki-lô-gam',
        text: ['Có 5 túi: 3 kg, 5 kg, 8 kg, 2 kg, 6 kg.', 'Muốn lấy hai túi được 11 kg: 3 kg + 8 kg = 11 kg, hoặc 5 kg + 6 kg = 11 kg.'],
        figure: { type: 'table', head: ['Túi', 'A', 'B', 'C', 'D', 'E'], rows: [['Cân nặng', '3 kg', '5 kg', '8 kg', '2 kg', '6 kg']] },
        sgkPage: 71,
      },
      {
        title: 'Lấy ba túi cho đủ 9 kg',
        text: [
          'Bài 4b (SGK trang 71): có năm túi gạo 2 kg, 4 kg, 6 kg, 3 kg, 7 kg. Muốn lấy ba túi để được 9 kg gạo.',
          'Ba túi nhẹ nhất là 2 kg, 3 kg, 4 kg: 2 kg + 3 kg + 4 kg = 9 kg, vừa đủ. Thay một túi bằng túi 6 kg hay 7 kg thì sẽ nặng hơn 9 kg.',
        ],
        figure: { type: 'math', lines: ['Các túi: 2 kg, 4 kg, 6 kg, 3 kg, 7 kg', '2 kg + 3 kg + 4 kg = 9 kg'] },
        sgkPage: 71,
      },
    ],
    theory: [
      'Cộng, trừ số đo kg hoặc l: tính như với các số rồi ghi đơn vị ở kết quả.',
      'Cân (cầu) thăng bằng thì hai bên nặng bằng nhau.',
      {
        title: 'Nhận xét: cách suy luận từ tình huống cầu thăng bằng',
        text: 'Từ tình huống cầu thăng bằng, ta có thể thay một con vật bằng những vật có khối lượng tương đương (nặng bằng nó) để so sánh. Ví dụ: chó nặng bằng 2 con mèo, lợn nặng bằng 2 con chó, nên lợn nặng bằng 4 con mèo.',
      },
      'Muốn chọn đồ vật cho đủ số ki-lô-gam: thử cộng số ki-lô-gam của các đồ vật.',
    ],
    examples: [
      {
        title: 'Tính',
        problem: 'Tính: 52 kg + 36 kg và 79 l − 45 l.',
        steps: ['52 + 36 = 88, viết 88 kg.', '79 − 45 = 34, viết 34 l.'],
        answer: '52 kg + 36 kg = 88 kg; 79 l − 45 l = 34 l',
      },
      {
        title: 'Cân thăng bằng', assumed: true,
        problem: 'Con chó nặng bằng 2 con mèo, con lợn nặng bằng 2 con chó. Con lợn nặng bằng mấy con mèo?',
        figure: { type: 'balance', left: ['🐷'], right: ['🐶', '🐶'], tilt: 'equal' },
        steps: ['Mỗi con chó nặng bằng 2 con mèo.', '2 con chó nặng bằng 2 + 2 = 4 con mèo.'],
        answer: 'Con lợn nặng bằng 4 con mèo.',
      },
      {
        title: 'Bài toán',
        problem: 'Buổi sáng cửa hàng bán được 24 l sữa, buổi chiều bán được 15 l sữa. Hỏi cả ngày cửa hàng bán được bao nhiêu lít sữa?',
        steps: ['Tìm cả hai buổi → phép cộng.', '24 + 15 = 39.'],
        figure: { type: 'solution', lines: ['Cả ngày cửa hàng bán được số lít sữa là:', '24 + 15 = 39 (l)'], answer: 'Đáp số: 39 l sữa.' },
        answer: 'Cả ngày bán được 39 l sữa.',
      },
      {
        title: 'Chọn túi gạo',
        problem: 'Có các túi gạo 2 kg, 4 kg, 5 kg, 9 kg. Muốn lấy hai túi được 9 kg gạo thì lấy túi nào?',
        steps: ['Thử: 2 kg + 4 kg = 6 kg (chưa đủ).', '4 kg + 5 kg = 9 kg (đúng).'],
        answer: 'Lấy túi 4 kg và túi 5 kg.',
      },
    ],
    practice: [
      { id: 'b18-p1', type: 'fill', prompt: 'Tính.', tokens: ['50 kg', '−', '30 kg', '=', BLANK, 'kg'], answer: '20' },
      { id: 'b18-p2', type: 'fill', prompt: 'Tính.', tokens: ['8 l', '+', '7 l', '=', BLANK, 'l'], answer: '15' },
      { id: 'b18-p3', type: 'fill', prompt: 'Tính.', tokens: ['14 kg', '−', '6 kg', '=', BLANK, 'kg'], answer: '8' },
      {
        id: 'b18-p4', assumed: true, type: 'mcq',
        prompt: 'Quả dưa hấu nặng bằng 2 quả dưa lê, mỗi quả dưa lê nặng bằng 2 quả cam. Quả dưa hấu nặng bằng mấy quả cam?',
        figure: { type: 'balance', left: ['🍉'], right: ['🍈', '🍈'], tilt: 'equal' },
        options: ['2', '3', '4'], answer: '4', explain: '2 quả dưa lê nặng bằng 2 + 2 = 4 quả cam.',
      },
      {
        id: 'b18-p5', type: 'mcq', prompt: 'Có các túi gạo 3 kg, 4 kg, 6 kg, 8 kg. Lấy hai túi nào để được 10 kg?',
        options: ['Túi 3 kg và túi 6 kg', 'Túi 4 kg và túi 6 kg', 'Túi 3 kg và túi 8 kg'], answer: 'Túi 4 kg và túi 6 kg',
        explain: '4 kg + 6 kg = 10 kg. (3 kg + 6 kg = 9 kg; 3 kg + 8 kg = 11 kg.)',
      },
      { id: 'b18-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['36 l − 12 l', BLANK, '20 l'], options: ['>', '<', '='], answer: '>', explain: '36 l − 12 l = 24 l, mà 24 l > 20 l.' },
      {
        id: 'b18-p7', type: 'match', prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items: [
          { left: '6 kg + 7 kg', right: '13 kg' }, { left: '20 l + 30 l', right: '50 l' },
          { left: '15 kg − 9 kg', right: '6 kg' }, { left: '18 l − 9 l', right: '9 l' },
        ],
        rightOptions: ['9 l', '13 kg', '6 kg', '50 l'],
      },
      // Đợt 4 chuẩn hóa – SGK Toán 2 tập 1 trang 71, luyện tập bài 3 (cửa hàng xăng dầu)
      {
        id: 'b18-p8', type: 'word',
        prompt: 'Tại cửa hàng xăng dầu, một người đi ô tô vào mua 25 l xăng, một người đi xe máy vào mua 3 l xăng. Hỏi cả hai người mua bao nhiêu lít xăng?',
        answer: '28', unit: 'l',
        explain: 'Cả hai người mua số lít xăng là: 25 + 3 = 28 (l). (SGK trang 71, bài 3)',
      },
    ],
    application: [
      {
        id: 'b18-a1', type: 'word',
        prompt: 'Bao thứ nhất có 25 kg đường, bao thứ hai có 32 kg đường. Hỏi cả hai bao có bao nhiêu ki-lô-gam đường?',
        answer: '57', unit: 'kg',
        explain: 'Cả hai bao có số ki-lô-gam đường là: 25 + 32 = 57 (kg).',
      },
      {
        id: 'b18-a2', type: 'word',
        prompt: 'Bể có 60 l nước, đã dùng 20 l để tưới cây. Hỏi bể còn lại bao nhiêu lít nước?',
        answer: '40', unit: 'l',
        explain: 'Bể còn lại số lít nước là: 60 − 20 = 40 (l).',
      },
    ],
    textbook: {
      pages: [70, 71],
      focus: [
        { page: 70, label: 'Tính với kg, l; cầu thăng bằng thỏ – gà – chó' },
        { page: 71, label: 'Bài toán mua xăng; chọn túi gạo' },
      ],
    },
  },
};
