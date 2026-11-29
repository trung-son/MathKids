/**
 * CHỦ ĐỀ 6 – NGÀY – GIỜ, GIỜ – PHÚT, NGÀY – THÁNG (Bài 29 – Bài 32)
 * -------------------------------------------------------------
 * Đối chiếu: SGK Toán 2 – Tập một (Kết nối tri thức với cuộc sống), trang 112 – 123
 * (= trang PDF 113 – 124). Trang đã đọc của từng bài ghi trong `textbook.pages`.
 *
 * SGK phát biểu trực tiếp:
 *   – "Một ngày có 24 giờ." "Một giờ có 60 phút."                                     (tr. 112)
 *   – "24 giờ trong một ngày được tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau",
 *     kèm bảng các buổi: sáng, trưa, chiều (13–18 giờ), tối (19–21 giờ), đêm (22–24 giờ). (tr. 112)
 *   – Tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; tháng 4, 6, 9, 11 có 30 ngày;
 *     tháng 2 có 28 hoặc 29 ngày.                                                      (tr. 116)
 * Rút ra từ hình/bài tập (ghi là "Nhận xét"): kim ngắn chỉ giờ – kim dài chỉ phút
 * (SGK chỉ dùng từ "kim dài" ở tr. 122); các ngày cùng thứ cách nhau 7 ngày (tr. 118, 121).
 * Phạm vi đồng hồ lớp 2: giờ đúng, 15 phút, 30 phút. Không dạy cách "trừ 12" để đổi giờ –
 * dùng bảng các buổi như SGK.
 * Tờ lịch trong bài là tờ lịch giả định (không theo một năm cụ thể) → gắn `assumed: true`;
 * mọi câu "ngày X là thứ …" được khai báo trong `claims` để bộ kiểm tra xác minh.
 */
import { BLANK } from '../sample/exerciseTypes.js';

const CLOCK_NOTE = {
  title: 'Nhận xét quan sát từ các đồng hồ trong SGK',
  text: 'Kim ngắn chỉ giờ, kim dài chỉ phút. Kim dài chỉ số 12: giờ đúng; chỉ số 3: 15 phút; chỉ số 6: 30 phút.',
};
const SAME_WEEKDAY_NOTE = {
  title: 'Nhận xét rút ra từ tờ lịch (SGK trang 118, 121)',
  text: 'Các ngày cùng một cột (cùng thứ) cách nhau 7 ngày: cùng thứ tuần sau thì thêm 7, cùng thứ tuần trước thì bớt 7.',
};

