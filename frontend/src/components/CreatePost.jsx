import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Link2, Send, Sparkles, X } from 'lucide-react';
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
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isAuth) {
    return (
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-badge">
            <Sparkles size={12} /> Community Feed
          </span>
          <h2>Share moments &amp; ideas</h2>
          <p>Post text, photos, or both — like and comment with everyone in real time.</p>
        </div>
        <div className="hero-actions">
          <Link to="/login" className="btn btn-glass btn-sm">Log in</Link>
          <Link to="/signup" className="btn btn-white btn-sm">Sign up</Link>
        </div>
      </section>
    );
  }

  const preview = image || imageUrl.trim();

  const loadFile = async (file) => {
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
    <form
      className={`card composer ${dragging ? 'dragging' : ''}`}
      onSubmit={handleSubmit}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        loadFile(e.dataTransfer.files?.[0]);
      }}
    >
      <div className="composer-row">
        <span className="avatar-ring">
          <Avatar name={user.username} color={user.avatarColor} size={40} />
        </span>
        <div className="composer-main">
          <textarea
            ref={inputRef}
            rows={3}
            placeholder={`What's happening, ${user.username.split(' ')[0]}? (You can drag & drop a photo)`}
            value={text}
            maxLength={2000}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
          />

          {showUrl && !image && (
            <input
              type="url"
              className="input url-input"
              placeholder="Paste an image URL (https://...)"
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
                onClick={() => { setImage(''); setImageUrl(''); }}
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {error && <p className="error-text">{error}</p>}
        </div>
      </div>

      <div className="composer-footer">
        <div className="row-gap">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => { loadFile(e.target.files?.[0]); e.target.value = ''; }}
          />
          <button type="button" className="tool-btn photo" onClick={() => fileRef.current?.click()}>
            <ImagePlus size={16} />
            <span>Photo</span>
          </button>
          <button
            type="button"
            className={`tool-btn url ${showUrl ? 'active' : ''}`}
            onClick={() => { setImage(''); setShowUrl((v) => !v); }}
          >
            <Link2 size={16} />
            <span>Image URL</span>
          </button>
        </div>

        <div className="row-gap">
          {text.length > 0 && <span className="char-count">{text.length}/2000</span>}
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy || (!text.trim() && !preview)}>
            <Send size={14} />
            <span>{busy ? 'Posting...' : 'Post'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
