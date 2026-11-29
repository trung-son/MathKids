/**
 * CHỦ ĐỀ 13 – LÀM QUEN VỚI YẾU TỐ THỐNG KÊ, XÁC SUẤT (Bài 64 – Bài 67)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 100 – 109
 * (= trang PDF 101 – 110). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK trình bày trực tiếp (ghi dạng chuỗi trong "Ghi nhớ"):
 *   – Rô-bốt quan sát, đếm và ghi lại số liệu: giá vẽ 8, đồng hồ 1, bức tượng 4, ghế 8.                       (tr.100)
 *   – "Đây là biểu đồ tranh." Nhìn biểu đồ: ô tô màu đỏ nhiều nhất; số ô tô vàng bằng số ô tô xanh.            (tr.102)
 *   – "Mỗi [hình tròn] biểu thị cho 1 con vật"; "Mỗi [bó] gồm 10 que tính".                                  (tr.105)
 *   – Mai chắc chắn / Việt có thể / Nam không thể lấy được bóng xanh.                                         (tr.106)
 * Số liệu đếm từ tranh SGK (cần giáo viên xác nhận): sỏi 6 – 5 – 8 (tr.100), gà 2 – 7 – 9, hạc giấy 7 – 8 – 5 (tr.101),
 * nhà bếp: dưa chuột 3, tỏi 3, cá 3, lọ gia vị 2 (tr.108). Số trứng, cà chua (tr.108) khó đếm chính xác – không dùng.
 * Biểu đồ tranh vẽ bằng hình đơn giản (hình tròn, ô tô, bông hoa, bó que tính); biểu đồ đồ chơi (tr.104) dùng hình tròn.
 * Không dùng: tr.106 bài 1 (sút bóng vào khung thành – kết luận phụ thuộc cách hiểu tranh). Bài 67 là hoạt động thực hành
 * trên lớp: số liệu lớp học, thời khoá biểu, ý thích của các bạn là của từng lớp → câu hỏi dùng tình huống giả định.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const S = (shape, color) => ({ shape, color });
const CH = ['Chắc chắn', 'Có thể', 'Không thể'];

/* ---- Bài 64: dữ liệu ---- */
const ROBOT_TABLE = { type: 'table', head: ['Đồ vật', 'Số lượng'], rows: [['Giá vẽ', '8'], ['Đồng hồ', '1'], ['Bức tượng', '4'], ['Ghế', '8']] };
/** Các viên sỏi xung quanh quạ đen (SGK tr.100): 8 khối cầu, 6 khối lập phương, 5 khối trụ – xếp lẫn lộn như trong tranh. */
const SOI_ORDER = ['sphere', 'cube', 'cylinder', 'sphere', 'cube', 'sphere', 'cylinder', 'cube', 'sphere', 'cylinder', 'cube', 'sphere', 'sphere', 'cylinder', 'cube', 'sphere', 'cylinder', 'cube', 'sphere'];
const SOI = { type: 'solids', items: SOI_ORDER.map((sh) => S(sh, 'blue')) };
const SOI_SORTED = {
  type: 'solids',
  items: [...SOI_ORDER].sort((a, b) => ['cube', 'cylinder', 'sphere'].indexOf(a) - ['cube', 'cylinder', 'sphere'].indexOf(b)).map((sh) => S(sh, 'blue')),
  counts: { cube: 6, cylinder: 5, sphere: 8 },
};
const GA_TABLE = { type: 'table', head: ['Loại gà', 'Số con'], rows: [['Gà trống', '2'], ['Gà mái', '7'], ['Gà con', '9']] };
const HAC_TABLE = { type: 'table', head: ['Màu hạc giấy', 'Số con'], rows: [['Đỏ', '7'], ['Vàng', '8'], ['Xanh', '5']] };

/* ---- Bài 65: biểu đồ tranh SGK ---- */
const CARS = {
  type: 'pictograph', title: 'SỐ Ô TÔ THEO MỖI MÀU', dir: 'col', icon: 'car',
  items: [{ label: 'Vàng', count: 5, color: 'yellow' }, { label: 'Xanh', count: 5, color: 'blue' }, { label: 'Đỏ', count: 6, color: 'red' }],
};
const SHAPES = {
  type: 'pictograph', title: 'SỐ HÌNH BẠN VIỆT CẮT ĐƯỢC', dir: 'col', icon: 'square',
  items: [
    { label: 'Hình vuông', count: 6, color: 'green', icon: 'square' }, { label: 'Hình tròn', count: 8, color: 'green', icon: 'circle' },
    { label: 'Hình tam giác', count: 4, color: 'green', icon: 'triangle' }, { label: 'Hình chữ nhật', count: 5, color: 'green', icon: 'rect' },
  ],
};
const FLOWERS = {
  type: 'pictograph', title: 'SỐ BÔNG HOA ĐÃ NỞ TRONG VƯỜN', dir: 'row', icon: 'flower',
  items: [{ label: 'Hoa hồng', count: 6, color: 'red' }, { label: 'Hoa cúc', count: 4, color: 'yellow' }, { label: 'Hoa đồng tiền', count: 10, color: 'orange' }],
};
const TOYS = {
  type: 'pictograph', title: 'SỐ BÚP BÊ VÀ THÚ BÔNG TRONG HỘP ĐỒ CHƠI', dir: 'col', icon: 'circle',
  items: [{ label: 'Búp bê', count: 6, color: 'pink' }, { label: 'Gấu bông', count: 4, color: 'orange' }, { label: 'Sóc bông', count: 6, color: 'brown' }],
  legend: 'Mỗi hình tròn là 1 đồ chơi (SGK trang 104 vẽ hình búp bê, gấu bông, sóc bông).',
};
const POULTRY = {
  type: 'pictograph', title: 'SỐ GÀ, NGỖNG, VỊT TRÊN SÂN', dir: 'col', icon: 'circle',
  items: [{ label: 'Gà', count: 8, color: 'teal' }, { label: 'Ngỗng', count: 5, color: 'teal' }, { label: 'Vịt', count: 6, color: 'teal' }],
  legend: 'Mỗi hình tròn biểu thị cho 1 con vật.',
};
const STICKS = {
  type: 'pictograph', title: 'SỐ QUE TÍNH TRONG MỖI HỘP', dir: 'row', icon: 'bundle', unit: 10,
  items: [{ label: 'Hộp A', count: 4 }, { label: 'Hộp B', count: 8 }, { label: 'Hộp C', count: 6 }],
  legend: 'Mỗi bó gồm 10 que tính.',
};

