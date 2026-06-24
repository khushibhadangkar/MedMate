import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Activity,
  Menu,
  X,
  Bell,
  LogOut,
  LayoutDashboard,
  Users,
  Building2,
  ScrollText,
  CalendarDays,
  UserPlus,
  ClipboardList,
  FolderHeart,
  Pill,
  Search,
  Check,
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Poll notifications every 15 seconds
  const fetchNotifications = async () => {
    try {
      const response = await api.get('/api/notifications');
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const markRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Define navigation links by role
  const navigationMap = {
    ADMIN: [
      { name: 'Dashboard', path: '/dashboard/admin', fontAwesomeIcon: 'fas fa-tachometer-alt' },
      { name: 'User Management', path: '/dashboard/admin/users', fontAwesomeIcon: 'fas fa-users' },
      { name: 'Departments', path: '/dashboard/admin/departments', fontAwesomeIcon: 'fas fa-building' },
      { name: 'Audit Logs', path: '/dashboard/admin/audit-logs', fontAwesomeIcon: 'fas fa-scroll' },
    ],
    DOCTOR: [
      { name: 'Dashboard', path: '/dashboard/doctor', fontAwesomeIcon: 'fas fa-tachometer-alt' },
      { name: 'My Patients', path: '/dashboard/doctor/patients', fontAwesomeIcon: 'fas fa-user-injured' },
      { name: 'Appointments', path: '/dashboard/doctor/appointments', fontAwesomeIcon: 'fas fa-calendar-check' },
    ],
    RECEPTIONIST: [
      { name: 'Dashboard', path: '/dashboard/receptionist', fontAwesomeIcon: 'fas fa-tachometer-alt' },
      { name: 'Register Patient', path: '/dashboard/receptionist/register-patient', fontAwesomeIcon: 'fas fa-user-plus' },
      { name: 'Appointments', path: '/dashboard/receptionist/appointments', fontAwesomeIcon: 'fas fa-calendar-check' },
    ],
    PATIENT: [
      { name: 'My Dashboard', path: '/dashboard/patient', fontAwesomeIcon: 'fas fa-tachometer-alt' },
      { name: 'Medical Records', path: '/dashboard/patient/records', fontAwesomeIcon: 'fas fa-file-medical' },
      { name: 'Prescriptions', path: '/dashboard/patient/prescriptions', fontAwesomeIcon: 'fas fa-prescription-bottle-alt' },
      { name: 'My Appointments', path: '/dashboard/patient/appointments', fontAwesomeIcon: 'fas fa-calendar-check' },
    ],
  };

  const links = user ? navigationMap[user.role] || [] : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200/80 flex flex-col transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:h-screen ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200/50 flex-shrink-0">
          <Link to="/" className="flex items-center space-x-2.5">
            <i className="fas fa-heartbeat text-secondary text-2xl" />
            <span className="text-2xl font-bold font-serif text-primary-500 tracking-tight">MedMate</span>
          </Link>
          <button className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {links.map((link) => {
            const isActive = location.pathname === link.path || (link.path !== '/dashboard' && location.pathname.startsWith(link.path + '/'));
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 text-[15px] font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-primary-50/70 text-primary-500 font-semibold shadow-sm border border-primary-100/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <i className={`${link.fontAwesomeIcon} w-6 text-center text-[18px] ${isActive ? 'text-primary-500' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-slate-100 flex-shrink-0">
          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200/50">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-10 h-10 bg-primary-500 text-white rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 shadow-sm">
                {user?.firstName[0]}{user?.lastName[0]}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-800 truncate leading-snug">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[10px] text-primary-500 font-semibold uppercase tracking-wider mt-0.5">
                  {user?.role}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-2 flex-shrink-0"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-slate-200/60 flex items-center justify-between px-8 flex-shrink-0 z-30">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold font-serif text-slate-900 capitalize hidden sm:block">
              {location.pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Icon */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Slideout Drawer */}
              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-scale-in">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">Notifications ({unreadCount} unread)</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-[10px] font-semibold text-primary-600 hover:text-primary-800 flex items-center space-x-0.5"
                        >
                          <Check className="w-3 h-3" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-slate-400">
                          No alerts or notifications.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              if (!notif.isRead) markRead(notif.id);
                            }}
                            className={`p-3 text-left transition-colors cursor-pointer ${
                              notif.isRead ? 'bg-white' : 'bg-primary-50/40 hover:bg-primary-50/60'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <span className="text-xs font-semibold text-slate-800">{notif.title}</span>
                              <span className="text-[9px] text-slate-400">
                                {new Date(notif.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 leading-normal">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50/20 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
