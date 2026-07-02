import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">✦</span>
          <span className="brand-name">Inkwell</span>
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Explore</Link>
          {user && (
            <>
              <Link to="/my-posts" className={`nav-link ${isActive('/my-posts') ? 'active' : ''}`}>My Posts</Link>
              <Link to="/create" className="btn btn-primary btn-sm">+ Write</Link>
            </>
          )}
        </div>
        {user ? (
          <div className="navbar-user">
            <div className="user-menu-trigger" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="avatar">{user.avatar ? <img src={user.avatar} alt={user.username} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}}/> : user.username[0]}</div>
              <span className="username-label">{user.username}</span>
              <span className="chevron">{menuOpen ? '▲' : '▼'}</span>
            </div>
            {menuOpen && (
              <div className="user-dropdown">
                <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                <Link to="/my-posts" className="dropdown-item" onClick={() => setMenuOpen(false)}>📝 My Posts</Link>
                <div className="dropdown-divider"/>
                <button className="dropdown-item danger" onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            )}
          </div>
        ) : (
          <div className="navbar-auth">
            <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Join Free</Link>
          </div>
        )}
      </div>
    </nav>
  );
}