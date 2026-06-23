import React, { useEffect, useState } from 'react';
import { Route, Users, Truck, Fuel, AlertTriangle, CheckCircle, Clock, XCircle, TrendingUp, Wrench } from 'lucide-react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

function StatCard({ icon: Icon, label, value, sub, color = '#3b82f6', colorDim }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className="stat-icon" style={{ background: colorDim || 'var(--accent-dim)' }}>
          <Icon size={18} color={color} />
        </div>
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
}

function TripStatusBadge({ status }) {
  const map = {
    scheduled: ['badge-muted', '⬤', 'Scheduled'],
    'on-time': ['badge-success', '⬤', 'On Time'],
    delayed: ['badge-warning', '⬤', 'Delayed'],
    completed: ['badge-info', '⬤', 'Completed'],
    cancelled: ['badge-danger', '⬤', 'Cancelled'],
  };
  const [cls, dot, label] = map[status] || ['badge-muted', '⬤', status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), dashboardAPI.getActiveTrips()])
      .then(([s, t]) => {
        setStats(s.data.data);
        setTrips(t.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading dashboard...</div>;

  const vehiclePieData = stats ? [
    { name: 'Available', value: stats.vehicles.available },
    { name: 'In Service', value: stats.vehicles.inService },
    { name: 'Maintenance', value: stats.vehicles.maintenance },
  ] : [];

  const tripStatusData = stats ? [
    { name: 'Scheduled', value: stats.todayTrips.scheduled, color: '#94a3b8' },
    { name: 'On Time', value: stats.todayTrips.onTime, color: '#10b981' },
    { name: 'Delayed', value: stats.todayTrips.delayed, color: '#f59e0b' },
    { name: 'Completed', value: stats.todayTrips.completed, color: '#818cf8' },
    { name: 'Cancelled', value: stats.todayTrips.cancelled, color: '#ef4444' },
  ] : [];

  return (
    <div>
      {/* Alerts */}
      {stats?.alerts && (stats.alerts.maintenanceDue > 0 || stats.alerts.expiringLicenses > 0) && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {stats.alerts.maintenanceDue > 0 && (
            <div className="alert alert-warning flex-1">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span><strong>{stats.alerts.maintenanceDue} vehicle(s)</strong> overdue for maintenance</span>
            </div>
          )}
          {stats.alerts.expiringLicenses > 0 && (
            <div className="alert alert-warning flex-1">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span><strong>{stats.alerts.expiringLicenses} driver license(s)</strong> expiring within 30 days</span>
            </div>
          )}
        </div>
      )}

      {/* Stats grid */}
      <div className="grid-4 mb-6">
        <StatCard icon={Route} label="Active Routes" value={stats?.routes.active || 0}
          sub={`${stats?.routes.total || 0} total routes`} />
        <StatCard icon={Users} label="Active Drivers" value={stats?.drivers.active || 0}
          sub={`${stats?.drivers.total || 0} total drivers`} color="#10b981" colorDim="var(--success-dim)" />
        <StatCard icon={Truck} label="Fleet Utilization" value={`${stats?.vehicles.fleetUtilization || 0}%`}
          sub={`${stats?.vehicles.inService || 0} in service`} color="#f59e0b" colorDim="var(--warning-dim)" />
        <StatCard icon={Fuel} label="Monthly Fuel Cost"
          value={`Rs.${((stats?.monthlyFuel?.total || 0) / 1000).toFixed(0)}K`}
          sub={`${(stats?.monthlyFuel?.liters || 0).toFixed(0)} liters`} color="#8b5cf6" colorDim="var(--purple-dim)" />
      </div>

      <div className="grid-2 mb-6">
        {/* Today's trips */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>Today's Trips</h3>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 16 }}>
            {tripStatusData.map(s => (
              <div key={s.name} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.name}</div>
              </div>
            ))}
          </div>
          {/* Active trips list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {trips.slice(0, 4).map(schedule => (
              schedule.trips?.slice(0, 2).map(trip => (
                <div key={trip._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', width: 40 }}>{trip.departureTime}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {schedule.route?.routeNumber} — {schedule.route?.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{trip.driver?.name || 'Unassigned'} · {trip.vehicle?.registrationNumber || '-'}</div>
                  </div>
                  <TripStatusBadge status={trip.status} />
                </div>
              ))
            ))}
            {trips.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 20 }}>No trips scheduled today</div>}
          </div>
        </div>

        {/* Fleet status */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Fleet Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={vehiclePieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {vehiclePieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 8 }}>
            <div style={{ padding: '10px 12px', background: 'var(--success-dim)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--success)' }}>{stats?.vehicles.available || 0}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Available</div>
            </div>
            <div style={{ padding: '10px 12px', background: 'var(--accent-dim)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>{stats?.vehicles.inService || 0}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>In Service</div>
            </div>
            <div style={{ padding: '10px 12px', background: 'var(--warning-dim)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--warning)' }}>{stats?.vehicles.maintenance || 0}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Maintenance</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}