import React, { useEffect, useState } from 'react';
import { Plus, Search, Calendar, X, Clock, AlertTriangle } from 'lucide-react';
import { scheduleAPI, routeAPI, driverAPI, vehicleAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TRIP_STATUSES = ['scheduled', 'on-time', 'delayed', 'completed', 'cancelled'];

function TripBadge({ status }) {
  const map = {
    scheduled: 'badge-muted', 'on-time': 'badge-success',
    delayed: 'badge-warning', completed: 'badge-info', cancelled: 'badge-danger'
  };
  return <span className={`badge ${map[status] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{status.replace('-', ' ')}</span>;
}

const EMPTY_SCHEDULE = {
  route: '', scheduleType: 'daily', validFrom: '', validTo: '',
  operatingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  trips: [], status: 'active'
};
const EMPTY_TRIP = { departureTime: '', arrivalTime: '', driver: '', vehicle: '', status: 'scheduled' };

export default function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SCHEDULE);
  const [saving, setSaving] = useState(false);
  const { isSupervisor, isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [sch, rt, drv, veh] = await Promise.all([
        scheduleAPI.getAll(),
        routeAPI.getAll({ status: 'active' }),
        driverAPI.getAll({ status: 'active' }),
        vehicleAPI.getAll()
      ]);
      setSchedules(sch.data.data);
      setRoutes(rt.data.data);
      setDrivers(drv.data.data);
      setVehicles(veh.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_SCHEDULE); setShowModal(true); };
  const openEdit = (s) => {
    setEditing(s._id);
    setForm({
      ...s,
      route: s.route?._id || s.route,
      validFrom: s.validFrom ? s.validFrom.split('T')[0] : '',
      validTo: s.validTo ? s.validTo.split('T')[0] : '',
      trips: s.trips.map(t => ({
        ...t,
        driver: t.driver?._id || t.driver || '',
        vehicle: t.vehicle?._id || t.vehicle || ''
      }))
    });
    setShowModal(true);
  };

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      operatingDays: f.operatingDays.includes(day)
        ? f.operatingDays.filter(d => d !== day)
        : [...f.operatingDays, day]
    }));
  };

  const addTrip = () => {
    setForm(f => ({ ...f, trips: [...f.trips, { ...EMPTY_TRIP }] }));
  };

  const updateTrip = (i, key, val) => {
    setForm(f => {
      const trips = [...f.trips];
      trips[i] = { ...trips[i], [key]: val };
      return { ...f, trips };
    });
  };

  const removeTrip = (i) => {
    setForm(f => ({ ...f, trips: f.trips.filter((_, idx) => idx !== i) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.trips.length === 0) { toast.error('Add at least one trip'); return; }
    setSaving(true);
    try {
      if (editing) {
        await scheduleAPI.update(editing, form);
        toast.success('Schedule updated');
      } else {
        await scheduleAPI.create(form);
        toast.success('Schedule created');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error('Error saving schedule');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this schedule?')) return;
    try {
      await scheduleAPI.delete(id);
      toast.success('Schedule deleted');
      load();
    } catch (err) {
      toast.error('Error deleting schedule');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Schedule Management</div>
          <div className="page-subtitle">{schedules.length} schedules configured</div>
        </div>
        {isSupervisor && (
          <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Schedule</button>
        )}
      </div>

      <div className="table-wrapper">
        {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
          <table>
            <thead>
              <tr>
                <th>Route</th>
                <th>Type</th>
                <th>Valid Period</th>
                <th>Operating Days</th>
                <th>Trips</th>
                <th>Status</th>
                {isSupervisor && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon"><Calendar size={22} /></div><div>No schedules found</div></div></td></tr>
              ) : schedules.map(s => (
                <tr key={s._id}>
                  <td>
                    <strong>{s.route?.routeNumber}</strong>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.route?.name}</div>
                  </td>
                  <td><span className="badge badge-muted" style={{ textTransform: 'capitalize' }}>{s.scheduleType}</span></td>
                  <td>
                    <div style={{ fontSize: 12 }}>
                      <span>{new Date(s.validFrom).toLocaleDateString()}</span>
                      <span style={{ color: 'var(--text-muted)', margin: '0 4px' }}>→</span>
                      <span>{new Date(s.validTo).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                      {DAYS.map(d => (
                        <span key={d} style={{
                          width: 24, height: 24, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10, fontWeight: 700,
                          background: s.operatingDays?.includes(d) ? 'var(--accent-dim)' : 'var(--bg-secondary)',
                          color: s.operatingDays?.includes(d) ? 'var(--accent)' : 'var(--text-muted)'
                        }}>{d.slice(0, 2)}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {s.trips?.slice(0, 3).map((t, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="font-mono" style={{ fontSize: 11, color: 'var(--accent)' }}>{t.departureTime}</span>
                          <TripBadge status={t.status} />
                        </div>
                      ))}
                      {s.trips?.length > 3 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{s.trips.length - 3} more</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${s.status === 'active' ? 'badge-success' : 'badge-muted'}`}>
                      {s.status}
                    </span>
                  </td>
                  {isSupervisor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-secondary btn-icon" onClick={() => openEdit(s)}>View & Edit</button>
                        {isAdmin && <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(s._id)}>Delete</button>}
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
              <div className="modal-title">{editing ? 'Edit Schedule' : 'Create Schedule'}</div>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Route *</label>
                    <select className="form-select" value={form.route} onChange={e => setForm(f => ({ ...f, route: e.target.value }))} required>
                      <option value="">Select route...</option>
                      {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Schedule Type</label>
                    <select className="form-select" value={form.scheduleType} onChange={e => setForm(f => ({ ...f, scheduleType: e.target.value }))}>
                      {['daily', 'weekly', 'monthly'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      {['active', 'inactive'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Valid From *</label>
                    <input className="form-input" type="date" value={form.validFrom} onChange={e => setForm(f => ({ ...f, validFrom: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Valid To *</label>
                    <input className="form-input" type="date" value={form.validTo} onChange={e => setForm(f => ({ ...f, validTo: e.target.value }))} required />
                  </div>

                  {/* Operating Days */}
                  <div className="form-group form-full">
                    <label className="form-label">Operating Days *</label>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {DAYS.map(day => (
                        <button key={day} type="button"
                          onClick={() => toggleDay(day)}
                          style={{
                            padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid',
                            background: form.operatingDays.includes(day) ? 'var(--accent-dim)' : 'var(--bg-input)',
                            color: form.operatingDays.includes(day) ? 'var(--accent)' : 'var(--text-muted)',
                            borderColor: form.operatingDays.includes(day) ? 'var(--accent)' : 'var(--border)'
                          }}>
                          {day.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Trips section */}
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <label className="form-label" style={{ margin: 0 }}>Trips *</label>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={addTrip}><Plus size={12} /> Add Trip</button>
                  </div>
                  {form.trips.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13, background: 'var(--bg-input)', borderRadius: 8 }}>
                      No trips added yet. Click "Add Trip" to start.
                    </div>
                  )}
                  {form.trips.map((trip, i) => (
                    <div key={i} style={{ background: 'var(--bg-input)', borderRadius: 8, padding: 12, marginBottom: 10, border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Trip {i + 1}</span>
                        <button type="button" className="btn btn-sm btn-danger btn-icon" onClick={() => removeTrip(i)}><X size={12} /></button>
                      </div>
                      <div className="form-grid" style={{ gap: '0 12px' }}>
                        <div className="form-group">
                          <label className="form-label">Departure *</label>
                          <input className="form-input font-mono" type="time" value={trip.departureTime} onChange={e => updateTrip(i, 'departureTime', e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Arrival *</label>
                          <input className="form-input font-mono" type="time" value={trip.arrivalTime} onChange={e => updateTrip(i, 'arrivalTime', e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Driver</label>
                          {/* <select
                            className="form-select"
                            value={trip.driver}
                            onChange={e => updateTrip(i, 'driver', e.target.value)}
                          > */}
                          <select
                            className="form-select"
                            value={trip.driver}
                            onChange={e => updateTrip(i, 'driver', e.target.value)}
                            disabled={!trip.departureTime || !trip.arrivalTime}
                            style={{
                              borderColor: (!trip.departureTime || !trip.arrivalTime)
                                ? 'var(--danger)'
                                : 'var(--border)'
                            }}
                          >                         
                            <option value="">Unassigned</option>

                            {drivers
                              .filter(d => {

                                // active drivers only
                                if (d.status !== 'active') return false;

                                // route filtering
                                const sameRoute =
                                  (d.assignedRoute?._id || d.assignedRoute) === form.route;

                                if (!sameRoute) return false;

                                // current trip times
                                const currentStart = trip.departureTime;
                                const currentEnd = trip.arrivalTime;

                                // if times not selected yet
                                if (!currentStart || !currentEnd) return true;

                                // check conflicts with other trips
                                const hasConflict = form.trips.some((t, idx) => {
                                  // ignore current editing row
                                  if (idx === i) return false;

                                  // different driver
                                  if (t.driver !== d._id) return false;

                                  if (!t.departureTime || !t.arrivalTime) return false;

                                  // overlap check
                                  return (
                                    currentStart < t.arrivalTime &&
                                    currentEnd > t.departureTime
                                  );
                                });

                                return !hasConflict;
                              })
                              .map(d => (
                                <option key={d._id} value={d._id}>
                                  {d.name} ({d.employeeId})
                                </option>
                              ))}
                          </select> 
                          {(!trip.departureTime || !trip.arrivalTime) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5, fontSize: 11.5, color: 'var(--danger)' }}>
                              <AlertTriangle size={12} />
                              Driver selection locked until time is set
                            </div>
                          )}                                              
                        </div>                 
                        <div className="form-group">
                          <label className="form-label">Vehicle</label>
                          <select
                            className="form-select"
                            value={trip.vehicle}
                            onChange={e => updateTrip(i, 'vehicle', e.target.value)}
                            disabled={!trip.departureTime || !trip.arrivalTime}
                            style={{
                              borderColor: (!trip.departureTime || !trip.arrivalTime)
                                ? 'var(--danger)'
                                : 'var(--border)'
                            }}
                          >                                               
                            <option value="">Unassigned</option>

                            {vehicles
                              .filter(v => {
                                // only available vehicles
                                if (v.status !== 'available') return false;

                                // route filtering
                                const sameRoute =
                                  (v.assignedRoute?._id || v.assignedRoute) === form.route;

                                if (!sameRoute) return false;

                                // current trip times
                                const currentStart = trip.departureTime;
                                const currentEnd = trip.arrivalTime;

                                // if time not selected yet
                                if (!currentStart || !currentEnd) return true;

                                // overlap checking
                                const hasConflict = form.trips.some((t, idx) => {
                                  // ignore current row
                                  if (idx === i) return false;

                                  // different vehicle
                                  if (t.vehicle !== v._id) return false;

                                  if (!t.departureTime || !t.arrivalTime) return false;

                                  // overlap logic
                                  return (
                                    currentStart < t.arrivalTime &&
                                    currentEnd > t.departureTime
                                  );
                                });

                                return !hasConflict;
                              })
                              .map(v => (
                                <option key={v._id} value={v._id}>
                                  {v.registrationNumber} — {v.make} {v.model}
                                </option>
                              ))}
                          </select>
                          {(!trip.departureTime || !trip.arrivalTime) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5, fontSize: 11.5, color: 'var(--danger)' }}>
                              <AlertTriangle size={12} />
                              Vehicle selection locked until time is set
                            </div>
                          )}
                        </div>
                        {editing && (
                          <div className="form-group">
                            <label className="form-label">Trip Status</label>
                            <select className="form-select" value={trip.status} onChange={e => updateTrip(i, 'status', e.target.value)}>
                              {TRIP_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : (editing ? 'Update Schedule' : 'Create Schedule')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}