/* ---- Bài 66 ---- */
const BOXES = {
  type: 'ballBox',
  boxes: [{ label: 'Mai', balls: ['xanh', 'xanh', 'xanh', 'xanh'] }, { label: 'Việt', balls: ['đỏ', 'xanh', 'đỏ', 'đỏ'] }, { label: 'Nam', balls: ['đỏ', 'vàng', 'đỏ', 'vàng'] }],
};
const DICE = { type: 'dice', faces: [1, 2, 3, 4, 5, 6] };

/* ---- Bài 67 ---- */
const KITCHEN = { type: 'table', head: ['Đồ vật', 'Số lượng'], rows: [['Dưa chuột', '3'], ['Củ tỏi', '3'], ['Con cá', '3'], ['Lọ gia vị', '2']] };
const TIMETABLE = { type: 'table', head: ['Môn học', 'Số tiết'], rows: [['Toán', '5'], ['Tiếng Việt', '7'], ['Hoạt động trải nghiệm', '3']] };
const COLORS = { type: 'table', head: ['Màu yêu thích', 'Số bạn'], rows: [['Màu đỏ', '3'], ['Màu vàng', '5'], ['Màu xanh', '4']] };
const WEATHER = {
  type: 'pictograph', title: 'THỜI TIẾT CÁC BẠN TỔ 1 YÊU THÍCH', dir: 'row', icon: 'circle',
  items: [{ label: 'Trời nắng', count: 4, color: 'yellow' }, { label: 'Trời mưa', count: 2, color: 'blue' }, { label: 'Trời nhiều mây', count: 3, color: 'teal' }],
  legend: 'Mỗi hình tròn là 1 bạn.',
};

