import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
    setIsUserMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Sudoku
        </Link>
        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <Link 
            to="/" 
            className={`navbar-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>
          <Link 
            to="/games" 
            className={`navbar-link ${isActive('/games') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Games
          </Link>
          <Link 
            to="/rules" 
            className={`navbar-link ${isActive('/rules') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Rules
          </Link>
          <Link 
            to="/scores" 
            className={`navbar-link ${isActive('/scores') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            High Scores
          </Link>
          {isAuthenticated ? (
            <div className="navbar-user-container">
              <button
                type="button"
                className="navbar-username-button"
                onClick={() => setIsUserMenuOpen(prev => !prev)}
              >
                <span className="navbar-username-text">{user?.username}</span>
                <span className={`navbar-username-caret ${isUserMenuOpen ? 'open' : ''}`}>▾</span>
              </button>
              {isUserMenuOpen && (
                <div className="navbar-user-menu">
                  <button
                    type="button"
                    className="navbar-user-menu-item"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link 
                to="/login" 
                className={`navbar-link ${isActive('/login') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className={`navbar-link ${isActive('/register') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle menu">
          <span className={`bar ${isOpen ? 'active' : ''}`}></span>
          <span className={`bar ${isOpen ? 'active' : ''}`}></span>
          <span className={`bar ${isOpen ? 'active' : ''}`}></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
