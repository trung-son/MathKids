/**
 * CHỦ ĐỀ 9 – LÀM QUEN VỚI HÌNH KHỐI (Bài 46 – Bài 47)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập hai (Kết nối tri thức với cuộc sống), trang 34 – 39
 * (= trang PDF 35 – 40). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK giới thiệu khối trụ, khối cầu BẰNG HÌNH VẼ (tr.34), không có câu định nghĩa.
 * Bài 47 dùng thêm tên khối lập phương, khối hộp chữ nhật (tr.37, 38) – đã học ở lớp 1.
 * → "Ghi nhớ" chỉ ghi điều SGK thể hiện trực tiếp (tên gọi, đồ vật ví dụ trong hình);
 *   mô tả đặc điểm (hai đầu tròn, tròn đều, …) ghi dạng "Nhận xét quan sát từ hình vẽ".
 *
 * Hình khối vẽ bằng hình `solids` (SVG, không dùng emoji). Đồ vật – dạng khối đối chiếu
 * danh mục OBJECT_SHAPES trong bộ kiểm tra. Số liệu cân nặng tự đặt gắn `assumed: true`.
 * Cần giáo viên xác nhận: số khối hộp chữ nhật ở hình xếp tr.37 và số đèn lồng ở tranh tr.35
 * (không dùng làm đáp án); cách xếp tháp hình D tr.36 (suy ra 4 hàng theo quy luật).
 */
import { BLANK } from '../sample/exerciseTypes.js';

const S = (shape, color, label, name) => ({ shape, color, ...(label ? { label } : {}), ...(name ? { name } : {}) });
const SHAPE_OPTIONS_2 = ['Khối trụ', 'Khối cầu'];
const SHAPE_OPTIONS_4 = ['Khối trụ', 'Khối cầu', 'Khối lập phương', 'Khối hộp chữ nhật'];

