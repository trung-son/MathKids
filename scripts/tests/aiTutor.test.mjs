// Kiểm thử DỊCH VỤ GỌI TRỢ LÝ AI (src/services/aiTutor.js) – không cần mạng: fetch / Firebase Auth đều giả lập.
// Token, chưa đăng nhập, hết hạn, không hợp lệ, 401 (làm mới + thử lại ĐÚNG một lần), 403, 429, 500, mất mạng,
// quá giờ, phản hồi sai dạng, huỷ, không gửi khi chưa cấu hình.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAiClient, getIdToken, normalizeEndpoint, interpretResponse, AiError, aiConfigured, askAi, AI_API_URL } from '../../src/services/aiTutor.js';

const URL_OK = 'https://mathkids-ai-api.example.workers.dev/v1/ai';
const OK_BODY = { ok: true, reply: 'Em thử đếm thêm từ 7 nhé.', quota: { userRemaining: 19, userLimit: 20, resetAt: '2026-12-14T00:00:00.000Z' }, usage: { neurons: 12.5, estimated: false }, model: 'gemma-4-26b-a4b' };

const jsonRes = (status, body, headers = {}) => new Response(body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

/** fetch giả: lần lượt trả các phản hồi trong `queue` (hàm hoặc Response), ghi lại các lần gọi. */
function fakeFetch(...queue) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const next = queue.length > 1 ? queue.shift() : queue[0];
    return typeof next === 'function' ? next(url, init) : next.clone();
  };
  fn.calls = calls;
  return fn;
}

/** getToken giả: token khác nhau mỗi lần, ghi lại forceRefresh / expectUid. */
function fakeToken() {
  const calls = [];
  const fn = async (opts = {}) => {
    calls.push(opts);
    return `token-${calls.length}${opts.forceRefresh ? '-moi' : ''}`;
  };
  fn.calls = calls;
  return fn;
}

const hangUntilAbort = (url, init) => new Promise((_, reject) => {
  init.signal.addEventListener('abort', () => reject(new DOMException('The operation was aborted.', 'AbortError')));
});

const ask = (client, payload = { mode: 'tutor', message: '7 + 5 bằng mấy?' }, opts) => client.ask(payload, opts);
async function code(promise) {
  try { await promise; } catch (e) { assert.ok(e instanceof AiError, `lỗi phải là AiError, nhận ${e}`); return e; }
  assert.fail('phải báo lỗi');
}

/* ------------------------------- Token Firebase ------------------------------- */

function fakeAuth({ user = { uid: 'u1' }, tokenImpl } = {}) {
  const state = { ready: false, forced: [] };
  const auth = {
    authStateReady: async () => { state.ready = true; },
    get currentUser() {
      if (!state.ready) return null; // giống Firebase: trước authStateReady chưa biết ai đăng nhập
      return user && { uid: user.uid, getIdToken: async (force) => { state.forced.push(force); return tokenImpl ? tokenImpl(force) : `id-${force ? 'moi' : 'cu'}`; } };
    },
  };
  return { load: async () => ({ auth }), state };
}

test('AT1. Lấy token: đợi Firebase khôi phục phiên; chưa đăng nhập; đổi tài khoản; hết hạn / bị thu hồi; mất mạng; chưa cấu hình', async () => {
  const a = fakeAuth();
  assert.equal(await getIdToken({ load: a.load }), 'id-cu');
  assert.equal(await getIdToken({ load: a.load, forceRefresh: true, expectUid: 'u1' }), 'id-moi');
  assert.deepEqual(a.state.forced, [false, true]);
  assert.equal((await code(getIdToken({ load: fakeAuth({ user: null }).load }))).code, 'signed_out');
  assert.equal((await code(getIdToken({ load: a.load, expectUid: 'u2' }))).code, 'session_changed');
  const expired = fakeAuth({ tokenImpl: () => { throw Object.assign(new Error('x'), { code: 'auth/user-token-expired' }); } });
  assert.equal((await code(getIdToken({ load: expired.load }))).code, 'reauth');
  const disabled = fakeAuth({ tokenImpl: () => { throw Object.assign(new Error('x'), { code: 'auth/user-disabled' }); } });
  assert.equal((await code(getIdToken({ load: disabled.load }))).code, 'reauth');
  const offline = fakeAuth({ tokenImpl: () => { throw Object.assign(new Error('x'), { code: 'auth/network-request-failed' }); } });
  assert.equal((await code(getIdToken({ load: offline.load }))).code, 'network');
  const notConf = async () => { throw Object.assign(new Error('x'), { code: 'not-configured' }); };
  assert.equal((await code(getIdToken({ load: notConf }))).code, 'not_configured');
  const chunkFail = async () => { throw new TypeError('Failed to fetch dynamically imported module'); };
  assert.equal((await code(getIdToken({ load: chunkFail }))).code, 'network');
});

