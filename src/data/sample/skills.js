/**
 * ⚠️ DỮ LIỆU MẪU – KHÔNG PHẢI BÀI TẬP TRONG SGK
 * -------------------------------------------------------------
 * Các "kĩ năng" dưới đây sinh câu hỏi tự động (số ngẫu nhiên) để luyện tập
 * giao diện và cơ chế chấm điểm. Mức độ được ước lượng theo tên bài trong
 * mục lục SGK nhưng CHƯA được giáo viên kiểm duyệt.
 * Khi có ngân hàng câu hỏi đã xác minh, thay thế bằng dữ liệu chính thức.
 */
import { BLANK } from './exerciseTypes.js';
import { randInt, pick, shuffle, uniqueSample } from '../../utils/random.js';
import { formatNumber as fmt } from '../../utils/text.js';

/* ------------------------- tiện ích chung ------------------------- */

const OPS = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  ':': (a, b) => a / b,
};

function numberOptions(rng, ans, spreads = [1, 2, 10]) {
  const cands = new Set();
  spreads.forEach((s) => {
    cands.add(ans + s);
    cands.add(ans - s);
  });
  cands.delete(ans);
  const list = shuffle(rng, [...cands].filter((n) => n >= 0)).slice(0, 3);
  return shuffle(rng, [ans, ...list]).map(String);
}

function textOptions(rng, answer, pool) {
  const others = shuffle(rng, pool.filter((p) => p !== answer)).slice(0, 3);
  return shuffle(rng, [answer, ...others]);
}

const NAMES = ['An', 'Bình', 'Mai', 'Lan', 'Nam', 'Hoa', 'Minh', 'Linh', 'Hà', 'Tuấn'];
const twoNames = (rng) => {
  const [x, y] = shuffle(rng, NAMES);
  return [x, y];
};

/** Sinh câu hỏi từ một "phép tính mẫu" {a, op, b} cho nhiều dạng bài. */
function arithmetic({ fact, word, spreads }) {
  return (rng, type) => {
    if (type === 'match') {
      const facts = uniqueSample(rng, 4, fact, (f) => OPS[f.op](f.a, f.b));
      if (facts.length < 4) return null;
      const items = facts.map((f) => ({
        left: `${fmt(f.a)} ${f.op} ${fmt(f.b)}`,
        right: fmt(OPS[f.op](f.a, f.b)),
      }));
      return {
        type,
        prompt: 'Nối mỗi phép tính với kết quả đúng.',
        items,
        rightOptions: shuffle(rng, items.map((i) => i.right)),
      };
    }

    const f = fact(rng);
    const c = OPS[f.op](f.a, f.b);
    switch (type) {
      case 'fill':
        if (rng() < 0.7) {
          return { type, prompt: 'Điền số thích hợp vào ô trống.', tokens: [fmt(f.a), f.op, fmt(f.b), '=', BLANK], answer: String(c) };
        }
        return { type, prompt: 'Điền số thích hợp vào ô trống.', tokens: [fmt(f.a), f.op, BLANK, '=', fmt(c)], answer: String(f.b) };
      case 'operator':
        return {
          type,
          prompt: 'Chọn dấu phép tính thích hợp.',
          tokens: [fmt(f.a), BLANK, fmt(f.b), '=', fmt(c)],
          options: f.op === '+' || f.op === '−' ? ['+', '−'] : ['×', ':'],
          answer: f.op,
        };
      case 'column':
        if (f.op !== '+' && f.op !== '−') return null;
        return { type, prompt: 'Đặt tính rồi tính.', a: f.a, b: f.b, op: f.op, answer: String(c) };
      case 'mcq':
        return {
          type,
          prompt: `Kết quả của phép tính ${fmt(f.a)} ${f.op} ${fmt(f.b)} là:`,
          options: numberOptions(rng, c, spreads).map((o) => fmt(o)),
          answer: fmt(c),
        };
      case 'word':
        return word ? { type, ...word(rng, f, c) } : null;
      default:
        return null;
    }
  };
}

/** So sánh hai số bằng dấu >, <, =. */
function compareQuestion(rng, a, b) {
  const answer = a > b ? '>' : a < b ? '<' : '=';
  return {
    type: 'operator',
    prompt: 'Chọn dấu thích hợp (>, <, =).',
    tokens: [fmt(a), BLANK, fmt(b)],
    options: ['>', '<', '='],
    answer,
  };
}

function orderQuestion(rng, numbers) {
  const direction = rng() < 0.5 ? 'asc' : 'desc';
  const sorted = [...numbers].sort((x, y) => (direction === 'asc' ? x - y : y - x));
  return {
    type: 'order',
    prompt: direction === 'asc' ? 'Sắp xếp các số theo thứ tự từ bé đến lớn.' : 'Sắp xếp các số theo thứ tự từ lớn đến bé.',
    numbers: shuffle(rng, numbers).map(fmt),
    direction,
    answer: sorted.map(fmt),
  };
}

const factsQuestion = (prompt, tokens, answer) => ({ type: 'fill', prompt, tokens, answer: String(answer) });

/* ---- dữ liệu cho các kĩ năng hình học, thời gian, khả năng (bổ sung để mỗi bài sinh đủ câu KHÁC NHAU) ----
   Mỗi mẫu câu dựa đúng phần Ghi nhớ / Khám phá đã xác minh của bài tương ứng (Bài 25, 27, 29, 46, 47, 66).
   Không chép nguyên văn câu hỏi trong bài học. */

/** Tên đoạn thẳng: chữ cái in hoa trong bảng chữ cái tiếng Việt (không có F, J, W, Z). */
const SEGMENTS = [['A', 'B'], ['C', 'D'], ['E', 'G'], ['H', 'K'], ['M', 'N'], ['P', 'Q']];

/** Các buổi trong ngày theo SGK Bài 29: chiều 13 – 18 giờ, tối 19 – 21 giờ, đêm 22 – 24 giờ. */
const partOfDay = (h) => (h <= 18 ? 'chiều' : h <= 21 ? 'tối' : 'đêm');

