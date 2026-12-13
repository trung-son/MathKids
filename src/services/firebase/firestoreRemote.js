/**
 * CLOUD FIRESTORE cho bộ máy đồng bộ (services/sync/syncEngine.js).
 *
 * Chỉ đọc/ghi dưới users/{uid} của CHÍNH tài khoản đang đăng nhập (uid lấy từ Firebase Auth – không nhận uid từ nơi khác).
 * Firestore Security Rules (firestore.rules) chặn thêm ở máy chủ: tài khoản chỉ đọc/ghi được users/{uid của mình}.
 *
 * Ghi có điều kiện: giao dịch đọc tài liệu gốc users/{uid}, kiểm tra rev đúng bằng rev đã biết (không thì StaleRevError →
 * bộ máy đọc lại, gộp lại), rồi ghi các tài liệu con + tăng rev của gốc trong CÙNG giao dịch. Máy chủ xác nhận giao dịch
 * thì commit() mới trả về – trước đó không báo "đã đồng bộ".
 *
 * `sdk` là module 'firebase/firestore' (hoặc bản giả lập trong kiểm thử) – để kiểm thử được không cần mạng.
 */
import { GROUPS, splitPath } from '../../domain/cloudDocs.js';
import { StaleRevError } from '../sync/syncEngine.js';

export function createFirestoreRemote({ sdk, db, uid }) {
  if (typeof uid !== 'string' || !uid) throw new Error('createFirestoreRemote: thiếu uid');
  const { doc, collection, getDoc, getDocs, query, where, runTransaction, onSnapshot, serverTimestamp } = sdk;
  const rootRef = () => doc(db, 'users', uid);
  const colRef = (group) => collection(db, 'users', uid, group);
  const docRef = (path) => {
    const { group, docId } = splitPath(path);
    if (!GROUPS.includes(group)) throw new Error(`Nhóm dữ liệu không hợp lệ: ${group}`);
    return doc(db, 'users', uid, group, docId);
  };

  async function pull(makeQuery) {
    const out = [];
    for (const group of GROUPS) {
      const snap = await getDocs(makeQuery(group));
      snap.forEach((d) => out.push({ group, docId: d.id, data: d.data() }));
    }
    return out;
  }

  return {
    uid,
    async getRoot() {
      const s = await getDoc(rootRef());
      return s.exists() ? { exists: true, data: s.data() } : { exists: false, data: null };
    },
    /** Đọc mọi tài liệu (lần đầu, sau khi đổi thế hệ, hoặc định kỳ để tự sửa). */
    pullAll() {
      return pull((group) => colRef(group));
    },
    /** Chỉ đọc tài liệu đã đổi sau phiên bản `rev` (mỗi tài liệu ghi kèm rev của lần ghi). */
    pullSince(rev) {
      return pull((group) => query(colRef(group), where('rev', '>', rev)));
    },
    /**
     * Ghi có điều kiện. sets: [{ path: 'nhóm/id', data }], deletes: ['nhóm/id'], root: { schema, gen, resetAt, clock }.
     * @returns rev mới (máy chủ đã xác nhận)
     */
    async commit({ expectedRev, root, sets = [], deletes = [] }) {
      return runTransaction(db, async (tx) => {
        const snap = await tx.get(rootRef());
        const cur = snap.exists() && Number.isInteger(snap.data().rev) ? snap.data().rev : 0;
        if (cur !== expectedRev) throw new StaleRevError(cur, expectedRev);
        const rev = cur + 1;
        for (const s of sets) tx.set(docRef(s.path), { ...s.data, rev });
        for (const p of deletes) tx.delete(docRef(p));
        const rootData = { ...root, rev, updatedAt: serverTimestamp() };
        if (!snap.exists()) rootData.createdAt = serverTimestamp();
        tx.set(rootRef(), rootData, { merge: true });
        return rev;
      });
    },
    /** Nghe tài liệu gốc: thiết bị khác ghi (rev đổi) → bộ máy đồng bộ kéo phần thay đổi về ngay. */
    watchRoot(onChange, onError) {
      return onSnapshot(rootRef(), (s) => onChange(s.exists() ? s.data() : null), onError);
    },
  };
}
