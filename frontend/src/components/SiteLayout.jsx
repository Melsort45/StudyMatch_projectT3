import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { logout } from '../api/authService';

const navigation = [
  { to: '/', label: 'Home', end: true },
  { to: '/test', label: 'Take the Test' },
  { to: '/profiles', label: 'Study Profiles' },
  { to: '/resources', label: 'Resources' },
];

function Navbar({ compact }) {
  const [expanded, setExpanded] = useState(false);
  const [session, setSession] = useState(() => ({
    authenticated: Boolean(localStorage.getItem('token')),
    userName: localStorage.getItem('userName') || '',
  }));

  const closeMenu = () => setExpanded(false);

  useEffect(() => {
    const updateSession = () => {
      setSession({
        authenticated: Boolean(localStorage.getItem('token')),
        userName: localStorage.getItem('userName') || '',
      });
    };
    // Both events keep the UI in sync after login/logout or cross-tab storage changes.
    window.addEventListener('studymatch:auth-change', updateSession);
    window.addEventListener('storage', updateSession);
    return () => {
      window.removeEventListener('studymatch:auth-change', updateSession);
      window.removeEventListener('storage', updateSession);
    };
  }, []);

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3 shadow-sm">
      <div className="container">
        <NavLink className="navbar-brand fw-bold text-primary fs-3 d-flex align-items-center" to="/" onClick={closeMenu}>
          <i className="bi bi-journal-bookmark-fill me-2" aria-hidden="true" />
          StudyMatch
        </NavLink>
        {!compact && (
          <>
            <button
              className="navbar-toggler border-0"
              type="button"
              aria-controls="navbarNav"
              aria-expanded={expanded}
              aria-label="Toggle navigation"
              onClick={() => setExpanded((value) => !value)}
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className={`collapse navbar-collapse justify-content-end${expanded ? ' show' : ''}`} id="navbarNav">
              <ul className="navbar-nav fs-5 align-items-center gap-2">
                {navigation.map(({ to, label, end }) => (
                  <li className="nav-item" key={to}>
                    <NavLink
                      className={({ isActive }) => `nav-link${isActive ? ' active fw-semibold' : ''}`}
                      end={end}
                      onClick={closeMenu}
                      to={to}
                    >
                      {label}
                    </NavLink>
                  </li>
                ))}
                {session.authenticated ? (
                  <>
                    <li className="nav-item ms-lg-2">
                      <span className="nav-link fw-semibold">{session.userName || 'My account'}</span>
                    </li>
                    <li className="nav-item">
                      <button className="btn btn-outline-primary rounded-pill px-4 fw-bold" onClick={handleLogout} type="button">
                        Sign Out
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="nav-item ms-lg-2">
                    <NavLink className="btn btn-outline-primary rounded-pill px-4 fw-bold" onClick={closeMenu} to="/signup">
                      Sign Up
                    </NavLink>
                  </li>
                )}
              </ul>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container text-center text-muted">
        <p className="mb-1">StudyMatch &copy; 2026 — Aligned with <strong>SDG 4: Quality Education</strong></p>
        <small>Developed by Melisa Arias, Marianna Jimenez, and Ana Paola Orellana</small>
      </div>
    </footer>
  );
}

export function PageHeader({ badge, icon, title, children }) {
  return (
    <header className="page-header text-center text-white py-5">
      <div className="container">
        <span className="badge bg-white text-primary px-3 py-2 rounded-pill fw-bold mb-3 shadow-sm">
          {icon && <i className={`bi ${icon} me-1`} aria-hidden="true" />}
          {badge}
        </span>
        <h1 className="display-5 fw-bold mb-3 text-white">{title}</h1>
        <p className="header-subtitle fs-5 col-lg-8 mx-auto mb-0 text-light">{children}</p>
      </div>
    </header>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  const compact = pathname === '/login' || pathname === '/signup';

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar compact={compact} />
      <Outlet />
      <Footer />
    </div>
  );
}
