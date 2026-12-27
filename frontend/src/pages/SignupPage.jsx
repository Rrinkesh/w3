import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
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
      await signup({ username: username.trim(), email: email.trim(), password });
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
          <h2>Join the community in seconds.</h2>
          <p>Create a free account to publish updates, upload photos, and interact with everyone on the feed.</p>
          <div className="auth-perks">
            <div className="auth-perk"><span className="auth-perk-icon"><CheckCircle2 size={16} /></span>Simple email &amp; password authentication</div>
            <div className="auth-perk"><span className="auth-perk-icon"><CheckCircle2 size={16} /></span>Drag &amp; drop image uploads with compression</div>
            <div className="auth-perk"><span className="auth-perk-icon"><CheckCircle2 size={16} /></span>Responsive mobile &amp; desktop social feed</div>
          </div>
        </div>

        <span style={{ fontSize: 13, opacity: 0.72 }}>React · Node.js · Express · MongoDB</span>
      </section>

      <section className="auth-wrap">
        <div className="card auth-card">
          <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to feed</Link>
          <h1>Create account</h1>
          <p className="muted">Start sharing posts with TaskPlanet Social.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-banner">{error}</div>}

            <label>
              Username
              <div className="input-icon-wrap">
                <User size={16} className="lead" />
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Aarav Sharma"
                  value={username}
                  minLength={3}
                  maxLength={30}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </label>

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
                  placeholder="At least 6 characters"
                  value={password}
                  minLength={6}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={busy}>
              {busy ? 'Creating...' : 'Create account'}
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </section>
    </div>
  );
}
