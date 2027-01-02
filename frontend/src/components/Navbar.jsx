import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  ShoppingCart,
  Sprout,
  UserCheck,
  X,
} from 'lucide-react';
import { ROLE_HOME_ROUTE, useAuth } from '../context/authStore';
import { useCart } from '../context/cartStore';
import { useLanguage } from '../context/languageStore';
import { notificationApi } from '../services/api';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const { lang, toggleLanguage, t } = useLanguage();
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const data = await notificationApi.list();
      setNotifications(Array.isArray(data?.items) ? data.items : []);
      setUnreadCount(Number(data?.unreadCount || 0));
    } catch {
      // Non-blocking
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, pathname]);

  useEffect(() => {
    const handler = () => loadNotifications();
    window.addEventListener('farmlink:refresh-notifications', handler);
    return () => window.removeEventListener('farmlink:refresh-notifications', handler);
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      await loadNotifications();
    } catch {
      // Ignore
    }
  };

  const dashboardRoute = user ? ROLE_HOME_ROUTE[user.role] || '/' : '/login';

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/easy-sell', label: lang === 'en' ? 'Easy Sell' : 'எளிதாக விற்க' },
    { to: '/marketplace', label: t('navMarketplace') },
    { to: '/assistant', label: t('navAssistant') },
    { to: '/price-recommendation', label: t('navPrices') },
    { to: '/transparency', label: t('navTransparency') },
  ];

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-800 font-semibold'
        : 'text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-800'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-emerald-900">
              FarmLink
            </span>
            <span className="block whitespace-nowrap text-[11px] font-medium text-emerald-700">
              {t('brandSubtitle')}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/voice-assistant"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>{t('navVoice')}</span>
          </Link>

          <Link
            to="/orders"
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            title="Cart & Direct Orders"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>{user?.role === 'FARMER' ? 'Orders' : 'Cart'}</span>
            {itemCount > 0 && user?.role !== 'FARMER' && (
              <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            title="Switch between English and Tamil"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>

          {isAuthenticated ? (
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  loadNotifications();
                }}
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100"
                aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold uppercase text-slate-700">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-3 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-xl p-2.5 text-xs ${
                            n.read ? 'bg-slate-50 text-slate-600' : 'bg-emerald-50 text-emerald-950'
                          }`}
                        >
                          <p className="font-bold">{n.title}</p>
                          <p className="mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <Link
                to={dashboardRoute}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>{user.fullName.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                title="Logout"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
            >
              <UserCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>{t('navLogin')}</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/voice-assistant"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'en' ? 'Voice' : 'குரல்'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                toggleLanguage();
                setMobileOpen(false);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Switch to தமிழ்' : 'Switch to English'}</span>
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardRoute}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>My Dashboard ({user.role})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-800"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t('navLogin')}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
