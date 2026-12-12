import { useEffect, useState } from 'react';
import {
  Bell, Building2, CalendarDays, History, LayoutDashboard,
  RefreshCw, Settings, Ticket, UserRound, XCircle, Navigation,
  ClipboardList, ArrowUpDown, Filter, Printer, Clock, ChevronRight,
  Activity, CheckCircle2, AlertCircle, Shield, Sparkles, MapPin, Search
} from 'lucide-react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import DashboardShell from '../components/DashboardShell.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import QRCodePass from '../components/QRCodePass.jsx';
import DigitalTokenBoardingPass from '../components/DigitalTokenBoardingPass.jsx';
import SmartRecommendationCard from '../components/SmartRecommendationCard.jsx';
import AsyncHandler from '../components/AsyncHandler.jsx';
import Tabs from '../components/Tabs.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import { SkeletonRow } from '../components/SkeletonRow.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useQueue } from '../context/QueueContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { apiRequest } from '../services/api.js';
import { useTableControls } from '../hooks/useTableControls.js';
import { usePagination } from '../hooks/usePagination.js';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll.js';
import { openMapNavigation } from '../utils/geo.js';

// Left Sidebar Links as specified for Customer Experience
const customerLinks = [
  { to: '/customer/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/customer/businesses', label: 'Explore Businesses', icon: <Building2 size={18} /> },
  { to: '/customer/dashboard#active-queues', label: 'My Queues', icon: <Ticket size={18} /> },
  { to: '/customer/appointments', label: 'Appointments', icon: <CalendarDays size={18} /> },
  { to: '/customer/queues', label: 'Queue History', icon: <History size={18} /> },
  { to: '/customer/notifications', label: 'Notifications', icon: <Bell size={18} /> },
  { to: '/customer/profile', label: 'Profile & Settings', icon: <UserRound size={18} /> },
];

export function CustomerShell({
  children,
  title = 'Customer Dashboard',
  subtitle = 'Book, join and track queues from anywhere.',
  actions
}) {
  const navigate = useNavigate();
  const { logoutCustomer } = useAuth();

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      links={customerLinks}
      actions={actions}
      onLogout={() => {
        navigate('/', { replace: true });
        setTimeout(() => logoutCustomer(), 50);
      }}
    >
      {children}
    </DashboardShell>
  );
}

