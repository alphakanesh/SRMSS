// import React, { useEffect, useState } from 'react';
// import { BarChart3, Download, RefreshCw, FileText, Truck, Users, Fuel } from 'lucide-react';
// import { reportAPI } from '../services/api';
// import toast from 'react-hot-toast';
// import {
//   BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
//   PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
// } from 'recharts';

// const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
// const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// const tooltipStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 };

// export default function Reports() {
//   const [summary, setSummary] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [downloading, setDownloading] = useState('');
//   const today = new Date();
//   const [startDate, setStartDate] = useState(
//     new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
//   );
//   const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

//   const load = async () => {
//     setLoading(true);
//     try {
//       const res = await reportAPI.getSummary({ startDate, endDate });
//       setSummary(res.data.data);
//     } catch (err) {
//       toast.error('Error loading report data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { load(); }, []);

//   const downloadPDF = async (type) => {
//     setDownloading(type);
//     try {
//       const res = await reportAPI.downloadPDF(type, { startDate, endDate });
//       const blob = new Blob([res.data], { type: 'application/pdf' });
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `srmss_${type}_report_${startDate}_${endDate}.pdf`;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       URL.revokeObjectURL(url);
//       toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} report downloaded`);
//     } catch (err) {
//       toast.error('Error generating PDF');
//     } finally {
//       setDownloading('');
//     }
//   };

//   // Prepare chart data
//   const routeStatusData = summary?.routes?.map(r => ({
//     name: r._id?.charAt(0).toUpperCase() + r._id?.slice(1),
//     value: r.count
//   })) || [];

//   const vehicleStatusData = summary?.vehicles?.map(v => ({
//     name: v._id?.charAt(0).toUpperCase() + v._id?.slice(1).replace('-', ' '),
//     value: v.count
//   })) || [];

//   const driverStatusData = summary?.drivers?.map(d => ({
//     name: d._id?.charAt(0).toUpperCase() + d._id?.slice(1).replace('-', ' '),
//     value: d.count
//   })) || [];

//   const fuelChartData = (summary?.fuelData || []).map(f => ({
//     name: MONTHS[f._id - 1],
//     cost: Math.round(f.totalCost),
//     liters: Math.round(f.totalLiters),
//     efficiency: f.avgEfficiency ? parseFloat(f.avgEfficiency.toFixed(2)) : 0
//   }));

//   const maintenanceChartData = (summary?.maintenanceData || []).map(m => ({
//     name: m._id?.charAt(0).toUpperCase() + m._id?.slice(1),
//     count: m.count,
//     cost: Math.round(m.totalCost)
//   }));

//   return (
//     <div>
//       <div className="page-header">
//         <div>
//           <div className="page-title">Reports & Analytics</div>
//           <div className="page-subtitle">Operational performance insights</div>
//         </div>
//         <button className="btn btn-secondary" onClick={load} disabled={loading}>
//           <RefreshCw size={14} className={loading ? 'spinning' : ''} /> Refresh
//         </button>
//       </div>

//       {/* Date range + export */}
//       <div className="card mb-6">
//         <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
//           <div className="form-group" style={{ margin: 0 }}>
//             <label className="form-label">From</label>
//             <input className="form-input" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ width: 180 }} />
//           </div>
//           <div className="form-group" style={{ margin: 0 }}>
//             <label className="form-label">To</label>
//             <input className="form-input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ width: 180 }} />
//           </div>
//           <button className="btn btn-primary" onClick={load} disabled={loading}>
//             {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Loading...</> : <><BarChart3 size={14} /> Generate Report</>}
//           </button>
//           <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
//             {[
//               { type: 'fuel', icon: Fuel, label: 'Fuel Report' },
//               { type: 'vehicles', icon: Truck, label: 'Fleet Report' },
//               { type: 'drivers', icon: Users, label: 'Driver Report' },
//             ].map(item => (
//               <button key={item.type} className="btn btn-secondary" onClick={() => downloadPDF(item.type)} disabled={!!downloading}>
//                 {downloading === item.type
//                   ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</>
//                   : <><Download size={14} /> {item.label} PDF</>}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {loading ? (
//         <div className="loading"><div className="spinner" />Generating report...</div>
//       ) : summary ? (
//         <>
//           {/* Fleet Overview */}
//           <div className="grid-3 mb-6">
//             <div className="card">
//               <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Route Status</h3>
//               <ResponsiveContainer width="100%" height={160}>
//                 <PieChart>
//                   <Pie data={routeStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
//                     {routeStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
//                   </Pie>
//                   <Tooltip contentStyle={tooltipStyle} />
//                   <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>
//             <div className="card">
//               <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Vehicle Fleet</h3>
//               <ResponsiveContainer width="100%" height={160}>
//                 <PieChart>
//                   <Pie data={vehicleStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
//                     {vehicleStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
//                   </Pie>
//                   <Tooltip contentStyle={tooltipStyle} />
//                   <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>
//             <div className="card">
//               <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Driver Status</h3>
//               <ResponsiveContainer width="100%" height={160}>
//                 <PieChart>
//                   <Pie data={driverStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
//                     {driverStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
//                   </Pie>
//                   <Tooltip contentStyle={tooltipStyle} />
//                   <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>
//           </div>

