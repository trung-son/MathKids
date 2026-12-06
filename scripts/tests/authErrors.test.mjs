// Kiểm thử thông báo lỗi tiếng Việt (đăng nhập / đăng ký / đồng bộ) và kiểm tra form – hàm thuần.
import test from 'node:test';
import assert from 'node:assert/strict';
import { authErrorMessage, validateEmail, validateNewPassword, syncStatusText } from '../../src/services/firebase/authErrors.js';
import { classifySyncError } from '../../src/services/sync/syncEngine.js';

test('AE1. Lỗi Firebase Auth → câu tiếng Việt thân thiện; sai email và sai mật khẩu báo CÙNG một câu (không lộ email nào đã đăng ký)', () => {
  assert.match(authErrorMessage({ code: 'auth/email-already-in-use' }), /đã có tài khoản/);
  assert.match(authErrorMessage({ code: 'auth/weak-password' }), /ít nhất 6 ký tự/);
  assert.match(authErrorMessage({ code: 'auth/network-request-failed' }), /Internet/);
  assert.match(authErrorMessage({ code: 'auth/too-many-requests' }), /nhiều lần/);
  const same = new Set(['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].map((code) => authErrorMessage({ code })));
  assert.equal(same.size, 1);
  assert.equal(authErrorMessage({ message: 'INVALID_LOGIN_CREDENTIALS' }), [...same][0]);
  assert.match(authErrorMessage({ code: 'lạ' }), /thử lại/);
  assert.match(authErrorMessage('not-configured'), /chưa được cài đặt/);
});

test('AE2. Kiểm tra form trước khi gửi: email, mật khẩu ≥ 6 ký tự, nhập lại khớp', () => {
  assert.ok(validateEmail(''));
  assert.ok(validateEmail('khong-phai-email'));
  assert.equal(validateEmail(' be.na@example.com '), null);
  assert.ok(validateNewPassword(''));
  assert.ok(validateNewPassword('12345'));
  assert.ok(validateNewPassword('123456', '1234567'));
  assert.equal(validateNewPassword('123456', '123456'), null);
  assert.ok(validateNewPassword('x'.repeat(129)));
});

test('AE3. Trạng thái đồng bộ: chỉ "Đã lưu" khi synced; mất mạng / máy chủ chưa sẵn sàng / lỗi có lời nhắn riêng, luôn nói rõ dữ liệu vẫn trên máy', () => {
  assert.equal(syncStatusText({ state: 'synced' }).short, 'Đã lưu');
  for (const s of [{ state: 'offline', error: { code: 'offline' } }, { state: 'offline', error: { code: 'server-unreachable' } }, { state: 'error', error: { code: 'permission-denied' } }, { state: 'error', error: { code: 'x' } }]) {
    const t = syncStatusText(s);
    assert.notEqual(t.short, 'Đã lưu');
    assert.match(t.long, /trên máy này/);
  }
  assert.equal(classifySyncError({ code: 'unavailable' }, false).code, 'offline');
  assert.equal(classifySyncError({ code: 'unavailable' }, true).code, 'server-unreachable');
  assert.equal(classifySyncError({ code: 'permission-denied' }, true).code, 'permission-denied');
  assert.equal(classifySyncError({ code: 'remote-unsupported' }, true).kind, 'blocked');
});
