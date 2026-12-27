import { Link } from 'react-router-dom';
import { LogOut, Search, X } from 'lucide-react';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ search, onSearch }) {
  const { user, isAuth, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">TP</span>
          <span className="brand-text">
            <span className="brand-title">TaskPlanet</span>
            <span className="brand-sub">Social Feed</span>
          </span>
        </Link>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            placeholder="Search posts or usernames..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
          {search && (
            <button type="button" className="icon-btn" onClick={() => onSearch('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="nav-actions">
          {isAuth ? (
            <>
              <div className="user-chip">
                <Avatar name={user.username} color={user.avatarColor} size={28} />
                <span className="user-chip-name">{user.username}</span>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout} title="Log out">
                <LogOut size={15} />
                <span className="hide-mobile">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