//           {/* Fuel charts */}
//           {fuelChartData.length > 0 && (
//             <div className="grid-2 mb-6">
//               <div className="card">
//                 <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Monthly Fuel Cost (Rs.)</h3>
//                 <ResponsiveContainer width="100%" height={200}>
//                   <BarChart data={fuelChartData}>
//                     <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <Tooltip contentStyle={tooltipStyle} formatter={v => ['Rs. ' + v.toLocaleString(), 'Cost']} />
//                     <Bar dataKey="cost" fill="var(--accent)" radius={[4, 4, 0, 0]} />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </div>
//               <div className="card">
//                 <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Fuel Efficiency (km/L)</h3>
//                 <ResponsiveContainer width="100%" height={200}>
//                   <LineChart data={fuelChartData}>
//                     <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
//                     <Tooltip contentStyle={tooltipStyle} />
//                     <Line type="monotone" dataKey="efficiency" stroke="var(--success)" strokeWidth={2} dot={{ r: 4, fill: 'var(--success)' }} />
//                   </LineChart>
//                 </ResponsiveContainer>
//               </div>
//             </div>
//           )}

//           {/* Maintenance chart */}
//           {maintenanceChartData.length > 0 && (
//             <div className="card mb-6">
//               <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Maintenance by Type</h3>
//               <div className="grid-2">
//                 <ResponsiveContainer width="100%" height={200}>
//                   <BarChart data={maintenanceChartData}>
//                     <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <Tooltip contentStyle={tooltipStyle} />
//                     <Bar dataKey="count" fill="var(--warning)" radius={[4, 4, 0, 0]} name="Count" />
//                   </BarChart>
//                 </ResponsiveContainer>
//                 <ResponsiveContainer width="100%" height={200}>
//                   <BarChart data={maintenanceChartData}>
//                     <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
//                     <Tooltip contentStyle={tooltipStyle} formatter={v => ['Rs. ' + v.toLocaleString(), 'Cost']} />
//                     <Bar dataKey="cost" fill="var(--purple)" radius={[4, 4, 0, 0]} name="Cost (Rs.)" />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </div>
//             </div>
//           )}

//           {/* Summary table */}
//           <div className="card">
//             <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
//               Period Summary: {new Date(summary.period.start).toLocaleDateString()} — {new Date(summary.period.end).toLocaleDateString()}
//             </h3>
//             <div className="grid-3">
//               {[
//                 { label: 'Total Fuel Cost', value: 'Rs. ' + (summary.fuelData.reduce((s, f) => s + f.totalCost, 0)).toLocaleString(), color: 'var(--accent)' },
//                 { label: 'Total Fuel (L)', value: summary.fuelData.reduce((s, f) => s + f.totalLiters, 0).toFixed(0) + ' L', color: 'var(--success)' },
//                 { label: 'Maintenance Cost', value: 'Rs. ' + summary.maintenanceData.reduce((s, m) => s + m.totalCost, 0).toLocaleString(), color: 'var(--warning)' },
//                 { label: 'Maintenance Jobs', value: summary.maintenanceData.reduce((s, m) => s + m.count, 0), color: 'var(--purple)' },
//                 { label: 'Active Routes', value: (summary.routes.find(r => r._id === 'active')?.count || 0), color: 'var(--cyan)' },
//                 { label: 'Active Drivers', value: (summary.drivers.find(d => d._id === 'active')?.count || 0), color: 'var(--success)' },
//               ].map(item => (
//                 <div key={item.label} style={{ padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
//                   <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>{item.label.toUpperCase()}</div>
//                   <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}</div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </>
//       ) : (
//         <div className="empty-state">
//           <div className="empty-state-icon"><BarChart3 size={22} /></div>
//           <div>No report data available</div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState } from 'react';
import {
  BarChart3, Download, RefreshCw, Truck, Users, Fuel,
  CheckCircle, Clock, XCircle, AlertTriangle, TrendingUp, FileText
} from 'lucide-react';
import { reportAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid, RadialBarChart, RadialBar
} from 'recharts';

