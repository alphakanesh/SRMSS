import React, { useEffect, useState } from 'react';
import { Plus, Search, MapPin, Clock, Ruler, X, ChevronDown } from 'lucide-react';
import { routeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const SERVICE_TYPES = ['normal', 'express', 'night', 'school'];
const STATUS_OPTIONS = ['active', 'inactive', 'suspended'];

function StatusBadge({ status }) {
  const map = { active: 'badge-success', inactive: 'badge-muted', suspended: 'badge-danger' };
  return <span className={`badge ${map[status] || 'badge-muted'}`}>{status}</span>;
}
function ServiceBadge({ type }) {
  const map = { express: 'badge-info', normal: 'badge-muted', night: 'badge-purple', school: 'badge-warning' };
  return <span className={`badge ${map[type] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{type}</span>;
}

const EMPTY = {
  routeNumber: '', name: '', startPoint: '', endPoint: '',
  totalDistance: '', estimatedDuration: '', serviceType: 'normal',
  status: 'active', notes: '', stops: []
};

export default function Routes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [stopInput, setStopInput] = useState('');
  const { isSupervisor, isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const res = await routeAPI.getAll({ search, status: statusFilter });
      setRoutes(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (r) => {
    setEditing(r._id);
    setForm({ ...r, totalDistance: r.totalDistance, estimatedDuration: r.estimatedDuration });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await routeAPI.update(editing, form);
        toast.success('Route updated');
      } else {
        await routeAPI.create(form);
        toast.success('Route created');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving route');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this route?')) return;
    try {
      await routeAPI.delete(id);
      toast.success('Route deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting route');
    }
  };

  const addStop = () => {
    if (!stopInput.trim()) return;
    setForm(f => ({
      ...f,
      stops: [...f.stops, { name: stopInput.trim(), order: f.stops.length + 1, estimatedTime: 0 }]
    }));
    setStopInput('');
  };

  const removeStop = (i) => {
    setForm(f => ({ ...f, stops: f.stops.filter((_, idx) => idx !== i) }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Route Planning</div>
          <div className="page-subtitle">{routes.length} routes configured</div>
        </div>
        {isSupervisor && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Route
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-row">
        <div className="search-input-wrap">
          <Search size={14} className="search-icon" />
          <input
            className="form-input search-input"
            placeholder="Search by route number, name or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Route #</th>
                <th>Route Name</th>
                <th>From → To</th>
                <th>Distance</th>
                <th>Duration</th>
                <th>Type</th>
                <th>Stops</th>
                <th>Status</th>
                {isSupervisor && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {routes.length === 0 ? (
                <tr><td colSpan={9}><div className="empty-state"><div className="empty-state-icon"><MapPin size={22} /></div><div>No routes found</div></div></td></tr>
              ) : routes.map(r => (
                <tr key={r._id}>
                  <td><span className="font-mono text-accent" style={{ fontWeight: 600 }}>{r.routeNumber}</span></td>
                  <td><strong>{r.name}</strong></td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                      <span style={{ color: 'var(--success)', fontSize: 11 }}>●</span> {r.startPoint}
                      <span style={{ color: 'var(--text-muted)' }}>→</span>
                      <span style={{ color: 'var(--danger)', fontSize: 11 }}>●</span> {r.endPoint}
                    </span>
                  </td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Ruler size={12} />{r.totalDistance} km</span></td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={12} />{r.estimatedDuration} min</span></td>
                  <td><ServiceBadge type={r.serviceType} /></td>
                  <td>{r.stops?.length || 0} stops</td>
                  <td><StatusBadge status={r.status} /></td>
                  {isSupervisor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-secondary btn-icon" onClick={() => openEdit(r)}>View & Edit</button>
                        {isAdmin && <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(r._id)}>Delete</button>}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Route' : 'Create New Route'}</div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Route Number *</label>
                    <input className="form-input font-mono" value={form.routeNumber} onChange={e => setForm(f => ({ ...f, routeNumber: e.target.value.toUpperCase() }))} placeholder="e.g. R001" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Type</label>
                    <select className="form-select" value={form.serviceType} onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))}>
                      {SERVICE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Route Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Colombo Fort - Kandy" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Start Point *</label>
                    <input className="form-input" value={form.startPoint} onChange={e => setForm(f => ({ ...f, startPoint: e.target.value }))} placeholder="Starting location" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Point *</label>
                    <input className="form-input" value={form.endPoint} onChange={e => setForm(f => ({ ...f, endPoint: e.target.value }))} placeholder="Destination" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Distance (km) *</label>
                    <input className="form-input" type="number" value={form.totalDistance} onChange={e => setForm(f => ({ ...f, totalDistance: e.target.value }))} placeholder="116" required min="1" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estimated Duration (min) *</label>
                    <input className="form-input" type="number" value={form.estimatedDuration} onChange={e => setForm(f => ({ ...f, estimatedDuration: e.target.value }))} placeholder="150" required min="1" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>

                  {/* Stops */}
                  <div className="form-group form-full">
                    <label className="form-label">Intermediate Stops</label>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input
                        className="form-input"
                        value={stopInput}
                        onChange={e => setStopInput(e.target.value)}
                        placeholder="Add stop name"
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addStop())}
                      />
                      <button type="button" className="btn btn-secondary" onClick={addStop}><Plus size={14} /></button>
                    </div>
                    {form.stops.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {form.stops.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--accent-dim)', borderRadius: 99, fontSize: 12 }}>
                            <span style={{ color: 'var(--accent)' }}>{s.name}</span>
                            <button type="button" onClick={() => removeStop(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, display: 'flex' }}><X size={12} /></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : (editing ? 'Update Route' : 'Create Route')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}