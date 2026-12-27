import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Heart, MessageCircle, Send, Share2, Trash2 } from 'lucide-react';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';
import { likeSummary, timeAgo } from '../utils/format';

export default function PostCard({
  post,
  onLike,
  onComment,
  onDeleteComment,
  onDelete,
  onShowLikes,
  onOpenImage,
}) {
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const isOwner = isAuth && user.id === post.author.userId;
  const requireLogin = () => navigate('/login');

  const submitComment = async (e) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;
    if (!isAuth) return requireLogin();
    setSending(true);
    try {
      await onComment(post.id, clean);
      setCommentText('');
    } finally {
      setSending(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <article className="card post">
      <div className="post-header">
        <div className="post-author">
          <span className="avatar-ring">
            <Avatar name={post.author.username} color={post.author.avatarColor} size={38} />
          </span>
          <div>
            <strong>{post.author.username}</strong>
            <span className="muted small">{timeAgo(post.createdAt)}</span>
          </div>
        </div>
        {isOwner && (
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => window.confirm('Delete this post?') && onDelete(post.id)}
            aria-label="Delete post"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {post.text && <p className="post-text">{post.text}</p>}

      {post.imageUrl && (
        <div className="post-img-wrap">
          <img
            src={post.imageUrl}
            alt="Post attachment"
            className="post-img"
            loading="lazy"
            onClick={() => onOpenImage?.(post.imageUrl)}
          />
        </div>
      )}

      <div className="post-stats">
        <button
          type="button"
          className="link-btn"
          disabled={!post.likesCount}
          onClick={() => onShowLikes(post)}
        >
          {post.likesCount > 0 && (
            <span className="like-pill-dot">
              <Heart size={11} fill="#fff" color="#fff" />
            </span>
          )}
          <span>{likeSummary(post.likedBy, post.likesCount, user?.id)}</span>
        </button>

        <button type="button" className="link-btn" onClick={() => setShowComments((v) => !v)}>
          {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      <div className="post-actions">
        <button
          type="button"
          className={`action-btn ${post.likedByMe ? 'liked' : ''}`}
          onClick={() => (isAuth ? onLike(post.id) : requireLogin())}
        >
          <Heart size={17} fill={post.likedByMe ? 'currentColor' : 'none'} />
          <span>{post.likedByMe ? 'Liked' : 'Like'}</span>
        </button>

        <button
          type="button"
          className={`action-btn ${showComments ? 'active' : ''}`}
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageCircle size={17} />
          <span>Comment</span>
        </button>

        <button type="button" className={`action-btn ${copied ? 'copied' : ''}`} onClick={handleShare}>
          {copied ? <Check size={17} /> : <Share2 size={16} />}
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {showComments && (
        <div className="comments">
          {isAuth ? (
            <form className="comment-form" onSubmit={submitComment}>
              <Avatar name={user.username} color={user.avatarColor} size={30} />
              <input
                className="input"
                placeholder="Write a comment..."
                value={commentText}
                maxLength={500}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={sending || !commentText.trim()}>
                <Send size={14} />
              </button>
            </form>
          ) : (
            <button type="button" className="login-note" onClick={requireLogin}>
              Log in to leave a comment
            </button>
          )}

          {post.comments.length === 0 ? (
            <p className="muted small center">No comments yet. Start the conversation!</p>
          ) : (
            <div className="comment-list">
              {post.comments.map((c) => (
                <div key={c.id} className="comment-item">
                  <Avatar name={c.username} color={c.avatarColor} size={28} />
                  <div className="comment-bubble">
                    <div className="comment-top">
                      <div>
                        <strong>{c.username}</strong>
                        <span className="muted small"> · {timeAgo(c.createdAt)}</span>
                      </div>
                      {isAuth && (c.userId === user.id || isOwner) && (
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => onDeleteComment(post.id, c.id)}
                          aria-label="Delete comment"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
