import { Heart, X } from 'lucide-react';
import Avatar from './Avatar';

export default function LikesModal({ post, onClose }) {
  if (!post) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <Heart size={17} fill="#e11d48" color="#e11d48" />
            Liked by ({post.likesCount})
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="likes-list">
          {[...post.likedBy].reverse().map((l) => (
            <div key={l.userId} className="likes-row">
              <Avatar name={l.username} size={34} />
              <span>{l.username}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
