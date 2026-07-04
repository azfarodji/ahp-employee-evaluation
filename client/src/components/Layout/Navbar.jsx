import React, { useState, useRef, useEffect } from 'react';
import { MdMenu, MdNotifications, MdLogout, MdPerson, MdDarkMode, MdLightMode, MdClose } from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  // Dummy notifications — replace with real API data later
  const notifications = [];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-[var(--bg-secondary)]/80 backdrop-blur-md border-b border-[var(--glass-border)] flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="text-secondary hover:text-primary transition-colors p-2 rounded-md hover:bg-[var(--glass-hover)]"
        >
          <MdMenu className="text-2xl" />
        </button>
        <div className="hidden md:block text-sm text-secondary">
          Selamat datang, <span className="text-primary font-medium">{user?.nama}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="text-secondary hover:text-[var(--accent-primary)] transition-colors p-2 rounded-md hover:bg-[var(--glass-hover)]"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <MdLightMode className="text-xl" /> : <MdDarkMode className="text-xl" />}
        </button>
        
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="text-secondary hover:text-primary relative p-2 rounded-md hover:bg-[var(--glass-hover)] transition-colors"
          >
            <MdNotifications className="text-xl" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-danger rounded-full ring-2 ring-[var(--bg-secondary)]"></span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[var(--bg-secondary)] border border-[var(--glass-border)] rounded-lg shadow-2xl z-50 animate-slide-up overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-[var(--glass-border)]">
                <h3 className="font-semibold text-primary text-sm">Notifikasi</h3>
                <button 
                  onClick={() => setNotifOpen(false)}
                  className="text-secondary hover:text-primary p-1"
                >
                  <MdClose className="text-lg" />
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                    <MdNotifications className="text-4xl text-muted mb-3" />
                    <p className="text-secondary text-sm font-medium">Belum ada notifikasi</p>
                    <p className="text-muted text-xs mt-1">Notifikasi akan muncul saat ada aktivitas penting</p>
                  </div>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="p-4 border-b border-[var(--glass-border)] hover:bg-[var(--glass-hover)]/50 cursor-pointer transition-colors">
                      <p className="text-primary text-sm">{n.message}</p>
                      <p className="text-muted text-xs mt-1">{n.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 pl-4 border-l border-[var(--glass-border)]">
          <div className="w-8 h-8 rounded-full bg-gradient flex items-center justify-center text-primary font-bold text-sm">
            {user?.nama?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-primary">{user?.nama}</p>
            <p className="text-xs text-secondary capitalize">{user?.role}</p>
          </div>
          <button 
            onClick={logout}
            className="text-secondary hover:text-accent-danger ml-2 p-2 rounded-md transition-colors"
            title="Logout"
          >
            <MdLogout className="text-xl" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
