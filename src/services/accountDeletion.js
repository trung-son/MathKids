/**
 * XOÁ TÀI KHOẢN (do chính người dùng yêu cầu, có xác nhận mật khẩu) – quyền riêng tư của trẻ và phụ huynh.
 * Thứ tự an toàn:
 *   1. xác thực lại bằng mật khẩu (Firebase yêu cầu đăng nhập gần đây) – sai mật khẩu → dừng, không xoá gì;
 *   2. dừng bộ máy đồng bộ (không ghi lại dữ liệu lên cloud);
 *   3. xoá mọi tài liệu users/{uid}/… và tài liệu gốc trên Firestore (Security Rules cho phép chủ tài khoản xoá);
 *   4. xoá bản tiến độ của tài khoản trên máy này (acct:<uid>, sync:<uid>, guest-import:<uid>) – KHÔNG đụng v1, v1:backup,
 *      v2:guest (tiến độ khách) hay tài khoản khác;
 *   5. xoá tài khoản Firebase Authentication.
 * `deps` (tuỳ chọn) chỉ dùng khi kiểm thử ngoài trình duyệt (scripts/firebase-check.mjs chạy đúng hàm này trên Firebase thật):
 * { auth, authMod, db, fsMod, storage }. Trên website, hàm tự tải Firebase như mọi chỗ khác.
 */
import { loadAuth, loadFirestore } from './firebase/client.js';
import { GROUPS } from '../domain/cloudDocs.js';
import { accountKey, SYNC_META_PREFIX, GUEST_IMPORT_PREFIX, writeAuthHint } from './accountStore.js';

const BATCH_LIMIT = 400; // Firestore cho tối đa 500 thao tác mỗi lần ghi theo lô

function storageKeys(ls) {
  try {
    if (ls && typeof ls.length === 'number' && typeof ls.key === 'function') {
      return Array.from({ length: ls.length }, (_, i) => ls.key(i)).filter((k) => k != null);
    }
  } catch { /* bỏ qua */ }
  return Object.keys(ls || {});
}

export async function deleteAccount({ password, stopSync, beforeDeleteUser, deps = null }) {
  const { auth, mod: authMod } = deps?.auth ? { auth: deps.auth, mod: deps.authMod } : await loadAuth();
  const user = auth.currentUser;
  if (!user) throw Object.assign(new Error('Chưa đăng nhập'), { code: 'auth/user-token-expired' });
  await authMod.reauthenticateWithCredential(user, authMod.EmailAuthProvider.credential(user.email, password));
  stopSync?.();
  const uid = user.uid;
  const { db, mod: fs } = deps?.db ? { db: deps.db, mod: deps.fsMod } : await loadFirestore();
  for (const g of GROUPS) {
    const snap = await fs.getDocs(fs.collection(db, 'users', uid, g));
    let batch = fs.writeBatch(db);
    let n = 0;
    for (const d of snap.docs) {
      batch.delete(d.ref);
      n += 1;
      if (n % BATCH_LIMIT === 0) { await batch.commit(); batch = fs.writeBatch(db); }
    }
    if (n % BATCH_LIMIT !== 0) await batch.commit();
  }
  await fs.deleteDoc(fs.doc(db, 'users', uid));
  try {
    const ls = deps?.storage ?? globalThis.window?.localStorage;
    for (const k of storageKeys(ls)) {
      if (k === accountKey(uid) || k.startsWith(`${accountKey(uid)}:`) || k === `${SYNC_META_PREFIX}${uid}` || k === `${GUEST_IMPORT_PREFIX}${uid}`) ls.removeItem(k);
    }
  } catch { /* bỏ qua */ }
  writeAuthHint(null);
  await beforeDeleteUser?.(); // vd. rời trang Tài khoản trước khi trạng thái đăng nhập đổi
  await authMod.deleteUser(user);
}