export const TOPIC_06_LESSONS = {
  /* ================================================================ */
  'bai-29': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 112, 113, 114, 115.',
    objectives: [
      'Biết một ngày có 24 giờ, một giờ có 60 phút.',
      'Biết các buổi trong ngày và cách gọi giờ: 13 giờ còn gọi là 1 giờ chiều, 19 giờ còn gọi là 7 giờ tối, …',
      'Đọc giờ trên đồng hồ kim: giờ đúng, 15 phút, 30 phút.',
      'Đọc giờ trên đồng hồ điện tử.',
    ],
    warmUp: {
      text: 'Ở lớp 1 em đã biết xem giờ đúng. Thử lại nhé!',
      question: { id: 'b29-w1', type: 'mcq', prompt: 'Đồng hồ chỉ mấy giờ?', options: ['9 giờ', '12 giờ', '3 giờ'], answer: '9 giờ', check: { kind: 'readClock' }, figure: { type: 'clock', h: 9, m: 0 } },
    },
    discovery: [
      {
        title: 'Một ngày, một giờ',
        text: ['Một ngày có 24 giờ.', 'Một giờ có 60 phút.'],
        figure: { type: 'math', lines: ['1 ngày có 24 giờ', '1 giờ có 60 phút'] },
        sgkPage: 112,
      },
      {
        title: 'Các buổi trong ngày',
        text: ['24 giờ trong một ngày được tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.', 'Mỗi buổi có những giờ khác nhau.'],
        figure: {
          type: 'table', head: ['Buổi', 'Các giờ'],
          rows: [
            ['Sáng', '1 giờ sáng đến 10 giờ sáng'],
            ['Trưa', '11 giờ trưa, 12 giờ trưa'],
            ['Chiều', '1 giờ chiều (13 giờ) đến 6 giờ chiều (18 giờ)'],
            ['Tối', '7 giờ tối (19 giờ) đến 9 giờ tối (21 giờ)'],
            ['Đêm', '10 giờ đêm (22 giờ) đến 12 giờ đêm (24 giờ)'],
          ],
        },
        sgkPage: 112,
      },
      {
        title: 'Đồng hồ kim và đồng hồ điện tử',
        text: ['Buổi tối, đồng hồ kim chỉ 7 giờ.', 'Đồng hồ điện tử chỉ 19:00, tức 19 giờ – còn gọi là 7 giờ tối.'],
        figure: { type: 'clocks', items: [{ h: 7, m: 0, label: '7 giờ tối' }, { h: 19, m: 0, digital: true, label: '19 giờ' }] },
        sgkPage: 113,
      },
      {
        title: '15 phút và 30 phút',
        text: ['Kim dài chỉ số 3: 15 phút. Kim dài chỉ số 6: 30 phút.', 'Hai đồng hồ chỉ 8 giờ 15 phút và 8 giờ 30 phút.'],
        figure: { type: 'clocks', items: [{ h: 8, m: 15, label: '8 giờ 15 phút' }, { h: 8, m: 30, label: '8 giờ 30 phút' }] },
        sgkPage: 114,
      },
      {
        title: 'Đọc đồng hồ điện tử',
        text: ['09:30 là 9 giờ 30 phút sáng.', '16:15 là 16 giờ 15 phút, tức 4 giờ 15 phút chiều.'],
        figure: { type: 'clocks', items: [{ h: 9, m: 30, digital: true, label: '9 giờ 30 phút sáng' }, { h: 16, m: 15, digital: true, label: '4 giờ 15 phút chiều' }] },
        sgkPage: 115,
      },
    ],
    theory: [
      'Một ngày có 24 giờ. Một giờ có 60 phút.',
      '24 giờ trong một ngày được tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.',
      'Các buổi: sáng (1 giờ – 10 giờ), trưa (11 giờ, 12 giờ), chiều (13 giờ – 18 giờ), tối (19 giờ – 21 giờ), đêm (22 giờ – 24 giờ).',
      'Ví dụ cách gọi: 13 giờ còn gọi là 1 giờ chiều; 19 giờ còn gọi là 7 giờ tối; 22 giờ còn gọi là 10 giờ đêm.',
      CLOCK_NOTE,
    ],
    examples: [
      {
        title: 'Đọc giờ đúng',
        problem: 'Đồng hồ chỉ mấy giờ?',
        figure: { type: 'clock', h: 10, m: 0 },
        steps: ['Kim dài chỉ số 12: giờ đúng.', 'Kim ngắn chỉ số 10.'],
        answer: 'Đồng hồ chỉ 10 giờ.',
      },
      {
        title: 'Đọc giờ có phút',
        problem: 'Đồng hồ chỉ mấy giờ?',
        figure: { type: 'clock', h: 3, m: 30 },
        steps: ['Kim dài chỉ số 6: 30 phút.', 'Kim ngắn nằm giữa số 3 và số 4: đã qua 3 giờ.'],
        answer: 'Đồng hồ chỉ 3 giờ 30 phút.',
      },
      {
        title: 'Gọi tên giờ buổi chiều',
        problem: 'Đồng hồ điện tử chỉ 15:00. Đó là mấy giờ chiều?',
        figure: { type: 'clocks', items: [{ h: 15, m: 0, digital: true }] },
        steps: ['15 giờ thuộc buổi chiều (từ 13 giờ đến 18 giờ).', 'Theo bảng các buổi: 15 giờ còn gọi là 3 giờ chiều.'],
        answer: '15 giờ là 3 giờ chiều.',
      },
      {
        title: 'Hai đồng hồ cùng thời gian',
        problem: 'Buổi tối, đồng hồ kim chỉ 9 giờ 15 phút. Đồng hồ điện tử chỉ cùng thời gian đó sẽ hiện số nào?',
        figure: { type: 'clocks', items: [{ h: 9, m: 15, label: '9 giờ 15 phút tối' }, { h: 21, m: 15, digital: true }] },
        steps: ['9 giờ tối còn gọi là 21 giờ.', 'Vậy 9 giờ 15 phút tối là 21 giờ 15 phút.'],
        answer: 'Đồng hồ điện tử hiện 21:15.',
      },
    ],
    practice: [
      { id: 'b29-p1', type: 'fill', prompt: 'Số?', tokens: ['1 ngày có', BLANK, 'giờ'], answer: '24' },
      { id: 'b29-p2', type: 'mcq', prompt: 'Một giờ có bao nhiêu phút?', options: ['24 phút', '30 phút', '60 phút'], answer: '60 phút' },
      { id: 'b29-p3', type: 'mcq', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 4, m: 30 }, check: { kind: 'readClock' }, options: ['4 giờ 30 phút', '4 giờ 15 phút', '6 giờ 4 phút'], answer: '4 giờ 30 phút' },
      { id: 'b29-p4', type: 'fill', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 11, m: 15 }, check: { kind: 'clockHour' }, tokens: [BLANK, 'giờ 15 phút'], answer: '11' },
      {
        id: 'b29-p5', type: 'match', prompt: 'Nối giờ trên đồng hồ điện tử với cách gọi theo buổi.', check: { kind: 'matchTime' },
        items: [
          { left: '13:00', right: '1 giờ chiều' }, { left: '20:00', right: '8 giờ tối' },
          { left: '22:00', right: '10 giờ đêm' }, { left: '09:00', right: '9 giờ sáng' },
        ],
        rightOptions: ['10 giờ đêm', '9 giờ sáng', '8 giờ tối', '1 giờ chiều'],
      },
      { id: 'b29-p6', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['1 ngày', BLANK, '20 giờ'], options: ['>', '<', '='], answer: '>', explain: '1 ngày có 24 giờ, mà 24 giờ > 20 giờ.' },
      { id: 'b29-p7', type: 'order', prompt: 'Sắp xếp các thời điểm trong một ngày theo thứ tự từ sớm đến muộn.', numbers: ['15:00', '07:30', '20:00', '11:15'], direction: 'asc', answer: ['07:30', '11:15', '15:00', '20:00'] },
      { id: 'b29-p8', type: 'word', prompt: 'Bố đi làm về lúc 17 giờ. Hỏi lúc đó là mấy giờ chiều?', check: { kind: 'hour12', h: 17 }, answer: '5', unit: 'giờ chiều', explain: 'Theo bảng các buổi: 17 giờ còn gọi là 5 giờ chiều.' },
    ],
    application: [
      {
        id: 'b29-a1', type: 'mcq', prompt: 'Nam đi học lúc 7 giờ sáng. Đồng hồ điện tử nào chỉ đúng lúc Nam đi học?',
        options: ['07:00', '17:00', '19:00'], answer: '07:00', explain: '7 giờ sáng là 07:00. Còn 19:00 là 7 giờ tối.',
      },
      {
        id: 'b29-a2', type: 'mcq', prompt: 'Trời đã tối, đồng hồ kim chỉ như hình. Đồng hồ điện tử lúc đó hiện:',
        figure: { type: 'clock', h: 9, m: 0 }, check: { kind: 'toDigital', part: 'tối' },
        options: ['09:00', '19:00', '21:00'], answer: '21:00', explain: '9 giờ tối còn gọi là 21 giờ.',
      },
    ],
    textbook: {
      pages: [112, 113, 114, 115],
      focus: [
        { page: 112, label: 'Khám phá: một ngày có 24 giờ, một giờ có 60 phút; bảng các buổi' },
        { page: 113, label: 'Nam làm gì lúc mấy giờ; chọn đồng hồ phù hợp với tranh' },
        { page: 114, label: 'Khám phá: 5 giờ 15 phút, 5 giờ 30 phút; mỗi bạn làm gì lúc mấy giờ' },
        { page: 115, label: 'Hai đồng hồ cùng thời gian; đồng hồ điện tử' },
      ],
    },
  },

  /* ================================================================ */
  'bai-30': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 116, 117, 118.',
    objectives: [
      'Biết số ngày trong từng tháng.',
      'Đọc tờ lịch tháng: biết một ngày là thứ mấy.',
      'Tìm ngày còn thiếu trên tờ lịch; tìm ngày cùng thứ ở tuần trước, tuần sau.',
      'Biết một số ngày lễ có trong SGK.',
    ],
    warmUp: {
      text: 'Ôn lại: các ngày trong tuần là thứ Hai, thứ Ba, …, thứ Bảy, Chủ nhật.',
      question: { id: 'b30-w1', type: 'mcq', prompt: 'Một tuần lễ có mấy ngày?', options: ['5 ngày', '7 ngày', '10 ngày'], answer: '7 ngày' },
    },
    discovery: [
      {
        title: 'Tờ lịch tháng',
        assumed: true,
        text: ['Tờ lịch cho biết tháng có bao nhiêu ngày và mỗi ngày là thứ mấy.', 'Trên tờ lịch này, tháng 9 có 30 ngày, ngày 1 tháng 9 là thứ Năm.'],
        figure: { type: 'calendar', month: 9, days: 30, start: 3, mark: [1], claims: [[1, 'Thứ Năm']] },
        sgkPage: 116,
      },
      {
        title: 'Số ngày trong mỗi tháng',
        text: ['Các tháng có số ngày khác nhau.', 'Tháng 2 có 28 hoặc 29 ngày.'],
        figure: {
          type: 'table', head: ['Số ngày', 'Các tháng'],
          rows: [['31 ngày', 'Tháng 1, 3, 5, 7, 8, 10, 12'], ['30 ngày', 'Tháng 4, 6, 9, 11'], ['28 hoặc 29 ngày', 'Tháng 2']],
        },
        sgkPage: 116,
      },
      {
        title: 'Ngày này là thứ mấy?',
        assumed: true,
        text: ['Tìm ngày 15 trên tờ lịch, nhìn lên đầu cột của ngày đó.', 'Ngày 15 tháng 10 ở cột thứ Bảy.'],
        figure: { type: 'calendar', month: 10, days: 31, start: 5, mark: [15], claims: [[15, 'Thứ Bảy']] },
        sgkPage: 116,
      },
      {
        title: 'Cùng thứ, tuần trước – tuần sau',
        assumed: true,
        text: ['Các ngày trong cùng một cột cách nhau 7 ngày.', 'Thứ Bảy ngày 15 → thứ Bảy tuần trước là ngày 8, thứ Bảy tuần sau là ngày 22.'],
        figure: { type: 'calendar', month: 10, days: 31, start: 5, mark: [8, 15, 22], claims: [[8, 'Thứ Bảy'], [15, 'Thứ Bảy'], [22, 'Thứ Bảy']] },
        sgkPage: 118,
      },
      {
        title: 'Một số ngày lễ',
        text: ['Ngày 1 tháng 6 là ngày Quốc tế Thiếu nhi. Ngày 2 tháng 9 là ngày Quốc khánh.', 'Ngày 20 tháng 11 là ngày Nhà giáo Việt Nam. Ngày 1 tháng 1 là Tết Dương lịch.'],
        figure: { type: 'emoji', text: '🎈  🇻🇳  💐  🎆' },
        sgkPage: 117,
      },
    ],
    theory: [
      'Tháng 1, tháng 3, tháng 5, tháng 7, tháng 8, tháng 10, tháng 12 có 31 ngày.',
      'Tháng 4, tháng 6, tháng 9, tháng 11 có 30 ngày.',
      'Tháng 2 có 28 hoặc 29 ngày.',
      'Xem lịch: tìm ngày trên tờ lịch, đầu cột của ngày đó cho biết ngày đó là thứ mấy.',
      SAME_WEEKDAY_NOTE,
    ],
    examples: [
      {
        title: 'Tháng có bao nhiêu ngày?',
        problem: 'Tháng 7 có bao nhiêu ngày? Tháng 11 có bao nhiêu ngày?',
        steps: ['Tháng 7 thuộc nhóm các tháng có 31 ngày.', 'Tháng 11 thuộc nhóm các tháng có 30 ngày.'],
        answer: 'Tháng 7 có 31 ngày, tháng 11 có 30 ngày.',
      },
      {
        title: 'Ngày lễ là thứ mấy?',
        assumed: true,
        problem: 'Trên tờ lịch tháng 6 dưới đây, ngày Quốc tế Thiếu nhi 1 tháng 6 là thứ mấy?',
        figure: { type: 'calendar', month: 6, days: 30, start: 2, mark: [1], claims: [[1, 'Thứ Tư']] },
        steps: ['Tìm ngày 1 trên tờ lịch.', 'Ngày 1 nằm ở cột thứ Tư.'],
        answer: 'Ngày 1 tháng 6 là thứ Tư (trên tờ lịch này).',
      },
      {
        title: 'Tìm ngày còn thiếu',
        assumed: true,
        problem: 'Tờ lịch tháng 3 bị che hai ngày. Đó là những ngày nào?',
        figure: { type: 'calendar', month: 3, days: 31, start: 0, hide: [12, 19], claims: [[5, 'Thứ Sáu'], [12, 'Thứ Sáu'], [19, 'Thứ Sáu']] },
        steps: ['Hai ô bị che cùng cột thứ Sáu với ngày 5.', 'Ô dưới ngày 5: 5 + 7 = 12. Ô dưới ngày 12: 12 + 7 = 19.'],
        answer: 'Hai ngày bị che là ngày 12 và ngày 19.',
      },
      {
        title: 'Tuần trước, tuần sau',
        problem: 'Hôm nay là thứ Ba ngày 13. Thứ Ba tuần trước là ngày nào? Thứ Ba tuần sau là ngày nào?',
        steps: ['Cùng thứ tuần trước: bớt 7 ngày. 13 − 7 = 6.', 'Cùng thứ tuần sau: thêm 7 ngày. 13 + 7 = 20.'],
        answer: 'Thứ Ba tuần trước là ngày 6, thứ Ba tuần sau là ngày 20.',
      },
    ],
    practice: [
      { id: 'b30-p1', type: 'mcq', prompt: 'Tháng nào có 30 ngày?', options: ['Tháng 4', 'Tháng 5', 'Tháng 8'], answer: 'Tháng 4' },
      { id: 'b30-p2', type: 'fill', prompt: 'Số?', check: { kind: 'monthLength', month: 12 }, tokens: ['Tháng 12 có', BLANK, 'ngày'], answer: '31' },
      { id: 'b30-p3', type: 'mcq', prompt: 'Tháng 2 có bao nhiêu ngày?', options: ['28 hoặc 29 ngày', '30 ngày', '31 ngày'], answer: '28 hoặc 29 ngày' },
      { id: 'b30-p4', type: 'mcq', assumed: true, prompt: 'Trên tờ lịch tháng 8 dưới đây, ngày 12 tháng 8 là thứ mấy?', figure: { type: 'calendar', month: 8, days: 31, start: 4 }, check: { kind: 'weekday', day: 12 }, options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư'], answer: 'Thứ Ba' },
      { id: 'b30-p5', type: 'fill', assumed: true, prompt: 'Trên tờ lịch tháng 8 dưới đây, tháng 8 có mấy ngày thứ Hai?', figure: { type: 'calendar', month: 8, days: 31, start: 4 }, check: { kind: 'countWeekday', weekday: 0 }, tokens: ['Có', BLANK, 'ngày thứ Hai'], answer: '4', explain: 'Các ngày thứ Hai: 4, 11, 18, 25.' },
      {
        id: 'b30-p6', type: 'match', prompt: 'Nối mỗi ngày lễ với ngày tháng của nó.',
        items: [
          { left: 'Ngày Quốc khánh', right: 'Ngày 2 tháng 9' }, { left: 'Ngày Nhà giáo Việt Nam', right: 'Ngày 20 tháng 11' },
          { left: 'Ngày Quốc tế Thiếu nhi', right: 'Ngày 1 tháng 6' }, { left: 'Tết Dương lịch', right: 'Ngày 1 tháng 1' },
        ],
        rightOptions: ['Ngày 1 tháng 6', 'Ngày 1 tháng 1', 'Ngày 2 tháng 9', 'Ngày 20 tháng 11'],
      },
      { id: 'b30-p7', type: 'word', prompt: 'Hôm nay là thứ Sáu ngày 9. Hỏi thứ Sáu tuần sau là ngày nào?', answer: '16', unit: '', explain: 'Thứ Sáu tuần sau là ngày: 9 + 7 = 16.' },
      { id: 'b30-p8', type: 'mcq', assumed: true, prompt: 'Trên tờ lịch tháng 8 dưới đây, ngày cuối cùng của tháng (ngày 31) là thứ mấy?', figure: { type: 'calendar', month: 8, days: 31, start: 4 }, check: { kind: 'weekday', day: 31 }, options: ['Thứ Bảy', 'Chủ nhật', 'Thứ Hai'], answer: 'Chủ nhật' },
    ],
    application: [
      {
        id: 'b30-a1', type: 'word',
        prompt: 'Lan học bơi vào thứ Tư hằng tuần. Tuần này Lan học bơi ngày 14. Hỏi tuần sau Lan học bơi ngày nào?',
        answer: '21', unit: '',
        explain: 'Tuần sau Lan học bơi ngày: 14 + 7 = 21.',
      },
      {
        id: 'b30-a2', type: 'mcq', assumed: true,
        prompt: 'Trên tờ lịch tháng 11 dưới đây, ngày Nhà giáo Việt Nam 20 tháng 11 là thứ mấy?',
        figure: { type: 'calendar', month: 11, days: 30, start: 2 }, check: { kind: 'weekday', day: 20 },
        options: ['Thứ Hai', 'Thứ Ba', 'Chủ nhật'], answer: 'Thứ Hai',
      },
    ],
    textbook: {
      pages: [116, 117, 118],
      focus: [
        { page: 116, label: 'Khám phá: tờ lịch tháng 11; số ngày trong các tháng; ngày sinh các con vật' },
        { page: 117, label: 'Lịch tháng 12, tháng 1; các ngày lễ' },
        { page: 118, label: 'Lịch tháng 2, 3, 4; thứ Bảy tuần trước' },
      ],
    },
  },

  /* ================================================================ */
  'bai-31': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 119, 120, 121.',
    objectives: [
      'Đọc giờ và đặt kim đồng hồ: giờ đúng, 15 phút, 30 phút.',
      'So sánh thời gian để biết ai đến sớm, ai đến muộn.',
      'Xem lịch tháng: hôm qua, hôm nay, ngày mai; đếm số ngày cùng thứ trong tháng.',
    ],
    warmUp: {
      text: 'Khởi động: đọc giờ trên đồng hồ.',
      question: { id: 'b31-w1', type: 'mcq', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 2, m: 0 }, check: { kind: 'readClock' }, options: ['2 giờ', '12 giờ', '2 giờ 30 phút'], answer: '2 giờ' },
    },
    discovery: [
      {
        title: 'Đặt kim cho đúng giờ',
        text: ['Muốn đồng hồ chỉ 9 giờ 30 phút: quay kim dài đến số 6.', 'Lúc đó kim ngắn nằm giữa số 9 và số 10.'],
        figure: { type: 'clock', h: 9, m: 30, label: '9 giờ 30 phút' },
        sgkPage: 119,
      },
      {
        title: 'Đồng hồ chỉ 7 giờ 15 phút',
        text: ['Kim dài chỉ số 3.', 'Kim ngắn vừa qua số 7 một chút.'],
        figure: { type: 'clock', h: 7, m: 15, label: '7 giờ 15 phút' },
        sgkPage: 119,
      },
      {
        title: 'Ai đến muộn?',
        text: ['Lớp học bắt đầu lúc 7 giờ sáng.', 'Bạn đến lúc 07:15 là đến muộn; bạn đến lúc 06:30 và 07:00 là kịp giờ.'],
        figure: { type: 'clocks', items: [{ h: 6, m: 30, digital: true, label: 'Hà' }, { h: 7, m: 0, digital: true, label: 'Minh' }, { h: 7, m: 15, digital: true, label: 'Lan' }] },
        sgkPage: 120,
      },
      {
        title: 'Hôm qua, hôm nay, ngày mai',
        assumed: true,
        text: ['Hôm nay là ngày 14. Hôm qua là ngày 13, ngày mai là ngày 15.', 'Trên tờ lịch này: ngày 14 là thứ Tư, ngày 13 là thứ Ba, ngày 15 là thứ Năm.'],
        figure: { type: 'calendar', month: 5, days: 31, start: 3, mark: [14], claims: [[14, 'Thứ Tư'], [13, 'Thứ Ba'], [15, 'Thứ Năm']] },
        sgkPage: 121,
      },
      {
        title: 'Đếm ngày thứ Ba trong tháng',
        assumed: true,
        text: ['Nhìn cột thứ Ba trên tờ lịch.', 'Các ngày thứ Ba: 6, 13, 20, 27. Tháng 5 này có 4 ngày thứ Ba.'],
        figure: { type: 'calendar', month: 5, days: 31, start: 3, mark: [6, 13, 20, 27], claims: [[6, 'Thứ Ba'], [13, 'Thứ Ba'], [20, 'Thứ Ba'], [27, 'Thứ Ba']] },
        sgkPage: 121,
      },
    ],
    theory: [
      CLOCK_NOTE,
      { title: 'Nhận xét rút ra từ bài tập SGK trang 120', text: 'Muốn biết ai đến sớm, ai đến muộn, so sánh thời gian đến với giờ bắt đầu: đến sau giờ bắt đầu là đến muộn.' },
      { title: 'Nhận xét rút ra từ bài tập SGK trang 121', text: 'Hôm qua là ngày liền trước hôm nay, ngày mai là ngày liền sau hôm nay.' },
      SAME_WEEKDAY_NOTE,
    ],
    examples: [
      {
        title: 'Đọc đồng hồ',
        problem: 'Đồng hồ chỉ mấy giờ?',
        figure: { type: 'clock', h: 2, m: 15 },
        steps: ['Kim dài chỉ số 3: 15 phút.', 'Kim ngắn vừa qua số 2.'],
        answer: 'Đồng hồ chỉ 2 giờ 15 phút.',
      },
      {
        title: 'Ai đến muộn?',
        problem: 'Lớp học vẽ bắt đầu lúc 8 giờ sáng. Ba bạn đến lúc 07:30, 08:15 và 08:00. Bạn nào đến muộn?',
        figure: { type: 'clocks', items: [{ h: 7, m: 30, digital: true, label: 'Tí' }, { h: 8, m: 15, digital: true, label: 'Tèo' }, { h: 8, m: 0, digital: true, label: 'Na' }] },
        steps: ['Giờ bắt đầu là 08:00.', '07:30 sớm hơn 08:00; 08:00 đúng giờ; 08:15 muộn hơn 08:00.'],
        answer: 'Bạn Tèo đến muộn.',
      },
      {
        title: 'Có mấy ngày thứ Hai?',
        assumed: true,
        problem: 'Trên tờ lịch tháng 4 dưới đây, tháng 4 có mấy ngày thứ Hai?',
        figure: { type: 'calendar', month: 4, days: 30, start: 6, mark: [2, 9, 16, 23, 30], claims: [[2, 'Thứ Hai'], [9, 'Thứ Hai'], [30, 'Thứ Hai']] },
        steps: ['Nhìn cột thứ Hai: 2, 9, 16, 23, 30.', 'Đếm được 5 ngày.'],
        answer: 'Tháng 4 này có 5 ngày thứ Hai.',
      },
      {
        title: 'Hôm qua và ngày mai',
        problem: 'Hôm nay là thứ Sáu ngày 20 tháng 3. Hôm qua và ngày mai là thứ mấy, ngày nào?',
        steps: ['Hôm qua: ngày liền trước, thứ liền trước thứ Sáu → thứ Năm ngày 19.', 'Ngày mai: ngày liền sau, thứ liền sau thứ Sáu → thứ Bảy ngày 21.'],
        answer: 'Hôm qua là thứ Năm ngày 19 tháng 3; ngày mai là thứ Bảy ngày 21 tháng 3.',
      },
    ],
    practice: [
      { id: 'b31-p1', type: 'mcq', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 6, m: 30 }, check: { kind: 'readClock' }, options: ['6 giờ 30 phút', '6 giờ 15 phút', '12 giờ 30 phút'], answer: '6 giờ 30 phút' },
      { id: 'b31-p2', type: 'fill', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 8, m: 15 }, check: { kind: 'clockHour' }, tokens: [BLANK, 'giờ 15 phút'], answer: '8' },
      { id: 'b31-p3', type: 'mcq', prompt: 'Muốn đồng hồ chỉ 4 giờ đúng, kim dài phải chỉ số mấy?', options: ['Số 12', 'Số 4', 'Số 6'], answer: 'Số 12' },
      {
        id: 'b31-p4', type: 'mcq', prompt: 'Giờ học bắt đầu lúc 7 giờ 30 phút sáng. Ba bạn đến lớp như hình. Bạn nào đến muộn?',
        figure: { type: 'clocks', items: [{ h: 7, m: 15, digital: true, label: 'Nam' }, { h: 7, m: 30, digital: true, label: 'Mai' }, { h: 8, m: 0, digital: true, label: 'Việt' }] },
        options: ['Nam', 'Mai', 'Việt'], answer: 'Việt', explain: '08:00 muộn hơn 07:30. Mai đến đúng giờ, Nam đến sớm.',
      },
      { id: 'b31-p5', type: 'order', prompt: 'Sắp xếp các thời điểm trong một ngày theo thứ tự từ sớm đến muộn.', numbers: ['16:30', '09:15', '12:00', '07:00'], direction: 'asc', answer: ['07:00', '09:15', '12:00', '16:30'] },
      { id: 'b31-p6', type: 'mcq', assumed: true, prompt: 'Hôm nay là ngày 9 tháng 7. Nhìn tờ lịch dưới đây, ngày mai là thứ mấy?', figure: { type: 'calendar', month: 7, days: 31, start: 1, mark: [9] }, check: { kind: 'weekday', day: 10 }, options: ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], answer: 'Thứ Năm', explain: 'Ngày mai là ngày 10, nằm ở cột thứ Năm.' },
      { id: 'b31-p7', type: 'fill', assumed: true, prompt: 'Trên tờ lịch tháng 7 dưới đây, tháng 7 có mấy ngày thứ Năm?', figure: { type: 'calendar', month: 7, days: 31, start: 1 }, check: { kind: 'countWeekday', weekday: 3 }, tokens: ['Có', BLANK, 'ngày thứ Năm'], answer: '5', explain: 'Các ngày thứ Năm: 3, 10, 17, 24, 31.' },
      {
        id: 'b31-p8', type: 'match', prompt: 'Nối cách gọi theo buổi với giờ trên đồng hồ điện tử.', check: { kind: 'matchTime' },
        items: [
          { left: '7 giờ sáng', right: '07:00' }, { left: '7 giờ tối', right: '19:00' },
          { left: '3 giờ chiều', right: '15:00' }, { left: '11 giờ trưa', right: '11:00' },
        ],
        rightOptions: ['19:00', '11:00', '07:00', '15:00'],
      },
    ],
    application: [
      {
        id: 'b31-a1', type: 'word',
        prompt: 'Câu lạc bộ vẽ họp vào thứ Bảy hằng tuần. Lần họp đầu tiên của tháng là ngày 5. Hỏi lần họp tiếp theo là ngày nào?',
        answer: '12', unit: '',
        explain: 'Lần họp tiếp theo là ngày: 5 + 7 = 12.',
      },
      {
        id: 'b31-a2', type: 'mcq',
        prompt: 'Thư viện mở cửa từ 8 giờ sáng đến 11 giờ trưa. Bạn Tú đến thư viện lúc nào thì vào được?',
        options: ['7 giờ sáng', '9 giờ 30 phút sáng', '2 giờ chiều'], answer: '9 giờ 30 phút sáng',
        explain: '9 giờ 30 phút sáng ở sau 8 giờ sáng và trước 11 giờ trưa.',
      },
    ],
    textbook: {
      pages: [119, 120, 121],
      focus: [
        { page: 119, label: 'Quay kim đồng hồ; thời khoá biểu; đồng hồ chỉ mấy giờ' },
        { page: 120, label: 'Nam làm gì lúc mấy giờ; bạn nào đi học muộn' },
        { page: 121, label: 'Xem lịch tháng này; lịch tháng 5, tháng 6' },
      ],
    },
  },

  /* ================================================================ */
  'bai-32': {
    verified: true,
    verifiedNote: 'Đã đối chiếu SGK trang 122, 123.',
    objectives: [
      'Củng cố đọc giờ trên đồng hồ kim và đồng hồ điện tử.',
      'Biết đồng hồ chỉ giờ nào khi kim dài chạy tiếp.',
      'Xem lịch: tìm ngày, tìm thứ.',
      'So sánh thời gian: trước – sau, trong giờ mở cửa.',
    ],
    warmUp: {
      text: 'Ôn nhanh bài đầu chủ đề.',
      question: { id: 'b32-w1', type: 'mcq', prompt: 'Một ngày có bao nhiêu giờ?', options: ['12 giờ', '24 giờ', '60 giờ'], answer: '24 giờ' },
    },
    discovery: [
      {
        title: 'Kim dài chỉ số 12, số 3, số 6',
        text: [
          'Ôn lại để làm bài 1 (SGK trang 122): kim ngắn chỉ giờ, kim dài chỉ phút.',
          'Kim dài chỉ số 12: giờ đúng. Kim dài chỉ số 3: 15 phút. Kim dài chỉ số 6: 30 phút.',
        ],
        figure: { type: 'clocks', items: [{ h: 8, m: 0, label: '8 giờ' }, { h: 8, m: 15, label: '8 giờ 15 phút' }, { h: 8, m: 30, label: '8 giờ 30 phút' }] },
        sgkPage: 122,
      },
      {
        title: 'Kim dài chạy tiếp',
        text: ['Đồng hồ đang chỉ 2 giờ 15 phút (kim dài ở số 3).', 'Kim dài chạy tiếp qua số 4, số 5 đến số 6: đồng hồ chỉ 2 giờ 30 phút.'],
        figure: { type: 'clocks', items: [{ h: 2, m: 15, label: 'Lúc đầu' }, { h: 2, m: 30, label: 'Lúc sau' }] },
        sgkPage: 122,
      },
      {
        title: 'Đọc ngày trên tờ lịch',
        assumed: true,
        text: ['Hai ngày được khoanh là ngày 5 và ngày 17 tháng 8.', 'Ngày 5 là thứ Sáu, ngày 17 là thứ Tư.'],
        figure: { type: 'calendar', month: 8, days: 31, start: 0, mark: [5, 17], claims: [[5, 'Thứ Sáu'], [17, 'Thứ Tư']] },
        sgkPage: 122,
      },
      {
        title: 'Trong giờ mở cửa',
        text: ['Vườn bách thú mở cửa từ 7 giờ 30 phút đến 17 giờ.', 'Đến lúc 16:00: vào được. Đến lúc 17:30: không vào được vì đã quá 17 giờ.'],
        figure: { type: 'clocks', items: [{ h: 16, m: 0, digital: true, label: 'Vào được' }, { h: 17, m: 30, digital: true, label: 'Không vào được' }] },
        sgkPage: 123,
      },
      {
        title: 'Hoạt động nào trước?',
        text: ['Môn học lúc 8 giờ diễn ra trước môn học lúc 9 giờ 15 phút.', 'Muốn biết hoạt động nào trước, so sánh thời gian.'],
        figure: { type: 'clocks', items: [{ h: 8, m: 0, label: 'Học hát' }, { h: 9, m: 15, label: 'Học vẽ' }] },
        sgkPage: 123,
      },
    ],
    theory: [
      'Một ngày có 24 giờ. Một giờ có 60 phút.',
      CLOCK_NOTE,
      'Số ngày: tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; tháng 4, 6, 9, 11 có 30 ngày; tháng 2 có 28 hoặc 29 ngày.',
      { title: 'Nhận xét rút ra từ bài tập SGK trang 123', text: 'Hoạt động có thời gian sớm hơn thì diễn ra trước. Muốn biết có vào được không, xem thời gian đến có nằm trong giờ mở cửa không.' },
    ],
    examples: [
      {
        title: 'Đọc đồng hồ',
        problem: 'Đồng hồ chỉ mấy giờ?',
        figure: { type: 'clock', h: 10, m: 30 },
        steps: ['Kim dài chỉ số 6: 30 phút.', 'Kim ngắn nằm giữa số 10 và số 11.'],
        answer: 'Đồng hồ chỉ 10 giờ 30 phút.',
      },
      {
        title: 'Kim dài chạy đến số 3',
        problem: 'Đồng hồ đang chỉ 6 giờ. Kim dài chạy tiếp đến số 3 thì đồng hồ chỉ mấy giờ?',
        figure: { type: 'clocks', items: [{ h: 6, m: 0, label: 'Lúc đầu' }, { h: 6, m: 15, label: 'Lúc sau' }] },
        steps: ['Lúc đầu kim dài chỉ số 12: 6 giờ đúng.', 'Kim dài chạy đến số 3: thêm 15 phút.'],
        answer: 'Đồng hồ chỉ 6 giờ 15 phút.',
      },
      {
        title: 'Ngày đó là thứ mấy?',
        assumed: true,
        problem: 'Trên tờ lịch tháng 10 dưới đây, ngày 20 tháng 10 là thứ mấy?',
        figure: { type: 'calendar', month: 10, days: 31, start: 2, mark: [20], claims: [[20, 'Thứ Hai']] },
        steps: ['Tìm ngày 20 trên tờ lịch.', 'Ngày 20 nằm ở cột thứ Hai.'],
        answer: 'Ngày 20 tháng 10 là thứ Hai (trên tờ lịch này).',
      },
      {
        title: 'Ai vào được?',
        problem: 'Công viên nước mở cửa từ 9 giờ đến 17 giờ. Ba bạn đến lúc 08:30, 10:00 và 16:30. Những bạn nào vào được?',
        figure: { type: 'clocks', items: [{ h: 8, m: 30, digital: true, label: 'Tú' }, { h: 10, m: 0, digital: true, label: 'Hoa' }, { h: 16, m: 30, digital: true, label: 'Bin' }] },
        steps: ['08:30 sớm hơn 9 giờ: công viên chưa mở cửa.', '10:00 và 16:30 ở sau 9 giờ và trước 17 giờ: công viên đang mở cửa.'],
        answer: 'Hoa và Bin vào được.',
      },
    ],
    practice: [
      {
        id: 'b32-p1', type: 'mcq', prompt: 'Đồng hồ đang chỉ như hình. Khi kim dài chạy tiếp qua số 4, số 5 đến số 6 thì đồng hồ chỉ:',
        figure: { type: 'clock', h: 11, m: 15 },
        options: ['11 giờ 30 phút', '12 giờ 15 phút', '12 giờ 30 phút'], answer: '11 giờ 30 phút',
        explain: 'Kim dài chỉ số 6: 30 phút; kim ngắn vẫn chưa đến số 12.',
      },
      { id: 'b32-p2', type: 'fill', prompt: 'Đồng hồ chỉ mấy giờ?', figure: { type: 'clock', h: 5, m: 30 }, check: { kind: 'clockHour' }, tokens: [BLANK, 'giờ 30 phút'], answer: '5' },
      { id: 'b32-p3', type: 'mcq', assumed: true, prompt: 'Trên tờ lịch tháng 12 dưới đây, ngày 25 tháng 12 là thứ mấy?', figure: { type: 'calendar', month: 12, days: 31, start: 0 }, check: { kind: 'weekday', day: 25 }, options: ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], answer: 'Thứ Năm' },
      { id: 'b32-p4', type: 'fill', assumed: true, prompt: 'Trên tờ lịch tháng 12 dưới đây, tháng 12 có mấy ngày Chủ nhật?', figure: { type: 'calendar', month: 12, days: 31, start: 0 }, check: { kind: 'countWeekday', weekday: 6 }, tokens: ['Có', BLANK, 'ngày Chủ nhật'], answer: '4', explain: 'Các ngày Chủ nhật: 7, 14, 21, 28.' },
      { id: 'b32-p5', type: 'order', prompt: 'Sắp xếp các thời điểm trong một ngày theo thứ tự từ sớm đến muộn.', numbers: ['18:15', '06:30', '13:00', '10:30'], direction: 'asc', answer: ['06:30', '10:30', '13:00', '18:15'] },
      {
        id: 'b32-p6', type: 'match', prompt: 'Nối giờ trên đồng hồ điện tử với cách gọi theo buổi.', check: { kind: 'matchTime' },
        items: [
          { left: '18:00', right: '6 giờ chiều' }, { left: '21:00', right: '9 giờ tối' },
          { left: '10:00', right: '10 giờ sáng' }, { left: '23:00', right: '11 giờ đêm' },
        ],
        rightOptions: ['11 giờ đêm', '6 giờ chiều', '10 giờ sáng', '9 giờ tối'],
      },
      { id: 'b32-p7', type: 'operator', prompt: 'Chọn dấu thích hợp.', tokens: ['1 giờ', BLANK, '60 phút'], options: ['>', '<', '='], answer: '=', explain: 'Một giờ có 60 phút.' },
      { id: 'b32-p8', type: 'word', prompt: 'Hôm nay là thứ Hai ngày 23. Hỏi thứ Hai tuần trước là ngày nào?', answer: '16', unit: '', explain: 'Thứ Hai tuần trước là ngày: 23 − 7 = 16.' },
    ],
    application: [
      {
        id: 'b32-a1', type: 'mcq', prompt: 'Giờ học bơi bắt đầu lúc 8 giờ 30 phút sáng. Ba bạn đến bể bơi như hình. Bạn nào đến muộn?',
        figure: { type: 'clocks', items: [{ h: 8, m: 15, digital: true, label: 'Na' }, { h: 8, m: 30, digital: true, label: 'Bo' }, { h: 9, m: 0, digital: true, label: 'Ti' }] },
        options: ['Na', 'Bo', 'Ti'], answer: 'Ti', explain: '09:00 muộn hơn 08:30.',
      },
      {
        id: 'b32-a2', type: 'mcq', prompt: 'Nam nói: “Tháng 9 có 31 ngày”. Nam nói đúng hay sai?',
        options: ['Đúng', 'Sai'], answer: 'Sai', explain: 'Tháng 9 có 30 ngày.',
      },
    ],
    textbook: {
      pages: [122, 123],
      focus: [
        { page: 122, label: 'Kim dài chạy qua số 4, 5, 6; xem lịch tháng 8 và ảnh Rô-bốt' },
        { page: 123, label: 'Giờ mở cửa bảo tàng; giờ học các môn năng khiếu' },
      ],
    },
  },
};
