/**
 * CHỦ ĐỀ 11 – ĐỘ DÀI VÀ ĐƠN VỊ ĐO ĐỘ DÀI. TIỀN VIỆT NAM (Bài 55 – Bài 58)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 65 – 78
 * (= trang PDF 66 – 79). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK phát biểu trực tiếp (ghi dạng chuỗi trong "Ghi nhớ"):
 *   – Đề-xi-mét là một đơn vị đo độ dài, viết tắt là dm. 1 dm = 10 cm; 10 cm = 1 dm.            (tr.65)
 *   – Mét là một đơn vị đo độ dài, viết tắt là m. 1 m = 10 dm; 1 m = 100 cm; 10 dm = 1 m; 100 cm = 1 m. (tr.65)
 *   – Ki-lô-mét là một đơn vị đo độ dài, viết tắt là km. 1 km = 1 000 m; 1 000 m = 1 km.        (tr.69)
 *   – Các tờ tiền 100 đồng, 200 đồng, 500 đồng, 1 000 đồng; "Ngoài ra còn một số tờ tiền loại khác nữa". (tr.71)
 *   – Làm thước dây: cứ 1 m vạch một vạch đỏ, cứ 1 dm vạch một vạch xanh.                       (tr.73)
 * Hình tờ tiền là hình vẽ đơn giản (số tiền + chữ "đồng"), KHÔNG sao chép mẫu tờ tiền thật.
 * Không dùng: tr.75 bài 2b (độ dài đoạn BC đếm theo cọc trên tranh phối cảnh chưa chắc chắn),
 * tr.77 bài 3 (chim hải âu – khoảng cách theo đường chéo trên lưới, vượt yêu cầu lớp 2) – cần giáo viên hướng dẫn trên lớp.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const SIGNS = ['>', '<', '='];
const NOTE_IMG = 'Hình vẽ minh hoạ đơn giản, không phải mẫu tờ tiền thật.';

export const TOPIC_11_LESSONS = {
  /* ================================================================ */
  'bai-55': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 65, 66, 67, 68, 69, 70.',
    objectives: [
      'Nhận biết các đơn vị đo độ dài đề-xi-mét (dm), mét (m), ki-lô-mét (km).',
      'Biết 1 dm = 10 cm; 1 m = 10 dm; 1 m = 100 cm; 1 km = 1 000 m.',
      'Đổi đơn vị đo độ dài trong các trường hợp đơn giản.',
      'Cộng, trừ, so sánh các số đo độ dài; chọn số đo phù hợp với đồ vật quen thuộc.',
    ],
    warmUp: {
      text: 'Em đã biết đơn vị đo độ dài xăng-ti-mét (cm). Hãy đọc độ dài đoạn thẳng AB trên thước.',
      question: {
        id: 'b55-w1', type: 'fill', prompt: 'Đoạn thẳng AB dài bao nhiêu xăng-ti-mét?',
        figure: { type: 'ruler', max: 10, from: 0, to: 10, name: 'AB' },
        tokens: ['Đoạn thẳng AB dài', BLANK, 'cm'], answer: '10',
      },
    },
    discovery: [
      {
        title: 'Đề-xi-mét',
        text: ['Đề-xi-mét là một đơn vị đo độ dài. Đề-xi-mét viết tắt là dm.', '1 dm = 10 cm; 10 cm = 1 dm. Đoạn thẳng AB dài 10 cm, tức là dài 1 dm.'],
        figure: { type: 'ruler', max: 10, from: 0, to: 10, name: 'AB', caption: 'Đoạn thẳng AB dài 10 cm, tức là 1 dm' },
        sgkPage: 65,
      },
      {
        title: 'Mét',
        text: ['Mét là một đơn vị đo độ dài. Mét viết tắt là m.', '1 m = 10 dm; 1 m = 100 cm. Ngược lại: 10 dm = 1 m; 100 cm = 1 m.'],
        figure: { type: 'numberLine', from: 0, to: 10, unit: 'dm', highlight: { 10: 'main' }, caption: 'Thước mét chia thành 10 phần, mỗi phần dài 1 dm' },
        sgkPage: 65,
      },
      {
        title: 'Đổi đơn vị theo mẫu',
        text: ['Mẫu (SGK): 2 dm = 20 cm; 3 m = 30 dm; 2 m = 200 cm.', 'Đổi ngược lại: 20 cm = 2 dm; 30 dm = 3 m.'],
        figure: { type: 'table', head: ['Số đo', 'Đổi ra'], rows: [['2 dm', '20 cm'], ['3 m', '30 dm'], ['2 m', '200 cm'], ['20 cm', '2 dm'], ['30 dm', '3 m']] },
        sgkPage: 66,
      },
      {
        title: 'Cộng, trừ số đo độ dài',
        text: ['Mẫu (SGK): 2 dm + 3 dm = 5 dm.', 'Cộng, trừ các số rồi viết tên đơn vị vào kết quả: 26 dm + 45 dm = 71 dm; 51 m − 16 m = 35 m.'],
        figure: { type: 'column', a: 26, op: '+', b: 45, result: 71 },
        sgkPage: 67,
      },
      {
        title: 'Ki-lô-mét',
        text: ['Ki-lô-mét là một đơn vị đo độ dài. Ki-lô-mét viết tắt là km.', '1 km = 1 000 m; 1 000 m = 1 km. Từ một cột cây số đến cột cây số tiếp theo dài 1 km.'],
        figure: { type: 'numberLine', from: 0, to: 5, unit: 'km', caption: 'Mỗi vạch là một cột cây số; hai cột liền nhau cách nhau 1 km' },
        sgkPage: 69,
      },
    ],
    theory: [
      'Đề-xi-mét là một đơn vị đo độ dài, viết tắt là dm. 1 dm = 10 cm; 10 cm = 1 dm (SGK trang 65).',
      'Mét là một đơn vị đo độ dài, viết tắt là m. 1 m = 10 dm; 1 m = 100 cm; 10 dm = 1 m; 100 cm = 1 m (SGK trang 65).',
      'Ki-lô-mét là một đơn vị đo độ dài, viết tắt là km. 1 km = 1 000 m; 1 000 m = 1 km (SGK trang 69).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 67, 69', text: 'Cộng, trừ hai số đo cùng đơn vị: cộng, trừ các số rồi viết đơn vị đó vào kết quả, ví dụ 8 km + 9 km = 17 km.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 66', text: 'Muốn so sánh hai số đo khác đơn vị, ta đổi về cùng một đơn vị rồi so sánh, ví dụ 1 m = 100 cm nên 1 m > 90 cm.' },
    ],
    examples: [
      {
        title: 'Đổi đề-xi-mét ra xăng-ti-mét',
        problem: 'Số? 4 dm = ? cm',
        steps: ['1 dm = 10 cm.', '4 dm là 4 lần 10 cm: 10 + 10 + 10 + 10 = 40.', 'Vậy 4 dm = 40 cm.'],
        answer: '4 dm = 40 cm.',
      },
      {
        title: 'Đến cầu trượt rồi ra bập bênh',
        problem: 'Theo tranh SGK trang 67: từ chỗ Rô-bốt đứng đến cầu trượt dài 30 m, từ cầu trượt ra bập bênh dài 15 m. Để đi đến cầu trượt rồi ra bập bênh, Rô-bốt cần đi bao nhiêu mét?',
        steps: ['Rô-bốt đi hai đoạn đường: 30 m và 15 m, ta cộng độ dài hai đoạn.', '30 m + 15 m = 45 m.'],
        answer: 'Rô-bốt cần đi 45 m.',
      },
      {
        title: 'Địa phương nào xa Hà Nội nhất?',
        problem: 'Theo bảng (SGK trang 70), địa phương nào xa Hà Nội nhất, địa phương nào gần Hà Nội nhất?',
        figure: {
          type: 'table', head: ['Đoạn đường bộ', 'Chiều dài'],
          rows: [
            ['Hà Nội – phường Hà Nam (Ninh Bình)', '54 km'], ['Hà Nội – phường Thái Bình (Hưng Yên)', '106 km'],
            ['Hà Nội – phường Thục Phán (Cao Bằng)', '240 km'], ['Hà Nội – phường Tam Thanh (Lạng Sơn)', '155 km'],
          ],
        },
        steps: ['So sánh các số đo: 54 km < 106 km < 155 km < 240 km.', 'Xa nhất: phường Thục Phán (Cao Bằng), 240 km.', 'Gần nhất: phường Hà Nam (Ninh Bình), 54 km.'],
        answer: 'Xa Hà Nội nhất là phường Thục Phán (Cao Bằng); gần nhất là phường Hà Nam (Ninh Bình).',
      },
      {
        title: 'So sánh 1 m và 90 cm',
        problem: 'Chọn dấu >, <, = thích hợp: 1 m ? 90 cm',
        steps: ['Đổi về cùng đơn vị: 1 m = 100 cm.', 'So sánh 100 cm và 90 cm: 100 cm > 90 cm.', 'Vậy 1 m > 90 cm.'],
        answer: '1 m > 90 cm.',
      },
    ],
    practice: [
      { id: 'b55-p1', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '3 dm', to: 'cm' }, tokens: ['3 dm', '=', BLANK, 'cm'], answer: '30' },
      { id: 'b55-p2', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '5 m', to: 'dm' }, tokens: ['5 m', '=', BLANK, 'dm'], answer: '50' },
      { id: 'b55-p3', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '400 cm', to: 'm' }, tokens: ['400 cm', '=', BLANK, 'm'], answer: '4' },
      { id: 'b55-p4', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '2 km', to: 'm' }, tokens: ['2 km', '=', BLANK, 'm'], answer: '2000', hint: '1 km = 1 000 m.' },
      { id: 'b55-p5', type: 'operator', prompt: 'Chọn dấu thích hợp (đổi về cùng đơn vị rồi so sánh).', tokens: ['1 m', BLANK, '90 cm'], options: SIGNS, answer: '>' },
      {
        id: 'b55-p6', type: 'match', prompt: 'Nối hai số đo bằng nhau.',
        items: [{ left: '1 dm', right: '10 cm' }, { left: '1 m', right: '100 cm' }, { left: '1 km', right: '1 000 m' }, { left: '10 dm', right: '1 m' }],
        rightOptions: ['1 000 m', '1 m', '10 cm', '100 cm'],
      },
      {
        id: 'b55-p7', type: 'mcq', prompt: 'Chọn số đo phù hợp: Chiếc bàn học dài khoảng …',
        check: { kind: 'plausibleLength', object: 'bàn học' }, options: ['10 cm', '10 dm', '10 m'], answer: '10 dm',
        explain: '10 cm chỉ bằng chiếc bút chì; 10 m bằng chiều dài phòng học. Bàn học dài khoảng 10 dm (SGK trang 66).',
      },
      { id: 'b55-p8', type: 'fill', prompt: 'Tính.', tokens: ['26 dm + 45 dm', '=', BLANK, 'dm'], answer: '71' },
    ],
    application: [
      {
        id: 'b55-a1', type: 'word', prompt: 'Cóc kiện Trời (SGK trang 70): Cóc đi 28 km thì gặp cua. Cóc và cua đi thêm 36 km nữa thì gặp hổ và gấu. Hỏi cóc đi bao nhiêu ki-lô-mét thì gặp hổ và gấu?',
        answer: '64', unit: 'km', explain: 'Cóc đi số ki-lô-mét là: 28 + 36 = 64 (km).',
      },
      {
        id: 'b55-a2', type: 'word', prompt: 'Cóc kiện Trời (SGK trang 70): Từ chỗ gặp cua, cóc đi 36 km thì gặp hổ và gấu, rồi đi thêm 46 km nữa thì gặp ong mật và cáo. Hỏi tính từ chỗ gặp cua, cóc đi bao nhiêu ki-lô-mét thì gặp ong mật và cáo?',
        answer: '82', unit: 'km', explain: 'Tính từ chỗ gặp cua, cóc đi: 36 + 46 = 82 (km).',
      },
    ],
    textbook: {
      pages: [65, 66, 67, 68, 69, 70],
      focus: [
        { page: 65, label: 'Khám phá: đề-xi-mét, mét' },
        { page: 66, label: 'Đổi đơn vị theo mẫu; chọn số đo phù hợp (bàn học, bút chì, phòng học)' },
        { page: 67, label: 'Cộng, trừ số đo độ dài; đường đến cầu trượt, bập bênh; bài toán đá cầu' },
        { page: 68, label: 'Trò chơi' },
        { page: 69, label: 'Khám phá: ki-lô-mét; cột cây số' },
        { page: 70, label: 'Bảng đường bộ từ Hà Nội; Cóc kiện Trời' },
      ],
    },
  },

  /* ================================================================ */
  'bai-56': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 71, 72.',
    objectives: [
      'Nhận biết các tờ tiền Việt Nam 100 đồng, 200 đồng, 500 đồng, 1 000 đồng.',
      'Đọc đúng số tiền ghi trên tờ tiền.',
      'Đếm số tờ tiền mỗi loại; tính tổng số tiền đơn giản.',
      'Chọn tờ tiền phù hợp khi mua hàng.',
    ],
    warmUp: {
      text: 'Trên mỗi tờ tiền đều ghi số tiền. Ôn lại cách đọc số tròn trăm nhé!',
      question: { id: 'b56-w1', type: 'mcq', prompt: 'Số 500 đọc là:', check: { kind: 'readNumber', n: 500 }, options: ['năm trăm', 'năm mươi', 'năm nghìn'], answer: 'năm trăm' },
    },
    discovery: [
      {
        title: 'Tờ 100 đồng và tờ 200 đồng',
        text: ['Tờ tiền 100 đồng đọc là một trăm đồng.', 'Tờ tiền 200 đồng đọc là hai trăm đồng.'],
        figure: { type: 'money', notes: [100, 200], caption: NOTE_IMG },
        sgkPage: 71,
      },
      {
        title: 'Tờ 500 đồng và tờ 1 000 đồng',
        text: ['Tờ tiền 500 đồng đọc là năm trăm đồng.', 'Tờ tiền 1 000 đồng đọc là một nghìn đồng.'],
        figure: { type: 'money', notes: [500, 1000], caption: NOTE_IMG },
        sgkPage: 71,
      },
      {
        title: 'Trên tờ tiền có gì?',
        text: ['Mỗi tờ tiền có ghi số tiền bằng số (ví dụ 500) và bằng chữ (NĂM TRĂM ĐỒNG).', 'Các loại tờ tiền có màu sắc, hình vẽ khác nhau. Ngoài ra còn một số tờ tiền loại khác nữa.'],
        figure: { type: 'money', notes: [100, 200, 500, 1000], caption: NOTE_IMG },
        sgkPage: 71,
      },
      {
        title: 'Đếm số tờ tiền mỗi loại',
        text: ['Tranh SGK trang 72: Rô-bốt có nhiều tờ tiền các loại.', 'Xếp các tờ cùng loại thành từng nhóm rồi đếm từng nhóm, ghi vào bảng.'],
        figure: { type: 'table', head: ['Loại', 'Số tờ'], rows: [['Một trăm đồng', '4'], ['Hai trăm đồng', '3'], ['Năm trăm đồng', '5'], ['Một nghìn đồng', '2']] },
        sgkPage: 72,
      },
      {
        title: 'Chọn tờ tiền để trả',
        text: ['Bạn Mai mua kẹo hết 1 000 đồng (SGK trang 72).', 'Trong ba tờ tiền A, B, C, tờ C là tờ 1 000 đồng: Mai chọn tờ C để trả người bán hàng.'],
        figure: { type: 'money', notes: [100, 500, 1000], labels: ['A', 'B', 'C'] },
        sgkPage: 72,
      },
    ],
    theory: [
      'SGK trang 71 giới thiệu các tờ tiền Việt Nam: 100 đồng, 200 đồng, 500 đồng, 1 000 đồng.',
      'Ngoài ra còn một số tờ tiền loại khác nữa (SGK trang 71).',
      { title: 'Nhận xét rút ra từ tranh SGK trang 71', text: 'Mỗi tờ tiền ghi số tiền bằng số và bằng chữ, kèm chữ "đồng": tờ 1 000 đồng ghi MỘT NGHÌN ĐỒNG.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 72', text: 'Mua món hàng giá 1 000 đồng có thể trả bằng một tờ 1 000 đồng. Hai tờ 500 đồng cũng được 1 000 đồng: 500 đồng + 500 đồng = 1 000 đồng.' },
    ],
    examples: [
      {
        title: 'Đọc số tiền',
        problem: 'Đọc số tiền ghi trên tờ tiền dưới đây.',
        figure: { type: 'money', notes: [200] },
        steps: ['Tờ tiền ghi số 200.', '200 đọc là hai trăm.', 'Vậy tờ tiền 200 đồng đọc là hai trăm đồng.'],
        answer: 'Hai trăm đồng.',
      },
      {
        title: 'Hai tờ 500 đồng',
        problem: 'Hai tờ 500 đồng được bao nhiêu tiền?',
        figure: { type: 'money', notes: [500, 500], total: 1000 },
        steps: ['Mỗi tờ 500 đồng là 5 trăm đồng; hai tờ là 10 trăm đồng.', '500 đồng + 500 đồng = 1 000 đồng.'],
        answer: 'Hai tờ 500 đồng được 1 000 đồng, bằng một tờ 1 000 đồng.',
      },
      {
        title: 'Tính tổng số tiền',
        assumed: true,
        problem: 'Nam có 1 tờ 500 đồng, 1 tờ 200 đồng và 1 tờ 100 đồng. Hỏi Nam có tất cả bao nhiêu tiền?',
        figure: { type: 'money', notes: [500, 200, 100], total: 800 },
        steps: ['Cộng lần lượt: 500 + 200 = 700.', '700 + 100 = 800.'],
        answer: 'Nam có tất cả 800 đồng.',
      },
      {
        title: 'Có đủ tiền không?',
        assumed: true,
        problem: 'Lan có 2 tờ 200 đồng. Lan muốn mua một chiếc kẹo giá 500 đồng. Lan có đủ tiền không?',
        figure: { type: 'money', notes: [200, 200], total: 400 },
        steps: ['Lan có: 200 đồng + 200 đồng = 400 đồng.', 'So sánh: 400 đồng < 500 đồng.', 'Lan còn thiếu: 500 − 400 = 100 (đồng).'],
        answer: 'Lan không đủ tiền mua chiếc kẹo (còn thiếu 100 đồng).',
      },
    ],
    practice: [
      {
        id: 'b56-p1', type: 'mcq', prompt: 'Tờ tiền nào là tờ 500 đồng?',
        figure: { type: 'money', notes: [200, 500, 1000], labels: ['A', 'B', 'C'] },
        check: { kind: 'noteLabel', value: 500 }, options: ['A', 'B', 'C'], answer: 'B',
      },
      { id: 'b56-p2', type: 'mcq', prompt: 'Tờ tiền 1 000 đồng đọc là:', check: { kind: 'readMoney', value: 1000 }, options: ['một nghìn đồng', 'một trăm đồng', 'mười nghìn đồng'], answer: 'một nghìn đồng' },
      {
        id: 'b56-p3', type: 'fill', prompt: 'Trong hình có mấy tờ 100 đồng?',
        figure: { type: 'money', notes: [100, 500, 100, 200, 100] },
        check: { kind: 'moneyCount', note: 100 }, tokens: ['Có', BLANK, 'tờ 100 đồng'], answer: '3',
      },
      {
        id: 'b56-p4', type: 'fill', prompt: 'Ba tờ tiền dưới đây được tất cả bao nhiêu tiền?',
        figure: { type: 'money', notes: [200, 200, 200] },
        check: { kind: 'moneyTotal' }, tokens: ['Tất cả', BLANK, 'đồng'], answer: '600', explain: '200 + 200 + 200 = 600 (đồng).',
      },
      {
        id: 'b56-p5', type: 'match', prompt: 'Nối số tiền với cách đọc.', check: { kind: 'readMoneyMatch' },
        items: [
          { left: '100 đồng', right: 'một trăm đồng' }, { left: '200 đồng', right: 'hai trăm đồng' },
          { left: '500 đồng', right: 'năm trăm đồng' }, { left: '1 000 đồng', right: 'một nghìn đồng' },
        ],
        rightOptions: ['năm trăm đồng', 'một nghìn đồng', 'một trăm đồng', 'hai trăm đồng'],
      },
      {
        id: 'b56-p6', type: 'mcq', assumed: true, prompt: 'Bình có các tờ tiền như hình. Bình muốn mua một gói bánh giá 1 000 đồng. Bình có đủ tiền không?',
        figure: { type: 'money', notes: [500, 200, 200] },
        check: { kind: 'enoughMoney', have: [500, 200, 200], price: 1000 }, options: ['Đủ', 'Không đủ'], answer: 'Không đủ',
        explain: 'Bình có: 500 + 200 + 200 = 900 (đồng). 900 đồng < 1 000 đồng nên Bình không đủ tiền.',
      },
      {
        id: 'b56-p7', type: 'mcq', assumed: true, prompt: 'Hà mua một chiếc bút chì hết 500 đồng. Hà chọn một tờ tiền nào để trả vừa đủ?',
        figure: { type: 'money', notes: [200, 1000, 500], labels: ['A', 'B', 'C'] },
        check: { kind: 'noteLabel', value: 500 }, options: ['A', 'B', 'C'], answer: 'C',
      },
      { id: 'b56-p8', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['500 đồng + 500 đồng', BLANK, '1 000 đồng'], options: SIGNS, answer: '=' },
    ],
    application: [
      {
        id: 'b56-a1', type: 'word', assumed: true, prompt: 'Mai có 1 tờ 500 đồng và 2 tờ 200 đồng. Hỏi Mai có tất cả bao nhiêu tiền?',
        figure: { type: 'money', notes: [500, 200, 200] }, check: { kind: 'moneyTotal' },
        answer: '900', unit: 'đồng', explain: 'Mai có tất cả: 500 + 200 + 200 = 900 (đồng).',
      },
      {
        id: 'b56-a2', type: 'word', assumed: true, prompt: 'Nam có 1 000 đồng. Nam mua một chiếc kẹo hết 500 đồng. Hỏi Nam còn lại bao nhiêu tiền?',
        answer: '500', unit: 'đồng', explain: 'Nam còn lại: 1 000 − 500 = 500 (đồng).',
      },
    ],
    textbook: {
      pages: [71, 72],
      focus: [
        { page: 71, label: 'Khám phá: các tờ tiền 100, 200, 500, 1 000 đồng' },
        { page: 72, label: 'Đếm số tờ mỗi loại; Mai mua kẹo hết 1 000 đồng' },
      ],
    },
  },

  /* ================================================================ */
  'bai-57': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 73, 74.',
    objectives: [
      'Làm thước dây có vạch chia mét và đề-xi-mét.',
      'Ước lượng độ dài đồ vật rồi đo lại bằng thước.',
      'Đo độ dài bằng thước kẻ dài 2 dm và tính độ dài theo số lần đo.',
      'Ước lượng, so sánh quãng đường tính bằng ki-lô-mét.',
    ],
    warmUp: {
      text: 'Trước khi làm thước dây, nhớ lại: 1 m bằng bao nhiêu đề-xi-mét?',
      question: { id: 'b57-w1', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '1 m', to: 'dm' }, tokens: ['1 m', '=', BLANK, 'dm'], answer: '10' },
    },
    discovery: [
      {
        title: 'Làm thước dây',
        text: ['Chuẩn bị một dải dây dài hơn 3 m. Dùng thước 1 m: từ đầu dây, cứ 1 m vạch một vạch đỏ.', 'Dùng thước kẻ có vạch chia đề-xi-mét: từ đầu dây, cứ 1 dm vạch một vạch xanh (trừ chỗ đã có vạch đỏ).'],
        figure: { type: 'numberLine', from: 0, to: 10, unit: 'dm', highlight: { 10: 'main' }, caption: 'Từ 0 dm đến 10 dm là 1 m: vạch đỏ ở 10 dm, các vạch xanh cách nhau 1 dm' },
        sgkPage: 73,
      },
      {
        title: 'Ước lượng rồi đo lại',
        text: ['Ước lượng độ dài bảng lớp, chiều rộng cửa lớp, chiều cao bàn học.', 'Dùng thước dây đo lại rồi ghi kết quả vào phiếu thực hành.'],
        figure: {
          type: 'table', head: ['Yêu cầu', 'Ước lượng', 'Đo bằng thước'],
          rows: [['Đo độ dài bảng lớp', 'Khoảng ? dm', '? dm'], ['Đo chiều rộng cửa lớp', 'Khoảng ? dm', '? dm'], ['Đo chiều cao bàn học', 'Khoảng ? dm', '? dm']],
        },
        sgkPage: 73,
      },
      {
        title: 'Ước lượng ngoài sân trường',
        text: ['Quan sát rồi ước lượng: cổng trường rộng khoảng mấy mét, toà nhà em học cao khoảng mấy mét.', 'Đo rồi ghi lại: cổng trường rộng mấy mét, hai cây ở sân trường cách nhau mấy mét.'],
        figure: { type: 'numberLine', from: 0, to: 5, unit: 'm', caption: 'Thước dây: mỗi vạch đỏ cách nhau 1 m' },
        sgkPage: 73,
      },
      {
        title: 'Đo bằng thước kẻ dài 2 dm',
        text: ['Đo được 5 lần độ dài thước kẻ: cửa sổ rộng 10 dm (2 dm × 5 = 10 dm).', 'Đo được hơn 6 lần: tủ sách rộng hơn 12 dm. Đo được gần 4 lần: bàn dài gần 8 dm.'],
        figure: { type: 'numberLine', from: 0, to: 10, step: 2, unit: 'dm', caption: 'Mỗi lần đặt thước kẻ được thêm 2 dm' },
        sgkPage: 74,
      },
      {
        title: 'Quãng đường từ nhà đến trường',
        text: ['Mẫu (SGK): Quãng đường từ nhà Mai đến trường dài khoảng 2 km.', 'Tìm hiểu quãng đường từ nhà em đến trường, rồi so sánh: nhà bạn nào xa trường nhất, nhà bạn nào gần trường nhất.'],
        figure: { type: 'numberLine', from: 0, to: 4, unit: 'km', highlight: { 2: 'main' }, caption: 'Nhà Mai cách trường khoảng 2 km' },
        sgkPage: 74,
      },
    ],
    theory: [
      'Làm thước dây: từ đầu dây, cứ 1 m vạch một vạch đỏ; cứ 1 dm vạch một vạch xanh (SGK trang 73).',
      'Thực hành: ước lượng độ dài đồ vật rồi dùng thước đo lại, ghi kết quả vào phiếu thực hành (SGK trang 73, 74).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 74', text: 'Đo bằng thước kẻ dài 2 dm được mấy lần thì độ dài bằng 2 dm nhân với số lần đo: 5 lần là 2 dm × 5 = 10 dm.' },
      { title: 'Nhận xét', text: 'Kết quả ước lượng có thể khác kết quả đo bằng thước. Đo bằng thước cho kết quả chính xác hơn.' },
    ],
    examples: [
      {
        title: 'Cửa sổ rộng bao nhiêu?',
        problem: 'Bạn nhỏ đo cửa sổ được 5 lần độ dài thước kẻ dài 2 dm (SGK trang 74). Cửa sổ rộng bao nhiêu đề-xi-mét?',
        steps: ['Mỗi lần đo được 2 dm.', '5 lần: 2 dm × 5 = 10 dm.'],
        answer: 'Cửa sổ rộng 10 dm.',
      },
      {
        title: 'Tủ sách rộng hơn bao nhiêu?',
        problem: 'Bạn nhỏ đo tủ sách được hơn 6 lần độ dài thước kẻ dài 2 dm (SGK trang 74). Tủ sách rộng hơn bao nhiêu đề-xi-mét?',
        steps: ['6 lần độ dài thước kẻ: 2 dm × 6 = 12 dm.', 'Đo được hơn 6 lần nên tủ sách rộng hơn 12 dm.'],
        answer: 'Tủ sách rộng hơn 12 dm.',
      },
      {
        title: 'Bàn dài gần bao nhiêu?',
        problem: 'Bạn nhỏ đo bàn được gần 4 lần độ dài thước kẻ dài 2 dm (SGK trang 74). Bàn dài gần bao nhiêu đề-xi-mét?',
        steps: ['4 lần độ dài thước kẻ: 2 dm × 4 = 8 dm.', 'Đo được gần 4 lần nên bàn dài gần 8 dm.'],
        answer: 'Bàn dài gần 8 dm.',
      },
      {
        title: 'Ước lượng và đo',
        assumed: true,
        problem: 'Lan ước lượng bảng lớp dài khoảng 20 dm. Đo bằng thước dây được 25 dm. Kết quả đo dài hơn kết quả ước lượng bao nhiêu đề-xi-mét?',
        steps: ['Lấy kết quả đo trừ kết quả ước lượng.', '25 dm − 20 dm = 5 dm.'],
        answer: 'Kết quả đo dài hơn 5 dm.',
      },
    ],
    practice: [
      {
        id: 'b57-p1', type: 'fill', assumed: true, prompt: 'Thước kẻ dài 2 dm. Đo chiều dài một tấm bảng nhỏ được đúng 3 lần độ dài thước kẻ. Tấm bảng dài bao nhiêu đề-xi-mét?',
        check: { kind: 'rulerTimes', ruler: '2 dm', times: 3 }, tokens: ['Tấm bảng dài', BLANK, 'dm'], answer: '6', explain: '2 dm × 3 = 6 dm.',
      },
      {
        id: 'b57-p2', type: 'fill', assumed: true, prompt: 'Thước kẻ dài 2 dm. Đo chiều dài chiếc giường được đúng 9 lần độ dài thước kẻ. Chiếc giường dài bao nhiêu đề-xi-mét?',
        check: { kind: 'rulerTimes', ruler: '2 dm', times: 9 }, tokens: ['Chiếc giường dài', BLANK, 'dm'], answer: '18', explain: '2 dm × 9 = 18 dm.',
      },
      {
        id: 'b57-p3', type: 'mcq', prompt: 'Chọn số đo phù hợp: Bảng lớp dài khoảng …',
        check: { kind: 'plausibleLength', object: 'bảng lớp' }, options: ['20 cm', '20 dm', '20 m'], answer: '20 dm',
      },
      {
        id: 'b57-p4', type: 'mcq', prompt: 'Chọn số đo phù hợp: Cửa ra vào của lớp cao khoảng …',
        check: { kind: 'plausibleLength', object: 'cửa ra vào' }, options: ['2 dm', '2 m', '2 km'], answer: '2 m',
      },
      {
        id: 'b57-p5', type: 'mcq', prompt: 'Chọn số đo phù hợp: Sân trường dài khoảng …',
        check: { kind: 'plausibleLength', object: 'sân trường' }, options: ['50 cm', '50 m', '50 km'], answer: '50 m',
      },
      {
        id: 'b57-p6', type: 'mcq', assumed: true, prompt: 'Quãng đường từ nhà đến trường: nhà An khoảng 2 km, nhà Bình khoảng 3 km, nhà Chi khoảng 1 km. Nhà bạn nào xa trường nhất?',
        check: { kind: 'maxOf', values: { An: '2 km', Bình: '3 km', Chi: '1 km' } }, options: ['An', 'Bình', 'Chi'], answer: 'Bình',
      },
      {
        id: 'b57-p7', type: 'mcq', assumed: true, prompt: 'Ba sợi dây: dây đỏ dài 8 m, dây xanh dài 75 dm, dây vàng dài 790 cm. Sợi dây nào dài nhất?',
        check: { kind: 'maxOf', values: { 'Dây đỏ': '8 m', 'Dây xanh': '75 dm', 'Dây vàng': '790 cm' } }, options: ['Dây đỏ', 'Dây xanh', 'Dây vàng'], answer: 'Dây đỏ',
        explain: 'Đổi ra xăng-ti-mét: 8 m = 800 cm; 75 dm = 750 cm. So sánh: 800 cm > 790 cm > 750 cm.',
      },
      { id: 'b57-p8', type: 'order', prompt: 'Sắp xếp các số đo theo thứ tự từ bé đến lớn.', numbers: ['1 m', '15 dm', '90 cm', '2 m'], direction: 'asc', answer: ['90 cm', '1 m', '15 dm', '2 m'] },
    ],
    application: [
      {
        id: 'b57-a1', type: 'word', assumed: true, prompt: 'Thước kẻ của Nam dài 2 dm. Nam đo chiều dài bàn học được đúng 6 lần độ dài thước kẻ. Hỏi bàn học dài bao nhiêu đề-xi-mét?',
        check: { kind: 'rulerTimes', ruler: '2 dm', times: 6 }, answer: '12', unit: 'dm', explain: 'Bàn học dài là: 2 × 6 = 12 (dm).',
      },
      {
        id: 'b57-a2', type: 'word', assumed: true, prompt: 'Quãng đường từ nhà Mai đến trường dài khoảng 2 km. Quãng đường từ nhà Hùng đến trường dài khoảng 5 km. Hỏi nhà Hùng xa trường hơn nhà Mai khoảng bao nhiêu ki-lô-mét?',
        answer: '3', unit: 'km', explain: 'Nhà Hùng xa trường hơn nhà Mai khoảng: 5 − 2 = 3 (km).',
      },
    ],
    textbook: {
      pages: [73, 74],
      focus: [
        { page: 73, label: 'Làm thước dây; ước lượng và đo trong lớp, ngoài sân trường' },
        { page: 74, label: 'Đo bằng thước kẻ dài 2 dm; quãng đường từ nhà đến trường' },
      ],
    },
  },

  /* ================================================================ */
  'bai-58': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 75, 76, 77, 78.',
    objectives: [
      'Củng cố đổi đơn vị đo độ dài: cm, dm, m, km.',
      'Đọc số đo trên thước có vạch chia đề-xi-mét.',
      'Tính độ dài đường gấp khúc, hàng rào; giải bài toán về độ dài.',
      'So sánh độ dài khác đơn vị để chọn cách xếp hợp lí.',
    ],
    warmUp: {
      text: 'Khởi động: nhớ lại quan hệ giữa ki-lô-mét và mét.',
      question: { id: 'b58-w1', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '1 km', to: 'm' }, tokens: ['1 km', '=', BLANK, 'm'], answer: '1000' },
    },
    discovery: [
      {
        title: 'Đổi đơn vị',
        text: ['3 dm = 30 cm; 3 m = 30 dm; 3 m = 300 cm (SGK trang 75).', '100 cm = 1 m; 10 dm = 1 m; 200 cm = 2 m; 20 dm = 2 m.'],
        figure: { type: 'table', head: ['Số đo', 'Đổi ra'], rows: [['6 dm', '60 cm'], ['6 m', '60 dm'], ['6 m', '600 cm'], ['500 cm', '5 m'], ['50 dm', '5 m']] },
        sgkPage: 75,
      },
      {
        title: 'Cây cầu gỗ',
        text: ['Người ta đóng các cọc làm thành cầu; hai cọc cạnh nhau cách nhau đúng 1 m (SGK trang 75).', 'Theo hình SGK, từ cọc A đến cọc B có 10 cọc, tức là 9 khoảng 1 m: đoạn AB dài 9 m.'],
        figure: { type: 'numberLine', from: 0, to: 9, unit: 'm', highlight: { 0: 'main', 9: 'main' }, caption: 'Mỗi vạch là một cọc: cọc A ở 0 m, cọc B ở 9 m' },
        sgkPage: 75,
      },
      {
        title: 'Đọc số đo trên thước',
        text: ['Trên thước có vạch 8 dm, 9 dm, rồi các vạch A, B, C cách đều nhau 1 dm (SGK trang 76).', 'Vạch A chỉ 10 dm, vạch B chỉ 11 dm, vạch C chỉ 12 dm.'],
        figure: { type: 'numberLine', from: 8, to: 12, unit: 'dm' },
        sgkPage: 76,
      },
      {
        title: 'Hàng rào vườn hoa',
        text: ['Vườn hoa có hàng rào ở ba phía, dài 18 m, 35 m và 18 m (SGK trang 77).', 'Hàng rào dài: 18 m + 35 m + 18 m = 71 m.'],
        figure: { type: 'geo', w: 320, h: 150, points: { A: [70, 34, 't'], B: [70, 124, 'b'], C: [250, 124, 'b'], D: [250, 34, 't'] }, segments: [['A', 'B', '18 m'], ['B', 'C', '35 m'], ['C', 'D', '18 m']] },
        sgkPage: 77,
      },
      {
        title: 'Xếp thùng hàng lên xe',
        text: ['Thùng 1 dài 54 dm, thùng 2 dài 78 dm, thùng 3 dài 36 dm; thùng xe A dài 4 m, xe B dài 8 m, xe C dài 6 m (SGK trang 78).', 'Đổi: 4 m = 40 dm; 8 m = 80 dm; 6 m = 60 dm. Thùng 2 xếp lên xe B, thùng 1 xếp lên xe C, thùng 3 xếp lên xe A.'],
        figure: { type: 'table', head: ['Thùng hàng', 'Độ dài', 'Xếp lên xe', 'Thùng xe dài'], rows: [['Thùng 1', '54 dm', 'C', '6 m'], ['Thùng 2', '78 dm', 'B', '8 m'], ['Thùng 3', '36 dm', 'A', '4 m']] },
        sgkPage: 78,
      },
    ],
    theory: [
      'Các đơn vị đo độ dài đã học: cm, dm, m, km. 1 dm = 10 cm; 1 m = 10 dm = 100 cm; 1 km = 1 000 m (SGK trang 65, 69).',
      'Độ dài cây cầu được tính bằng độ dài đường gấp khúc ABCD (SGK trang 75).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 77', text: 'Độ dài hàng rào bằng tổng độ dài các đoạn hàng rào: 18 m + 35 m + 18 m = 71 m.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 78', text: 'Muốn so sánh độ dài khác đơn vị (dm và m), ta đổi về cùng một đơn vị rồi so sánh: 6 m = 60 dm nên 54 dm < 6 m.' },
    ],
    examples: [
      {
        title: 'Đoàn tàu qua cầu',
        problem: 'Một đoàn tàu dài 99 m đang đi qua một cây cầu sắt AB dài 54 m. Khi đầu tàu vừa đến điểm A thì điểm C ở đuôi tàu còn cách điểm B bao nhiêu mét? (SGK trang 78)',
        steps: ['Theo hình SGK: đoàn tàu trải từ A đến C dài 99 m; cầu AB dài 54 m.', 'Đoạn BC dài: 99 m − 54 m = 45 m.'],
        answer: 'Điểm C còn cách điểm B 45 m.',
      },
      {
        title: 'Trạm dừng nghỉ',
        problem: 'Điểm tham quan cách nhà 50 km. Đến trạm dừng nghỉ, ô tô đã đi được 25 km. Hỏi từ trạm dừng nghỉ còn cách điểm đến bao nhiêu ki-lô-mét? (SGK trang 76)',
        steps: ['Lấy cả quãng đường trừ đi đoạn đã đi.', '50 km − 25 km = 25 km.'],
        answer: 'Từ trạm dừng nghỉ còn cách điểm đến 25 km.',
      },
      {
        title: 'Hàng rào vườn hoa',
        problem: 'Vườn hoa dưới đây đã được làm bao nhiêu mét hàng rào? (SGK trang 77)',
        figure: { type: 'geo', w: 320, h: 150, points: { A: [70, 34, 't'], B: [70, 124, 'b'], C: [250, 124, 'b'], D: [250, 34, 't'] }, segments: [['A', 'B', '18 m'], ['B', 'C', '35 m'], ['C', 'D', '18 m']] },
        steps: ['Hàng rào gồm ba đoạn: 18 m, 35 m, 18 m.', '18 m + 35 m + 18 m = 71 m.'],
        answer: 'Vườn hoa đã được làm 71 m hàng rào.',
      },
      {
        title: 'Chọn xe cho thùng hàng',
        problem: 'Thùng 1 dài 54 dm. Thùng xe A dài 4 m, thùng xe C dài 6 m. Thùng 1 xếp vừa lên xe nào? (SGK trang 78)',
        steps: ['Đổi: 4 m = 40 dm; 6 m = 60 dm.', '54 dm > 40 dm nên thùng 1 không xếp vừa xe A.', '54 dm < 60 dm nên thùng 1 xếp vừa xe C.'],
        answer: 'Xếp thùng 1 lên xe C.',
      },
    ],
    practice: [
      { id: 'b58-p1', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '7 dm', to: 'cm' }, tokens: ['7 dm', '=', BLANK, 'cm'], answer: '70' },
      { id: 'b58-p2', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '9 m', to: 'cm' }, tokens: ['9 m', '=', BLANK, 'cm'], answer: '900' },
      { id: 'b58-p3', type: 'fill', prompt: 'Số?', check: { kind: 'convert', from: '50 dm', to: 'm' }, tokens: ['50 dm', '=', BLANK, 'm'], answer: '5' },
      {
        id: 'b58-p4', type: 'fill', prompt: 'Trên thước có vạch chia đề-xi-mét, vạch có dấu "?" chỉ số đo nào?',
        figure: { type: 'numberLine', from: 8, to: 12, unit: 'dm', hide: [11] }, check: { kind: 'numberLine' },
        tokens: ['Vạch đó chỉ', BLANK, 'dm'], answer: '11',
      },
      {
        id: 'b58-p5', type: 'fill', assumed: true, prompt: 'Một cây cầu gỗ có dạng đường gấp khúc ABCD như hình. Tính độ dài cây cầu.',
        figure: { type: 'geo', w: 320, h: 150, points: { A: [20, 30, 't'], B: [150, 30, 't'], C: [150, 120, 'b'], D: [300, 120, 'b'] }, segments: [['A', 'B', '6 m'], ['B', 'C', '4 m'], ['C', 'D', '8 m']] },
        check: { kind: 'pathLength' }, tokens: ['Cây cầu dài', BLANK, 'm'], answer: '18', explain: '6 + 4 + 8 = 18 (m).',
      },
      { id: 'b58-p6', type: 'operator', prompt: 'Chọn dấu thích hợp (đổi về cùng đơn vị rồi so sánh).', tokens: ['54 dm', BLANK, '6 m'], options: SIGNS, answer: '<' },
      { id: 'b58-p7', type: 'order', prompt: 'Sắp xếp các số đo theo thứ tự từ lớn đến bé.', numbers: ['54 dm', '4 m', '78 dm', '6 m'], direction: 'desc', answer: ['78 dm', '6 m', '54 dm', '4 m'] },
      {
        id: 'b58-p8', type: 'match', prompt: 'Mỗi xe chở một thùng hàng (SGK trang 78). Nối thùng hàng với xe xếp vừa.', check: { kind: 'fitMatch' },
        items: [{ left: 'Thùng 1 (54 dm)', right: 'Xe C (6 m)' }, { left: 'Thùng 2 (78 dm)', right: 'Xe B (8 m)' }, { left: 'Thùng 3 (36 dm)', right: 'Xe A (4 m)' }],
        rightOptions: ['Xe A (4 m)', 'Xe B (8 m)', 'Xe C (6 m)'],
      },
    ],
    application: [
      {
        id: 'b58-a1', type: 'word', assumed: true, prompt: 'Sợi dây dài 1 m. Lan cắt đi 4 dm. Hỏi sợi dây còn lại bao nhiêu đề-xi-mét?',
        answer: '6', unit: 'dm', explain: 'Đổi: 1 m = 10 dm. Sợi dây còn lại: 10 − 4 = 6 (dm).',
      },
      {
        id: 'b58-a2', type: 'word', assumed: true, prompt: 'Hàng rào quanh khu vườn gồm ba đoạn dài 15 m, 20 m và 15 m. Hỏi hàng rào dài bao nhiêu mét?',
        answer: '50', unit: 'm', explain: 'Hàng rào dài: 15 + 20 + 15 = 50 (m).',
      },
    ],
    textbook: {
      pages: [75, 76, 77, 78],
      focus: [
        { page: 75, label: 'Đổi đơn vị; cây cầu gỗ (đường gấp khúc ABCD)' },
        { page: 76, label: 'Đọc vạch A, B, C trên thước; trạm dừng nghỉ; luyện tập đổi đơn vị' },
        { page: 77, label: 'Hàng rào vườn hoa; chim hải âu' },
        { page: 78, label: 'Xếp thùng hàng lên xe; đoàn tàu qua cầu' },
      ],
    },
  },
};
