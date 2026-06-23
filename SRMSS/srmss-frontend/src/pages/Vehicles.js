import React, { useEffect, useState } from 'react';
import { Plus, Search, Truck, X, AlertTriangle } from 'lucide-react';
import { vehicleAPI, routeAPI, maintenanceAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const ALL_STATUS_OPTIONS = ['available', 'in-service', 'maintenance'];
const RESTRICTED_STATUS_OPTIONS = ['maintenance'];
const FUEL_TYPES = ['diesel', 'petrol', 'electric', 'hybrid'];

const EMPTY = {
  registrationNumber: '', make: '', model: '', year: new Date().getFullYear(),
  seatingCapacity: '', fuelType: 'diesel', currentMileage: 0,
  status: 'available', depot: 'Main Depot', insuranceExpiry: '',
  revenueExpiry: '', emissionTestExpiry: '', nextMaintenanceDue: '',
  assignedRoute: '', notes: ''
};

function StatusBadge({ status }) {
  const map = {
    available: 'badge-success', 'in-service': 'badge-info',
    maintenance: 'badge-warning'
  };
  return (
    <span className={`badge ${map[status] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>
      {status.replace('-', ' ')}
    </span>
  );
}

function isExpiringSoon(date) {
  if (!date) return false;
  const d = new Date(date);
  const soon = new Date();
  soon.setDate(soon.getDate() + 30);
  return d <= soon;
}

/**
 * Returns the allowed vehicle status options based on ALL maintenance
 * records for this vehicle.
 *
 * Restricted to ['maintenance'] if ANY record is 'scheduled' or 'in-progress'.
 * Returns all options only when every record is 'completed', 'cancelled', or none exist.
 */
function getStatusOptions(vehicleId, records) {
  if (!vehicleId) return ALL_STATUS_OPTIONS;

  // Collect ALL maintenance records for this vehicle
  const vehicleRecords = records.filter(r => {
    const vid = r.vehicle?._id || r.vehicle;
    return vid?.toString() === vehicleId?.toString();
  });

  // Restrict if ANY record is still active (scheduled or in-progress)
  const ACTIVE_STATUSES = ['scheduled', 'in-progress'];
  const hasActiveJob = vehicleRecords.some(r => ACTIVE_STATUSES.includes(r.status));

  return hasActiveJob ? RESTRICTED_STATUS_OPTIONS : ALL_STATUS_OPTIONS;
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { isSupervisor, isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [vh, rt, mr] = await Promise.all([
        vehicleAPI.getAll({ search, status: statusFilter }),
        routeAPI.getAll({ status: 'active' }),
        maintenanceAPI.getAll()
      ]);
      setVehicles(vh.data.data);
      setRoutes(rt.data.data);
      setRecords(mr.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };

  const openEdit = (v) => {
    setEditing(v._id);
    setForm({
      ...v,
      insuranceExpiry: v.insuranceExpiry ? v.insuranceExpiry.split('T')[0] : '',
      revenueExpiry: v.revenueExpiry ? v.revenueExpiry.split('T')[0] : '',
      emissionTestExpiry: v.emissionTestExpiry ? v.emissionTestExpiry.split('T')[0] : '',
      nextMaintenanceDue: v.nextMaintenanceDue ? v.nextMaintenanceDue.split('T')[0] : '',
      assignedRoute: v.assignedRoute?._id || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, assignedRoute: form.assignedRoute || null };
      if (editing) {
        await vehicleAPI.update(editing, payload);
        toast.success('Vehicle updated');
      } else {
        await vehicleAPI.create(payload);
        toast.success('Vehicle added');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error('Error saving vehicle');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      await vehicleAPI.delete(id);
      toast.success('Vehicle deleted');
      load();
    } catch (err) {
      toast.error('Error deleting vehicle');
    }
  };

  const f = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  // Compute allowed statuses for the vehicle currently being edited
  const availableStatusOptions = editing
    ? getStatusOptions(editing, records)
    : ALL_STATUS_OPTIONS;

  // Hint text shown under the status dropdown when restricted
  const isRestricted = availableStatusOptions.length < ALL_STATUS_OPTIONS.length;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Vehicle Fleet</div>
          <div className="page-subtitle">{vehicles.length} vehicles registered</div>
        </div>
        {isSupervisor && (
          <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Vehicle</button>
        )}
      </div>

      {/* Summary row */}
      <div className="grid-4 mb-6">
        {[
          { label: 'Available',    status: 'available',   color: 'var(--success)',   dim: 'var(--success-dim)' },
          { label: 'In Service',   status: 'in-service',  color: 'var(--accent)',    dim: 'var(--accent-dim)'  },
          { label: 'Maintenance',  status: 'maintenance', color: 'var(--warning)',   dim: 'var(--warning-dim)' },
        ].map(item => {
          const count = vehicles.filter(v => v.status === item.status).length;
          return (
            <div key={item.label} className="card"
              style={{ cursor: 'pointer', borderColor: statusFilter === item.status ? item.color : undefined }}
              onClick={() => setStatusFilter(prev => prev === item.status ? '' : item.status)}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: item.color }}>{count}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</div>
            </div>
          );
        })}
      </div>

      <div className="filters-row">
        <div className="search-input-wrap">
          <Search size={14} className="search-icon" />
          <input className="form-input search-input"
            placeholder="Search by registration, make or model..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 160 }} value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {ALL_STATUS_OPTIONS.map(s =>
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          )}
        </select>
      </div>

      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Reg. Number</th>
                <th>Vehicle</th>
                <th>Capacity</th>
                <th>Mileage</th>
                <th>Fuel Type</th>
                <th>Assigned Route</th>
                <th>Next Maintenance</th>
                <th>Insurance</th>
                <th>Status</th>
                {isSupervisor && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {vehicles.length === 0 ? (
                <tr><td colSpan={10}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Truck size={22} /></div>
                    <div>No vehicles found</div>
                  </div>
                </td></tr>
              ) : vehicles.map(v => (
                <tr key={v._id}>
                  <td><span className="font-mono text-accent" style={{ fontWeight: 600 }}>{v.registrationNumber}</span></td>
                  <td>
                    <strong>{v.make} {v.model}</strong>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{v.year}</div>
                  </td>
                  <td>{v.seatingCapacity} seats</td>
                  <td>{v.currentMileage?.toLocaleString()} km</td>
                  <td><span className="badge badge-muted" style={{ textTransform: 'capitalize' }}>{v.fuelType}</span></td>
                  <td>
                    {v.assignedRoute
                      ? <span className="badge badge-info">{v.assignedRoute.routeNumber}</span>
                      : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Unassigned</span>}
                  </td>
                  <td>
                    {v.nextMaintenanceDue
                      ? <span style={{ color: isExpiringSoon(v.nextMaintenanceDue) ? 'var(--warning)' : 'inherit', display: 'flex', alignItems: 'center', gap: 5 }}>
                          {isExpiringSoon(v.nextMaintenanceDue) && <AlertTriangle size={12} />}
                          {new Date(v.nextMaintenanceDue).toLocaleDateString()}
                        </span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>
                    {v.insuranceExpiry
                      ? <span style={{ color: isExpiringSoon(v.insuranceExpiry) ? 'var(--danger)' : 'inherit', fontSize: 13 }}>
                          {new Date(v.insuranceExpiry).toLocaleDateString()}
                        </span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td><StatusBadge status={v.status} /></td>
                  {isSupervisor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-secondary btn-icon" onClick={() => openEdit(v)}>View & Edit</button>
                        {isAdmin && <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(v._id)}>Delete</button>}
                      </div>
                    </td>
                  )}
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
              <div className="modal-title">{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Registration Number *</label>
                    <input className="form-input font-mono" value={form.registrationNumber}
                      onChange={e => setForm(p => ({ ...p, registrationNumber: e.target.value.toUpperCase() }))}
                      placeholder="NB-1234" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Make *</label>
                    <input className="form-input" value={form.make} onChange={f('make')} placeholder="Ashok Leyland" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model *</label>
                    <input className="form-input" value={form.model} onChange={f('model')} placeholder="Viking" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year *</label>
                    <input className="form-input" type="number" value={form.year} onChange={f('year')} min="1990" max="2030" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Seating Capacity *</label>
                    <input className="form-input" type="number" value={form.seatingCapacity}
                      onChange={f('seatingCapacity')} placeholder="52" required min="1" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fuel Type</label>
                    <select className="form-select" value={form.fuelType} onChange={f('fuelType')}>
                      {FUEL_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Current Mileage (km)</label>
                    <input className="form-input" type="number" value={form.currentMileage} onChange={f('currentMileage')} min="0" />
                  </div>

                  {/* ── Status dropdown — options driven by latest maintenance status ── */}
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={form.status}
                      onChange={f('status')}
                      style={isRestricted ? { borderColor: 'var(--warning)', color: 'var(--warning)' } : {}}
                    >
                      {availableStatusOptions.map(s => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
                        </option>
                      ))}
                    </select>
                    {isRestricted && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5, fontSize: 11.5, color: 'var(--warning)' }}>
                        <AlertTriangle size={12} />
                        Active maintenance job — only <strong style={{ marginLeft: 3 }}>Maintenance</strong> allowed
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned Route</label>
                    <select className="form-select" value={form.assignedRoute || ''} onChange={e => setForm(f => ({ ...f, assignedRoute: e.target.value || null }))}>
                      <option value="">Unassigned</option>
                      {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Depot</label>
                    <input className="form-input" value={form.depot} onChange={f('depot')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Insurance Expiry</label>
                    <input className="form-input" type="date" value={form.insuranceExpiry} onChange={f('insuranceExpiry')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Revenue Licence Expiry</label>
                    <input className="form-input" type="date" value={form.revenueExpiry} onChange={f('revenueExpiry')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Emission Test Expiry</label>
                    <input className="form-input" type="date" value={form.emissionTestExpiry} onChange={f('emissionTestExpiry')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Next Maintenance Due</label>
                    <input className="form-input" type="date" value={form.nextMaintenanceDue} onChange={f('nextMaintenanceDue')} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" value={form.notes} onChange={f('notes')} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : (editing ? 'Update' : 'Add Vehicle')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}