/** Đồ vật quen thuộc có dạng khối trụ / khối cầu (theo Bài 46, 47). Biểu tượng chỉ để trang trí. */
const SOLID_OBJECTS = [
  ['⚽', 'Quả bóng', 'Khối cầu'], ['🥫', 'Hộp sữa hình lon', 'Khối trụ'], ['🍊', 'Quả cam', 'Khối cầu'],
  ['🥁', 'Cái trống', 'Khối trụ'], ['🌍', 'Quả địa cầu', 'Khối cầu'], ['🕯️', 'Cây nến', 'Khối trụ'],
  ['⚾', 'Quả bóng chày', 'Khối cầu'], ['🏐', 'Quả bóng chuyền', 'Khối cầu'], [null, 'Viên bi', 'Khối cầu'],
  [null, 'Quả bóng bàn', 'Khối cầu'], [null, 'Khúc gỗ', 'Khối trụ'], [null, 'Ống tre', 'Khối trụ'],
  [null, 'Ống đựng bút', 'Khối trụ'], [null, 'Ống nhựa', 'Khối trụ'], [null, 'Lon nước ngọt', 'Khối trụ'],
];

/** Lấy đồ vật trong hộp / túi (Bài 66): chắc chắn – có thể – không thể. */
const DRAW_THINGS = [['Hộp', 'viên bi', 'bi'], ['Túi', 'viên bi', 'bi'], ['Hộp', 'quả bóng', 'bóng'], ['Túi', 'quả bóng', 'bóng']];
const DRAW_COLORS = ['đỏ', 'xanh', 'vàng', 'tím', 'trắng'];

/* ------------------------- phép tính mẫu ------------------------- */

const factAddNoCarry100 = (rng) => {
  const at = randInt(rng, 1, 8), au = randInt(rng, 0, 8);
  const bt = randInt(rng, 0, 9 - at - 0), bu = randInt(rng, 1, 9 - au);
  return { a: at * 10 + au, op: '+', b: Math.max(1, bt * 10 + bu) };
};
const factSubNoCarry100 = (rng) => {
  const at = randInt(rng, 2, 9), au = randInt(rng, 1, 9);
  const bt = randInt(rng, 0, at - 1), bu = randInt(rng, 0, au);
  return { a: at * 10 + au, op: '−', b: Math.max(1, bt * 10 + bu) };
};
const factAddOver10 = (rng) => {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, Math.max(2, 11 - a), 9);
  return { a, op: '+', b };
};
const factSubOver10 = (rng) => {
  const c = randInt(rng, 11, 18);
  const b = randInt(rng, Math.max(c - 9, (c % 10) + 1), 9);
  return { a: c, op: '−', b };
};
const factAddCarry100 = (rng) => {
  const twoDigit = rng() < 0.5;
  for (;;) {
    const a = randInt(rng, 11, 89);
    const b = twoDigit ? randInt(rng, 11, 89) : randInt(rng, 2, 9);
    if ((a % 10) + (b % 10) >= 10 && a + b <= 100) return { a, op: '+', b };
  }
};
const factSubCarry100 = (rng) => {
  const twoDigit = rng() < 0.5;
  for (;;) {
    const a = randInt(rng, 20, 99);
    const b = twoDigit ? randInt(rng, 11, a - 1) : randInt(rng, 2, 9);
    if (b % 10 > a % 10 && a - b > 0) return { a, op: '−', b };
  }
};
const factAdd1000 = (carry) => (rng) => {
  for (;;) {
    const a = randInt(rng, 100, 899), b = randInt(rng, 10, 899);
    const sum = a + b;
    const hasCarry = (a % 10) + (b % 10) >= 10 || (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) >= 10;
    if (sum <= 1000 && hasCarry === carry) return { a, op: '+', b };
  }
};
const factSub1000 = (carry) => (rng) => {
  for (;;) {
    const a = randInt(rng, 200, 999), b = randInt(rng, 10, a - 50);
    const hasCarry = b % 10 > a % 10 || Math.floor(b / 10) % 10 > Math.floor(a / 10) % 10;
    if (hasCarry === carry) return { a, op: '−', b };
  }
};
const factMul = (tables) => (rng) => ({ a: pick(rng, tables), op: '×', b: randInt(rng, 2, 10) });
const factDiv = (tables) => (rng) => {
  const d = pick(rng, tables), q = randInt(rng, 2, 10);
  return { a: d * q, op: ':', b: d };
};

/* ------------------------- lời văn mẫu ------------------------- */

const wordAddSub = (fixedUnit, things) => (rng, f, c) => {
  const [x, y] = twoNames(rng);
  const thing = pick(rng, things);
  const unit = fixedUnit || thing;
  if (f.op === '+') {
    return {
      prompt: `${x} có ${fmt(f.a)} ${thing}, ${y} có ${fmt(f.b)} ${thing}. Hỏi cả hai bạn có tất cả bao nhiêu ${thing}?`,
      answer: String(c), unit,
    };
  }
  return {
    prompt: `${x} có ${fmt(f.a)} ${thing}, ${x} cho ${y} ${fmt(f.b)} ${thing}. Hỏi ${x} còn lại bao nhiêu ${thing}?`,
    answer: String(c), unit,
  };
};
const wordMul = (rng, f, c) => {
  const item = pick(rng, [['đĩa', 'quả cam'], ['hộp', 'cái bút'], ['lọ', 'bông hoa'], ['túi', 'cái kẹo']]);
  return { prompt: `Mỗi ${item[0]} có ${f.a} ${item[1]}. Hỏi ${f.b} ${item[0]} như vậy có tất cả bao nhiêu ${item[1]}?`, answer: String(c), unit: item[1] };
};
const wordDiv = (rng, f, c) => {
  const item = pick(rng, ['cái kẹo', 'quyển vở', 'quả táo', 'bông hoa']);
  return { prompt: `Có ${f.a} ${item} chia đều cho ${f.b} bạn. Hỏi mỗi bạn được bao nhiêu ${item}?`, answer: String(c), unit: item };
};

/* ------------------------- danh sách kĩ năng ------------------------- */