/* ------------------------------- Gửi / nhận ------------------------------- */

test('AT2. Gửi thành công: POST JSON + Bearer, không gửi cookie / referrer; token chỉ nằm ở header; đọc lượt còn lại', async () => {
  const f = fakeFetch(jsonRes(200, OK_BODY));
  const t = fakeToken();
  const client = createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: t });
  const r = await ask(client, { mode: 'tutor', message: '7 + 5 bằng mấy?' }, { expectUid: 'u1' });
  assert.deepEqual(r, { reply: OK_BODY.reply, data: null, quota: { remaining: 19, limit: 20, resetAt: Date.parse('2026-12-14T00:00:00.000Z') } });
  assert.equal(f.calls.length, 1);
  const { url, init, body } = f.calls[0];
  assert.equal(url, URL_OK);
  assert.equal(init.method, 'POST');
  assert.equal(init.credentials, 'omit');
  assert.equal(init.referrerPolicy, 'no-referrer');
  assert.equal(init.cache, 'no-store');
  assert.equal(init.headers.Authorization, 'Bearer token-1');
  assert.equal(init.headers['Content-Type'], 'application/json');
  assert.deepEqual(body, { v: 1, mode: 'tutor', message: '7 + 5 bằng mấy?' });
  assert.ok(!init.body.includes('token-1'), 'token không nằm trong nội dung gửi đi');
  assert.deepEqual(t.calls, [{ expectUid: 'u1' }]);
});

test('AT3. Chưa đăng nhập / chưa cấu hình: KHÔNG gửi gì tới Worker', async () => {
  const f = fakeFetch(jsonRes(200, OK_BODY));
  const signedOut = createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: async () => { throw new AiError('signed_out'); } });
  assert.equal((await code(ask(signedOut))).code, 'signed_out');
  const noEndpoint = createAiClient({ endpoint: null, fetchImpl: f, getToken: fakeToken() });
  assert.equal((await code(ask(noEndpoint))).code, 'not_configured');
  assert.equal(f.calls.length, 0);
  // Ở Node không có VITE_AI_API_URL / cấu hình Firebase → AI tắt, askAi từ chối ngay
  assert.equal(AI_API_URL, null);
  assert.equal(aiConfigured, false);
  assert.equal((await code(askAi({ mode: 'tutor', message: 'x' }))).code, 'not_configured');
});

test('AT4. 401 → lấy token MỚI (forceRefresh) và thử lại đúng một lần → thành công', async () => {
  const f = fakeFetch(jsonRes(401, { ok: false, error: { code: 'token_expired', message: '…' } }), jsonRes(200, OK_BODY));
  const t = fakeToken();
  const r = await ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: t }), undefined, { expectUid: 'u1' });
  assert.equal(r.reply, OK_BODY.reply);
  assert.equal(f.calls.length, 2);
  assert.deepEqual(t.calls, [{ expectUid: 'u1' }, { forceRefresh: true, expectUid: 'u1' }]);
  assert.equal(f.calls[1].init.headers.Authorization, 'Bearer token-2-moi');
  assert.equal(f.calls[0].init.body, f.calls[1].init.body);
});

test('AT5. 401 lần nữa sau khi làm mới → "đăng nhập lại", không thử thêm (đúng 2 lần gửi)', async () => {
  const f = fakeFetch(jsonRes(401, { ok: false, error: { code: 'invalid_token' } }));
  const e = await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })));
  assert.equal(e.code, 'reauth');
  assert.equal(e.status, 401);
  assert.equal(f.calls.length, 2);
  // Làm mới token thất bại (tài khoản bị khoá / phiên bị thu hồi) → đăng nhập lại, không gửi lần 2
  const f2 = fakeFetch(jsonRes(401, { ok: false, error: { code: 'token_expired' } }));
  let n = 0;
  const getToken = async ({ forceRefresh } = {}) => { n += 1; if (forceRefresh) throw new Error('auth/user-disabled'); return 'tok'; };
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f2, getToken })))).code, 'reauth');
  assert.equal(f2.calls.length, 1);
  assert.equal(n, 2);
});

