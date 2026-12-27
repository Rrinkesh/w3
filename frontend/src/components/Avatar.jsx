import { initials } from '../utils/format';

export default function Avatar({ name, color = '#1a56db', size = 38 }) {
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );
}
