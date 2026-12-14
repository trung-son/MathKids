// Tệp gộp worker/dashboard/worker.js (dán vào Cloudflare Dashboard) phải KHỚP với mã nguồn worker/src và chạy được.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildBundle, OUT_FILE } from '../../worker/build.mjs';
import { createFakeD1, fakeAI, makeSigner, mintToken, certFetch, apiRequest, tutorBody } from './aiWorkerKit.mjs';

const normalize = (s) => s.replace(/\r\n/g, '\n');

test('AB1. Tệp gộp cho Dashboard đã được tạo lại sau lần sửa mã nguồn gần nhất (node worker/build.mjs)', () => {
  assert.equal(normalize(readFileSync(OUT_FILE, 'utf8')), normalize(buildBundle()), 'Chạy: node worker/build.mjs');
});

test('AB2. Tệp gộp nạp được (không trùng tên), chỉ export default, trả lời đúng một yêu cầu hợp lệ', async (t) => {
  const mod = await import(`${new URL('../../worker/dashboard/worker.js', import.meta.url).href}?t=${Date.now()}`);
  assert.deepEqual(Object.keys(mod), ['default']);
  assert.equal(typeof mod.default.fetch, 'function');

  const signer = makeSigner('kb1');
  const realFetch = globalThis.fetch;
  globalThis.fetch = certFetch([signer]);
  t.after(() => { globalThis.fetch = realFetch; });
  const env = { DB: createFakeD1(), AI: fakeAI(), USAGE_SALT: 'muoi' };

  const pre = await mod.default.fetch(apiRequest(null, { method: 'OPTIONS', origin: 'https://trung-son.github.io', contentType: null }), env, {});
  assert.equal(pre.status, 204);
  const res = await mod.default.fetch(apiRequest(tutorBody(), { token: mintToken(signer, { now: Date.now() }), origin: 'https://trung-son.github.io' }), env, { waitUntil() {} });
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.equal(j.ok, true);
  assert.equal(j.quota.userRemaining, 19);
  const noToken = await mod.default.fetch(apiRequest(tutorBody(), { origin: 'https://trung-son.github.io' }), env, {});
  assert.equal(noToken.status, 401);
});
