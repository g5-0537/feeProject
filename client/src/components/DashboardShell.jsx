import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useQueue } from '../context/QueueContext.jsx';

export default function DashboardShell({
  title,
  subtitle,
  links,
  children,
  onLogout,
  actions
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { customer, staff } = useAuth();
  const queueCtx = useQueue();
  const unreadCount = queueCtx?.unreadNotifications || 0;
  const activeCount = queueCtx?.activeQueues?.length || 0;

  const currentUser = customer || staff;
  const isCustomer = Boolean(customer);
  const initials = (currentUser?.name || currentUser?.business_name || 'U')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="dashboard-shell">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand-wrapper">
            <Logo />
            <span className="sidebar-tag">
              <span className="live-pulse-dot" />
              {isCustomer ? 'Customer' : 'Staff'}
            </span>
          </div>

          <div className="sidebar-nav-label">MAIN NAVIGATION</div>

          <nav className="side-links">
            {links.map((link) => {
              const isNotif = link.to.includes('notifications');
              const isQueue = link.label === 'My Queues';
              const badge = isNotif && unreadCount > 0 ? unreadCount : (isQueue && activeCount > 0 ? activeCount : null);
              const [linkPath, linkHash] = link.to.split('#');

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => {
                    const activeState = linkHash
                      ? location.pathname === linkPath && location.hash === `#${linkHash}`
                      : link.label === 'Overview'
                        ? isActive && location.hash !== '#active-queues'
                        : isActive;
                    return `side-link-item ${activeState ? 'active' : ''}`;
                  }}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="side-link-icon">{link.icon}</span>
                  <span className="side-link-label">{link.label}</span>
                  {badge ? <span className="side-link-pill">{badge}</span> : null}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          {/* User mini badge */}
          {currentUser && (
            <div className="sidebar-user-card">
              <div className="sidebar-user-avatar">
                {initials}
              </div>
              <div className="sidebar-user-details">
                <span className="sidebar-user-name" title={currentUser.name || currentUser.business_name}>
                  {currentUser.name || currentUser.business_name}
                </span>
                <span className="sidebar-user-sub">
                  {currentUser.email || (isCustomer ? 'Customer Account' : 'Staff Operations')}
                </span>
              </div>
            </div>
          )}

          {/* Dedicated Logout Action */}
          <button
            type="button"
            className="sidebar-logout-button"
            onClick={onLogout}
            title="Sign out of your session"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Layout Area */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-titles">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="header-main-title">{title}</h1>
              {subtitle && <p className="header-main-subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="header-actions">
            {actions}
            <ThemeToggle />
            <button
              type="button"
              className="button ghost small header-logout-quick"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <div className="dashboard-content-container">
          {children}
        </div>
      </main>
    </div>
  );
}
