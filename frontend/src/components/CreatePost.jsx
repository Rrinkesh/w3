import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Link2, Send, X } from 'lucide-react';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';
import { compressImage } from '../utils/format';

export default function CreatePost({ onSubmit, inputRef }) {
  const { user, isAuth } = useAuth();
  const fileRef = useRef(null);
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isAuth) {
    return (
      <div className="card guest-banner">
        <div>
          <strong>Share with the community</strong>
          <p className="muted">Log in to post text or images, like updates, and comment.</p>
        </div>
        <div className="row-gap">
          <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
          <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
        </div>
      </div>
    );
  }

  const preview = image || imageUrl.trim();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      setImage(await compressImage(file));
      setImageUrl('');
      setShowUrl(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanText = text.trim();
    const cleanImage = image || imageUrl.trim();
    if (!cleanText && !cleanImage) {
      return setError('Write something or attach an image to post.');
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit({ text: cleanText, imageUrl: cleanImage });
      setText('');
      setImage('');
      setImageUrl('');
      setShowUrl(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card composer" onSubmit={handleSubmit}>
      <div className="composer-row">
        <Avatar name={user.username} color={user.avatarColor} size={40} />
        <textarea
          ref={inputRef}
          rows={3}
          placeholder={`What's on your mind, ${user.username.split(' ')[0]}?`}
          value={text}
          maxLength={2000}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
        />
      </div>

      {showUrl && !image && (
        <input
          type="url"
          className="input url-input"
          placeholder="Paste image URL (https://...)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      )}

      {preview && (
        <div className="preview-box">
          <img src={preview} alt="Preview" />
          <button
            type="button"
            className="preview-close"
            onClick={() => {
              setImage('');
              setImageUrl('');
            }}
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && <p className="error-text">{error}</p>}

      <div className="composer-footer">
        <div className="row-gap">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
          <button type="button" className="tool-btn" onClick={() => fileRef.current?.click()}>
            <ImagePlus size={16} />
            <span>Photo</span>
          </button>
          <button
            type="button"
            className={`tool-btn ${showUrl ? 'active' : ''}`}
            onClick={() => {
              setImage('');
              setShowUrl((v) => !v);
            }}
          >
            <Link2 size={16} />
            <span>Image URL</span>
          </button>
        </div>

        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || (!text.trim() && !preview)}>
          <Send size={14} />
          <span>{busy ? 'Posting...' : 'Post'}</span>
        </button>
      </div>
    </form>
  );
}
