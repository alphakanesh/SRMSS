import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Route, Calendar, Users, Truck, Wrench,
  Fuel, BarChart3, LogOut, ChevronLeft, ChevronRight, Bus,
  ShieldCheck, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { group: 'Overview', items: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { group: 'Operations', items: [
    { to: '/routes', icon: Route, label: 'Routes' },
    { to: '/schedules', icon: Calendar, label: 'Schedules' },
  ]},
  { group: 'Fleet & Staff', items: [
    { to: '/drivers', icon: Users, label: 'Drivers' },
    { to: '/vehicles', icon: Truck, label: 'Vehicles' },
  ]},
  { group: 'Maintenance', items: [
    { to: '/maintenance', icon: Wrench, label: 'Maintenance' },
    { to: '/fuel', icon: Fuel, label: 'Fuel Logs' },
  ]},
  { group: 'Analytics', items: [
    { to: '/reports', icon: BarChart3, label: 'Reports' },
  ]},
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Bus size={18} color="white" />
        </div>
        {!collapsed && (
          <div>
            <div className="logo-text">SRMSS</div>
            <div className="logo-sub">Route Management</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="btn btn-icon btn-secondary"
          style={{ marginLeft: 'auto', padding: '4px', minWidth: 24 }}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {navItems.map(group => (
          <div key={group.group} className="nav-section">
            {!collapsed && <div className="nav-label">{group.group}</div>}
            {group.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={16} style={{ flexShrink: 0 }} />
                {!collapsed && item.label}
                {!collapsed && item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* User section */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 8 }}>
            <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="nav-item"
          style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={16} />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );
}