export const TOPIC_13_LESSONS = {
  /* ================================================================ */
  'bai-64': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 100, 101.',
    objectives: [
      'Quan sát, thu thập số liệu về đồ vật, con vật trong tranh.',
      'Phân loại đồ vật theo hình dạng, màu sắc hoặc theo loại.',
      'Kiểm đếm số lượng mỗi loại và ghi lại vào bảng.',
      'Đọc bảng số liệu: loại nào nhiều nhất, ít nhất, có tất cả bao nhiêu.',
    ],
    warmUp: {
      text: 'Ôn lại các khối đã học: khối lập phương, khối trụ, khối cầu.',
      question: {
        id: 'b64-w1', type: 'fill', prompt: 'Trong hình có mấy khối cầu?',
        figure: { type: 'solids', items: [S('cube', 'orange'), S('sphere', 'red'), S('cylinder', 'green'), S('sphere', 'yellow')] },
        check: { kind: 'countSolid', shape: 'sphere' }, tokens: ['Có', BLANK, 'khối cầu'], answer: '2',
      },
    },
    discovery: [
      {
        title: 'Rô-bốt ghi lại số liệu',
        text: ['Rô-bốt được giao nhiệm vụ kiểm tra số lượng một số đồ vật trong phòng học nghệ thuật (SGK trang 100).', 'Bạn ấy quan sát, đếm và ghi lại số liệu vào bảng.'],
        figure: ROBOT_TABLE,
        sgkPage: 100,
      },
      {
        title: 'Thu thập: những viên sỏi',
        text: ['Xung quanh quạ đen có nhiều viên sỏi (SGK trang 100).', 'Quan sát từng viên: viên sỏi có dạng khối lập phương, khối trụ hay khối cầu?'],
        figure: SOI,
        sgkPage: 100,
      },
      {
        title: 'Phân loại rồi kiểm đếm',
        text: ['Xếp các viên sỏi cùng dạng vào một nhóm rồi đếm từng nhóm: 6 viên dạng khối lập phương, 5 viên dạng khối trụ, 8 viên dạng khối cầu.', 'Có tất cả: 6 + 5 + 8 = 19 (viên sỏi).'],
        figure: SOI_SORTED,
        sgkPage: 100,
      },
      {
        title: 'Kiểm đếm gà trong vườn',
        text: ['Quan sát tranh SGK trang 101: có gà trống, gà mái và gà con.', 'Đếm từng loại rồi ghi số liệu vào bảng.'],
        figure: GA_TABLE,
        sgkPage: 101,
      },
      {
        title: 'Hạc giấy của Mai',
        text: ['Mai gấp hạc giấy ba màu (SGK trang 101). Đếm số hạc giấy mỗi màu rồi ghi vào bảng.', 'Hạc giấy màu vàng nhiều nhất, hạc giấy màu xanh ít nhất.'],
        figure: HAC_TABLE,
        sgkPage: 101,
      },
    ],
    theory: [
      'Rô-bốt quan sát, đếm và ghi lại số liệu: giá vẽ 8, đồng hồ 1, bức tượng 4, ghế 8 (SGK trang 100).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 100, 101', text: 'Muốn kiểm đếm, ta phân loại đồ vật (theo hình dạng, theo màu sắc hoặc theo loại), đếm từng loại rồi ghi số liệu vào bảng.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 101', text: 'Nhìn bảng số liệu, ta biết loại nào nhiều nhất, loại nào ít nhất; cộng các số để biết có tất cả bao nhiêu.' },
    ],
    examples: [
      {
        title: 'Có tất cả bao nhiêu viên sỏi?',
        problem: 'Xung quanh quạ đen có bao nhiêu viên sỏi? (SGK trang 100)',
        figure: SOI,
        steps: ['Đếm từng loại: 6 viên dạng khối lập phương, 5 viên dạng khối trụ, 8 viên dạng khối cầu.', 'Cộng lại: 6 + 5 + 8 = 19.'],
        answer: 'Xung quanh quạ đen có 19 viên sỏi.',
      },
      {
        title: 'Loại gà nào nhiều nhất?',
        problem: 'Theo bảng số liệu (SGK trang 101), loại gà nào nhiều nhất, loại gà nào ít nhất?',
        figure: GA_TABLE,
        steps: ['Gà trống 2 con, gà mái 7 con, gà con 9 con.', 'So sánh: 9 > 7 > 2.'],
        answer: 'Gà con nhiều nhất, gà trống ít nhất.',
      },
      {
        title: 'Có tất cả bao nhiêu con gà?',
        problem: 'Theo bảng số liệu (SGK trang 101), có tất cả bao nhiêu con gà?',
        figure: GA_TABLE,
        steps: ['Cộng số gà của ba loại.', '2 + 7 + 9 = 18.'],
        answer: 'Có tất cả 18 con gà.',
      },
      {
        title: 'Kiểm đếm bút màu',
        assumed: true,
        problem: 'Lan có 8 chiếc bút màu, xếp lần lượt: đỏ, xanh, đỏ, vàng, xanh, đỏ, vàng, đỏ. Hãy kiểm đếm số bút mỗi màu.',
        steps: ['Đếm bút đỏ: 4 chiếc. Đếm bút xanh: 2 chiếc. Đếm bút vàng: 2 chiếc.', 'Kiểm tra lại: 4 + 2 + 2 = 8, đúng bằng số bút Lan có.'],
        answer: 'Lan có 4 bút đỏ, 2 bút xanh và 2 bút vàng.',
      },
    ],
    practice: [
      { id: 'b64-p1', type: 'fill', prompt: 'Có mấy viên sỏi dạng khối lập phương? (SGK trang 100)', figure: SOI, check: { kind: 'countSolid', shape: 'cube' }, tokens: ['Có', BLANK, 'viên'], answer: '6' },
      { id: 'b64-p2', type: 'fill', prompt: 'Có mấy viên sỏi dạng khối trụ?', figure: SOI, check: { kind: 'countSolid', shape: 'cylinder' }, tokens: ['Có', BLANK, 'viên'], answer: '5' },
      { id: 'b64-p3', type: 'fill', prompt: 'Có mấy viên sỏi dạng khối cầu?', figure: SOI, check: { kind: 'countSolid', shape: 'sphere' }, tokens: ['Có', BLANK, 'viên'], answer: '8' },
      { id: 'b64-p4', type: 'fill', prompt: 'Theo bảng của Rô-bốt (SGK trang 100), phòng học nghệ thuật có mấy bức tượng?', figure: ROBOT_TABLE, check: { kind: 'pictoCount', label: 'Bức tượng' }, tokens: ['Có', BLANK, 'bức tượng'], answer: '4' },
      { id: 'b64-p5', type: 'mcq', prompt: 'Loại gà nào nhiều nhất? (SGK trang 101)', figure: GA_TABLE, check: { kind: 'pictoMax' }, options: ['Gà trống', 'Gà mái', 'Gà con'], answer: 'Gà con' },
      { id: 'b64-p6', type: 'mcq', prompt: 'Loại gà nào ít nhất? (SGK trang 101)', figure: GA_TABLE, check: { kind: 'pictoMin' }, options: ['Gà trống', 'Gà mái', 'Gà con'], answer: 'Gà trống' },
      { id: 'b64-p7', type: 'fill', prompt: 'Có tất cả bao nhiêu con gà?', figure: GA_TABLE, check: { kind: 'pictoTotal' }, tokens: ['Có tất cả', BLANK, 'con gà'], answer: '18' },
      { id: 'b64-p8', type: 'mcq', prompt: 'Hạc giấy màu nào nhiều nhất? (SGK trang 101)', figure: HAC_TABLE, check: { kind: 'pictoMax' }, options: ['Đỏ', 'Vàng', 'Xanh'], answer: 'Vàng' },
    ],
    application: [
      {
        id: 'b64-a1', type: 'word', prompt: 'Theo bảng số liệu, Mai gấp được tất cả bao nhiêu con hạc giấy? (SGK trang 101)', figure: HAC_TABLE,
        check: { kind: 'pictoTotal' }, answer: '20', unit: 'con', explain: 'Mai gấp được tất cả: 7 + 8 + 5 = 20 (con hạc giấy).',
      },
      {
        id: 'b64-a2', type: 'word', prompt: 'Số hạc giấy màu vàng nhiều hơn số hạc giấy màu xanh bao nhiêu con?', figure: HAC_TABLE,
        check: { kind: 'pictoDiff', a: 'Vàng', b: 'Xanh' }, answer: '3', unit: 'con', explain: 'Số hạc giấy màu vàng nhiều hơn màu xanh: 8 − 5 = 3 (con).',
      },
    ],
    textbook: {
      pages: [100, 101],
      focus: [
        { page: 100, label: 'Khám phá: Rô-bốt kiểm đếm đồ vật; viên sỏi xung quanh quạ đen' },
        { page: 101, label: 'Gà trống, gà mái, gà con; hạc giấy của Mai' },
      ],
    },
  },

  /* ================================================================ */
  'bai-65': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 102, 103, 104, 105.',
    objectives: [
      'Nhận biết biểu đồ tranh.',
      'Đọc số liệu trên biểu đồ tranh (mỗi hình biểu thị 1 hoặc 10 đơn vị).',
      'So sánh số liệu: nhiều nhất, ít nhất, bằng nhau; nhiều hơn, ít hơn bao nhiêu.',
      'Tính tổng số liệu trên biểu đồ tranh.',
    ],
    warmUp: {
      text: 'Đếm số hình ở một cột của biểu đồ.',
      question: { id: 'b65-w1', type: 'fill', prompt: 'Có mấy ô tô màu đỏ? (SGK trang 102)', figure: CARS, check: { kind: 'pictoCount', label: 'Đỏ' }, tokens: ['Có', BLANK, 'ô tô màu đỏ'], answer: '6' },
    },
    discovery: [
      {
        title: 'Biểu đồ tranh',
        text: ['Mai đã sắp xếp ô tô theo từng màu (SGK trang 102).', 'Đây là biểu đồ tranh.'],
        figure: CARS,
        sgkPage: 102,
      },
      {
        title: 'Nhìn biểu đồ, ta thấy',
        text: ['Theo số ô tô mỗi màu, ô tô màu đỏ nhiều nhất.', 'Số ô tô màu vàng bằng số ô tô màu xanh.'],
        figure: { ...CARS, claims: { max: 'Đỏ', equal: ['Vàng', 'Xanh'] } },
        sgkPage: 102,
      },
      {
        title: 'Biểu đồ xếp theo cột',
        text: ['Biểu đồ "Số hình bạn Việt cắt được" (SGK trang 103): mỗi cột là một loại hình.', 'Đếm số hình ở mỗi cột để biết mỗi loại có bao nhiêu hình.'],
        figure: { ...SHAPES, claims: { max: 'Hình tròn', min: 'Hình tam giác' } },
        sgkPage: 103,
      },
      {
        title: 'Biểu đồ xếp theo hàng',
        text: ['Biểu đồ "Số bông hoa đã nở trong vườn" (SGK trang 103): mỗi hàng là một loại hoa.', 'Hàng dài nhất là hoa đồng tiền: hoa đồng tiền nở nhiều nhất.'],
        figure: { ...FLOWERS, claims: { max: 'Hoa đồng tiền' } },
        sgkPage: 103,
      },
      {
        title: 'Mỗi hình biểu thị 10',
        text: ['Biểu đồ "Số que tính trong mỗi hộp" (SGK trang 105): mỗi bó gồm 10 que tính.', 'Đếm thêm 10 theo số bó: 10, 20, 30, 40.'],
        figure: STICKS,
        sgkPage: 105,
      },
    ],
    theory: [
      'Đây là biểu đồ tranh (SGK trang 102).',
      'Nhìn biểu đồ, ta thấy: theo số ô tô mỗi màu, ô tô màu đỏ nhiều nhất; số ô tô màu vàng bằng số ô tô màu xanh (SGK trang 102).',
      'Mỗi hình tròn biểu thị cho 1 con vật; mỗi bó gồm 10 que tính (SGK trang 105).',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 103 – 105', text: 'Đếm số hình ở mỗi cột (hoặc mỗi hàng) để biết số lượng; cột hay hàng có nhiều hình nhất là loại nhiều nhất. Mỗi hình biểu thị 10 thì đếm thêm 10.' },
    ],
    examples: [
      {
        title: 'Hình nào nhiều nhất, ít nhất?',
        problem: 'Quan sát biểu đồ "Số hình bạn Việt cắt được" (SGK trang 103). Hình nào có nhiều nhất? Hình nào có ít nhất?',
        figure: SHAPES,
        steps: ['Đếm từng cột: hình vuông 6, hình tròn 8, hình tam giác 4, hình chữ nhật 5.', 'So sánh: 8 > 6 > 5 > 4.'],
        answer: 'Hình tròn có nhiều nhất, hình tam giác có ít nhất.',
      },
      {
        title: 'Có tất cả bao nhiêu bông hoa?',
        problem: 'Quan sát biểu đồ "Số bông hoa đã nở trong vườn" (SGK trang 103). Có tất cả bao nhiêu bông hoa?',
        figure: FLOWERS,
        steps: ['Đếm từng hàng: hoa hồng 6 bông, hoa cúc 4 bông, hoa đồng tiền 10 bông.', '6 + 4 + 10 = 20.'],
        answer: 'Có tất cả 20 bông hoa.',
      },
      {
        title: 'Số gà nhiều hơn số ngỗng mấy con?',
        problem: 'Quan sát biểu đồ "Số gà, ngỗng, vịt trên sân" (SGK trang 105). Số gà nhiều hơn số ngỗng mấy con?',
        figure: POULTRY,
        steps: ['Mỗi hình tròn biểu thị cho 1 con vật: gà 8 con, ngỗng 5 con.', '8 − 5 = 3.'],
        answer: 'Số gà nhiều hơn số ngỗng 3 con.',
      },
      {
        title: 'Hộp A có bao nhiêu que tính?',
        problem: 'Quan sát biểu đồ "Số que tính trong mỗi hộp" (SGK trang 105). Hộp A có bao nhiêu que tính?',
        figure: STICKS,
        steps: ['Hộp A có 4 bó, mỗi bó gồm 10 que tính.', 'Đếm thêm 10: 10, 20, 30, 40.'],
        answer: 'Hộp A có 40 que tính.',
      },
    ],
    practice: [
      { id: 'b65-p1', type: 'fill', prompt: 'Bạn Việt cắt được mấy hình chữ nhật? (SGK trang 103)', figure: SHAPES, check: { kind: 'pictoCount', label: 'Hình chữ nhật' }, tokens: ['Có', BLANK, 'hình chữ nhật'], answer: '5' },
      { id: 'b65-p2', type: 'fill', prompt: 'Trong vườn có mấy bông hoa đồng tiền đã nở?', figure: FLOWERS, check: { kind: 'pictoCount', label: 'Hoa đồng tiền' }, tokens: ['Có', BLANK, 'bông'], answer: '10' },
      { id: 'b65-p3', type: 'fill', prompt: 'Hoa hồng nhiều hơn hoa cúc mấy bông? (SGK trang 103)', figure: FLOWERS, check: { kind: 'pictoDiff', a: 'Hoa hồng', b: 'Hoa cúc' }, tokens: ['Nhiều hơn', BLANK, 'bông'], answer: '2', explain: '6 − 4 = 2.' },
      { id: 'b65-p4', type: 'fill', prompt: 'Trong hộp đồ chơi có mấy con gấu bông? (SGK trang 104)', figure: TOYS, check: { kind: 'pictoCount', label: 'Gấu bông' }, tokens: ['Có', BLANK, 'con gấu bông'], answer: '4' },
      { id: 'b65-p5', type: 'mcq', prompt: 'Số búp bê bằng số thú bông loại nào? (SGK trang 104)', figure: TOYS, check: { kind: 'pictoEqual', label: 'Búp bê' }, options: ['Gấu bông', 'Sóc bông'], answer: 'Sóc bông' },
      { id: 'b65-p6', type: 'mcq', prompt: 'Con vật nào nhiều nhất? (SGK trang 105)', figure: POULTRY, check: { kind: 'pictoMax' }, options: ['Gà', 'Ngỗng', 'Vịt'], answer: 'Gà' },
      { id: 'b65-p7', type: 'fill', prompt: 'Hộp B có bao nhiêu que tính? (SGK trang 105)', figure: STICKS, check: { kind: 'pictoCount', label: 'Hộp B' }, tokens: ['Hộp B có', BLANK, 'que tính'], answer: '80', hint: 'Mỗi bó gồm 10 que tính.' },
      { id: 'b65-p8', type: 'mcq', prompt: 'Hộp nào có ít que tính nhất?', figure: STICKS, check: { kind: 'pictoMin' }, options: ['Hộp A', 'Hộp B', 'Hộp C'], answer: 'Hộp A' },
    ],
    application: [
      {
        id: 'b65-a1', type: 'word', prompt: 'Theo biểu đồ "Số gà, ngỗng, vịt trên sân" (SGK trang 105), số ngỗng ít hơn số vịt mấy con?', figure: POULTRY,
        check: { kind: 'pictoDiff', a: 'Vịt', b: 'Ngỗng' }, answer: '1', unit: 'con', explain: 'Số ngỗng ít hơn số vịt: 6 − 5 = 1 (con).',
      },
      {
        id: 'b65-a2', type: 'word', prompt: 'Theo biểu đồ "Số que tính trong mỗi hộp", hộp B có nhiều hơn hộp A bao nhiêu que tính?', figure: STICKS,
        check: { kind: 'pictoDiff', a: 'Hộp B', b: 'Hộp A' }, answer: '40', unit: 'que tính', explain: 'Hộp B có 80 que, hộp A có 40 que. Hộp B nhiều hơn: 80 − 40 = 40 (que tính).',
      },
    ],
    textbook: {
      pages: [102, 103, 104, 105],
      focus: [
        { page: 102, label: 'Khám phá: biểu đồ tranh số ô tô theo mỗi màu' },
        { page: 103, label: 'Số hình bạn Việt cắt được; số bông hoa đã nở' },
        { page: 104, label: 'Số búp bê và thú bông trong hộp đồ chơi' },
        { page: 105, label: 'Gà, ngỗng, vịt trên sân; que tính trong mỗi hộp' },
      ],
    },
  },

  /* ================================================================ */
  'bai-66': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 106, 107.',
    objectives: [
      'Làm quen với các từ chắc chắn, có thể, không thể.',
      'Dùng đúng các từ đó để nói về khả năng xảy ra của một sự việc.',
      'Xét mọi khả năng có thể xảy ra khi lấy bóng, gieo xúc xắc, chia đồ vật.',
    ],
    warmUp: {
      text: 'Hộp của Mai có 4 quả bóng, quả nào cũng màu xanh (SGK trang 106).',
      question: {
        id: 'b66-w1', type: 'mcq', prompt: 'Mai lấy một quả bóng trong hộp của mình. Mai … lấy được bóng xanh.',
        figure: BOXES, check: { kind: 'chance', box: 'Mai', color: 'xanh' }, options: CH, answer: 'Chắc chắn',
      },
    },
    discovery: [
      {
        title: 'Ba hộp bóng',
        text: ['Mỗi bạn Mai, Việt và Nam lấy một quả bóng trong hộp của mình (SGK trang 106).', 'Hộp của Mai chỉ có bóng xanh; hộp của Việt có bóng đỏ và một quả bóng xanh; hộp của Nam có bóng đỏ và bóng vàng.'],
        figure: BOXES,
        sgkPage: 106,
      },
      {
        title: 'Chắc chắn, có thể, không thể',
        text: ['Mai chắc chắn lấy được bóng xanh.', 'Việt có thể lấy được bóng xanh. Nam không thể lấy được bóng xanh.'],
        figure: { ...BOXES, claim: { color: 'xanh', words: { Mai: 'chắc chắn', Việt: 'có thể', Nam: 'không thể' } } },
        sgkPage: 106,
      },
      {
        title: 'Xúc xắc 6 mặt',
        text: ['Mai gieo một xúc xắc có 6 mặt: 1, 2, 3, 4, 5, 6 chấm (SGK trang 107).', 'Mặt trên của xúc xắc có thể là bất kì mặt nào trong 6 mặt đó.'],
        figure: DICE,
        sgkPage: 107,
      },
      {
        title: 'Nghĩ đến mọi mặt của xúc xắc',
        text: ['Mặt trên có 1 chấm: có thể (xúc xắc có mặt 1 chấm, nhưng cũng có thể ra mặt khác).', 'Mặt trên có 9 chấm: không thể (không có mặt nào 9 chấm).'],
        figure: { ...DICE, claims: [{ cmp: '=', n: 1, word: 'có thể' }, { cmp: '=', n: 9, word: 'không thể' }] },
        sgkPage: 107,
      },
      {
        title: 'Rô-bốt tặng táo',
        text: ['Rô-bốt có 5 quả táo, Rô-bốt tặng táo cho cả bốn bạn (SGK trang 107).', 'Bạn nào cũng nhận được ít nhất 1 quả, nên 4 bạn nhận ít nhất 4 quả; trong giỏ còn lại nhiều nhất 5 − 4 = 1 (quả).'],
        sgkPage: 107,
      },
    ],
    theory: [
      'Mai chắc chắn lấy được bóng xanh. Việt có thể lấy được bóng xanh. Nam không thể lấy được bóng xanh (SGK trang 106).',
      { title: 'Nhận xét rút ra từ ví dụ SGK trang 106', text: 'Chắc chắn: sự việc luôn xảy ra (quả bóng nào cũng xanh). Có thể: sự việc có lúc xảy ra, có lúc không (chỉ một số quả bóng xanh). Không thể: sự việc không bao giờ xảy ra (không có quả bóng xanh nào).' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 107', text: 'Muốn chọn đúng từ, hãy nghĩ đến mọi kết quả có thể xảy ra, ví dụ mọi mặt của xúc xắc hoặc mọi cách chia táo.' },
    ],
    examples: [
      {
        title: 'Mặt trên có 4 chấm?',
        problem: 'Mai gieo xúc xắc. Khả năng mặt trên có 4 chấm là: chắc chắn, có thể hay không thể? (SGK trang 107)',
        figure: { ...DICE, claims: [{ cmp: '=', n: 4, word: 'có thể' }] },
        steps: ['Xúc xắc có một mặt 4 chấm, nên mặt trên có thể là 4 chấm.', 'Nhưng mặt trên cũng có thể là mặt khác (1, 2, 3, 5 hoặc 6 chấm).'],
        answer: 'Có thể.',
      },
      {
        title: 'Ít hơn 7 chấm?',
        problem: 'Khả năng mặt trên có ít hơn 7 chấm là gì? (SGK trang 107)',
        figure: { ...DICE, claims: [{ cmp: '<', n: 7, word: 'chắc chắn' }] },
        steps: ['Các mặt có 1, 2, 3, 4, 5, 6 chấm.', 'Mặt nào cũng có ít hơn 7 chấm.'],
        answer: 'Chắc chắn.',
      },
      {
        title: 'Nhiều hơn 7 chấm?',
        problem: 'Khả năng mặt trên có nhiều hơn 7 chấm là gì? (SGK trang 107)',
        figure: { ...DICE, claims: [{ cmp: '>', n: 7, word: 'không thể' }] },
        steps: ['Mặt nhiều chấm nhất có 6 chấm.', 'Không có mặt nào nhiều hơn 7 chấm.'],
        answer: 'Không thể.',
      },
      {
        title: 'Trong giỏ còn lại 2 quả táo?',
        problem: 'Rô-bốt có 5 quả táo, Rô-bốt tặng táo cho cả bốn bạn. "Trong giỏ còn lại 2 quả táo" là chắc chắn, có thể hay không thể? (SGK trang 107)',
        steps: ['Bạn nào cũng nhận được táo: 4 bạn nhận ít nhất 4 quả.', 'Trong giỏ còn lại nhiều nhất: 5 − 4 = 1 (quả).'],
        answer: 'Không thể còn lại 2 quả táo.',
      },
    ],
    practice: [
      { id: 'b66-p1', type: 'mcq', prompt: 'Nam lấy một quả bóng trong hộp của mình. Nam … lấy được bóng đỏ.', figure: BOXES, check: { kind: 'chance', box: 'Nam', color: 'đỏ' }, options: CH, answer: 'Có thể' },
      { id: 'b66-p2', type: 'mcq', prompt: 'Mai lấy một quả bóng trong hộp của mình. Mai … lấy được bóng đỏ.', figure: BOXES, check: { kind: 'chance', box: 'Mai', color: 'đỏ' }, options: CH, answer: 'Không thể' },
      { id: 'b66-p3', type: 'mcq', prompt: 'Gieo xúc xắc. Khả năng mặt trên có 6 chấm là:', figure: DICE, check: { kind: 'chance', dice: { cmp: '=', n: 6 } }, options: CH, answer: 'Có thể' },
      { id: 'b66-p4', type: 'mcq', prompt: 'Gieo xúc xắc. Khả năng mặt trên có ít hơn 8 chấm là:', figure: DICE, check: { kind: 'chance', dice: { cmp: '<', n: 8 } }, options: CH, answer: 'Chắc chắn' },
      { id: 'b66-p5', type: 'mcq', prompt: 'Gieo xúc xắc. Khả năng mặt trên có 7 chấm là:', figure: DICE, check: { kind: 'chance', dice: { cmp: '=', n: 7 } }, options: CH, answer: 'Không thể' },
      {
        id: 'b66-p6', type: 'match', prompt: 'Rô-bốt có 5 quả táo, Rô-bốt tặng táo cho cả bốn bạn. Nối mỗi câu với từ phù hợp (SGK trang 107).',
        check: { kind: 'chanceMatch', base: { share: { total: 5, people: 4, min: 1 } }, events: [{ allGet: true }, { remain: 1 }, { person: 0, gets: 4 }] },
        items: [{ left: 'Bạn nào cũng nhận được táo.', right: 'Chắc chắn' }, { left: 'Trong giỏ còn lại 1 quả táo.', right: 'Có thể' }, { left: 'Mi nhận được 4 quả táo.', right: 'Không thể' }],
        rightOptions: ['Có thể', 'Không thể', 'Chắc chắn'],
      },
      {
        id: 'b66-p7', type: 'mcq', assumed: true, prompt: 'Hộp của Hà có 3 quả bóng, quả nào cũng màu vàng. Hà lấy một quả bóng. Hà … lấy được bóng vàng.',
        figure: { type: 'ballBox', boxes: [{ label: 'Hà', balls: ['vàng', 'vàng', 'vàng'] }] }, check: { kind: 'chance', box: 'Hà', color: 'vàng' }, options: CH, answer: 'Chắc chắn',
      },
      {
        id: 'b66-p8', type: 'mcq', assumed: true, prompt: 'Hộp của Hùng có 2 quả bóng đỏ và 1 quả bóng vàng. Hùng lấy một quả bóng. Hùng … lấy được bóng xanh.',
        figure: { type: 'ballBox', boxes: [{ label: 'Hùng', balls: ['đỏ', 'vàng', 'đỏ'] }] }, check: { kind: 'chance', box: 'Hùng', color: 'xanh' }, options: CH, answer: 'Không thể',
      },
    ],
    application: [
      {
        id: 'b66-a1', type: 'mcq', assumed: true, prompt: 'Bà có 3 cái kẹo, bà cho cả hai bạn Lan và Hà, bạn nào cũng nhận được kẹo. "Hà nhận được 3 cái kẹo" là:',
        check: { kind: 'chance', share: { total: 3, people: 2, min: 1 }, event: { person: 1, gets: 3 } }, options: CH, answer: 'Không thể',
        explain: 'Lan nhận được ít nhất 1 cái nên Hà nhận được nhiều nhất 3 − 1 = 2 (cái).',
      },
      {
        id: 'b66-a2', type: 'mcq', assumed: true, prompt: 'Bà có 3 cái kẹo, bà cho cả hai bạn Lan và Hà, bạn nào cũng nhận được kẹo. "Lan nhận được 2 cái kẹo" là:',
        check: { kind: 'chance', share: { total: 3, people: 2, min: 1 }, event: { person: 0, gets: 2 } }, options: CH, answer: 'Có thể',
        explain: 'Lan có thể nhận 1 cái hoặc 2 cái, nên Lan có thể nhận được 2 cái kẹo.',
      },
    ],
    textbook: {
      pages: [106, 107],
      focus: [
        { page: 106, label: 'Khám phá: Mai, Việt, Nam lấy bóng; sút bóng vào khung thành' },
        { page: 107, label: 'Gieo xúc xắc; Rô-bốt tặng táo' },
      ],
    },
  },

  /* ================================================================ */
  'bai-67': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 108, 109.',
    objectives: [
      'Quan sát tranh, đếm và ghi lại số lượng mỗi loại đồ vật.',
      'Thu thập số liệu thực tế: đồ vật trong lớp, thời khoá biểu, ý thích của các bạn.',
      'Ghi số liệu vào bảng; đọc và so sánh số liệu.',
      'Trình bày số liệu bằng biểu đồ tranh đơn giản.',
    ],
    warmUp: {
      text: 'Quan sát tranh nhà bếp (SGK trang 108).',
      question: { id: 'b67-w1', type: 'fill', prompt: 'Trong tranh nhà bếp có mấy con cá?', figure: KITCHEN, check: { kind: 'pictoCount', label: 'Con cá' }, tokens: ['Có', BLANK, 'con cá'], answer: '3' },
    },
    discovery: [
      {
        title: 'Trong bức tranh có gì?',
        text: ['Quan sát tranh nhà bếp (SGK trang 108), đếm và ghi lại số lượng mỗi loại.', 'Đếm lần lượt từng loại, đếm xong loại nào thì ghi ngay loại đó để không đếm sót hay đếm hai lần.'],
        figure: KITCHEN,
        sgkPage: 108,
      },
      {
        title: 'Đếm đồ vật trong lớp em',
        text: ['Quan sát lớp học của em, đếm và ghi lại số lượng mỗi loại đồ vật (SGK trang 108).', 'Em tự điền số liệu của lớp mình vào phiếu.'],
        figure: { type: 'table', head: ['Đồ vật', 'Số lượng'], rows: [['Bàn', '?'], ['Ghế', '?'], ['Cửa ra vào', '?'], ['Bảng lớp', '?'], ['Cửa sổ', '?'], ['Đồng hồ', '?']] },
        sgkPage: 108,
      },
      {
        title: 'Thời khoá biểu của lớp em',
        text: ['Xem thời khoá biểu của lớp em rồi cho biết trong tuần có bao nhiêu tiết Toán, Tiếng Việt, Hoạt động trải nghiệm (SGK trang 109).', 'So sánh: môn nào có nhiều tiết học nhất, môn nào có ít tiết học nhất?'],
        figure: { type: 'table', head: ['Môn học', 'Số tiết'], rows: [['Toán', '?'], ['Tiếng Việt', '?'], ['Hoạt động trải nghiệm', '?']] },
        sgkPage: 109,
      },
      {
        title: 'Hỏi các bạn trong tổ',
        text: ['Hỏi các bạn trong tổ em: thích trời nắng, trời mưa hay trời nhiều mây; thích màu đỏ, màu vàng hay màu xanh (SGK trang 109).', 'Mỗi bạn chọn một ý; đếm số bạn chọn mỗi ý rồi ghi lại.'],
        figure: { type: 'table', head: ['Ý thích', 'Số bạn'], rows: [['Trời nắng', '?'], ['Trời mưa', '?'], ['Trời nhiều mây', '?']] },
        sgkPage: 109,
      },
      {
        title: 'Vẽ biểu đồ tranh từ số liệu',
        assumed: true,
        text: ['Ví dụ: tổ 1 có 4 bạn thích trời nắng, 2 bạn thích trời mưa, 3 bạn thích trời nhiều mây.', 'Mỗi bạn vẽ một hình tròn vào hàng mình chọn, ta được một biểu đồ tranh.'],
        figure: WEATHER,
        sgkPage: 109,
      },
    ],
    theory: [
      'Quan sát lớp học của em, đếm và ghi lại số lượng mỗi loại đồ vật (SGK trang 108).',
      'Xem thời khoá biểu của lớp em; hỏi các bạn trong tổ em rồi cho biết số liệu (SGK trang 109).',
      { title: 'Nhận xét rút ra từ các hoạt động SGK trang 108, 109', text: 'Khi thu thập số liệu: xác định điều cần đếm, đếm cẩn thận từng loại, ghi số liệu vào bảng rồi mới so sánh.' },
    ],
    examples: [
      {
        title: 'Đếm trong tranh nhà bếp',
        problem: 'Trong tranh nhà bếp (SGK trang 108), đồ vật nào có ít nhất trong các loại đã đếm?',
        figure: KITCHEN,
        steps: ['Dưa chuột 3 quả, củ tỏi 3 củ, cá 3 con, lọ gia vị 2 lọ.', 'So sánh: 2 < 3.'],
        answer: 'Lọ gia vị có ít nhất (2 lọ).',
      },
      {
        title: 'Thời khoá biểu lớp 2A',
        assumed: true,
        problem: 'Trong một tuần, lớp 2A có 5 tiết Toán, 7 tiết Tiếng Việt và 3 tiết Hoạt động trải nghiệm. Môn nào có ít tiết học nhất?',
        figure: TIMETABLE,
        steps: ['Ghi số liệu vào bảng: Toán 5, Tiếng Việt 7, Hoạt động trải nghiệm 3.', 'So sánh: 3 < 5 < 7.'],
        answer: 'Hoạt động trải nghiệm có ít tiết học nhất.',
      },
      {
        title: 'Màu yêu thích của tổ 1',
        assumed: true,
        problem: 'Tổ 1 hỏi các bạn: 3 bạn thích màu đỏ, 5 bạn thích màu vàng, 4 bạn thích màu xanh. Tổ 1 có bao nhiêu bạn?',
        figure: COLORS,
        steps: ['Mỗi bạn chọn đúng một màu.', 'Số bạn của tổ 1: 3 + 5 + 4 = 12.'],
        answer: 'Tổ 1 có 12 bạn.',
      },
      {
        title: 'Đọc biểu đồ thời tiết',
        assumed: true,
        problem: 'Theo biểu đồ, số bạn thích trời nắng nhiều hơn số bạn thích trời mưa bao nhiêu bạn?',
        figure: WEATHER,
        steps: ['Mỗi hình tròn là 1 bạn: trời nắng 4 bạn, trời mưa 2 bạn.', '4 − 2 = 2.'],
        answer: 'Nhiều hơn 2 bạn.',
      },
    ],
    practice: [
      { id: 'b67-p1', type: 'fill', prompt: 'Trong tranh nhà bếp có mấy lọ gia vị? (SGK trang 108)', figure: KITCHEN, check: { kind: 'pictoCount', label: 'Lọ gia vị' }, tokens: ['Có', BLANK, 'lọ'], answer: '2' },
      { id: 'b67-p2', type: 'fill', prompt: 'Trong tranh nhà bếp có mấy quả dưa chuột?', figure: KITCHEN, check: { kind: 'pictoCount', label: 'Dưa chuột' }, tokens: ['Có', BLANK, 'quả'], answer: '3' },
      { id: 'b67-p3', type: 'fill', prompt: 'Cộng số lượng các loại trong bảng: có tất cả bao nhiêu đồ vật đã đếm?', figure: KITCHEN, check: { kind: 'pictoTotal' }, tokens: ['Có tất cả', BLANK, 'đồ vật'], answer: '11', explain: '3 + 3 + 3 + 2 = 11.' },
      { id: 'b67-p4', type: 'mcq', assumed: true, prompt: 'Thời khoá biểu lớp 2A: môn nào có nhiều tiết học nhất?', figure: TIMETABLE, check: { kind: 'pictoMax' }, options: ['Toán', 'Tiếng Việt', 'Hoạt động trải nghiệm'], answer: 'Tiếng Việt' },
      { id: 'b67-p5', type: 'fill', assumed: true, prompt: 'Lớp 2A có số tiết Tiếng Việt nhiều hơn số tiết Toán mấy tiết?', figure: TIMETABLE, check: { kind: 'pictoDiff', a: 'Tiếng Việt', b: 'Toán' }, tokens: ['Nhiều hơn', BLANK, 'tiết'], answer: '2', explain: '7 − 5 = 2.' },
      { id: 'b67-p6', type: 'fill', assumed: true, prompt: 'Tổ 1 có mấy bạn thích màu xanh?', figure: COLORS, check: { kind: 'pictoCount', label: 'Màu xanh' }, tokens: ['Có', BLANK, 'bạn'], answer: '4' },
      { id: 'b67-p7', type: 'mcq', assumed: true, prompt: 'Theo biểu đồ, thời tiết nào được ít bạn thích nhất?', figure: WEATHER, check: { kind: 'pictoMin' }, options: ['Trời nắng', 'Trời mưa', 'Trời nhiều mây'], answer: 'Trời mưa' },
      { id: 'b67-p8', type: 'fill', assumed: true, prompt: 'Theo biểu đồ, tổ 1 có tất cả bao nhiêu bạn?', figure: WEATHER, check: { kind: 'pictoTotal' }, tokens: ['Có', BLANK, 'bạn'], answer: '9', explain: '4 + 2 + 3 = 9.' },
    ],
    application: [
      {
        id: 'b67-a1', type: 'word', assumed: true, prompt: 'Tổ 1: 3 bạn thích màu đỏ, 5 bạn thích màu vàng, 4 bạn thích màu xanh. Số bạn thích màu vàng nhiều hơn số bạn thích màu đỏ bao nhiêu bạn?', figure: COLORS,
        check: { kind: 'pictoDiff', a: 'Màu vàng', b: 'Màu đỏ' }, answer: '2', unit: 'bạn', explain: 'Nhiều hơn: 5 − 3 = 2 (bạn).',
      },
      {
        id: 'b67-a2', type: 'word', assumed: true, prompt: 'Trong một tuần, lớp 2A có 5 tiết Toán, 7 tiết Tiếng Việt và 3 tiết Hoạt động trải nghiệm. Hỏi ba môn đó có tất cả bao nhiêu tiết?', figure: TIMETABLE,
        check: { kind: 'pictoTotal' }, answer: '15', unit: 'tiết', explain: 'Ba môn có tất cả: 5 + 7 + 3 = 15 (tiết).',
      },
    ],
    textbook: {
      pages: [108, 109],
      focus: [
        { page: 108, label: 'Tranh nhà bếp; đếm đồ vật trong lớp học' },
        { page: 109, label: 'Thời khoá biểu; hỏi ý thích của các bạn trong tổ' },
      ],
    },
  },
};