test('AT6. 403: email chưa xác minh / trang không được phép → mã riêng; không thử lại', async () => {
  for (const [body, expected] of [
    [{ ok: false, error: { code: 'email_unverified' } }, 'email_unverified'],
    [{ ok: false, error: { code: 'forbidden_origin' } }, 'forbidden_origin'],
    [undefined, 'forbidden'],
  ]) {
    const f = fakeFetch(jsonRes(403, body));
    const e = await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })));
    assert.equal(e.code, expected);
    assert.equal(f.calls.length, 1);
  }
});

test('AT7. 429: hết lượt trong ngày / hỏi quá nhanh / hết quota miễn phí – kèm thời gian chờ; không tự thử lại', async () => {
  const cases = [
    [jsonRes(429, { ok: false, error: { code: 'user_daily_limit' }, retryAfter: 3600 }), 'user_daily_limit', 3600],
    [jsonRes(429, { ok: false, error: { code: 'too_fast' }, retryAfter: 2.4 }, { 'Retry-After': '3' }), 'too_fast', 3],
    [jsonRes(429, { ok: false, error: { code: 'ai_quota_exhausted' } }, { 'Retry-After': '5400' }), 'ai_quota_exhausted', 5400],
    [jsonRes(429, '<html>Too Many Requests</html>', { 'Retry-After': '20' }), 'rate_limited', 20],
  ];
  for (const [res, expected, wait] of cases) {
    const f = fakeFetch(res);
    const e = await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })));
    assert.deepEqual([e.code, e.retryAfter, f.calls.length], [expected, wait, 1]);
  }
});

test('AT8. 5xx: lỗi Worker / mô hình → mã tương ứng (mã lạ → "server"); không tự thử lại', async () => {
  const cases = [
    [jsonRes(500, { ok: false, error: { code: 'internal' } }), 'internal'],
    [jsonRes(500, { ok: false, error: { code: 'ma-la-tu-may-chu' } }), 'server'],
    [jsonRes(502, 'Bad gateway'), 'server'],
    [jsonRes(503, { ok: false, error: { code: 'ai_busy' }, retryAfter: 30 }), 'ai_busy'],
    [jsonRes(503, undefined), 'ai_unavailable'],
    [jsonRes(504, { ok: false, error: { code: 'ai_timeout' } }), 'ai_timeout'],
    [jsonRes(404, { ok: false, error: { code: 'not_found' } }), 'not_found'],
    [jsonRes(413, { ok: false, error: { code: 'too_large' } }), 'too_large'],
    [jsonRes(400, { ok: false, error: { code: 'too_long' } }), 'too_long'],
  ];
  for (const [res, expected] of cases) {
    const f = fakeFetch(res);
    const e = await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })));
    assert.equal(e.code, expected);
    assert.equal(f.calls.length, 1);
  }
});

test('AT9. Mất mạng (fetch lỗi / CORS chặn) → "network"', async () => {
  const f = fakeFetch(async () => { throw new TypeError('Failed to fetch'); });
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })))).code, 'network');
  // Đứt mạng khi đang đọc phản hồi
  const broken = { status: 200, headers: new Headers(), text: async () => { throw new TypeError('network error'); }, clone() { return this; } };
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(broken), getToken: fakeToken() })))).code, 'network');
});

test('AT10. Quá giờ: cả lúc chờ phản hồi lẫn lúc đọc phản hồi → "timeout" (request bị huỷ thật)', async () => {
  let aborted = false;
  const f = fakeFetch((url, init) => { init.signal.addEventListener('abort', () => { aborted = true; }); return hangUntilAbort(url, init); });
  const t0 = Date.now();
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken(), timeoutMs: 40 })))).code, 'timeout');
  assert.ok(Date.now() - t0 < 2000);
  assert.equal(aborted, true);
  const slowBody = (url, init) => ({ status: 200, headers: new Headers(), text: () => hangUntilAbort(url, init), clone() { return this; } });
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(slowBody), getToken: fakeToken(), timeoutMs: 40 })))).code, 'timeout');
});

