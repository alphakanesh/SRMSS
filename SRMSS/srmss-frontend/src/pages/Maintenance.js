import React, { useEffect, useState } from 'react';
import { Plus, Search, Wrench, X, AlertTriangle } from 'lucide-react';
import { maintenanceAPI, vehicleAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const TYPES = ['routine', 'corrective', 'preventive', 'emergency'];
const STATUSES = ['scheduled', 'in-progress', 'completed', 'cancelled'];

const EMPTY = {
  vehicle: '', type: 'routine', description: '', serviceDate: '',
  completedDate: '', mileageAtService: '', cost: 0,
  serviceProvider: '', performedBy: '', status: 'scheduled',
  nextServiceDue: '', notes: ''
};

function TypeBadge({ type }) {
  const map = { routine: 'badge-info', corrective: 'badge-warning', preventive: 'badge-success', emergency: 'badge-danger' };
  return <span className={`badge ${map[type] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{type}</span>;
}
function StatusBadge({ status }) {
  const map = { scheduled: 'badge-muted', 'in-progress': 'badge-warning', completed: 'badge-success', cancelled: 'badge-danger' };
  return <span className={`badge ${map[status] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{status.replace('-', ' ')}</span>;
}

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  // Tracks the status that was saved in the DB when the modal opened — never changes while editing
  const [savedStatus, setSavedStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const { isSupervisor, isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [rec, veh] = await Promise.all([
        maintenanceAPI.getAll({ type: typeFilter, status: statusFilter }),
        vehicleAPI.getAll()
      ]);
      setRecords(rec.data.data);
      setVehicles(veh.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [typeFilter, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setSavedStatus('');
    setForm(EMPTY);
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditing(r._id);
    // Snapshot the DB status so isReadOnly never flips while the user edits
    setSavedStatus(r.status);
    setForm({
      ...r,
      vehicle: r.vehicle?._id || r.vehicle,
      serviceDate: r.serviceDate ? r.serviceDate.split('T')[0] : '',
      completedDate: r.completedDate ? r.completedDate.split('T')[0] : '',
      nextServiceDue: r.nextServiceDue ? r.nextServiceDue.split('T')[0] : '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await maintenanceAPI.update(editing, form);
        toast.success('Record updated');
      } else {
        await maintenanceAPI.create(form);
        toast.success('Maintenance record created');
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
      await maintenanceAPI.delete(id);
      toast.success('Record deleted');
      load();
    } catch { toast.error('Error deleting'); }
  };

  const f = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  // Summary counts
  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = records.filter(r => r.status === s).length;
    return acc;
  }, {});
  const totalCost = records.filter(r => r.status === 'completed').reduce((sum, r) => sum + (r.cost || 0), 0);

  // Read-only when the SAVED (DB) status is completed or cancelled — not the live form value
  const isReadOnly = editing && (savedStatus === 'completed' || savedStatus === 'cancelled');

  const readOnlyStyle = { borderColor: 'var(--warning)', color: 'var(--warning)' };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Maintenance Log</div>
          <div className="page-subtitle">{records.length} maintenance records</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Log Maintenance</button>
      </div>

      {/* Summary */}
      <div className="grid-4 mb-6">
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>SCHEDULED</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--text-secondary)' }}>{counts.scheduled || 0}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>IN PROGRESS</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--warning)' }}>{counts['in-progress'] || 0}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>COMPLETED</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{counts.completed || 0}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>TOTAL COST (COMPLETED)</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>Rs. {totalCost.toLocaleString()}</div>
        </div>
      </div>

      <div className="filters-row">
        <select className="form-select" style={{ width: 160 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Type</th>
                <th>Description</th>
                <th>Service Date</th>
                <th>Cost (Rs.)</th>
                <th>Service Provider</th>
                <th>Next Service</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={9}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Wrench size={22} /></div>
                    <div>No maintenance records</div>
                  </div>
                </td></tr>
              ) : records.map(r => (
                <tr key={r._id}>
                  <td>
                    <strong>{r.vehicle?.registrationNumber}</strong>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.vehicle?.make} {r.vehicle?.model}</div>
                  </td>
                  <td><TypeBadge type={r.type} /></td>
                  <td style={{ maxWidth: 200 }}>
                    <div className="truncate" title={r.description}>{r.description}</div>
                  </td>
                  <td>{new Date(r.serviceDate).toLocaleDateString()}</td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                      {r.cost ? r.cost.toLocaleString() : '—'}
                    </span>
                  </td>
                  <td>{r.serviceProvider || '—'}</td>
                  <td>
                    {r.nextServiceDue
                      ? <span style={{ fontSize: 13 }}>{new Date(r.nextServiceDue).toLocaleDateString()}</span>
                      : '—'}
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-sm btn-secondary btn-icon"
                        onClick={() => openEdit(r)}
                      >
                        {(r.status === 'completed' || r.status === 'cancelled') ? 'View' : 'View & Edit'}
                      </button>
                      {isAdmin && (
                        <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(r._id)}>
                          Delete
                        </button>
                      )}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="modal-title">
                  {editing
                    ? isReadOnly ? 'View Maintenance Record' : 'Edit Maintenance Record'
                    : 'Log Maintenance'}
                </div>
                {isReadOnly && (
                  <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <AlertTriangle size={11} /> Read-only
                  </span>
                )}
              </div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Vehicle *</label>
                    <select className="form-select" value={form.vehicle} onChange={f('vehicle')} required
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}}>
                      <option value="">Select vehicle...</option>
                      {vehicles
                        .filter(v => v.status === 'maintenance')
                        .map(v => (
                          <option key={v._id} value={v._id}>
                            {v.registrationNumber} — {v.make} {v.model}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Maintenance Type *</label>
                    <select className="form-select" value={form.type} onChange={f('type')} required
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}}>
                      {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={f('status')}
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}}>
                      {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Description *</label>
                    <textarea className="form-textarea" value={form.description} onChange={f('description')}
                      placeholder="Describe the maintenance work..." required
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Date *</label>
                    <input className="form-input" type="date" value={form.serviceDate} onChange={f('serviceDate')} required
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Completed Date</label>
                    <input className="form-input" type="date" value={form.completedDate} onChange={f('completedDate')}
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cost (Rs.)</label>
                    <input className="form-input" type="number" value={form.cost} onChange={f('cost')} min="0"
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mileage at Service</label>
                    <input className="form-input" type="number" value={form.mileageAtService} onChange={f('mileageAtService')} min="0"
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Provider</label>
                    <input className="form-input" value={form.serviceProvider} onChange={f('serviceProvider')}
                      placeholder="Workshop or garage name"
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Performed By</label>
                    <input className="form-input" value={form.performedBy} onChange={f('performedBy')}
                      placeholder="Technician name"
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Next Service Due</label>
                    <input className="form-input" type="date" value={form.nextServiceDue} onChange={f('nextServiceDue')}
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" value={form.notes} onChange={f('notes')}
                      disabled={isReadOnly} style={isReadOnly ? readOnlyStyle : {}} />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  {isReadOnly ? 'Close' : 'Cancel'}
                </button>
                {/* Save button is only shown when the record is NOT already completed/cancelled in the DB */}
                {!isReadOnly && (
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving
                      ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</>
                      : (editing ? 'Update' : 'Save Record')}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}