const COLORS  = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const MONTHS  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TT_STYLE = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 };

// ── Small KPI tile ─────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, icon: Icon, color = 'var(--accent)', dim = 'var(--accent-dim)' }) {
  return (
    <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: dim, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, marginTop: 2 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Trip status badge ──────────────────────────────────────────────────────
const TRIP_COLOR = { completed: '#818cf8', 'on-time': '#10b981', delayed: '#f59e0b', cancelled: '#ef4444', scheduled: '#94a3b8' };

export default function Reports() {
  const [summary, setSummary]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [downloading, setDownloading] = useState('');
  const [period, setPeriod]     = useState('monthly'); // 'monthly' | 'weekly'

  const today = new Date();
  const [startDate, setStartDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await reportAPI.getSummary({ startDate, endDate, period });
      setSummary(res.data.data);
    } catch {
      toast.error('Error loading report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const downloadPDF = async (type) => {
    setDownloading(type);
    try {
      const res = await reportAPI.downloadPDF(type, { startDate, endDate });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `srmss_${type}_${startDate}_${endDate}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} report downloaded`);
    } catch {
      toast.error('Error generating PDF');
    } finally {
      setDownloading('');
    }
  };

  // ── Derived chart data ───────────────────────────────────────────────────
  const kpis = summary?.kpis || {};

  const tripPieData = (summary?.tripStats || [])
    .filter(t => t.count > 0)
    .map(t => ({ name: t._id.replace('-',' '), value: t.count, color: TRIP_COLOR[t._id] || '#94a3b8' }));

  const fuelChartData = (summary?.fuelData || []).map(f => ({
    name: f._id.month ? MONTHS[f._id.month - 1] : `W${f._id.week}`,
    cost:       Math.round(f.totalCost),
    liters:     Math.round(f.totalLiters),
    efficiency: f.avgEfficiency ? parseFloat(f.avgEfficiency.toFixed(2)) : 0
  }));

  const routePerf = summary?.routePerformance || [];

  const maintData = (summary?.maintenanceData || []).map(m => ({
    name:  m._id?.charAt(0).toUpperCase() + m._id?.slice(1),
    count: m.count,
    cost:  Math.round(m.totalCost)
  }));

  const routeStatusData  = (summary?.routes  || []).map(r => ({ name: r._id, value: r.count }));
  const vehicleStatusData= (summary?.vehicles|| []).map(v => ({ name: v._id?.replace('-',' '), value: v.count }));
  const driverStatusData = (summary?.drivers || []).map(d => ({ name: d._id?.replace('-',' '), value: d.count }));

  const PDF_BTNS = [
    { type: 'full',    icon: FileText, label: 'Full Report' },
    { type: 'trips',   icon: CheckCircle, label: 'Trip Report' },
    { type: 'fuel',    icon: Fuel,     label: 'Fuel Report' },
    { type: 'vehicles',icon: Truck,    label: 'Fleet Report' },
    { type: 'drivers', icon: Users,    label: 'Driver Report' },
  ];

  return (
    <div>
      {/* ── Page header ───────────────────────────────────────────────── */}
      <div className="page-header">
        <div>
          <div className="page-title">Reports & Analytics</div>
          <div className="page-subtitle">Operational performance insights for depot management</div>
        </div>
        <button className="btn btn-secondary" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Controls ──────────────────────────────────────────────────── */}
      <div className="card mb-6">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          {/* Period toggle */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Report Period</label>
            <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              {['monthly', 'weekly'].map(p => (
                <button key={p} type="button"
                  onClick={() => setPeriod(p)}
                  style={{
                    padding: '8px 16px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', border: 'none',
                    background: period === p ? 'var(--accent)' : 'var(--bg-input)',
                    color:      period === p ? 'white' : 'var(--text-muted)'
                  }}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">From</label>
            <input className="form-input" type="date" value={startDate}
              onChange={e => setStartDate(e.target.value)} style={{ width: 160 }} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">To</label>
            <input className="form-input" type="date" value={endDate}
              onChange={e => setEndDate(e.target.value)} style={{ width: 160 }} />
          </div>
          <button className="btn btn-primary" onClick={load} disabled={loading}>
            {loading
              ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Loading...</>
              : <><BarChart3 size={14} /> Generate</>}
          </button>

          {/* PDF exports */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PDF_BTNS.map(btn => (
              <button key={btn.type} className="btn btn-secondary btn-sm"
                onClick={() => downloadPDF(btn.type)} disabled={!!downloading}>
                {downloading === btn.type
                  ? <><div className="spinner" style={{ width: 12, height: 12 }} /> Generating...</>
                  : <><Download size={13} /> {btn.label}</>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" />Generating report...</div>
      ) : summary ? (
        <>
          {/* ── 1. Operational KPI row ─────────────────────────────────── */}
          <div className="grid-4 mb-6">
            <KpiCard icon={CheckCircle} label="Trip Completion Rate"
              value={`${kpis.overallCompletionRate ?? 0}%`}
              sub={`${kpis.doneTrips ?? 0} of ${kpis.totalTrips ?? 0} trips`}
              color="var(--success)" dim="var(--success-dim)" />
            <KpiCard icon={Clock} label="On-Time Rate"
              value={`${kpis.onTimeRate ?? 0}%`}
              sub={`${kpis.delayedTrips ?? 0} delayed`}
              color="var(--accent)" dim="var(--accent-dim)" />
            <KpiCard icon={Fuel} label="Fuel Cost (Period)"
              value={`Rs.${((kpis.totalFuelCost ?? 0)/1000).toFixed(0)}K`}
              sub={`${(kpis.totalFuelLiters ?? 0).toFixed(0)} L  ·  ${kpis.avgEfficiency ?? 0} km/L`}
              color="var(--purple)" dim="var(--purple-dim)" />
            <KpiCard icon={AlertTriangle} label="Maintenance Cost"
              value={`Rs.${((kpis.totalMaintCost ?? 0)/1000).toFixed(0)}K`}
              sub="Period total"
              color="var(--warning)" dim="var(--warning-dim)" />
          </div>

          {/* ── 2. Trip breakdown + Fleet overview ─────────────────────── */}
          <div className="grid-2 mb-6">
            {/* Trip status pie */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                Trip Status Breakdown
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                Total: <strong style={{ color: 'var(--text-primary)' }}>{kpis.totalTrips ?? 0}</strong> trips in selected period
              </div>
              {tripPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={tripPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                      paddingAngle={3} dataKey="value">
                      {tripPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={TT_STYLE} />
                    <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: 30 }}>No trip data in this period</div>
              )}
              {/* Status breakdown mini-row */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {tripPieData.map(t => (
                  <div key={t.name} style={{ flex: '1 0 100px', padding: '8px 10px', borderRadius: 8, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: t.color }}>{t.value}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{t.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Fleet pies stacked */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                Fleet Overview
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Routes',   data: routeStatusData },
                  { label: 'Vehicles', data: vehicleStatusData },
                  { label: 'Drivers',  data: driverStatusData },
                ].map(({ label, data }) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>{label.toUpperCase()}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {data.map((item, i) => (
                        <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, background: 'var(--bg-secondary)' }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i] }} />
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{item.name}</span>
                          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: COLORS[i], fontSize: 14 }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── 3. Route Performance Table ─────────────────────────────── */}
          {routePerf.length > 0 && (
            <div className="card mb-6">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                Route Performance
              </h3>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Route</th>
                      <th>Total Trips</th>
                      <th>Completed + On-Time</th>
                      <th>Delayed</th>
                      <th>Cancelled</th>
                      <th>Completion Rate</th>
                      <th>On-Time Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routePerf.map(r => {
                      const cr  = parseFloat(r.completionRate.toFixed(1));
                      const otr = r.totalTrips > 0 ? parseFloat(((r.onTime/r.totalTrips)*100).toFixed(1)) : 0;
                      const crColor = cr >= 80 ? 'var(--success)' : cr >= 50 ? 'var(--warning)' : 'var(--danger)';
                      return (
                        <tr key={r._id}>
                          <td>
                            <strong>{r.routeNumber}</strong>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.routeName}</div>
                          </td>
                          <td><strong>{r.totalTrips}</strong></td>
                          <td><span style={{ color: 'var(--success)', fontWeight: 600 }}>{r.completed + r.onTime}</span></td>
                          <td><span style={{ color: 'var(--warning)' }}>{r.delayed}</span></td>
                          <td><span style={{ color: 'var(--danger)' }}>{r.cancelled}</span></td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ flex: 1, height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden', maxWidth: 80 }}>
                                <div style={{ width: `${cr}%`, height: '100%', background: crColor, borderRadius: 3 }} />
                              </div>
                              <span style={{ color: crColor, fontWeight: 600, fontSize: 13 }}>{cr}%</span>
                            </div>
                          </td>
                          <td><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{otr}%</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 4. Fuel charts ─────────────────────────────────────────── */}
          {fuelChartData.length > 0 && (
            <div className="grid-2 mb-6">
              <div className="card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                  Fuel Cost Trend (Rs.)
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={fuelChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip contentStyle={TT_STYLE} formatter={v => ['Rs. ' + v.toLocaleString(), 'Cost']} />
                    <Bar dataKey="cost" fill="var(--accent)" radius={[4,4,0,0]} name="Cost (Rs.)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                  Fuel Efficiency Trend (km/L)
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={fuelChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} domain={['auto','auto']} />
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <Tooltip contentStyle={TT_STYLE} formatter={v => [`${v} km/L`, 'Efficiency']} />
                    <Line type="monotone" dataKey="efficiency" stroke="var(--success)" strokeWidth={2}
                      dot={{ r: 4, fill: 'var(--success)' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── 5. Maintenance breakdown ───────────────────────────────── */}
          {maintData.length > 0 && (
            <div className="card mb-6">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                Maintenance by Type
              </h3>
              <div className="grid-2">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={maintData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip contentStyle={TT_STYLE} />
                    <Bar dataKey="count" fill="var(--warning)" radius={[4,4,0,0]} name="Jobs" />
                  </BarChart>
                </ResponsiveContainer>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={maintData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip contentStyle={TT_STYLE} formatter={v => ['Rs. '+v.toLocaleString(), 'Cost']} />
                    <Bar dataKey="cost" fill="var(--purple)" radius={[4,4,0,0]} name="Cost (Rs.)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── 6. Period summary grid ─────────────────────────────────── */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
              Period Summary &nbsp;
              <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>
                {new Date(summary.period.start).toLocaleDateString()} — {new Date(summary.period.end).toLocaleDateString()}
              </span>
            </h3>
            <div className="grid-3">
              {[
                { label: 'Total Trips',        value: kpis.totalTrips ?? 0,                      color: 'var(--text-primary)' },
                { label: 'Completion Rate',    value: `${kpis.overallCompletionRate ?? 0}%`,     color: 'var(--success)' },
                { label: 'On-Time Rate',       value: `${kpis.onTimeRate ?? 0}%`,                color: 'var(--accent)' },
                { label: 'Fuel Cost (Rs.)',    value: (kpis.totalFuelCost??0).toLocaleString(),  color: 'var(--purple)' },
                { label: 'Fuel Consumed',      value: `${(kpis.totalFuelLiters??0).toFixed(0)} L`, color: 'var(--cyan)' },
                { label: 'Avg Efficiency',     value: `${kpis.avgEfficiency ?? 0} km/L`,         color: 'var(--success)' },
                { label: 'Maintenance Cost',   value: `Rs. ${(kpis.totalMaintCost??0).toLocaleString()}`, color: 'var(--warning)' },
                { label: 'Active Routes',      value: (summary.routes.find(r=>r._id==='active')?.count||0), color: 'var(--accent)' },
                { label: 'Active Drivers',     value: (summary.drivers.find(d=>d._id==='active')?.count||0), color: 'var(--success)' },
              ].map(item => (
                <div key={item.label} style={{ padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon"><BarChart3 size={22} /></div>
          <div>No data for selected period. Try adjusting the date range.</div>
        </div>
      )}
    </div>
  );
}