test('AT11. Phản hồi sai dạng → "bad_response" (không hiện nội dung lạ cho em)', async () => {
  const bad = [
    jsonRes(200, 'không phải JSON'),
    jsonRes(200, undefined),
    jsonRes(200, { ok: false, reply: 'x' }),
    jsonRes(200, { ok: true, reply: 42 }),
    jsonRes(200, { ok: true, reply: '   ' }),
  ];
  for (const res of bad) {
    assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(res), getToken: fakeToken() })))).code, 'bad_response');
  }
  // Chế độ tạo bài tập: reply rỗng là bình thường, nhưng phải có data.items
  const exercise = { mode: 'exercise', context: { topic: 'Phép cộng', level: 'co-ban', items: [{ id: 'ai-1', text: 'Đề' }] } };
  const okEx = await ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(jsonRes(200, { ok: true, reply: '', data: { items: [{ id: 'ai-1', intro: 'Sáng nay trời đẹp.' }] } })), getToken: fakeToken() }), exercise);
  assert.deepEqual(okEx.data, { items: [{ id: 'ai-1', intro: 'Sáng nay trời đẹp.' }] });
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(jsonRes(200, { ok: true, reply: '' })), getToken: fakeToken() }), exercise))).code, 'bad_response');
  // Lượt còn lại sai dạng → bỏ qua (null), câu trả lời vẫn dùng được; câu trả lời quá dài bị cắt
  const long = await ask(createAiClient({ endpoint: URL_OK, fetchImpl: fakeFetch(jsonRes(200, { ok: true, reply: 'a'.repeat(5000), quota: { userRemaining: -1 } })), getToken: fakeToken() }));
  assert.equal(long.quota, null);
  assert.equal([...long.reply].length, 4000);
  assert.throws(() => interpretResponse({ status: 200, data: null }, 'tutor'), (e) => e.code === 'bad_response');
});

test('AT12. Huỷ: em bấm "Dừng" khi đang chờ → "aborted"; tín hiệu đã huỷ từ trước → không lấy token, không gửi', async () => {
  const ctrl = new AbortController();
  const f = fakeFetch(hangUntilAbort);
  const p = ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() }), undefined, { signal: ctrl.signal });
  setTimeout(() => ctrl.abort(), 20);
  assert.equal((await code(p)).code, 'aborted');
  assert.equal(f.calls.length, 1);

  const pre = new AbortController();
  pre.abort();
  const f2 = fakeFetch(jsonRes(200, OK_BODY));
  const t2 = fakeToken();
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f2, getToken: t2 }), undefined, { signal: pre.signal }))).code, 'aborted');
  assert.equal(f2.calls.length + t2.calls.length, 0);

  // Huỷ đúng lúc nhận 401 → không thử lại
  const c3 = new AbortController();
  const f3 = fakeFetch(() => { c3.abort(); return jsonRes(401, { ok: false, error: { code: 'token_expired' } }); });
  assert.equal((await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f3, getToken: fakeToken() }), undefined, { signal: c3.signal }))).code, 'aborted');
  assert.equal(f3.calls.length, 1);
});

test('AT13. Địa chỉ Worker: chỉ https (hoặc localhost khi chạy thử); không nhận query / tài khoản trong URL', () => {
  assert.equal(normalizeEndpoint('https://a.b.workers.dev/v1/ai'), 'https://a.b.workers.dev/v1/ai');
  assert.equal(normalizeEndpoint(' https://a.b.workers.dev/ '), 'https://a.b.workers.dev/v1/ai');
  assert.equal(normalizeEndpoint('https://a.b.workers.dev'), 'https://a.b.workers.dev/v1/ai');
  assert.equal(normalizeEndpoint('http://localhost:8787'), 'http://localhost:8787/v1/ai');
  assert.equal(normalizeEndpoint('http://a.b.workers.dev/v1/ai'), null);
  assert.equal(normalizeEndpoint('https://a.b.workers.dev/v1/ai?key=1'), null);
  assert.equal(normalizeEndpoint('https://u:p@a.b.workers.dev/v1/ai'), null);
  assert.equal(normalizeEndpoint('javascript:alert(1)'), null);
  assert.equal(normalizeEndpoint(''), null);
  assert.equal(normalizeEndpoint(undefined), null);
});

test('AT14. Lỗi không bao giờ chứa token; lỗi lạ khi lấy token → "đăng nhập lại"', async () => {
  const f = fakeFetch(jsonRes(500, { ok: false, error: { code: 'internal', message: 'Bearer token-1' } }));
  const e = await code(ask(createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: fakeToken() })));
  assert.ok(!JSON.stringify({ m: e.message, c: e.code, s: e.stack?.split('\n')[0] }).includes('token-1'));
  const weird = createAiClient({ endpoint: URL_OK, fetchImpl: f, getToken: async () => { throw new Error('lạ'); } });
  assert.equal((await code(ask(weird))).code, 'reauth');
});
