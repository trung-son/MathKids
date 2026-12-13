import { AVATARS, getAvatar } from '../../data/avatars.js';
import { useProgress } from '../../context/ProgressContext.jsx';

/** Ảnh đại diện đang dùng (biểu tượng minh hoạ, hoặc chữ cái đầu của biệt danh). */
export function AvatarFace({ size = 48, className = '' }) {
  const { progress, state } = useProgress();
  const a = getAvatar(progress.profile?.avatar);
  const name = state.profile.name.trim();
  return (
    <span className={`avatar-face ${className}`} data-color={a?.color || 'orange'} style={{ width: size, height: size, fontSize: size * 0.55 }} aria-hidden="true">
      {a ? a.icon : (name[0] || '🙂').toUpperCase()}
    </span>
  );
}

/** Chọn ảnh đại diện minh hoạ (không tải ảnh thật lên – bảo vệ quyền riêng tư của trẻ). */
export default function AvatarPicker({ onPicked }) {
  const { progress, setAvatar } = useProgress();
  const current = progress.profile?.avatar;
  return (
    <ul className="avatar-picker" aria-label="Chọn ảnh đại diện">
      {AVATARS.map((a) => (
        <li key={a.id}>
          <button type="button" data-color={a.color} aria-pressed={current === a.id} aria-label={a.label} title={a.label} onClick={() => { setAvatar(a.id); onPicked?.(a); }}>
            <span aria-hidden="true">{a.icon}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
