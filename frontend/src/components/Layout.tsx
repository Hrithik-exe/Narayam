import { ReactNode, useState } from 'react';
import { Link, useLocation, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { text, type Language } from '../i18n';
import { formatDateTime } from '../types';

type Role = 'ADMIN' | 'COUNTER';
const NAV_ITEMS = [
  { path: '/counter', labelKey: 'navCounter', roles: ['ADMIN', 'COUNTER'] as Role[] },
  { path: '/receipts', labelKey: 'navReceipts', roles: ['ADMIN', 'COUNTER'] as Role[] },
  { path: '/dashboard', labelKey: 'navDashboard', roles: ['ADMIN'] as Role[] },
  { path: '/poojas', labelKey: 'navPoojas', roles: ['ADMIN', 'COUNTER'] as Role[] },
  { path: '/closing', labelKey: 'navClosing', roles: ['ADMIN'] as Role[] },
  { path: '/priest-list', labelKey: 'navPriestList', roles: ['ADMIN', 'COUNTER'] as Role[] },
  { path: '/upcoming', labelKey: 'navUpcoming', roles: ['ADMIN', 'COUNTER'] as Role[] },
  { path: '/settings', labelKey: 'navSettings', roles: ['ADMIN'] as Role[] },
  { path: '/users', labelKey: 'navUsers', roles: ['ADMIN'] as Role[] },
  { path: '/audit', labelKey: 'navAudit', roles: ['ADMIN'] as Role[] },
  { path: '/backup', labelKey: 'navBackup', roles: ['ADMIN'] as Role[] },
] as const;

export function Layout() {
  const { user, role, logout, isAuthenticated, lockMinutes } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const t = text[getLanguage()];

  const visibleNav = NAV_ITEMS.filter(item =>
    !role || (role && item.roles.includes(role))
  );

  function getLanguage(): Language {
    try {
      return (localStorage.getItem('language') as Language) || 'ml';
    } catch {
      return 'ml';
    }
  }

  if (!isAuthenticated && location.pathname !== '/setup' && location.pathname !== '/login') {
    return <Outlet />;
  }

  return (
    <div className="layout">
      <header className="header">
        <div className="header-left">
          <button
            className="hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
            aria-expanded={sidebarOpen}
          >
            ☰
          </button>
          <h1 className="app-title">{t.appTitle}</h1>
        </div>
        <div className="header-right">
          {user && (
            <>
              <span className="user-info">
                {user.username} ({user.role})
              </span>
              <button onClick={logout} className="btn-secondary">{t.logout}</button>
            </>
          )}
        </div>
      </header>

      <aside
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <nav>
          <ul>
            {visibleNav.map(item => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {t[item.labelKey as keyof typeof t]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {user && (
          <div className="sidebar-footer">
            <p className="lock-info">
              {t.autoLockMinutes}: {lockMinutes} {lockMinutes === 1 ? 'minute' : 'minutes'}
            </p>
          </div>
        )}
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}