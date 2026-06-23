import React, { useEffect, useState } from 'react';
import { Plus, Search, Users, X, AlertTriangle, Phone, IdCard } from 'lucide-react';
import { driverAPI, routeAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['active', 'suspended', 'retired'];

const EMPTY = {
  employeeId: '', name: '', nic: '', dateOfBirth: '', phone: '', email: '',
  address: '', licenseNumber: '', licenseClass: 'B1', licenseExpiry: '',
  joiningDate: '', status: 'active', notes: ''
};

function StatusBadge({ status }) {
  const map = { active: 'badge-success', 'on-leave': 'badge-warning', suspended: 'badge-danger', retired: 'badge-muted' };
  return <span className={`badge ${map[status] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{status.replace('-', ' ')}</span>;
}

function isExpired(date) { return new Date(date) < new Date(); }
function isExpiringSoon(date) {
  const d = new Date(date);
  const soon = new Date();
  soon.setDate(soon.getDate() + 30);
  return d > new Date() && d <= soon;
}

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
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
      const [drv, rts] = await Promise.all([
        driverAPI.getAll({ search, status: statusFilter }),
        routeAPI.getAll({ status: 'active' })
      ]);
      setDrivers(drv.data.data);
      setRoutes(rts.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (d) => {
    setEditing(d._id);
    setForm({
      ...d,
      dateOfBirth: d.dateOfBirth ? d.dateOfBirth.split('T')[0] : '',
      licenseExpiry: d.licenseExpiry ? d.licenseExpiry.split('T')[0] : '',
      joiningDate: d.joiningDate ? d.joiningDate.split('T')[0] : '',
      assignedRoute: d.assignedRoute?._id || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, assignedRoute: form.assignedRoute || null };
      if (editing) {
        await driverAPI.update(editing, payload);
        toast.success('Driver updated');
      } else {
        await driverAPI.create(payload);
        toast.success('Driver created');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving driver');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    try {
      await driverAPI.delete(id);
      toast.success('Driver deleted');
      load();
    } catch (err) {
      toast.error('Error deleting driver');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Driver Management</div>
          <div className="page-subtitle">{drivers.length} drivers registered</div>
        </div>
        {isSupervisor && <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Driver</button>}
      </div>

      <div className="filters-row">
        <div className="search-input-wrap">
          <Search size={14} className="search-icon" />
          <input className="form-input search-input" placeholder="Search by name, ID or license..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Contact</th>
                <th>License</th>
                <th>License Expiry</th>
                <th>Assigned Route</th>
                <th>Status</th>
                {isSupervisor && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon"><Users size={22} /></div><div>No drivers found</div></div></td></tr>
              ) : drivers.map(d => (
                <tr key={d._id}>
                  <td><span className="font-mono text-accent" style={{ fontWeight: 600 }}>{d.employeeId}</span></td>
                  <td><strong>{d.name}</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.nic}</div></td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Phone size={11} />{d.phone}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span className="font-mono" style={{ fontSize: 12 }}>{d.licenseNumber}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Class {d.licenseClass}</span>
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isExpired(d.licenseExpiry)
                        ? <span className="badge badge-danger"><AlertTriangle size={10} /> Expired</span>
                        : isExpiringSoon(d.licenseExpiry)
                        ? <span className="badge badge-warning"><AlertTriangle size={10} /> {new Date(d.licenseExpiry).toLocaleDateString()}</span>
                        : <span style={{ fontSize: 13 }}>{new Date(d.licenseExpiry).toLocaleDateString()}</span>
                      }
                    </span>
                  </td>
                  <td>{d.assignedRoute ? <span className="badge badge-info">{d.assignedRoute.routeNumber}</span> : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Unassigned</span>}</td>
                  <td><StatusBadge status={d.status} /></td>
                  {isSupervisor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-secondary btn-icon" onClick={() => openEdit(d)}>View & Edit</button>
                        {isAdmin && <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(d._id)}>Delete</button>}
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
              <div className="modal-title">{editing ? 'Edit Driver' : 'Add New Driver'}</div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Employee ID *</label>
                    <input className="form-input font-mono" value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value.toUpperCase() }))} placeholder="DRV-001" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">NIC Number *</label>
                    <input className="form-input font-mono" value={form.nic} onChange={e => setForm(f => ({ ...f, nic: e.target.value }))} placeholder="123456789V" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of Birth *</label>
                    <input className="form-input" type="date" value={form.dateOfBirth} onChange={e => setForm(f => ({ ...f, dateOfBirth: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="07X XXXXXXX" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="Optional" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">License Number *</label>
                    <input className="form-input font-mono" value={form.licenseNumber} onChange={e => setForm(f => ({ ...f, licenseNumber: e.target.value }))} placeholder="LIC-12345" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">License Class *</label>
                    <select className="form-select" value={form.licenseClass} onChange={e => setForm(f => ({ ...f, licenseClass: e.target.value }))}>
                      {['B1', 'B', 'C', 'CE', 'D'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">License Expiry *</label>
                    <input className="form-input" type="date" value={form.licenseExpiry} onChange={e => setForm(f => ({ ...f, licenseExpiry: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Joining Date *</label>
                    <input className="form-input" type="date" value={form.joiningDate} onChange={e => setForm(f => ({ ...f, joiningDate: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned Route</label>
                    <select className="form-select" value={form.assignedRoute || ''} onChange={e => setForm(f => ({ ...f, assignedRoute: e.target.value || null }))}>
                      <option value="">Unassigned</option>
                      {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Address</label>
                    <input className="form-input" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Residential address" />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : (editing ? 'Update' : 'Add Driver')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}