// ─── Customer Dashboard ───────────────────────────────────────────────────────
export function CustomerDashboard() {
  const { customer } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const { setActiveQueues, setUnreadNotifications } = useQueue();
  const [data, setData] = useState({ activeQueues: [], appointments: [], queueHistory: [], notifications: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelModal, setCancelModal] = useState({ open: false, entryId: null });

  // Compute dynamic greeting based on customer's local hour
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = customer?.name ? customer.name.split(' ')[0] : 'there';
  const dynamicTitle = `${greeting}, ${firstName}!`;
  const dynamicSubtitle = "Here is your live queue status, upcoming visits, and real-time waiting intelligence.";

  async function loadDashboard(isManual = false) {
    if (isManual) setRefreshing(true);
    apiRequest('/customer/dashboard')
      .then((result) => {
        setData(result);
        setLoading(false);
        setRefreshing(false);
        // Sync global QueueContext state
        setActiveQueues(result.activeQueues || []);
        setUnreadNotifications(result.notifications?.length || 0);
      })
      .catch((error) => {
        setLoading(false);
        setRefreshing(false);
        showToast(error.message + '. Login as a customer to view your dashboard.', 'error');
      });
  }

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(() => loadDashboard(false), 6000);
    return () => clearInterval(interval);
  }, []);

  // Handle anchor scroll if user navigated to #active-queues
  useEffect(() => {
    if (location.hash === '#active-queues') {
      const el = document.getElementById('active-queues');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash, loading]);

  async function confirmCancelQueue() {
    const { entryId } = cancelModal;
    setCancelModal({ open: false, entryId: null });
    try {
      await apiRequest(`/customer/queues/${entryId}/cancel`, { method: 'PATCH' });
      showToast('Queue entry cancelled successfully.', 'success');
      loadDashboard(true);
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  // Header quick refresh button action
  const headerActions = (
    <button
      type="button"
      className="button ghost small"
      onClick={() => loadDashboard(true)}
      disabled={refreshing}
      title="Refresh live status"
    >
      <RefreshCw size={14} className={refreshing ? 'spin-fast' : ''} />
      <span>{refreshing ? 'Updating...' : 'Refresh'}</span>
    </button>
  );

  const hasActiveQueues = data.activeQueues.length > 0;
  const hasAppointments = data.appointments.length > 0;
  const showOverviewStats = loading || hasActiveQueues || hasAppointments;

  return (
    <CustomerShell title={dynamicTitle} subtitle={dynamicSubtitle} actions={headerActions}>
      {/* Confirm Cancel Modal */}
      <Modal
        isOpen={cancelModal.open}
        title="Leave Queue?"
        message="Are you sure you want to cancel this queue entry? You will lose your current position and token."
        confirmText="Leave Queue"
        danger
        onConfirm={confirmCancelQueue}
        onCancel={() => setCancelModal({ open: false, entryId: null })}
      />

      {/* 1. Dynamic Overview Stats (only shown when active queues or appointments exist) */}
      {showOverviewStats && (
        <section className="stats-grid saas-stats-grid page-transition-in">
          <StatCard
            label="Active Queues"
            value={data.activeQueues.length}
            caption={data.activeQueues.length === 1 ? '1 active ticket in line' : `${data.activeQueues.length} lines waiting`}
            icon={<Ticket size={22} />}
          />
          <StatCard
            label="Upcoming Appointments"
            value={data.appointments.length}
            caption={data.appointments.length > 0 ? 'Confirmed reservations' : 'No upcoming bookings'}
            icon={<CalendarDays size={22} />}
          />
          <StatCard
            label="Estimated Wait"
            value={data.activeQueues[0]?.estimated_wait || 'No wait'}
            caption={data.activeQueues[0] ? `${data.activeQueues[0].people_ahead} people ahead` : 'No active queue line'}
            icon={<Clock size={22} />}
          />
          <StatCard
            label="Notification Alerts"
            value={data.notifications.length}
            caption="Real-time alerts"
            icon={<Bell size={22} />}
          />
        </section>
      )}

      {/* 2. Prominent Active Queue Card OR Meaningful Empty Showcase */}
      <section className="prominent-queue-section page-transition-in" id="active-queues">
        {!loading && !hasActiveQueues && !hasAppointments ? (
          <div className="customer-empty-showcase">
            <div className="empty-showcase-copy">
              <span className="eyebrow">Your Personal Queue Space</span>
              <h2>No active queues or upcoming visits yet.</h2>
              <p>
                Find a nearby clinic, bank, salon, or service center to claim a digital token remotely, or schedule an appointment for a calmer arrival.
              </p>
              <div className="empty-showcase-actions">
                <Link to="/customer/businesses" className="button primary">
                  <Building2 size={17} /> Explore Businesses
                </Link>
                <Link to="/customer/businesses" className="button secondary">
                  <CalendarDays size={17} /> Book an Appointment
                </Link>
                {data.queueHistory.length > 0 && (
                  <Link to="/customer/queues" className="button ghost">
                    <History size={17} /> View Past Visits ({data.queueHistory.length})
                  </Link>
                )}
              </div>
            </div>

            <div className="empty-showcase-visual">
              <div className="empty-visual-step">
                <span className="empty-visual-num">1</span>
                <span>Compare live wait times across nearby branches</span>
              </div>
              <div className="empty-visual-step">
                <span className="empty-visual-num">2</span>
                <span>Receive your digital token &amp; QR boarding pass</span>
              </div>
              <div className="empty-visual-step">
                <span className="empty-visual-num">3</span>
                <span>Arrive right as your counter turn approaches</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="section-header-flex">
              <div>
                <h2 className="section-heading">Live Queue Status</h2>
                <p className="section-subheading">Your active tokens and real-time position updates</p>
              </div>
              {loading && <span className="live-sync-indicator"><RefreshCw size={12} className="spin-fast" /> Syncing</span>}
            </div>

            {hasActiveQueues ? (
              <div className="active-queues-stack">
                {data.activeQueues.map((item, idx) => {
                  const peopleAhead = Number(item.people_ahead) || 0;
                  const totalEst = peopleAhead + 1;
                  const progressPct = Math.max(10, Math.min(100, Math.round((1 / totalEst) * 100)));

                  return (
                    <article className="active-queue-hero-card" key={item.entry_id}>
                      <div className="hero-card-header">
                        <div className="hero-biz-info">
                          <span className="hero-biz-service-tag">{item.service_name || 'General Consultation'}</span>
                          <h3 className="hero-biz-name">{item.business_name}</h3>
                          {item.business_address && (
                            <p className="hero-biz-address">
                              <MapPin size={13} /> {item.business_address}
                            </p>
                          )}
                        </div>
                        <div className="hero-badge-group">
                          <StatusBadge status={item.status || 'Waiting'} />
                          {idx === 0 && <span className="primary-focus-pill">Primary Turn</span>}
                        </div>
                      </div>

                      <div className="hero-token-display">
                        <div className="token-number-box">
                          <span className="token-label">YOUR TOKEN</span>
                          <div className="token-digits">#{item.token_number}</div>
                        </div>

                        <div className="hero-metrics-grid">
                          <div className="hero-metric-tile">
                            <span className="metric-tile-label">Currently Serving</span>
                            <strong className="metric-tile-val">#{item.current_token || '--'}</strong>
                          </div>
                          <div className="hero-metric-tile">
                            <span className="metric-tile-label">People Ahead</span>
                            <strong className="metric-tile-val">{peopleAhead}</strong>
                          </div>
                          <div className="hero-metric-tile highlight">
                            <span className="metric-tile-label">Est. Waiting Time</span>
                            <strong className="metric-tile-val">{item.estimated_wait || 'Calculating'}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Visual Progress Bar */}
                      <div className="hero-progress-container">
                        <div className="hero-progress-labels">
                          <span>{peopleAhead === 0 ? 'You are next in line! Head to the counter.' : `${peopleAhead} people ahead of you`}</span>
                          <span className="progress-percent-val">{progressPct}%</span>
                        </div>
                        <div className="hero-progress-track">
                          <div className="hero-progress-fill" style={{ width: `${progressPct}%` }} />
                        </div>
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="hero-actions-bar">
                        <Link to={`/customer/queue/${item.entry_id}`} className="button primary">
                          <Ticket size={16} /> Live Boarding Pass & QR
                        </Link>
                        {item.latitude && item.longitude && (
                          <button
                            type="button"
                            className="button secondary"
                            onClick={() => openMapNavigation(item.latitude, item.longitude, item.business_address, item.business_name)}
                          >
                            <Navigation size={15} /> Get Directions
                          </button>
                        )}
                        <button
                          type="button"
                          className="button ghost danger-text"
                          onClick={() => setCancelModal({ open: true, entryId: item.entry_id })}
                        >
                          <XCircle size={15} /> Leave Queue
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : !loading && (
              <div className="empty-queue-hero-card">
                <div className="empty-queue-icon">
                  <Ticket size={28} />
                </div>
                <div className="empty-queue-content">
                  <h3>No live queue token active right now</h3>
                  <p>You have upcoming appointments below, or you can join a same-day queue remotely whenever you&apos;re ready.</p>
                  <Link to="/customer/businesses" className="button primary small">
                    <Building2 size={16} /> Explore Businesses & Join
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 3. Quick Actions Grid */}
      <section className="quick-actions-section">
        <h2 className="section-heading">Quick Actions</h2>
        <div className="quick-actions-grid">
          <Link to="/customer/businesses" className="quick-action-card">
            <div className="quick-action-icon"><Building2 size={20} /></div>
            <div className="quick-action-text">
              <strong>Explore Businesses</strong>
              <span>Search branches & compare live wait times</span>
            </div>
            <ChevronRight size={18} className="quick-action-arrow" />
          </Link>

          <Link to="/customer/businesses" className="quick-action-card">
            <div className="quick-action-icon"><CalendarDays size={20} /></div>
            <div className="quick-action-text">
              <strong>Book Appointment</strong>
              <span>Reserve a slot with top-rated service desks</span>
            </div>
            <ChevronRight size={18} className="quick-action-arrow" />
          </Link>

          <Link to="/customer/queues" className="quick-action-card">
            <div className="quick-action-icon"><History size={20} /></div>
            <div className="quick-action-text">
              <strong>Queue History</strong>
              <span>Review your past tokens and turn receipts</span>
            </div>
            <ChevronRight size={18} className="quick-action-arrow" />
          </Link>

          <Link to="/customer/notifications" className="quick-action-card">
            <div className="quick-action-icon"><Bell size={20} /></div>
            <div className="quick-action-text">
              <strong>Notification Inbox</strong>
              <span>Real-time counter alerts and turn notifications</span>
            </div>
            <ChevronRight size={18} className="quick-action-arrow" />
          </Link>
        </div>
      </section>

      {/* 4. Split Dashboard Grid: Upcoming Appointments + Recent Activity */}
      <div className="dashboard-columns-grid">
        {/* Column 1: Upcoming Appointments */}
        <section className="dashboard-sub-panel">
          <div className="panel-title-row">
            <div className="panel-title-text">
              <CalendarDays size={18} className="panel-icon-accent" />
              <h3>Upcoming Appointments</h3>
            </div>
            <Link to="/customer/appointments" className="view-all-link">
              View All ({data.appointments.length})
            </Link>
          </div>

          {data.appointments.length > 0 ? (
            <div className="appointment-cards-list">
              {data.appointments.slice(0, 4).map((item) => (
                <div className="appointment-item-card" key={item.appointment_id}>
                  <div className="appointment-date-badge">
                    <span className="appt-date-day">{item.appointment_date?.split('-')[2] || 'Day'}</span>
                    <span className="appt-date-month">{item.appointment_date?.split('-')[1] || 'Mo'}</span>
                  </div>
                  <div className="appointment-item-info">
                    <strong>{item.service_name}</strong>
                    <p className="appointment-item-meta">{item.business_name}</p>
                    <span className="appointment-item-time">
                      <Clock size={13} /> {item.appointment_time}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="panel-empty-state">
              <p>No upcoming appointments scheduled.</p>
              <Link to="/customer/businesses" className="button ghost small">
                Book a Slot
              </Link>
            </div>
          )}
        </section>

        {/* Column 2: Recent Activity */}
        <section className="dashboard-sub-panel">
          <div className="panel-title-row">
            <div className="panel-title-text">
              <Activity size={18} className="panel-icon-accent" />
              <h3>Recent Activity</h3>
            </div>
            <Link to="/customer/queues" className="view-all-link">Full Log</Link>
          </div>

          {data.queueHistory.length > 0 || data.notifications.length > 0 ? (
            <div className="recent-activity-list">
              {data.queueHistory.slice(0, 3).map((item) => (
                <div className="activity-item-card" key={`q-${item.entry_id}`}>
                  <div className="activity-icon-badge queue">
                    <Ticket size={16} />
                  </div>
                  <div className="activity-item-content">
                    <strong>Token #{item.token_number} &bull; {item.business_name}</strong>
                    <span className="activity-item-sub">{item.service_name || 'Service visit'}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}

              {data.notifications.slice(0, 2).map((item) => (
                <div className="activity-item-card" key={`n-${item.notification_id}`}>
                  <div className="activity-icon-badge notif">
                    <Bell size={16} />
                  </div>
                  <div className="activity-item-content">
                    <strong>{item.message}</strong>
                    <span className="activity-item-sub">{item.created_at || 'Recent alert'}</span>
                  </div>
                  <span className="activity-type-pill">{item.type || 'Alert'}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="panel-empty-state">
              <p>No recent activity recorded yet.</p>
            </div>
          )}
        </section>
      </div>
    </CustomerShell>
  );
}

// ─── Live Queue Tracking ───────────────────────────────────────────────────────
export function QueueTracking() {
  const { entryId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const data = await apiRequest(`/customer/queues/${entryId}`);
        if (alive) {
          setSnapshot(data);
          setLoading(false);
        }
      } catch {
        if (alive) {
          setLoading(false);
          showToast('Queue entry could not be loaded. Please verify your login session.', 'error');
        }
      }
    }
    load();
    const interval = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [entryId]);

  async function handleCancelQueue() {
    setCancelModal(false);
    try {
      await apiRequest(`/customer/queues/${entryId}/cancel`, { method: 'PATCH' });
      showToast('Queue entry cancelled.', 'success');
      navigate('/customer/dashboard');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  if (loading || !snapshot) {
    return (
      <CustomerShell title="Queue Tracking">
        <div className="panel"><p className="empty">Loading live queue status...</p></div>
      </CustomerShell>
    );
  }

  const peopleAhead = Number(snapshot.people_ahead) || 0;
  const progressPct = Math.max(10, Math.min(100, Math.round((1 / (peopleAhead + 1)) * 100)));

  return (
    <CustomerShell
      title="Live Queue Tracking"
      subtitle={`${snapshot.business_name} • ${snapshot.service_name}`}
    >
      {/* Cancel Modal */}
      <Modal
        isOpen={cancelModal}
        title="Cancel Queue Entry"
        message={`Are you sure you want to cancel Token #${snapshot.token_number}? You will forfeit your position in line.`}
        confirmText="Cancel My Entry"
        danger
        onConfirm={handleCancelQueue}
        onCancel={() => setCancelModal(false)}
      />

      {snapshot.recommendation && snapshot.status !== 'Completed' && (
        <SmartRecommendationCard
          currentBranch={{ name: snapshot.business_name }}
          recommendation={snapshot.recommendation}
          onSelectAlternative={(altId) => navigate(`/customer/businesses/${altId}`)}
          onJoinAlternative={(altId) => navigate(`/customer/businesses/${altId}`)}
        />
      )}

      {/* Interactive Apple-Wallet style Digital Boarding Pass */}
      <DigitalTokenBoardingPass
        snapshot={snapshot}
        onNavigate={() => openMapNavigation(snapshot.latitude, snapshot.longitude, snapshot.business_address, snapshot.business_name)}
      />

      <div className="tracking-details-grid" style={{ marginTop: '24px' }}>
        <div className="panel tracking-status">
          <div className="tracking-status-header">
            <StatusBadge status={snapshot.status} />
            <span className="live-pulse-chip"><span className="pulse-dot" /> Live Turn Counter</span>
          </div>
          <h2>{snapshot.position_message}</h2>
          <p className="tracking-status-sub">
            Estimated waiting time updates automatically based on staff counter throughput and active callouts.
          </p>

          <div className="hero-progress-container" style={{ margin: '18px 0' }}>
            <div className="hero-progress-labels">
              <span>Status: {peopleAhead === 0 ? 'Your turn is up!' : `${peopleAhead} people ahead`}</span>
              <span className="progress-percent-val">{progressPct}%</span>
            </div>
            <div className="hero-progress-track">
              <div className="hero-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="tracking-actions-bar">
            {snapshot.latitude && snapshot.longitude && (
              <button
                type="button"
                className="button ghost small"
                onClick={() => openMapNavigation(snapshot.latitude, snapshot.longitude, snapshot.business_address, snapshot.business_name)}
              >
                <Navigation size={14} /> Navigate to Branch
              </button>
            )}
            <button
              type="button"
              className="button ghost small print-hide"
              onClick={() => window.print()}
            >
              <Printer size={14} /> Print Token
            </button>
            <button
              type="button"
              className="button danger small ghost"
              onClick={() => setCancelModal(true)}
            >
              <XCircle size={14} /> Cancel Queue Entry
            </button>
          </div>
        </div>

        <div className="panel qr-pass-panel">
          <QRCodePass
            value={`QUELESS:${snapshot.business_name}:TOKEN-${snapshot.token_number}:ENTRY-${snapshot.entry_id}`}
            label={`Token #${snapshot.token_number} Official Gate Validation Code`}
          />
        </div>
      </div>
    </CustomerShell>
  );
}

// ─── Customer History (Appointments & Queues) ──────────────────────────────────
export function CustomerHistory({ type }) {
  const endpoint = type === 'appointments' ? '/customer/appointments/history' : '/customer/queues/history';
  const title = type === 'appointments' ? 'Appointment History' : 'Queue History';
  const subtitle = type === 'appointments'
    ? 'All past and scheduled appointments across branches.'
    : 'Complete record of your past queue tokens and wait times.';
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [viewMode, setViewMode] = useState('pages');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    apiRequest(endpoint, { signal: controller.signal })
      .then((data) => {
        setRows(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load history.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [endpoint, reloadKey]);

  // Search, filter, and sort customer history.
  const { processed, search, setSearch, filter, setFilter, sortKey, sortDir, toggleSort } = useTableControls(rows, {
    searchFields: ['business_name', 'service_name'],
    filterField: 'status',
  });

  const pg = usePagination(processed, 10);
  const infinite = useInfiniteScroll(processed, 10);
  const displayedRows = viewMode === 'pages' ? pg.paginated : infinite.visible;
  const statuses = [...new Set(rows.map((r) => r.status))];

  function SortHeader({ label, field }) {
    return (
      <th onClick={() => toggleSort(field)} className="sortable-th" style={{ cursor: 'pointer' }}>
        {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : <ArrowUpDown size={13} style={{ opacity: 0.4 }} />}
      </th>
    );
  }

  return (
    <CustomerShell title={title} subtitle={subtitle}>
      {type === 'appointments' && rows.length > 0 && (
        <div className="appointments-summary-strip" role="tablist" aria-label="Filter appointments by status">
          <button
            type="button"
            className={`summary-filter-pill ${filter === '' ? 'active' : ''}`}
            onClick={() => setFilter('')}
          >
            All ({rows.length})
          </button>
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              className={`summary-filter-pill ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st} ({rows.filter((r) => r.status === st).length})
            </button>
          ))}
        </div>
      )}

      {/* Search + Filter controls */}
      <div className="toolbar-panel">
        <input
          className="table-search-input"
          placeholder="Search business or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="table-filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button
          className="button ghost small"
          type="button"
          onClick={() => setViewMode((mode) => mode === 'pages' ? 'infinite' : 'pages')}
        >
          Use {viewMode === 'pages' ? 'infinite scroll' : 'pagination'}
        </button>
        <button
          className="button ghost small"
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
        >
          <RefreshCw size={13} /> Retry / Refresh
        </button>
      </div>

      {error && (
        <div className="soft-alert" role="alert">
          {error}{' '}
          <button className="button small" type="button" onClick={() => setReloadKey((key) => key + 1)}>
            Retry
          </button>
        </div>
      )}

      <div className="panel">
        <table>
          <thead>
            <tr>
              <SortHeader label="Business Branch" field="business_name" />
              <SortHeader label="Service" field="service_name" />
              <th>Token / Date</th>
              <SortHeader label="Status" field="status" />
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={4} />)}
            {!loading && displayedRows.map((row) => (
              <tr key={row.appointment_id || row.entry_id}>
                <td>
                  <strong>{row.business_name}</strong>
                </td>
                <td>{row.service_name}</td>
                <td>{row.token_number ? `#${row.token_number}` : `${row.appointment_date} at ${row.appointment_time}`}</td>
                <td><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && !displayedRows.length && !error && (
          <p className="empty">No records found matching your filter criteria.</p>
        )}
        {!loading && viewMode === 'pages' && <Pagination {...pg} />}
        {!loading && viewMode === 'infinite' && infinite.hasMore && (
          <div ref={infinite.sentinelRef} className="pagination-info" aria-live="polite">
            Showing {displayedRows.length} of {processed.length}; scroll for more…
          </div>
        )}
        {!loading && viewMode === 'infinite' && !infinite.hasMore && processed.length > 0 && (
          <div className="pagination-info">All {processed.length} records shown.</div>
        )}
      </div>
    </CustomerShell>
  );
}

// ─── Notifications Page ───────────────────────────────────────────────────────
export function NotificationsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/customer/notifications')
      .then((data) => {
        setRows(data);
        setLoading(false);
      })
      .catch(() => {
        setRows([]);
        setLoading(false);
      });
  }, []);

  const { processed, filter, setFilter } = useTableControls(rows, { filterField: 'type' });
  const pg = usePagination(processed, 10);
  const types = [...new Set(rows.map((r) => r.type))];

  return (
    <CustomerShell title="Notifications" subtitle="Live SMS, turn callout, and appointment reminder alerts.">
      <div className="toolbar-panel">
        <select className="table-filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Alert Types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="panel">
        {loading && Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton-card" style={{ margin: '8px 0' }}>
            <span className="skeleton-block" style={{ width: '80%', marginBottom: 6 }} />
            <span className="skeleton-block" style={{ width: '40%' }} />
          </div>
        ))}
        {pg.paginated.map((item) => (
          <div className="list-row notif-list-item" key={item.notification_id}>
            <div className="notif-item-left">
              <div className="notif-icon-circle">
                <Bell size={16} />
              </div>
              <div className="notif-item-text">
                <p className="notif-item-msg">{item.message}</p>
                <span className="notif-item-time">{item.created_at || 'Recently'}</span>
              </div>
            </div>
            <StatusBadge status={item.type || 'Alert'} />
          </div>
        ))}
        {!loading && !pg.paginated.length && <p className="empty">No notifications yet.</p>}
        <Pagination {...pg} />
      </div>
    </CustomerShell>
  );
}

// ─── Profile & Settings Page ──────────────────────────────────────────────────
export function ProfilePage() {
  const { customer, logoutCustomer } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  return (
    <CustomerShell
      title="Profile & Settings"
      subtitle="Manage your personal credentials, communication alerts, and system preferences."
    >
      <div className="profile-settings-layout">
        {/* Profile Card */}
        <div className="panel profile-hero-panel">
          <div className="profile-avatar-large">
            {(customer?.name || 'Customer').charAt(0).toUpperCase()}
          </div>
          <div className="profile-hero-info">
            <span className="profile-badge">Customer Account</span>
            <h2>{customer?.name || 'Customer Name'}</h2>
            <p className="profile-email">{customer?.email || 'Registered Customer'}</p>
            {customer?.phone && <p className="profile-phone">{customer.phone}</p>}
          </div>
        </div>

        {/* Settings Grid */}
        <div className="settings-grid">
          {/* Preferences */}
          <div className="panel settings-section-card">
            <div className="settings-section-header">
              <Settings size={20} className="settings-icon-accent" />
              <div>
                <h3>Appearance & Theme</h3>
                <p>Customize the look and feel of your QueLess workspace</p>
              </div>
            </div>

            <div className="setting-toggle-row">
              <div>
                <strong>Active Theme</strong>
                <p>Switch between dark emerald SaaS styling and light mode</p>
              </div>
              <button
                type="button"
                className="button secondary small"
                onClick={toggleTheme}
              >
                Current: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>
          </div>

          {/* Notifications Setting */}
          <div className="panel settings-section-card">
            <div className="settings-section-header">
              <Bell size={20} className="settings-icon-accent" />
              <div>
                <h3>Live Alerts & Queue Tracking</h3>
                <p>Control automatic notifications and audio queue chimes</p>
              </div>
            </div>

            <div className="setting-toggle-row">
              <div>
                <strong>In-App Queue Pings</strong>
                <p>Receive sound chimes and modal updates when your token is called</p>
              </div>
              <button
                type="button"
                className={`button small ${notificationsEnabled ? 'primary' : 'ghost'}`}
                onClick={() => {
                  setNotificationsEnabled(!notificationsEnabled);
                  showToast(notificationsEnabled ? 'Queue pings muted' : 'Queue pings enabled', 'info');
                }}
              >
                {notificationsEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="setting-toggle-row">
              <div>
                <strong>Background Auto-Sync</strong>
                <p>Poll live wait statistics and counter progress every 6 seconds</p>
              </div>
              <button
                type="button"
                className={`button small ${autoRefresh ? 'primary' : 'ghost'}`}
                onClick={() => {
                  setAutoRefresh(!autoRefresh);
                  showToast(autoRefresh ? 'Auto-sync paused' : 'Auto-sync active', 'info');
                }}
              >
                {autoRefresh ? 'Active' : 'Paused'}
              </button>
            </div>
          </div>

          {/* Account & Security */}
          <div className="panel settings-section-card">
            <div className="settings-section-header">
              <Shield size={20} className="settings-icon-accent" />
              <div>
                <h3>Session & Security</h3>
                <p>Sign out or review your authenticated device session</p>
              </div>
            </div>

            <div className="setting-toggle-row">
              <div>
                <strong>Active Session</strong>
                <p>Logged in as {customer?.email || 'Customer'}</p>
              </div>
              <button
                type="button"
                className="button danger ghost small"
                onClick={() => {
                  navigate('/', { replace: true });
                  setTimeout(() => {
                    logoutCustomer();
                    showToast('You have been signed out cleanly.', 'info');
                  }, 50);
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}

// ─── Settings Page (redirects or mirrors Profile & Settings) ───────────────────
export function SettingsPage() {
  return <ProfilePage />;
}