export const TOPIC_09_LESSONS = {
  /* ================================================================ */
  'bai-46': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 34, 35, 36.',
    objectives: [
      'Nhận biết khối trụ, khối cầu qua hình vẽ và đồ vật thật.',
      'Kể tên đồ vật có dạng khối trụ, khối cầu.',
      'Đếm khối trụ, khối cầu trong một nhóm hình.',
      'Tìm quy luật xếp hình; đếm số hộp xếp thành tháp.',
    ],
    warmUp: {
      text: 'Quan sát đồ vật quen thuộc nhé!',
      question: { id: 'b46-w1', type: 'mcq', prompt: 'Quả bóng đá có dạng khối gì?', check: { kind: 'objectShape', object: 'Quả bóng đá' }, options: SHAPE_OPTIONS_2, answer: 'Khối cầu' },
    },
    discovery: [
      {
        title: 'Khối trụ',
        text: ['SGK giới thiệu khối trụ qua các hình: lon sữa, khúc gỗ và các khối màu.', 'Khối trụ đặt đứng hay đặt nằm đều là khối trụ.'],
        figure: { type: 'solids', items: [S('cylinder', 'yellow', '', 'Lon sữa'), S('cylinder', 'blue'), S('cylinderLying', 'orange', '', 'Khúc gỗ'), S('cylinderLying', 'yellow')], counts: { cylinder: 4 } },
        sgkPage: 34,
      },
      {
        title: 'Khối cầu',
        text: ['SGK giới thiệu khối cầu qua các hình: quả bóng đá, quả bóng chày và các quả bóng màu.'],
        figure: { type: 'solids', items: [S('sphere', 'blue', '', 'Quả bóng đá'), S('sphere', 'green'), S('sphere', 'yellow', '', 'Quả bóng chày'), S('sphere', 'red')], counts: { sphere: 4 } },
        sgkPage: 34,
      },
      {
        title: 'Hình nào là khối trụ, khối cầu?',
        text: ['Hình B là khối cầu. Hình D là khối trụ.', 'Hình A và hình C không phải khối trụ, cũng không phải khối cầu (hình C dài và dẹt như quả trứng).'],
        figure: { type: 'solids', items: [S('cone', 'green', 'A'), S('sphere', 'red', 'B'), S('egg', 'pink', 'C'), S('cylinder', 'yellow', 'D')], labels: { sphere: 'B', cylinder: 'D' } },
        sgkPage: 34,
      },
      {
        title: 'Đồ vật quanh em',
        text: ['Ống tre, ống đựng bút, ống nhựa có dạng khối trụ.', 'Quả bóng chuyền, quả địa cầu có dạng khối cầu.'],
        figure: { type: 'table', head: ['Đồ vật', 'Dạng khối'], rows: [['Ống tre', 'Khối trụ'], ['Ống đựng bút', 'Khối trụ'], ['Ống nhựa', 'Khối trụ'], ['Quả bóng chuyền', 'Khối cầu'], ['Quả địa cầu', 'Khối cầu']] },
        sgkPage: 34,
      },
      {
        title: 'Xếp hộp khối trụ thành tháp',
        text: ['Hình A có 1 hộp. Hình B: 2 + 1 = 3 hộp. Hình C: 3 + 2 + 1 = 6 hộp.', 'Hình D xếp tiếp theo cách đó (hàng dưới cùng 4 hộp): 4 + 3 + 2 + 1 = 10 hộp.'],
        figure: { type: 'canStack', rows: 3, total: 6, caption: 'Hình C: 3 hàng, 6 hộp' },
        sgkPage: 36,
      },
    ],
    theory: [
      'SGK trang 34 giới thiệu khối trụ (lon sữa, khúc gỗ, …) và khối cầu (quả bóng đá, quả bóng chày, …) bằng hình vẽ.',
      'Đồ vật có dạng khối trụ: ống tre, ống đựng bút, ống nhựa. Đồ vật có dạng khối cầu: quả bóng chuyền, quả địa cầu (SGK trang 34).',
      { title: 'Nhận xét quan sát từ hình vẽ SGK trang 34', text: 'Khối trụ có hai đầu là hình tròn, thân thẳng; đặt đứng hay đặt nằm vẫn là khối trụ. Khối cầu tròn đều như quả bóng. Hình dài, dẹt như quả trứng không phải khối cầu.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 36', text: 'Khi xếp hộp thành tháp, mỗi hàng trên ít hơn hàng dưới 1 hộp. Số hộp của tháp là tổng số hộp các hàng, ví dụ 3 + 2 + 1 = 6.' },
    ],
    examples: [
      {
        title: 'Hình nào là khối trụ?',
        problem: 'Trong các hình A, B, C, D, hình nào là khối trụ?',
        figure: { type: 'solids', items: [S('sphere', 'red', 'A'), S('cylinderLying', 'blue', 'B'), S('cube', 'green', 'C'), S('cylinder', 'yellow', 'D')], labels: { cylinder: 'B, D' } },
        steps: ['Hình B và hình D có hai đầu là hình tròn, thân thẳng.', 'Hình B đặt nằm nhưng vẫn là khối trụ.', 'Hình A là khối cầu; hình C không phải khối trụ.'],
        answer: 'Hình B và hình D là khối trụ.',
      },
      {
        title: 'Đồ vật có dạng khối gì?',
        problem: 'Viên bi và ống hút có dạng khối gì?',
        figure: { type: 'solids', items: [S('sphere', 'blue', '', 'Viên bi'), S('cylinder', 'pink', '', 'Ống hút')] },
        steps: ['Viên bi tròn đều như quả bóng: dạng khối cầu.', 'Ống hút có hai đầu tròn, thân thẳng: dạng khối trụ.'],
        answer: 'Viên bi có dạng khối cầu; ống hút có dạng khối trụ.',
      },
      {
        title: 'Đếm khối trụ, khối cầu',
        problem: 'Có bao nhiêu khối trụ, bao nhiêu khối cầu?',
        figure: { type: 'solids', items: [S('cylinder', 'blue'), S('sphere', 'red'), S('cylinder', 'yellow'), S('cylinderLying', 'green'), S('sphere', 'orange')], counts: { cylinder: 3, sphere: 2 } },
        steps: ['Đếm khối trụ (kể cả khối đặt nằm): 3 khối.', 'Đếm khối cầu: 2 khối.'],
        answer: 'Có 3 khối trụ và 2 khối cầu.',
      },
      {
        title: 'Tìm quy luật',
        problem: 'Các hình xếp theo quy luật. Hình nào đặt vào ô trống?',
        figure: { type: 'solids', items: [S('cylinder', 'blue'), S('cylinder', 'blue'), S('sphere', 'red'), S('cylinder', 'blue'), S('cylinder', 'blue'), S('sphere', 'red'), S('cylinder', 'blue'), S('blank'), S('sphere', 'red')], patternAnswer: 'cylinder' },
        steps: ['Nhóm “khối trụ, khối trụ, khối cầu” lặp lại.', 'Ô trống (vị trí 8) nằm sau một khối trụ và trước một khối cầu: đó là khối trụ thứ hai của nhóm.'],
        answer: 'Ô trống là khối trụ.',
      },
    ],
    practice: [
      {
        id: 'b46-p1', type: 'mcq', prompt: 'Hình nào là khối cầu?',
        figure: { type: 'solids', items: [S('cube', 'yellow', 'A'), S('sphere', 'red', 'B'), S('cone', 'green', 'C'), S('cylinder', 'blue', 'D')] }, check: { kind: 'solidLabel', shape: 'sphere' },
        options: ['A', 'B', 'C', 'D'], answer: 'B',
      },
      {
        id: 'b46-p2', type: 'mcq', prompt: 'Hình nào là khối trụ?',
        figure: { type: 'solids', items: [S('egg', 'orange', 'A'), S('cylinderLying', 'blue', 'B'), S('sphere', 'green', 'C')] }, check: { kind: 'solidLabel', shape: 'cylinder' },
        options: ['A', 'B', 'C'], answer: 'B', explain: 'Hình B đặt nằm nhưng có hai đầu là hình tròn, thân thẳng: khối trụ.',
      },
      { id: 'b46-p3', type: 'mcq', prompt: 'Đồ vật nào có dạng khối trụ?', check: { kind: 'objectWithShape', shape: 'cylinder' }, options: ['Quả bóng bàn', 'Lon nước ngọt', 'Quả cam'], answer: 'Lon nước ngọt' },
      { id: 'b46-p4', type: 'mcq', prompt: 'Đồ vật nào có dạng khối cầu?', check: { kind: 'objectWithShape', shape: 'sphere' }, options: ['Ống hút', 'Viên bi', 'Khúc gỗ'], answer: 'Viên bi' },
      {
        id: 'b46-p5', type: 'fill', prompt: 'Đếm số khối trụ trong hình.',
        figure: { type: 'solids', items: [S('cylinder', 'blue'), S('sphere', 'red'), S('cylinderLying', 'yellow'), S('sphere', 'green'), S('cylinder', 'orange'), S('cone', 'purple')] }, check: { kind: 'countSolid', shape: 'cylinder' },
        tokens: ['Có', BLANK, 'khối trụ'], answer: '3', explain: 'Hai khối trụ đặt đứng và một khối trụ đặt nằm.',
      },
      {
        id: 'b46-p6', type: 'fill', prompt: 'Đếm số khối cầu trong hình.',
        figure: { type: 'solids', items: [S('sphere', 'red'), S('sphere', 'blue'), S('cylinder', 'yellow'), S('sphere', 'green'), S('egg', 'pink'), S('sphere', 'orange')] }, check: { kind: 'countSolid', shape: 'sphere' },
        tokens: ['Có', BLANK, 'khối cầu'], answer: '4', explain: 'Hình dài, dẹt như quả trứng không phải khối cầu.',
      },
      {
        id: 'b46-p7', type: 'mcq', prompt: 'Các hình xếp theo quy luật. Hình nào đặt vào ô trống?',
        figure: { type: 'solids', items: [S('cylinder', 'yellow'), S('sphere', 'red'), S('sphere', 'red'), S('cylinder', 'yellow'), S('sphere', 'red'), S('sphere', 'red'), S('cylinder', 'yellow'), S('blank'), S('sphere', 'red')] }, check: { kind: 'solidPattern' },
        options: SHAPE_OPTIONS_2, answer: 'Khối cầu', explain: 'Nhóm “khối trụ, khối cầu, khối cầu” lặp lại.',
      },
      {
        id: 'b46-p8', type: 'fill', prompt: 'Các hộp khối trụ xếp thành tháp như hình: hàng dưới cùng 5 hộp, mỗi hàng trên ít hơn 1 hộp. Tháp có bao nhiêu hộp?',
        figure: { type: 'canStack', rows: 5, color: 'blue' }, check: { kind: 'stackCount' },
        tokens: ['Có', BLANK, 'hộp'], answer: '15', explain: '5 + 4 + 3 + 2 + 1 = 15.',
      },
    ],
    application: [
      {
        id: 'b46-a1', type: 'mcq',
        prompt: 'Bạn khối cầu rơi vào khoang ghi phép tính có kết quả lớn nhất. Khoang A (dạng khối cầu) ghi 2 × 4, khoang B (dạng khối trụ) ghi 10 : 2, khoang C (dạng khối trụ) ghi 5 × 2. Bạn khối cầu rơi vào khoang nào?',
        check: { kind: 'maxOf', values: { 'Khoang A': '2 × 4', 'Khoang B': '10 : 2', 'Khoang C': '5 × 2' } },
        options: ['Khoang A', 'Khoang B', 'Khoang C'], answer: 'Khoang C', explain: '2 × 4 = 8; 10 : 2 = 5; 5 × 2 = 10. Khoang C có kết quả lớn nhất, khoang đó có dạng khối trụ.',
      },
      {
        id: 'b46-a2', type: 'word', prompt: 'Cô bán hàng xếp các lon sữa (dạng khối trụ) thành 3 hàng, mỗi hàng 5 lon. Hỏi có tất cả bao nhiêu lon sữa?',
        check: { kind: 'mulWord', each: 5, groups: 3 }, answer: '15', unit: 'lon', explain: 'Số lon sữa có tất cả là: 5 × 3 = 15 (lon).',
      },
    ],
    textbook: {
      pages: [34, 35, 36],
      focus: [
        { page: 34, label: 'Khám phá: khối trụ, khối cầu; hoạt động: hình nào là khối trụ, khối cầu; đồ vật có dạng khối gì' },
        { page: 35, label: 'Tranh dưới biển; luyện tập: đèn lồng khối trụ, khối cầu; quy luật xếp hình' },
        { page: 36, label: 'Bạn khối cầu rơi vào khoang nào; xếp hộp khối trụ thành tháp' },
      ],
    },
  },

  /* ================================================================ */
  'bai-47': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 37, 38, 39.',
    objectives: [
      'Nhận biết khối trụ, khối cầu, khối lập phương, khối hộp chữ nhật.',
      'Đếm các khối trong một hình xếp; nhận ra quy luật xếp hình.',
      'Nêu dạng khối của đồ vật, công trình quen thuộc.',
      'Giải bài toán có cộng số đo ki-lô-gam gắn với các khối.',
    ],
    warmUp: {
      text: 'Nhớ lại bài Khối trụ, khối cầu nhé!',
      question: {
        id: 'b47-w1', type: 'mcq', prompt: 'Hình nào là khối trụ?',
        figure: { type: 'solids', items: [S('sphere', 'red', 'A'), S('cylinder', 'blue', 'B'), S('box', 'yellow', 'C')] }, check: { kind: 'solidLabel', shape: 'cylinder' },
        options: ['A', 'B', 'C'], answer: 'B',
      },
    },
    discovery: [
      {
        title: 'Đếm khối trụ, khối cầu trong hình xếp',
        text: ['Trong hình xếp SGK trang 37 có 4 khối trụ: 2 khối đặt đứng và 2 khối đặt nằm.', 'Có 1 khối cầu. Các khối còn lại em đếm trên hình SGK.'],
        figure: { type: 'solids', items: [S('cylinder', 'blue'), S('cylinder', 'blue'), S('cylinderLying', 'blue'), S('cylinderLying', 'blue'), S('sphere', 'red')], counts: { cylinder: 4, sphere: 1 } },
        sgkPage: 37,
      },
      {
        title: 'Mỗi đồ vật có dạng khối nào?',
        text: ['Khối rubik có dạng khối lập phương (SGK nối mẫu).', 'Quyển sách, hộp quà: khối hộp chữ nhật. Cái xô, cái trống: khối trụ. Quả bóng đá, quả cam: khối cầu.'],
        figure: {
          type: 'table', head: ['Đồ vật', 'Dạng khối'],
          rows: [['Khối rubik', 'Khối lập phương'], ['Quyển sách', 'Khối hộp chữ nhật'], ['Hộp quà', 'Khối hộp chữ nhật'], ['Cái xô', 'Khối trụ'], ['Cái trống', 'Khối trụ'], ['Quả bóng đá', 'Khối cầu'], ['Quả cam', 'Khối cầu']],
        },
        sgkPage: 38,
      },
      {
        title: 'Chọn hình thích hợp',
        text: ['Nhóm “khối trụ, khối cầu, khối hộp chữ nhật, khối lập phương” lặp lại.', 'Ô trống (vị trí 11) nằm giữa khối cầu và khối lập phương: đó là khối hộp chữ nhật.'],
        figure: {
          type: 'solids', patternAnswer: 'box',
          items: [S('cylinder', 'pink'), S('sphere', 'orange'), S('box', 'blue'), S('cube', 'green'), S('cylinder', 'pink'), S('sphere', 'orange'), S('box', 'blue'), S('cube', 'green'), S('cylinder', 'pink'), S('sphere', 'orange'), S('blank'), S('cube', 'green')],
        },
        sgkPage: 37,
      },
      {
        title: 'Tháp vòng',
        text: ['Các vòng xếp từ to (dưới) đến nhỏ (trên), xen kẽ màu xanh và màu đỏ.', 'Vòng trên cùng hiện là màu đỏ, nên vòng đặt tiếp phải nhỏ hơn và có màu xanh (hình B trong SGK).'],
        sgkPage: 37,
      },
      {
        title: 'Bạn voi vận chuyển gỗ',
        text: ['Khối gỗ nặng nhất (64 kg) có dạng khối hộp chữ nhật.', 'Một khối trụ và một khối lập phương: 50 kg + 48 kg = 98 kg.'],
        figure: {
          type: 'table', head: ['Khối gỗ', 'Dạng khối', 'Cân nặng'],
          rows: [['Khúc gỗ thứ nhất', 'Khối trụ', '50\u00a0kg'], ['Khúc gỗ thứ hai', 'Khối trụ', '50\u00a0kg'], ['Khối gỗ vuông', 'Khối lập phương', '48\u00a0kg'], ['Khối gỗ cao', 'Khối hộp chữ nhật', '64\u00a0kg']], // \u00a0: không tách số với kg
        },
        sgkPage: 39,
      },
    ],
    theory: [
      'SGK gọi tên bốn dạng khối trong bài: khối trụ, khối cầu, khối lập phương, khối hộp chữ nhật (trang 37, 38).',
      'Khối rubik có dạng khối lập phương (mẫu nối của SGK trang 38).',
      { title: 'Nhận xét quan sát từ hình vẽ SGK trang 37 – 39', text: 'Khối lập phương giống con xúc xắc, khối rubik; khối hộp chữ nhật giống quyển sách, hộp quà; khối trụ giống lon sữa, cái trống; khối cầu giống quả bóng.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 37', text: 'Khi tìm quy luật xếp hình, tìm nhóm hình được lặp lại rồi xếp tiếp theo đúng thứ tự của nhóm đó.' },
    ],
    examples: [
      {
        title: 'Gọi tên các khối',
        problem: 'Nêu tên dạng khối của mỗi hình A, B, C, D.',
        figure: { type: 'solids', items: [S('cube', 'green', 'A'), S('box', 'blue', 'B'), S('cylinder', 'pink', 'C'), S('sphere', 'orange', 'D')], labels: { cube: 'A', box: 'B', cylinder: 'C', sphere: 'D' } },
        steps: ['Hình A giống con xúc xắc: khối lập phương.', 'Hình B giống quyển sách: khối hộp chữ nhật.', 'Hình C giống lon sữa: khối trụ. Hình D giống quả bóng: khối cầu.'],
        answer: 'A: khối lập phương; B: khối hộp chữ nhật; C: khối trụ; D: khối cầu.',
      },
      {
        title: 'Đếm các khối',
        problem: 'Có bao nhiêu khối lập phương, khối hộp chữ nhật, khối trụ?',
        figure: { type: 'solids', items: [S('cube', 'green'), S('box', 'blue'), S('box', 'yellow'), S('cylinder', 'pink'), S('cube', 'green'), S('box', 'purple')], counts: { cube: 2, box: 3, cylinder: 1 } },
        steps: ['Khối lập phương: 2 khối.', 'Khối hộp chữ nhật: 3 khối.', 'Khối trụ: 1 khối.'],
        answer: 'Có 2 khối lập phương, 3 khối hộp chữ nhật và 1 khối trụ.',
      },
      {
        title: 'Tìm quy luật',
        problem: 'Các hình xếp theo quy luật. Hình nào đặt vào ô trống?',
        figure: { type: 'solids', items: [S('cube', 'green'), S('sphere', 'red'), S('cube', 'green'), S('sphere', 'red'), S('cube', 'green'), S('blank')], patternAnswer: 'sphere' },
        steps: ['Nhóm “khối lập phương, khối cầu” lặp lại.', 'Sau khối lập phương là khối cầu.'],
        answer: 'Ô trống là khối cầu.',
      },
      {
        title: 'Cân nặng các khối gỗ',
        assumed: true,
        problem: 'Một khối gỗ dạng khối trụ nặng 35 kg, một khối gỗ dạng khối lập phương nặng 27 kg. Cả hai khối gỗ nặng bao nhiêu ki-lô-gam?',
        figure: { type: 'solution', lines: ['Cả hai khối gỗ nặng là:', '35 + 27 = 62 (kg)'], answer: 'Đáp số: 62 kg.' },
        steps: ['Muốn biết cả hai nặng bao nhiêu, làm phép cộng.', '35 + 27 = 62.'],
        answer: 'Cả hai khối gỗ nặng 62 kg.',
      },
    ],
    practice: [
      {
        id: 'b47-p1', type: 'match', prompt: 'Nối mỗi đồ vật với dạng khối của nó.', check: { kind: 'objectShapes' },
        items: [
          { left: 'Con xúc xắc', right: 'Khối lập phương' }, { left: 'Viên bi', right: 'Khối cầu' },
          { left: 'Bao diêm', right: 'Khối hộp chữ nhật' }, { left: 'Ống hút', right: 'Khối trụ' },
        ],
        rightOptions: ['Khối trụ', 'Khối hộp chữ nhật', 'Khối cầu', 'Khối lập phương'],
      },
      {
        id: 'b47-p2', type: 'mcq', prompt: 'Hình nào là khối lập phương?',
        figure: { type: 'solids', items: [S('box', 'blue', 'A'), S('cube', 'green', 'B'), S('cylinder', 'pink', 'C'), S('sphere', 'orange', 'D')] }, check: { kind: 'solidLabel', shape: 'cube' },
        options: ['A', 'B', 'C', 'D'], answer: 'B',
      },
      {
        id: 'b47-p3', type: 'mcq', prompt: 'Hình nào là khối hộp chữ nhật?',
        figure: { type: 'solids', items: [S('cube', 'yellow', 'A'), S('sphere', 'red', 'B'), S('box', 'purple', 'C'), S('cylinderLying', 'blue', 'D')] }, check: { kind: 'solidLabel', shape: 'box' },
        options: ['A', 'B', 'C', 'D'], answer: 'C',
      },
      {
        id: 'b47-p4', type: 'fill', prompt: 'Đếm số khối lập phương trong hình.',
        figure: { type: 'solids', items: [S('cube', 'green'), S('box', 'blue'), S('cube', 'yellow'), S('cylinder', 'pink'), S('cube', 'orange'), S('sphere', 'red')] }, check: { kind: 'countSolid', shape: 'cube' },
        tokens: ['Có', BLANK, 'khối lập phương'], answer: '3',
      },
      {
        id: 'b47-p5', type: 'fill', prompt: 'Đếm số khối hộp chữ nhật trong hình.',
        figure: { type: 'solids', items: [S('box', 'blue'), S('cube', 'green'), S('box', 'yellow'), S('sphere', 'red'), S('box', 'purple'), S('box', 'pink')] }, check: { kind: 'countSolid', shape: 'box' },
        tokens: ['Có', BLANK, 'khối hộp chữ nhật'], answer: '4',
      },
      {
        id: 'b47-p6', type: 'mcq', prompt: 'Các hình xếp theo quy luật. Hình nào đặt vào ô trống?',
        figure: { type: 'solids', items: [S('sphere', 'red'), S('cube', 'green'), S('cube', 'green'), S('sphere', 'red'), S('cube', 'green'), S('cube', 'green'), S('sphere', 'red'), S('blank'), S('cube', 'green')] }, check: { kind: 'solidPattern' },
        options: SHAPE_OPTIONS_4, answer: 'Khối lập phương', explain: 'Nhóm “khối cầu, khối lập phương, khối lập phương” lặp lại.',
      },
      {
        id: 'b47-p7', type: 'order', prompt: 'Sắp xếp cân nặng các khối gỗ của bạn voi (SGK trang 39) từ nhẹ đến nặng.',
        numbers: ['64 kg', '48 kg', '50 kg'], direction: 'asc', answer: ['48 kg', '50 kg', '64 kg'],
      },
      {
        id: 'b47-p8', type: 'mcq', prompt: 'Câu nào đúng?', check: { kind: 'shapeClaims' },
        options: ['Quả địa cầu giống khối cầu', 'Quyển sách giống khối trụ', 'Lon sữa giống khối cầu'], answer: 'Quả địa cầu giống khối cầu',
      },
    ],
    application: [
      {
        id: 'b47-a1', type: 'word', assumed: true,
        prompt: 'Một khối gỗ dạng khối trụ nặng 45 kg, một khối gỗ dạng khối hộp chữ nhật nặng 38 kg. Hỏi cả hai khối gỗ nặng bao nhiêu ki-lô-gam?',
        answer: '83', unit: 'kg', explain: 'Cả hai khối gỗ nặng là: 45 + 38 = 83 (kg).',
      },
      {
        id: 'b47-a2', type: 'mcq', assumed: true,
        prompt: 'Khối gỗ dạng khối lập phương nặng 26 kg, khối gỗ dạng khối trụ nặng 31 kg, khối gỗ dạng khối hộp chữ nhật nặng 29 kg. Khối gỗ nặng nhất có dạng khối gì?',
        check: { kind: 'maxOf', values: { 'Khối lập phương': 26, 'Khối trụ': 31, 'Khối hộp chữ nhật': 29 } },
        options: ['Khối lập phương', 'Khối trụ', 'Khối hộp chữ nhật'], answer: 'Khối trụ', explain: '31 kg > 29 kg > 26 kg.',
      },
    ],
    textbook: {
      pages: [37, 38, 39],
      focus: [
        { page: 37, label: 'Đếm khối trụ, khối cầu, khối hộp chữ nhật; tháp vòng; quy luật xếp hình' },
        { page: 38, label: 'Cá ngựa đi tìm lối ra; mỗi đồ vật có dạng khối nào; tranh vũ trụ' },
        { page: 39, label: 'Bạn voi vận chuyển gỗ; bạn nào nói đúng (tháp Pi-sa, kim tự tháp, toà nhà)' },
      ],
    },
  },
};
