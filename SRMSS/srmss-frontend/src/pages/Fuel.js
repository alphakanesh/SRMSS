import React, { useEffect, useState } from 'react';
import { Plus, Fuel as FuelIcon, Edit2, Trash2, X, TrendingUp, TrendingDown } from 'lucide-react';
import { fuelAPI, vehicleAPI, driverAPI, routeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const EMPTY = {
  vehicle: '', driver: '', route: '', date: new Date().toISOString().split('T')[0],
  liters: '', costPerLiter: '', totalCost: '', fuelStation: '',
  fuelType: 'diesel', kmSinceLastFill: '', mileageAtFill: '', notes: ''
};

export default function Fuel() {
  const [records, setRecords] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [totalCost, setTotalCost] = useState(0);
  const [totalLiters, setTotalLiters] = useState(0);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [rec, stats, veh, drv, rt] = await Promise.all([
        fuelAPI.getAll(),
        fuelAPI.getMonthlyStats(),
        vehicleAPI.getAll(),
        driverAPI.getAll({ status: 'active' }),
        routeAPI.getAll({ status: 'active' })
      ]);
      setRecords(rec.data.data);
      setTotalCost(rec.data.totalCost || 0);
      setTotalLiters(rec.data.totalLiters || 0);
      // Format monthly stats for chart
      const formatted = (stats.data.data || []).map(s => ({
        name: MONTHS[s._id.month - 1] + ' ' + s._id.year,
        cost: Math.round(s.totalCost),
        liters: Math.round(s.totalLiters),
        efficiency: s.avgEfficiency ? parseFloat(s.avgEfficiency.toFixed(2)) : 0
      })).reverse();
      setMonthlyStats(formatted);
      setVehicles(veh.data.data);
      setDrivers(drv.data.data);
      setRoutes(rt.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Auto-calculate total cost
  const handleLitersOrCost = (key, val) => {
    setForm(f => {
      const updated = { ...f, [key]: val };
      if (updated.liters && updated.costPerLiter) {
        updated.totalCost = parseFloat((parseFloat(updated.liters) * parseFloat(updated.costPerLiter)).toFixed(2));
      }
      return updated;
    });
  };

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (r) => {
    setEditing(r._id);
    setForm({
      ...r,
      vehicle: r.vehicle?._id || r.vehicle,
      driver: r.driver?._id || r.driver || '',
      route: r.route?._id || r.route || '',
      date: r.date ? r.date.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await fuelAPI.update(editing, form);
        toast.success('Record updated');
      } else {
        await fuelAPI.create(form);
        toast.success('Fuel record added');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving record');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await fuelAPI.delete(id);
      toast.success('Record deleted');
      load();
    } catch { toast.error('Error deleting'); }
  };

  const avgEfficiency = records.filter(r => r.efficiency).length > 0
    ? (records.filter(r => r.efficiency).reduce((s, r) => s + r.efficiency, 0) / records.filter(r => r.efficiency).length).toFixed(2)
    : '—';

  const tooltipStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Fuel Management</div>
          <div className="page-subtitle">{records.length} fuel records</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Log Fuel</button>
      </div>

      {/* KPI row */}
      <div className="grid-4 mb-6">
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>TOTAL COST</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>Rs. {totalCost.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>All time</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>TOTAL FUEL</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--success)' }}>{totalLiters.toFixed(0)} L</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>All time</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>AVG EFFICIENCY</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--purple)' }}>{avgEfficiency} <span style={{ fontSize: 13 }}>km/L</span></div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>RECORDS</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 }}>{records.length}</div>
        </div>
      </div>

      {/* Charts */}
      {monthlyStats.length > 0 && (
        <div className="grid-2 mb-6">
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Monthly Fuel Cost (Rs.)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyStats}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={v => ['Rs. ' + v.toLocaleString(), 'Cost']} />
                <Bar dataKey="cost" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Fuel Efficiency Trend (km/L)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={monthlyStats}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="efficiency" stroke="var(--success)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Liters</th>
                <th>Cost/L (Rs.)</th>
                <th>Total (Rs.)</th>
                <th>Efficiency</th>
                <th>Station</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={10}><div className="empty-state"><div className="empty-state-icon"><FuelIcon size={22} /></div><div>No fuel records</div></div></td></tr>
              ) : records.map(r => (
                <tr key={r._id}>
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td><strong>{r.vehicle?.registrationNumber}</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.vehicle?.make}</div></td>
                  <td>{r.driver?.name || '—'}</td>
                  <td>{r.route ? <span className="badge badge-info" style={{ fontSize: 11 }}>{r.route.routeNumber}</span> : '—'}</td>
                  <td><span className="font-mono">{r.liters.toFixed(1)}</span></td>
                  <td><span className="font-mono">{r.costPerLiter.toFixed(2)}</span></td>
                  <td><span className="font-mono" style={{ color: 'var(--accent)', fontWeight: 600 }}>{r.totalCost.toLocaleString()}</span></td>
                  <td>
                    {r.efficiency
                      ? <span style={{ color: r.efficiency >= 4 ? 'var(--success)' : 'var(--warning)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          {r.efficiency >= 4 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {r.efficiency} km/L
                        </span>
                      : '—'}
                  </td>
                  <td style={{ fontSize: 12 }}>{r.fuelStation || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-secondary btn-icon" onClick={() => openEdit(r)}>View & Edit</button>
                      {isAdmin && <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(r._id)}>Delete</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Fuel Record' : 'Log Fuel Filling'}</div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Vehicle *</label>
                    <select className="form-select" value={form.vehicle} onChange={e => setForm(p => ({ ...p, vehicle: e.target.value }))} required>
                      <option value="">Select vehicle...</option>
                      {vehicles.map(v => <option key={v._id} value={v._id}>{v.registrationNumber} — {v.make} {v.model}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Driver</label>
                    <select className="form-select" value={form.driver} onChange={e => setForm(p => ({ ...p, driver: e.target.value }))}>
                      <option value="">Select driver...</option>
                      {drivers.map(d => <option key={d._id} value={d._id}>{d.name} ({d.employeeId})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Route</label>
                    <select className="form-select" value={form.route} onChange={e => setForm(p => ({ ...p, route: e.target.value }))}>
                      <option value="">Select route...</option>
                      {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input className="form-input" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fuel Type</label>
                    <select className="form-select" value={form.fuelType} onChange={e => setForm(p => ({ ...p, fuelType: e.target.value }))}>
                      {['diesel', 'petrol', 'electric'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Liters *</label>
                    <input className="form-input font-mono" type="number" step="0.1" value={form.liters}
                      onChange={e => handleLitersOrCost('liters', e.target.value)} required min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cost per Liter (Rs.) *</label>
                    <input className="form-input font-mono" type="number" step="0.01" value={form.costPerLiter}
                      onChange={e => handleLitersOrCost('costPerLiter', e.target.value)} required min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Cost (Rs.) *</label>
                    <input className="form-input font-mono" type="number" step="0.01" value={form.totalCost}
                      onChange={e => setForm(p => ({ ...p, totalCost: e.target.value }))} required min="0"
                      style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">KM Since Last Fill</label>
                    <input className="form-input" type="number" value={form.kmSinceLastFill} onChange={e => setForm(p => ({ ...p, kmSinceLastFill: e.target.value }))} min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Odometer Reading (km)</label>
                    <input className="form-input" type="number" value={form.mileageAtFill} onChange={e => setForm(p => ({ ...p, mileageAtFill: e.target.value }))} min="0" />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Fuel Station</label>
                    <input className="form-input" value={form.fuelStation} onChange={e => setForm(p => ({ ...p, fuelStation: e.target.value }))} placeholder="e.g. Lanka IOC Colombo" />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : (editing ? 'Update' : 'Save Record')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}