import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Heart, Image as ImageIcon, Lock, Mail, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-split">
      <section className="auth-brand-panel">
        <Link to="/" className="brand">
          <span className="brand-mark">TP</span>
          <span className="brand-title" style={{ color: '#fff' }}>TaskPlanet Social</span>
        </Link>

        <div className="auth-brand-copy">
          <h2>Connect, share, and engage in real time.</h2>
          <p>A crisp community feed inspired by TaskPlanet — built for fast sharing and clean conversations.</p>
          <div className="auth-perks">
            <div className="auth-perk"><span className="auth-perk-icon"><ImageIcon size={16} /></span>Post text, photos, or both effortlessly</div>
            <div className="auth-perk"><span className="auth-perk-icon"><Heart size={16} /></span>Instant likes showing everyone&apos;s username</div>
            <div className="auth-perk"><span className="auth-perk-icon"><MessageCircle size={16} /></span>Smooth threaded comments on every post</div>
          </div>
        </div>

        <span style={{ fontSize: 13, opacity: 0.72 }}>3W Full Stack Assignment · Task 1</span>
      </section>

      <section className="auth-wrap">
        <div className="card auth-card">
          <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to feed</Link>
          <h1>Welcome back</h1>
          <p className="muted">Log in to continue to TaskPlanet Social.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-banner">{error}</div>}

            <label>
              Email
              <div className="input-icon-wrap">
                <Mail size={16} className="lead" />
                <input
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label>
              Password
              <div className="input-icon-wrap">
                <Lock size={16} className="lead" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={busy}>
              {busy ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
        </div>
      </section>
    </div>
  );
}