export const SKILLS = {
  'so-den-100': {
    label: 'Các số đến 100',
    types: ['operator', 'fill', 'order', 'match', 'mcq'],
    make(rng, type) {
      if (type === 'operator') {
        const a = randInt(rng, 10, 99);
        return compareQuestion(rng, a, rng() < 0.2 ? a : randInt(rng, 10, 99));
      }
      if (type === 'fill') {
        const t = randInt(rng, 1, 9), u = randInt(rng, 0, 9);
        return factsQuestion(`Số gồm ${t} chục và ${u} đơn vị là:`, [BLANK], t * 10 + u);
      }
      if (type === 'order') return orderQuestion(rng, uniqueSample(rng, 4, (r) => randInt(r, 10, 99)));
      if (type === 'match') {
        const nums = uniqueSample(rng, 4, (r) => randInt(r, 11, 99));
        const items = nums.map((n) => ({ left: `${Math.floor(n / 10)} chục ${n % 10} đơn vị`, right: String(n) }));
        return { type, prompt: 'Nối cách đọc với số đúng.', items, rightOptions: shuffle(rng, items.map((i) => i.right)) };
      }
      const nums = uniqueSample(rng, 4, (r) => randInt(r, 10, 99));
      const max = rng() < 0.5;
      const ans = String(max ? Math.max(...nums) : Math.min(...nums));
      return { type: 'mcq', prompt: `Số ${max ? 'lớn' : 'bé'} nhất trong các số sau là:`, options: nums.map(String), answer: ans };
    },
  },
  'lien-truoc-sau': {
    label: 'Số liền trước, số liền sau',
    types: ['fill', 'mcq'],
    make(rng, type) {
      const n = randInt(rng, 11, 98);
      const after = rng() < 0.5;
      const ans = after ? n + 1 : n - 1;
      const prompt = `Số liền ${after ? 'sau' : 'trước'} của ${n} là:`;
      if (type === 'fill') return factsQuestion(prompt, [BLANK], ans);
      return { type: 'mcq', prompt, options: numberOptions(rng, ans, [2, 10, after ? 2 : -2]), answer: String(ans) };
    },
  },
  'cong-tru-khong-nho-100': {
    label: 'Cộng, trừ không nhớ trong phạm vi 100',
    types: ['fill', 'operator', 'column', 'match', 'mcq', 'word'],
    make: arithmetic({
      fact: (rng) => (rng() < 0.5 ? factAddNoCarry100(rng) : factSubNoCarry100(rng)),
      word: wordAddSub('', ['quả táo', 'cái bút', 'viên bi', 'quyển truyện']),
    }),
  },
  'hon-kem': {
    label: 'Hơn, kém nhau bao nhiêu',
    types: ['word', 'mcq'],
    make(rng, type) {
      const a = randInt(rng, 20, 99), b = randInt(rng, 10, a - 2);
      const [x, y] = twoNames(rng);
      const prompt = `${x} có ${a} viên bi, ${y} có ${b} viên bi. Hỏi ${x} có nhiều hơn ${y} bao nhiêu viên bi?`;
      if (type === 'word') return { type, prompt, answer: String(a - b), unit: 'viên bi' };
      return { type: 'mcq', prompt: `${a} hơn ${b} bao nhiêu đơn vị?`, options: numberOptions(rng, a - b), answer: String(a - b) };
    },
  },
  'cong-qua-10': {
    label: 'Phép cộng qua 10 trong phạm vi 20',
    types: ['fill', 'operator', 'match', 'mcq', 'word'],
    make: arithmetic({ fact: factAddOver10, word: wordAddSub('', ['bông hoa', 'con cá', 'cái kẹo']) }),
  },
  'tru-qua-10': {
    label: 'Phép trừ qua 10 trong phạm vi 20',
    types: ['fill', 'operator', 'match', 'mcq', 'word'],
    make: arithmetic({ fact: factSubOver10, word: wordAddSub('', ['quả cam', 'cái bánh', 'quyển vở']) }),
  },
  'them-bot': {
    label: 'Bài toán thêm, bớt',
    types: ['word'],
    make(rng) {
      if (rng() < 0.5) {
        const f = factAddOver10(rng);
        return { type: 'word', prompt: `Trên cành có ${f.a} con chim, có thêm ${f.b} con chim bay đến. Hỏi trên cành có tất cả bao nhiêu con chim?`, answer: String(f.a + f.b), unit: 'con chim' };
      }
      const f = factSubOver10(rng);
      return { type: 'word', prompt: `Trong bể có ${f.a} con cá, người ta vớt ra ${f.b} con cá. Hỏi trong bể còn lại bao nhiêu con cá?`, answer: String(f.a - f.b), unit: 'con cá' };
    },
  },
  'nhieu-hon-it-hon': {
    label: 'Bài toán nhiều hơn, ít hơn',
    types: ['word'],
    make(rng) {
      const [x, y] = twoNames(rng);
      if (rng() < 0.5) {
        const f = factAddOver10(rng);
        return { type: 'word', prompt: `${x} gấp được ${f.a} ngôi sao, ${y} gấp được nhiều hơn ${x} ${f.b} ngôi sao. Hỏi ${y} gấp được bao nhiêu ngôi sao?`, answer: String(f.a + f.b), unit: 'ngôi sao' };
      }
      const f = factSubOver10(rng);
      return { type: 'word', prompt: `${x} có ${f.a} nhãn vở, ${y} có ít hơn ${x} ${f.b} nhãn vở. Hỏi ${y} có bao nhiêu nhãn vở?`, answer: String(f.a - f.b), unit: 'nhãn vở' };
    },
  },
  'ki-lo-gam': {
    label: 'Ki-lô-gam',
    types: ['fill', 'word', 'operator'],
    make(rng, type) {
      const a = randInt(rng, 5, 40), b = randInt(rng, 2, 30);
      if (type === 'operator') return compareQuestion(rng, a, b === a ? b + 1 : b);
      if (type === 'fill') return factsQuestion('Tính.', [`${a} kg`, '+', `${b} kg`, '=', BLANK, 'kg'], a + b);
      return { type: 'word', prompt: `Bao gạo nặng ${a} kg, bao ngô nặng ${b} kg. Hỏi cả hai bao nặng bao nhiêu ki-lô-gam?`, answer: String(a + b), unit: 'kg' };
    },
  },
  lit: {
    label: 'Lít',
    types: ['fill', 'word'],
    make(rng, type) {
      const a = randInt(rng, 10, 40), b = randInt(rng, 2, a - 1);
      if (type === 'fill') return factsQuestion('Tính.', [`${a} l`, '−', `${b} l`, '=', BLANK, 'l'], a - b);
      return { type: 'word', prompt: `Thùng có ${a} l nước, đã dùng hết ${b} l nước. Hỏi trong thùng còn lại bao nhiêu lít nước?`, answer: String(a - b), unit: 'l' };
    },
  },
  'cong-co-nho-100': {
    label: 'Phép cộng có nhớ trong phạm vi 100',
    types: ['column', 'fill', 'mcq', 'match', 'word'],
    make: arithmetic({ fact: factAddCarry100, word: wordAddSub('', ['cây', 'quả trứng', 'quyển sách']) }),
  },
  'tru-co-nho-100': {
    label: 'Phép trừ có nhớ trong phạm vi 100',
    types: ['column', 'fill', 'mcq', 'match', 'word'],
    make: arithmetic({ fact: factSubCarry100, word: wordAddSub('', ['cái bánh', 'tờ giấy màu', 'quả bóng']) }),
  },
  'hinh-phang': {
    label: 'Hình phẳng',
    types: ['mcq', 'fill', 'operator', 'word'],
    make(rng, type) {
      const [[p1, q1], [p2, q2]] = shuffle(rng, SEGMENTS);
      if (type === 'fill') {
        // Đo độ dài đoạn thẳng: đặt vạch 0 của thước trùng với một đầu, đầu kia ở vạch nào thì dài bấy nhiêu cm (Bài 25, 27)
        const n = randInt(rng, 2, 12);
        return factsQuestion(`Đặt vạch 0 của thước trùng với điểm ${p1}. Điểm ${q1} ở đúng vạch ${n} của thước. Đoạn thẳng ${p1}${q1} dài bao nhiêu xăng-ti-mét?`, [`${p1}${q1}`, '=', BLANK, 'cm'], n);
      }
      if (type === 'operator') {
        const a = randInt(rng, 2, 15);
        const b = rng() < 0.2 ? a : randInt(rng, 2, 15);
        return { ...compareQuestion(rng, a, b), prompt: `So sánh độ dài hai đoạn thẳng: ${p1}${q1} dài ${a} cm, ${p2}${q2} dài ${b} cm. Chọn dấu thích hợp (>, <, =).`, tokens: [`${a} cm`, BLANK, `${b} cm`] };
      }
      if (type === 'word') {
        const a = randInt(rng, 6, 15), b = randInt(rng, 2, 5);
        if (rng() < 0.5) {
          return { type, prompt: `Đoạn thẳng ${p1}${q1} dài ${a} cm. Đoạn thẳng ${p2}${q2} dài hơn đoạn thẳng ${p1}${q1} ${b} cm. Hỏi đoạn thẳng ${p2}${q2} dài bao nhiêu xăng-ti-mét?`, answer: String(a + b), unit: 'cm' };
        }
        return { type, prompt: `Đoạn thẳng ${p1}${q1} dài ${a} cm. Đoạn thẳng ${p2}${q2} ngắn hơn đoạn thẳng ${p1}${q1} ${b} cm. Hỏi đoạn thẳng ${p2}${q2} dài bao nhiêu xăng-ti-mét?`, answer: String(a - b), unit: 'cm' };
      }
      if (rng() < 0.35) {
        // Vẽ đoạn thẳng có độ dài cho trước (4 bước, Bài 27)
        const n = randInt(rng, 3, 12);
        return {
          type: 'mcq',
          prompt: `Em vẽ đoạn thẳng ${p1}${q1} dài ${n} cm: chấm điểm ${p1}, đặt vạch 0 của thước trùng với điểm ${p1}. Em chấm điểm ${q1} ở vạch nào của thước?`,
          options: shuffle(rng, [`Vạch ${n}`, `Vạch ${n - 1}`, `Vạch ${n + 1}`, 'Vạch 0']),
          answer: `Vạch ${n}`,
        };
      }
      const q = pick(rng, [
        { prompt: 'Hình tứ giác có mấy cạnh?', answer: '4', options: ['3', '4', '5', '6'] },
        { prompt: 'Ba điểm cùng nằm trên một đường thẳng được gọi là:', answer: 'Ba điểm thẳng hàng', options: ['Ba điểm thẳng hàng', 'Đường gấp khúc', 'Đường cong', 'Hình tứ giác'] },
        { prompt: 'Đoạn thẳng AB có mấy điểm đầu mút?', answer: '2', options: ['1', '2', '3', '4'] },
        { prompt: 'Hình tứ giác có mấy đỉnh?', answer: '4', options: ['2', '3', '4', '5'] },
        { prompt: 'Ta dùng gì để đặt tên điểm?', answer: 'Chữ cái in hoa', options: ['Chữ cái in hoa', 'Chữ số', 'Dấu phép tính'] },
        { prompt: 'Muốn kiểm tra ba điểm có thẳng hàng hay không, em có thể dùng:', answer: 'Thước thẳng', options: ['Thước thẳng', 'Cân đĩa', 'Đồng hồ'] },
        { prompt: 'Khi đo độ dài đoạn thẳng, vạch 0 của thước phải đặt trùng với:', answer: 'Một đầu của đoạn thẳng', options: ['Một đầu của đoạn thẳng', 'Điểm ở giữa đoạn thẳng', 'Bất kì điểm nào'] },
        { prompt: 'Đường nào được vẽ kéo dài qua hai điểm, không dừng lại ở hai điểm đó?', answer: 'Đường thẳng', options: ['Đường thẳng', 'Đoạn thẳng', 'Đường cong'] },
        { prompt: 'Chiếc cầu vồng trên bầu trời có dạng đường gì?', answer: 'Đường cong', options: ['Đường cong', 'Đường thẳng', 'Đoạn thẳng'] },
        { prompt: 'Gấp tờ giấy hình vuông theo hai đường chéo rồi cắt ra, em được các hình gì?', answer: 'Hình tam giác', options: ['Hình tam giác', 'Hình tròn', 'Hình chữ nhật'] },
      ]);
      return { type: 'mcq', prompt: q.prompt, options: shuffle(rng, q.options), answer: q.answer };
    },
  },
  'gap-khuc': {
    label: 'Đường gấp khúc',
    types: ['fill', 'mcq', 'word'],
    make(rng, type) {
      const a = randInt(rng, 2, 9), b = randInt(rng, 2, 9), c = randInt(rng, 2, 9);
      const total = a + b + c;
      const prompt = `Đường gấp khúc ABCD có AB = ${a} cm, BC = ${b} cm, CD = ${c} cm. Độ dài đường gấp khúc ABCD là:`;
      if (type === 'fill') return factsQuestion(prompt, [BLANK, 'cm'], total);
      if (type === 'mcq') return { type, prompt, options: numberOptions(rng, total, [1, 2, 3]).map((o) => `${o} cm`), answer: `${total} cm` };
      return { type: 'word', prompt: `Một con kiến bò theo đường gấp khúc gồm ba đoạn dài ${a} cm, ${b} cm và ${c} cm. Hỏi con kiến đã bò được bao nhiêu xăng-ti-mét?`, answer: String(total), unit: 'cm' };
    },
  },
  'gio-phut': {
    label: 'Ngày – giờ, giờ – phút',
    types: ['fill', 'mcq'],
    make(rng, type) {
      if (type === 'fill') {
        const r = rng();
        if (r < 0.2) {
          return rng() < 0.5
            ? factsQuestion('Điền số thích hợp.', ['1 ngày', '=', BLANK, 'giờ'], 24)
            : factsQuestion('Điền số thích hợp.', ['1 giờ', '=', BLANK, 'phút'], 60);
        }
        if (r < 0.6) {
          // Cách gọi giờ theo buổi (Bài 29): 13 giờ còn gọi là 1 giờ chiều, 19 giờ – 7 giờ tối, 22 giờ – 10 giờ đêm
          const h = randInt(rng, 13, 23);
          return factsQuestion('Điền số thích hợp.', [`${h - 12} giờ ${partOfDay(h)}`, 'còn gọi là', BLANK, 'giờ'], h);
        }
        // Đồng hồ kim: kim ngắn chỉ giờ, kim dài chỉ số 12 là giờ đúng (Bài 29)
        const h = randInt(rng, 1, 12);
        return factsQuestion(`Kim ngắn chỉ số ${h}, kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?`, [BLANK, 'giờ'], h);
      }
      const h = randInt(rng, 13, 23);
      const k = h - 12, part = partOfDay(h);
      const ans = `${k} giờ ${part}`;
      const near = shuffle(rng, [k - 2, k - 1, k + 1, k + 2].filter((x) => x >= 1 && x <= 12)).slice(0, 2);
      return { type: 'mcq', prompt: `${h} giờ còn gọi là:`, options: shuffle(rng, [ans, `${k} giờ sáng`, ...near.map((x) => `${x} giờ ${part}`)]), answer: ans };
    },
  },
  'ngay-thang': {
    label: 'Ngày – tháng',
    types: ['mcq', 'fill'],
    make(rng, type) {
      if (type === 'fill') {
        const d = randInt(rng, 1, 20);
        return factsQuestion(`Hôm nay là thứ Hai ngày ${d}. Thứ Hai tuần sau là ngày:`, [BLANK], d + 7);
      }
      const m = pick(rng, [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      const days = [4, 6, 9, 11].includes(m) ? 30 : 31;
      return { type: 'mcq', prompt: `Tháng ${m} có bao nhiêu ngày?`, options: ['28', '29', '30', '31'], answer: String(days) };
    },
  },
  nhan: {
    label: 'Phép nhân',
    types: ['fill', 'operator', 'match', 'mcq', 'word'],
    make(rng, type) {
      if (type === 'mcq' && rng() < 0.5) {
        const a = pick(rng, [2, 5]), n = randInt(rng, 2, 5);
        const sum = Array(n).fill(a).join(' + ');
        const opts = shuffle(rng, [`${a} × ${n}`, `${n} × ${n}`, `${a} + ${n}`, `${a} × ${n + 1}`]);
        return { type, prompt: `Tổng ${sum} viết thành phép nhân là:`, options: [...new Set(opts)], answer: `${a} × ${n}` };
      }
      return arithmetic({ fact: factMul([2, 5]), word: wordMul })(rng, type);
    },
  },
  'thua-so-tich': {
    label: 'Thừa số, tích',
    types: ['mcq', 'fill'],
    make(rng, type) {
      const f = factMul([2, 5])(rng);
      const c = f.a * f.b;
      if (type === 'fill') return factsQuestion(`Tích của ${f.a} và ${f.b} là:`, [BLANK], c);
      const askProduct = rng() < 0.5;
      return {
        type: 'mcq',
        prompt: `Trong phép nhân ${f.a} × ${f.b} = ${c}, số ${askProduct ? c : f.a} được gọi là:`,
        options: ['Thừa số', 'Tích', 'Tổng', 'Hiệu'],
        answer: askProduct ? 'Tích' : 'Thừa số',
      };
    },
  },
  'nhan-2': { label: 'Bảng nhân 2', types: ['fill', 'match', 'mcq', 'word'], make: arithmetic({ fact: factMul([2]), word: wordMul }) },
  'nhan-5': { label: 'Bảng nhân 5', types: ['fill', 'match', 'mcq', 'word'], make: arithmetic({ fact: factMul([5]), word: wordMul }) },
  chia: {
    label: 'Phép chia',
    types: ['fill', 'operator', 'match', 'mcq', 'word'],
    make: arithmetic({ fact: factDiv([2, 5]), word: wordDiv }),
  },
  'so-bi-chia': {
    label: 'Số bị chia, số chia, thương',
    types: ['mcq', 'fill'],
    make(rng, type) {
      const f = factDiv([2, 5])(rng);
      const q = f.a / f.b;
      if (type === 'fill') return factsQuestion(`Số bị chia là ${f.a}, số chia là ${f.b}. Thương là:`, [BLANK], q);
      const which = pick(rng, [[f.a, 'Số bị chia'], [f.b, 'Số chia'], [q, 'Thương']]);
      return {
        type: 'mcq',
        prompt: `Trong phép chia ${f.a} : ${f.b} = ${q}, số ${which[0]} được gọi là:`,
        options: ['Số bị chia', 'Số chia', 'Thương', 'Tích'],
        answer: which[1],
      };
    },
  },
  'chia-2': { label: 'Bảng chia 2', types: ['fill', 'match', 'mcq', 'word'], make: arithmetic({ fact: factDiv([2]), word: wordDiv }) },
  'chia-5': { label: 'Bảng chia 5', types: ['fill', 'match', 'mcq', 'word'], make: arithmetic({ fact: factDiv([5]), word: wordDiv }) },
  'hinh-khoi': {
    label: 'Khối trụ, khối cầu',
    types: ['mcq', 'fill'],
    make(rng, type) {
      if (type === 'fill') {
        // Đếm khối trụ / khối cầu trong một nhóm đồ vật (Bài 46, 47) – tên đồ vật nằm trong đề để không phải đoán hình
        const shape = rng() < 0.5 ? 'Khối cầu' : 'Khối trụ';
        const objs = shuffle(rng, SOLID_OBJECTS).slice(0, randInt(rng, 4, 5));
        const count = objs.filter((o) => o[2] === shape).length;
        if (count === 0) return null;
        const names = objs.map((o) => o[1].charAt(0).toLowerCase() + o[1].slice(1)).join(', ');
        return factsQuestion(`Có các đồ vật: ${names}. Có bao nhiêu đồ vật có dạng ${shape.toLowerCase()}?`, [BLANK, 'đồ vật'], count);
      }
      const obj = pick(rng, SOLID_OBJECTS);
      return { type: 'mcq', ...(obj[0] ? { visual: obj[0] } : {}), prompt: `${obj[1]} có dạng khối gì?`, options: ['Khối trụ', 'Khối cầu'], answer: obj[2] };
    },
  },
  'don-vi-chuc-tram': {
    label: 'Đơn vị, chục, trăm, nghìn',
    types: ['fill', 'mcq'],
    make(rng, type) {
      const facts = [
        [['1 chục', '=', BLANK, 'đơn vị'], 10], [['1 trăm', '=', BLANK, 'chục'], 10],
        [['1 nghìn', '=', BLANK, 'trăm'], 10], [['1 trăm', '=', BLANK, 'đơn vị'], 100],
      ];
      if (type === 'fill') {
        const [tokens, ans] = pick(rng, facts);
        return factsQuestion('Điền số thích hợp.', tokens, ans);
      }
      const k = randInt(rng, 2, 9);
      return { type: 'mcq', prompt: `${k} trăm bằng bao nhiêu chục?`, options: shuffle(rng, [String(k), String(k * 10), String(k * 100), String(k + 10)]), answer: String(k * 10) };
    },
  },
  'tron-tram-chuc': {
    label: 'Số tròn trăm, tròn chục',
    types: ['operator', 'order', 'fill'],
    make(rng, type) {
      const roundTens = (r) => randInt(r, 10, 99) * 10;
      if (type === 'operator') {
        const a = roundTens(rng);
        return compareQuestion(rng, a, rng() < 0.2 ? a : roundTens(rng));
      }
      if (type === 'order') return orderQuestion(rng, uniqueSample(rng, 4, (r) => randInt(r, 1, 9) * 100));
      const h = randInt(rng, 1, 8) * 100;
      return factsQuestion(`Số tròn trăm liền sau ${h} là:`, [BLANK], h + 100);
    },
  },
  'so-ba-chu-so': {
    label: 'Số có ba chữ số',
    types: ['fill', 'match', 'mcq'],
    make(rng, type) {
      const h = randInt(rng, 1, 9), t = randInt(rng, 0, 9), u = randInt(rng, 0, 9);
      const n = h * 100 + t * 10 + u;
      if (type === 'fill') {
        if (rng() < 0.5) return factsQuestion(`Số gồm ${h} trăm, ${t} chục và ${u} đơn vị là:`, [BLANK], n);
        return factsQuestion('Viết số thành tổng các trăm, chục, đơn vị.', [String(n), '=', String(h * 100), '+', BLANK, '+', String(u)], t * 10);
      }
      if (type === 'match') {
        const nums = uniqueSample(rng, 4, (r) => randInt(r, 100, 999));
        const items = nums.map((x) => ({ left: `${Math.floor(x / 100)} trăm ${Math.floor(x / 10) % 10} chục ${x % 10} đơn vị`, right: String(x) }));
        return { type, prompt: 'Nối mỗi cách viết với số đúng.', items, rightOptions: shuffle(rng, items.map((i) => i.right)) };
      }
      return { type: 'mcq', prompt: `Chữ số hàng chục của số ${n} là:`, options: [...new Set([String(t), String(h), String(u), String((t + 1) % 10), String((t + 2) % 10)])].slice(0, 4).sort(), answer: String(t) };
    },
  },
  'so-sanh-1000': {
    label: 'So sánh các số có ba chữ số',
    types: ['operator', 'order', 'mcq'],
    make(rng, type) {
      if (type === 'operator') {
        const a = randInt(rng, 100, 999);
        const b = rng() < 0.2 ? a : rng() < 0.5 ? a + pick(rng, [-10, 10, -1, 1, 100, -100]) : randInt(rng, 100, 999);
        return compareQuestion(rng, a, Math.min(999, Math.max(100, b)));
      }
      if (type === 'order') return orderQuestion(rng, uniqueSample(rng, 4, (r) => randInt(r, 100, 999)));
      const nums = uniqueSample(rng, 4, (r) => randInt(r, 100, 999));
      return { type: 'mcq', prompt: 'Số lớn nhất trong các số sau là:', options: nums.map(String), answer: String(Math.max(...nums)) };
    },
  },
  'do-dai': {
    label: 'Đề-xi-mét, mét, ki-lô-mét',
    types: ['fill', 'mcq', 'word'],
    make(rng, type) {
      if (type === 'fill') {
        const k = randInt(rng, 2, 9);
        const facts = [
          [['1 dm', '=', BLANK, 'cm'], 10], [['1 m', '=', BLANK, 'dm'], 10], [['1 m', '=', BLANK, 'cm'], 100],
          [['1 km', '=', BLANK, 'm'], 1000], [[`${k} dm`, '=', BLANK, 'cm'], k * 10], [[`${k} m`, '=', BLANK, 'dm'], k * 10],
        ];
        const [tokens, ans] = pick(rng, facts);
        return factsQuestion('Điền số thích hợp.', tokens, ans);
      }
      if (type === 'mcq') {
        const q = pick(rng, [
          ['Đơn vị thích hợp để đo quãng đường giữa hai thành phố là:', 'km'],
          ['Đơn vị thích hợp để đo chiều dài chiếc bút chì là:', 'cm'],
          ['Đơn vị thích hợp để đo chiều dài lớp học là:', 'm'],
        ]);
        return { type, prompt: q[0], options: ['cm', 'dm', 'm', 'km'], answer: q[1] };
      }
      const a = randInt(rng, 20, 90), b = randInt(rng, 5, a - 5);
      return { type: 'word', prompt: `Sợi dây dài ${a} dm, cắt đi ${b} dm. Hỏi sợi dây còn lại dài bao nhiêu đề-xi-mét?`, answer: String(a - b), unit: 'dm' };
    },
  },
  'tien-viet-nam': {
    label: 'Tiền Việt Nam',
    types: ['word', 'mcq'],
    make(rng, type) {
      const notes = [100, 200, 500, 1000];
      const [a, b] = shuffle(rng, notes);
      const ans = a + b;
      if (type === 'mcq') {
        return { type, prompt: `Có 1 tờ ${fmt(a)} đồng và 1 tờ ${fmt(b)} đồng. Có tất cả:`, options: numberOptions(rng, ans, [100, 200, 500]).map((o) => `${fmt(o)} đồng`), answer: `${fmt(ans)} đồng` };
      }
      return { type: 'word', prompt: `Mẹ cho ${pick(rng, NAMES)} 1 tờ ${fmt(a)} đồng và 1 tờ ${fmt(b)} đồng. Hỏi bạn ấy có tất cả bao nhiêu tiền?`, answer: String(ans), unit: 'đồng' };
    },
  },
  'cong-1000-khong-nho': { label: 'Cộng không nhớ trong phạm vi 1 000', types: ['column', 'fill', 'mcq', 'word'], make: arithmetic({ fact: factAdd1000(false), spreads: [1, 10, 100], word: wordAddSub('', ['quyển sách', 'cây']) }) },
  'cong-1000-co-nho': { label: 'Cộng có nhớ trong phạm vi 1 000', types: ['column', 'fill', 'mcq', 'word'], make: arithmetic({ fact: factAdd1000(true), spreads: [1, 10, 100], word: wordAddSub('', ['quyển sách', 'cây']) }) },
  'tru-1000-khong-nho': { label: 'Trừ không nhớ trong phạm vi 1 000', types: ['column', 'fill', 'mcq', 'word'], make: arithmetic({ fact: factSub1000(false), spreads: [1, 10, 100], word: wordAddSub('', ['viên gạch', 'tờ giấy']) }) },
  'tru-1000-co-nho': { label: 'Trừ có nhớ trong phạm vi 1 000', types: ['column', 'fill', 'mcq', 'word'], make: arithmetic({ fact: factSub1000(true), spreads: [1, 10, 100], word: wordAddSub('', ['viên gạch', 'tờ giấy']) }) },
  'kiem-dem': {
    label: 'Kiểm đếm số liệu',
    types: ['fill', 'mcq'],
    make(rng, type) {
      const kinds = shuffle(rng, [['🍎', 'táo'], ['🍌', 'chuối'], ['🍊', 'cam'], ['🍐', 'lê']]).slice(0, 3);
      const counts = uniqueSample(rng, 3, (r) => randInt(r, 2, 7));
      const visual = shuffle(rng, kinds.flatMap(([e], i) => Array(counts[i]).fill(e))).join(' ');
      if (type === 'fill') {
        const i = randInt(rng, 0, 2);
        return { ...factsQuestion(`Đếm xem có bao nhiêu quả ${kinds[i][1]} ${kinds[i][0]}?`, [BLANK, 'quả'], counts[i]), visual };
      }
      const imax = counts.indexOf(Math.max(...counts));
      return { type: 'mcq', visual, prompt: 'Loại quả nào có nhiều nhất?', options: kinds.map((k) => `Quả ${k[1]}`), answer: `Quả ${kinds[imax][1]}` };
    },
  },
  'chac-chan-co-the': {
    label: 'Chắc chắn, có thể, không thể',
    types: ['mcq'],
    make(rng) {
      const r = rng();
      let q;
      if (r < 0.25) {
        q = pick(rng, [
          ['Hộp chỉ có bi đỏ. Lấy ra 1 viên bi, viên bi đó ___ là bi đỏ.', 'chắc chắn'],
          ['Hộp chỉ có bi đỏ. Lấy ra 1 viên bi, viên bi đó ___ là bi xanh.', 'không thể'],
          ['Hộp có bi đỏ và bi xanh. Lấy ra 1 viên bi, viên bi đó ___ là bi xanh.', 'có thể'],
          ['Túi chỉ có kẹo cam. Lấy ra 1 cái kẹo, cái kẹo đó ___ là kẹo cam.', 'chắc chắn'],
          ['Túi có kẹo cam và kẹo dâu. Lấy ra 1 cái kẹo, cái kẹo đó ___ là kẹo dâu.', 'có thể'],
        ]);
      } else if (r < 0.8) {
        // Bài 66: mọi đồ vật đều màu đó → chắc chắn; chỉ một số → có thể; không có màu đó → không thể
        const [box, unit, short] = pick(rng, DRAW_THINGS);
        const [c1, c2, c3] = shuffle(rng, DRAW_COLORS);
        const onlyOne = rng() < 0.5;
        const inside = onlyOne ? `${box} chỉ có ${short} ${c1}.` : `${box} có ${short} ${c1} và ${short} ${c2}.`;
        const asked = pick(rng, onlyOne ? [c1, c2] : [c1, c2, c3]);
        const answer = onlyOne ? (asked === c1 ? 'chắc chắn' : 'không thể') : asked === c3 ? 'không thể' : 'có thể';
        q = [`${inside} Lấy ra 1 ${unit}, ${unit} đó ___ là ${short} ${asked}.`, answer];
      } else {
        // Bài 66: xúc xắc 6 mặt (1 đến 6 chấm) – nghĩ đến mọi mặt có thể xuất hiện
        const dice = 'Gieo một con xúc xắc 6 mặt (có từ 1 đến 6 chấm).';
        if (rng() < 0.75) {
          const n = randInt(rng, 1, 9);
          q = [`${dice} Mặt trên ___ có ${n} chấm.`, n <= 6 ? 'có thể' : 'không thể'];
        } else {
          q = [`${dice} Mặt trên ___ có ít hơn ${randInt(rng, 7, 10)} chấm.`, 'chắc chắn'];
        }
      }
      return { type: 'mcq', prompt: `Chọn từ thích hợp: ${q[0]}`, options: ['chắc chắn', 'có thể', 'không thể'], answer: q[1] };
    },
  },
};

/**
 * Ánh xạ bài học → kĩ năng luyện tập (DỮ LIỆU MẪU, ước lượng theo tên bài).
 * Bài không có trong bảng sẽ không có bài tập.
 */
const MIX_100 = ['cong-qua-10', 'tru-qua-10', 'cong-co-nho-100', 'tru-co-nho-100'];
const MIX_1000 = ['cong-1000-khong-nho', 'cong-1000-co-nho', 'tru-1000-khong-nho', 'tru-1000-co-nho'];
export const LESSON_SKILLS = {
  'bai-1': ['so-den-100'], 'bai-2': ['lien-truoc-sau', 'so-den-100'], 'bai-3': ['cong-tru-khong-nho-100'],
  'bai-4': ['hon-kem'], 'bai-5': ['cong-tru-khong-nho-100'], 'bai-6': ['so-den-100', 'cong-tru-khong-nho-100', 'hon-kem'],
  'bai-7': ['cong-qua-10'], 'bai-8': ['cong-qua-10'], 'bai-9': ['them-bot'], 'bai-10': ['cong-qua-10', 'them-bot'],
  'bai-11': ['tru-qua-10'], 'bai-12': ['tru-qua-10'], 'bai-13': ['nhieu-hon-it-hon'], 'bai-14': ['cong-qua-10', 'tru-qua-10', 'nhieu-hon-it-hon'],
  'bai-15': ['ki-lo-gam'], 'bai-16': ['lit'], 'bai-17': ['ki-lo-gam', 'lit'], 'bai-18': ['ki-lo-gam', 'lit'],
  'bai-19': ['cong-co-nho-100'], 'bai-20': ['cong-co-nho-100'], 'bai-21': ['cong-co-nho-100'],
  'bai-22': ['tru-co-nho-100'], 'bai-23': ['tru-co-nho-100'], 'bai-24': ['cong-co-nho-100', 'tru-co-nho-100'],
  'bai-25': ['hinh-phang'], 'bai-26': ['gap-khuc', 'hinh-phang'], 'bai-27': ['hinh-phang'], 'bai-28': ['hinh-phang', 'gap-khuc'],
  'bai-29': ['gio-phut'], 'bai-30': ['ngay-thang'], 'bai-31': ['gio-phut', 'ngay-thang'], 'bai-32': ['gio-phut', 'ngay-thang'],
  'bai-33': MIX_100, 'bai-34': ['hinh-phang', 'gap-khuc'], 'bai-35': ['ki-lo-gam', 'lit', 'gio-phut', 'ngay-thang'],
  'bai-36': [...MIX_100, 'gap-khuc', 'ki-lo-gam'],
  'bai-37': ['nhan'], 'bai-38': ['thua-so-tich', 'nhan'], 'bai-39': ['nhan-2'], 'bai-40': ['nhan-5'], 'bai-41': ['chia'],
  'bai-42': ['so-bi-chia', 'chia'], 'bai-43': ['chia-2'], 'bai-44': ['chia-5'], 'bai-45': ['nhan', 'chia'],
  'bai-46': ['hinh-khoi'], 'bai-47': ['hinh-khoi'],
  'bai-48': ['don-vi-chuc-tram'], 'bai-49': ['tron-tram-chuc'], 'bai-50': ['tron-tram-chuc'], 'bai-51': ['so-ba-chu-so'],
  'bai-52': ['so-ba-chu-so'], 'bai-53': ['so-sanh-1000'], 'bai-54': ['so-ba-chu-so', 'so-sanh-1000', 'tron-tram-chuc'],
  'bai-55': ['do-dai'], 'bai-56': ['tien-viet-nam'], 'bai-57': ['do-dai'], 'bai-58': ['do-dai', 'tien-viet-nam'],
  'bai-59': ['cong-1000-khong-nho'], 'bai-60': ['cong-1000-co-nho'], 'bai-61': ['tru-1000-khong-nho'], 'bai-62': ['tru-1000-co-nho'], 'bai-63': MIX_1000,
  'bai-64': ['kiem-dem'], 'bai-65': ['kiem-dem'], 'bai-66': ['chac-chan-co-the'], 'bai-67': ['kiem-dem'],
  'bai-68': ['so-ba-chu-so', 'so-sanh-1000'], 'bai-69': MIX_100, 'bai-70': MIX_1000, 'bai-71': ['nhan', 'chia'],
  'bai-72': ['hinh-phang', 'gap-khuc', 'hinh-khoi'], 'bai-73': ['do-dai', 'ki-lo-gam', 'lit', 'gio-phut', 'tien-viet-nam'],
  'bai-74': ['kiem-dem', 'chac-chan-co-the'], 'bai-75': ['so-sanh-1000', 'nhan', 'chia', 'cong-1000-co-nho', 'tru-1000-co-nho'],
};
