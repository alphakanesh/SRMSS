import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const pageTitles = {
  '/': 'Dashboard',
  '/routes': 'Route Planning',
  '/schedules': 'Schedule Management',
  '/drivers': 'Driver Management',
  '/vehicles': 'Vehicle Fleet',
  '/maintenance': 'Maintenance Log',
  '/fuel': 'Fuel Management',
  '/reports': 'Reports & Analytics',
};

export default function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const title = pageTitles[location.pathname] || 'SRMSS';

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <button className="btn btn-icon btn-secondary" style={{ position: 'relative' }}>
              <Bell size={16} />
            </button>
            <div className="topbar-user">
              <div className="avatar">{user?.name?.charAt(0)}</div>
              {user?.depot && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.depot}</span>}
            </div>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}