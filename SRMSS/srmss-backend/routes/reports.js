// // const express = require('express');
// // const router = express.Router();
// // const PDFDocument = require('pdfkit');
// // const Route = require('../models/Rout');
// // const Schedule = require('../models/Schedule');
// // const Driver = require('../models/Driver');
// // const Vehicle = require('../models/Vehicle');
// // const Maintenance = require('../models/Maintenance');
// // const Fuel = require('../models/Fuel');
// // const { auth } = require('../middleware/auth');

// // // GET summary report data
// // router.get('/summary', auth, async (req, res) => {
// //   try {
// //     const { startDate, endDate } = req.query;
// //     const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
// //     const end = endDate ? new Date(endDate) : new Date();

// //     const [routes, drivers, vehicles, fuelData, maintenanceData] = await Promise.all([
// //       Route.aggregate([
// //         { $group: { _id: '$status', count: { $sum: 1 } } }
// //       ]),
// //       Driver.aggregate([
// //         { $group: { _id: '$status', count: { $sum: 1 } } }
// //       ]),
// //       Vehicle.aggregate([
// //         { $group: { _id: '$status', count: { $sum: 1 } } }
// //       ]),
// //       Fuel.aggregate([
// //         { $match: { date: { $gte: start, $lte: end } } },
// //         {
// //           $group: {
// //             _id: { $month: '$date' },
// //             totalCost: { $sum: '$totalCost' },
// //             totalLiters: { $sum: '$liters' },
// //             avgEfficiency: { $avg: '$efficiency' }
// //           }
// //         },
// //         { $sort: { '_id': 1 } }
// //       ]),
// //       Maintenance.aggregate([
// //         { $match: { serviceDate: { $gte: start, $lte: end } } },
// //         {
// //           $group: {
// //             _id: '$type',
// //             count: { $sum: 1 },
// //             totalCost: { $sum: '$cost' }
// //           }
// //         }
// //       ])
// //     ]);

// //     res.json({
// //       success: true,
// //       data: {
// //         period: { start, end },
// //         routes,
// //         drivers,
// //         vehicles,
// //         fuelData,
// //         maintenanceData
// //       }
// //     });
// //   } catch (error) {
// //     res.status(500).json({ success: false, message: error.message });
// //   }
// // });

// // // GET PDF report
// // router.get('/pdf/:type', auth, async (req, res) => {
// //   try {
// //     const { type } = req.params;
// //     const { startDate, endDate } = req.query;
// //     const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
// //     const end = endDate ? new Date(endDate) : new Date();

// //     const doc = new PDFDocument({ margin: 50 });
// //     res.setHeader('Content-Type', 'application/pdf');
// //     res.setHeader('Content-Disposition', `attachment; filename=srmss_${type}_report_${Date.now()}.pdf`);
// //     doc.pipe(res);

// //     // Header
// //     doc.fontSize(20).font('Helvetica-Bold').text('SRMSS - Smart Route Management & Scheduling System', { align: 'center' });
// //     doc.fontSize(14).font('Helvetica').text(`${type.toUpperCase()} REPORT`, { align: 'center' });
// //     doc.fontSize(10).text(`Period: ${start.toDateString()} - ${end.toDateString()}`, { align: 'center' });
// //     doc.moveDown();
// //     doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
// //     doc.moveDown();

// //     if (type === 'fuel') {
// //       const records = await Fuel.find({ date: { $gte: start, $lte: end } })
// //         .populate('vehicle', 'registrationNumber make model')
// //         .populate('driver', 'name')
// //         .sort({ date: -1 });

// //       doc.fontSize(14).font('Helvetica-Bold').text('Fuel Consumption Report');
// //       doc.moveDown(0.5);

// //       const totalCost = records.reduce((s, r) => s + r.totalCost, 0);
// //       const totalLiters = records.reduce((s, r) => s + r.liters, 0);

// //       doc.fontSize(11).font('Helvetica')
// //         .text(`Total Records: ${records.length}`)
// //         .text(`Total Fuel: ${totalLiters.toFixed(1)} L`)
// //         .text(`Total Cost: Rs. ${totalCost.toLocaleString()}`)
// //         .text(`Avg. Efficiency: ${records.length > 0 ? (records.reduce((s, r) => s + (r.efficiency || 0), 0) / records.length).toFixed(2) : 0} km/L`);
// //       doc.moveDown();

// //       // Table header
// //       doc.fontSize(9).font('Helvetica-Bold');
// //       const cols = [50, 120, 220, 300, 360, 420, 480];
// //       doc.text('Date', cols[0], doc.y);
// //       doc.text('Vehicle', cols[1], doc.y - doc.currentLineHeight());
// //       doc.text('Driver', cols[2], doc.y - doc.currentLineHeight());
// //       doc.text('Liters', cols[3], doc.y - doc.currentLineHeight());
// //       doc.text('Cost/L', cols[4], doc.y - doc.currentLineHeight());
// //       doc.text('Total', cols[5], doc.y - doc.currentLineHeight());
// //       doc.moveDown(0.5);
// //       doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
// //       doc.moveDown(0.3);

// //       doc.fontSize(8).font('Helvetica');
// //       records.slice(0, 40).forEach(r => {
// //         const y = doc.y;
// //         doc.text(new Date(r.date).toLocaleDateString(), cols[0], y, { width: 65 });
// //         doc.text(r.vehicle?.registrationNumber || '-', cols[1], y, { width: 95 });
// //         doc.text(r.driver?.name || '-', cols[2], y, { width: 75 });
// //         doc.text(r.liters.toFixed(1), cols[3], y, { width: 55 });
// //         doc.text(r.costPerLiter.toFixed(2), cols[4], y, { width: 55 });
// //         doc.text(r.totalCost.toLocaleString(), cols[5], y, { width: 65 });
// //         doc.moveDown(0.7);
// //       });

// //     } else if (type === 'vehicles') {
// //       const vehicles = await Vehicle.find().populate('assignedRoute', 'routeNumber name').sort({ registrationNumber: 1 });
// //       doc.fontSize(14).font('Helvetica-Bold').text('Vehicle Fleet Report');
// //       doc.moveDown(0.5);
// //       doc.fontSize(11).font('Helvetica').text(`Total Vehicles: ${vehicles.length}`);
// //       ['available', 'in-service', 'maintenance', 'retired'].forEach(s => {
// //         const count = vehicles.filter(v => v.status === s).length;
// //         doc.text(`  - ${s.charAt(0).toUpperCase() + s.slice(1)}: ${count}`);
// //       });
// //       doc.moveDown();
// //       vehicles.forEach(v => {
// //         doc.fontSize(10).font('Helvetica-Bold').text(`${v.registrationNumber} - ${v.make} ${v.model} (${v.year})`);
// //         doc.fontSize(9).font('Helvetica')
// //           .text(`  Capacity: ${v.seatingCapacity} seats | Mileage: ${v.currentMileage} km | Status: ${v.status}`)
// //           .text(`  Route: ${v.assignedRoute ? `${v.assignedRoute.routeNumber} - ${v.assignedRoute.name}` : 'Unassigned'}`);
// //         if (v.nextMaintenanceDue) doc.text(`  Next Maintenance: ${new Date(v.nextMaintenanceDue).toLocaleDateString()}`);
// //         doc.moveDown(0.5);
// //       });

// //     } else if (type === 'drivers') {
// //       const drivers = await Driver.find().populate('assignedRoute', 'routeNumber name').sort({ name: 1 });
// //       doc.fontSize(14).font('Helvetica-Bold').text('Driver Report');
// //       doc.moveDown(0.5);
// //       doc.fontSize(11).font('Helvetica').text(`Total Drivers: ${drivers.length}`);
// //       drivers.forEach(d => {
// //         doc.fontSize(10).font('Helvetica-Bold').text(`${d.employeeId} - ${d.name}`);
// //         doc.fontSize(9).font('Helvetica')
// //           .text(`  NIC: ${d.nic} | License: ${d.licenseNumber} | Expiry: ${new Date(d.licenseExpiry).toLocaleDateString()}`)
// //           .text(`  Status: ${d.status} | Route: ${d.assignedRoute ? `${d.assignedRoute.routeNumber}` : 'Unassigned'}`);
// //         doc.moveDown(0.5);
// //       });
// //     }

// //     doc.moveDown(2);
// //     doc.fontSize(8).font('Helvetica').fillColor('grey')
// //       .text(`Generated by SRMSS on ${new Date().toLocaleString()}`, { align: 'center' });
// //     doc.end();
// //   } catch (error) {
// //     res.status(500).json({ success: false, message: error.message });
// //   }
// // });

// // module.exports = router;

// const express = require('express');
// const router = express.Router();
// const PDFDocument = require('pdfkit');
// const Route = require('../models/Rout');
// const Schedule = require('../models/Schedule');
// const Driver = require('../models/Driver');
// const Vehicle = require('../models/Vehicle');
// const Maintenance = require('../models/Maintenance');
// const Fuel = require('../models/Fuel');
// const { auth } = require('../middleware/auth');

// // ─── helpers ────────────────────────────────────────────────────────────────
// function periodBounds(query) {
//   const { startDate, endDate } = query;
//   const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
//   const end   = endDate   ? new Date(endDate)   : new Date();
//   end.setHours(23, 59, 59, 999);
//   return { start, end };
// }

// // Draw a horizontal rule in PDF
// function rule(doc) {
//   doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#334155').stroke();
//   doc.moveDown(0.4);
// }

// // ─── GET /api/reports/summary ─────────────────────────────────────────────
// router.get('/summary', auth, async (req, res) => {
//   try {
//     const { start, end } = periodBounds(req.query);
//     const { period = 'monthly' } = req.query; // 'weekly' | 'monthly'

//     // Group fuel & maintenance by week or month
//     const dateGroup = period === 'weekly'
//       ? { year: { $year: '$date' }, week: { $week: '$date' } }
//       : { year: { $year: '$date' }, month: { $month: '$date' } };

//     const maintDateGroup = period === 'weekly'
//       ? { year: { $year: '$serviceDate' }, week: { $week: '$serviceDate' } }
//       : { year: { $year: '$serviceDate' }, month: { $month: '$serviceDate' } };

//     const [
//       routeStats,
//       driverStats,
//       vehicleStats,
//       fuelData,
//       maintenanceData,
//       tripStats,
//       routePerformance
//     ] = await Promise.all([

//       // Route breakdown by status
//       Route.aggregate([
//         { $group: { _id: '$status', count: { $sum: 1 } } }
//       ]),

//       // Driver breakdown by status
//       Driver.aggregate([
//         { $group: { _id: '$status', count: { $sum: 1 } } }
//       ]),

//       // Vehicle breakdown by status
//       Vehicle.aggregate([
//         { $group: { _id: '$status', count: { $sum: 1 } } }
//       ]),

//       // Fuel: grouped by week/month
//       Fuel.aggregate([
//         { $match: { date: { $gte: start, $lte: end } } },
//         { $group: {
//             _id: dateGroup,
//             totalCost:     { $sum: '$totalCost' },
//             totalLiters:   { $sum: '$liters' },
//             avgEfficiency: { $avg: '$efficiency' },
//             count:         { $sum: 1 }
//         }},
//         { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } }
//       ]),

//       // Maintenance: grouped by week/month
//       Maintenance.aggregate([
//         { $match: { serviceDate: { $gte: start, $lte: end } } },
//         { $group: {
//             _id:        '$type',
//             count:      { $sum: 1 },
//             totalCost:  { $sum: '$cost' }
//         }}
//       ]),

//       // Trip completion rates — flatten all trips from schedules in period
//       Schedule.aggregate([
//         { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
//         { $unwind: '$trips' },
//         { $group: {
//             _id:       '$trips.status',
//             count:     { $sum: 1 }
//         }}
//       ]),

//       // Route performance — trips per route with on-time/delayed counts
//       Schedule.aggregate([
//         { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
//         { $unwind: '$trips' },
//         { $lookup: {
//             from: 'routes',
//             localField: 'route',
//             foreignField: '_id',
//             as: 'routeInfo'
//         }},
//         { $unwind: '$routeInfo' },
//         { $group: {
//             _id:           '$route',
//             routeNumber:   { $first: '$routeInfo.routeNumber' },
//             routeName:     { $first: '$routeInfo.name' },
//             totalTrips:    { $sum: 1 },
//             completed:     { $sum: { $cond: [{ $eq: ['$trips.status', 'completed'] }, 1, 0] } },
//             onTime:        { $sum: { $cond: [{ $eq: ['$trips.status', 'on-time']   }, 1, 0] } },
//             delayed:       { $sum: { $cond: [{ $eq: ['$trips.status', 'delayed']   }, 1, 0] } },
//             cancelled:     { $sum: { $cond: [{ $eq: ['$trips.status', 'cancelled'] }, 1, 0] } }
//         }},
//         { $addFields: {
//             completionRate: {
//               $cond: [
//                 { $gt: ['$totalTrips', 0] },
//                 { $multiply: [{ $divide: [{ $add: ['$completed', '$onTime'] }, '$totalTrips'] }, 100] },
//                 0
//               ]
//             }
//         }},
//         { $sort: { completionRate: -1 } }
//       ])
//     ]);

//     // Operational efficiency KPIs
//     const totalTrips   = tripStats.reduce((s, t) => s + t.count, 0);
//     const doneTrips    = tripStats.filter(t => ['completed','on-time'].includes(t._id)).reduce((s,t)=>s+t.count,0);
//     const delayedTrips = tripStats.find(t => t._id === 'delayed')?.count || 0;
//     const cancelledTrips = tripStats.find(t => t._id === 'cancelled')?.count || 0;
//     const overallCompletionRate = totalTrips > 0 ? parseFloat(((doneTrips / totalTrips) * 100).toFixed(1)) : 0;
//     const onTimeRate = totalTrips > 0
//       ? parseFloat(((tripStats.find(t=>t._id==='on-time')?.count||0) / totalTrips * 100).toFixed(1))
//       : 0;

//     const totalFuelCost  = fuelData.reduce((s, f) => s + f.totalCost, 0);
//     const totalFuelLiters= fuelData.reduce((s, f) => s + f.totalLiters, 0);
//     const avgEfficiency  = fuelData.length
//       ? parseFloat((fuelData.reduce((s,f)=>s+(f.avgEfficiency||0),0)/fuelData.length).toFixed(2))
//       : 0;
//     const totalMaintCost = maintenanceData.reduce((s,m)=>s+m.totalCost,0);

//     res.json({
//       success: true,
//       data: {
//         period: { start, end, type: period },
//         // fleet overview
//         routes:   routeStats,
//         drivers:  driverStats,
//         vehicles: vehicleStats,
//         // time-series
//         fuelData,
//         maintenanceData,
//         // trip analytics
//         tripStats,
//         routePerformance,
//         // KPIs
//         kpis: {
//           totalTrips,
//           doneTrips,
//           delayedTrips,
//           cancelledTrips,
//           overallCompletionRate,
//           onTimeRate,
//           totalFuelCost,
//           totalFuelLiters,
//           avgEfficiency,
//           totalMaintCost
//         }
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // ─── GET /api/reports/pdf/:type ───────────────────────────────────────────
// router.get('/pdf/:type', auth, async (req, res) => {
//   try {
//     const { type } = req.params;
//     const { start, end } = periodBounds(req.query);

//     const doc = new PDFDocument({ margin: 50, size: 'A4' });
//     res.setHeader('Content-Type', 'application/pdf');
//     res.setHeader('Content-Disposition', `attachment; filename=srmss_${type}_${Date.now()}.pdf`);
//     doc.pipe(res);

//     // ── Cover header ──────────────────────────────────────────────────────
//     doc.rect(0, 0, 595, 80).fill('#0f172a');
//     doc.fillColor('#3b82f6').fontSize(18).font('Helvetica-Bold')
//        .text('SRMSS', 50, 22, { continued: true })
//        .fillColor('#f1f5f9').fontSize(12).font('Helvetica')
//        .text('  Smart Route Management & Scheduling System', { align: 'left' });
//     doc.fillColor('#94a3b8').fontSize(9)
//        .text(`Generated: ${new Date().toLocaleString('en-LK')}   |   Period: ${start.toDateString()} — ${end.toDateString()}`, 50, 52);
//     doc.fillColor('#f1f5f9').fontSize(14).font('Helvetica-Bold')
//        .text(
//          type === 'full'    ? 'Operational Analytics Report' :
//          type === 'fuel'    ? 'Fuel Consumption Report'      :
//          type === 'trips'   ? 'Trip Completion Report'       :
//          type === 'vehicles'? 'Vehicle Fleet Report'         :
//          'Driver Report',
//          50, 55, { align: 'right' }
//        );
//     doc.moveDown(4);
//     doc.fillColor('#0f172a'); // reset fill

//     // ── Helpers ───────────────────────────────────────────────────────────
//     const heading = (text) => {
//       doc.moveDown(0.6);
//       doc.rect(50, doc.y, 495, 20).fill('#1e293b');
//       doc.fillColor('#3b82f6').fontSize(11).font('Helvetica-Bold')
//          .text(text, 55, doc.y - 16);
//       doc.fillColor('#e2e8f0');
//       doc.moveDown(0.8);
//     };

//     const kv = (label, value, color = '#e2e8f0') => {
//       doc.fontSize(9).font('Helvetica-Bold').fillColor('#94a3b8').text(label, { continued: true });
//       doc.font('Helvetica').fillColor(color).text(`  ${value}`);
//     };

//     const tableRow = (cols, widths, y, isHeader = false) => {
//       if (isHeader) {
//         doc.rect(50, y - 2, 495, 16).fill('#1e293b');
//       }
//       let x = 50;
//       cols.forEach((col, i) => {
//         doc.fontSize(isHeader ? 8 : 8)
//            .font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
//            .fillColor(isHeader ? '#94a3b8' : '#cbd5e1')
//            .text(String(col), x + 3, y, { width: widths[i] - 4, lineBreak: false });
//         x += widths[i];
//       });
//     };

//     // ─────────────────────────────────────────────────────────────────────
//     if (type === 'trips' || type === 'full') {
//       // Trip completion data
//       const schedules = await Schedule.find({
//         validFrom: { $lte: end }, validTo: { $gte: start }
//       }).populate('route', 'routeNumber name startPoint endPoint');

//       // Aggregate trip statuses
//       const statusCounts = {};
//       let totalTrips = 0;
//       schedules.forEach(s => {
//         s.trips.forEach(t => {
//           totalTrips++;
//           statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
//         });
//       });
//       const done      = (statusCounts['completed'] || 0) + (statusCounts['on-time'] || 0);
//       const compRate  = totalTrips > 0 ? ((done / totalTrips) * 100).toFixed(1) : 0;
//       const onTimeRate= totalTrips > 0 ? (((statusCounts['on-time']||0)/totalTrips)*100).toFixed(1) : 0;

//       heading('TRIP COMPLETION SUMMARY');
//       doc.fontSize(9).font('Helvetica').fillColor('#cbd5e1');
//       kv('Total Trips Scheduled:', totalTrips);
//       kv('Completed / On-Time:', done, '#10b981');
//       kv('Overall Completion Rate:', `${compRate}%`, '#3b82f6');
//       kv('On-Time Rate:', `${onTimeRate}%`, '#3b82f6');
//       kv('Delayed:', statusCounts['delayed'] || 0, '#f59e0b');
//       kv('Cancelled:', statusCounts['cancelled'] || 0, '#ef4444');
//       doc.moveDown(0.5);

//       // Route performance table
//       heading('ROUTE PERFORMANCE');
//       const rPerf = await Schedule.aggregate([
//         { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
//         { $unwind: '$trips' },
//         { $lookup: { from: 'routes', localField: 'route', foreignField: '_id', as: 'ri' } },
//         { $unwind: '$ri' },
//         { $group: {
//             _id: '$route',
//             routeNumber: { $first: '$ri.routeNumber' },
//             routeName:   { $first: '$ri.name' },
//             total:    { $sum: 1 },
//             completed:{ $sum: { $cond: [{ $eq: ['$trips.status','completed']},1,0]}},
//             onTime:   { $sum: { $cond: [{ $eq: ['$trips.status','on-time']  },1,0]}},
//             delayed:  { $sum: { $cond: [{ $eq: ['$trips.status','delayed']  },1,0]}},
//             cancelled:{ $sum: { $cond: [{ $eq: ['$trips.status','cancelled']},1,0]}}
//         }},
//         { $sort: { total: -1 } }
//       ]);

//       const rw = [60, 140, 55, 70, 60, 60, 60, 60];
//       const rh = ['Route#', 'Name', 'Total', 'Done+OT', 'Delayed', 'Cancelled', 'Comp%', 'OT%'];
//       let ry = doc.y;
//       tableRow(rh, rw, ry, true);
//       doc.moveDown(1.1);
//       rPerf.forEach(r => {
//         if (doc.y > 750) { doc.addPage(); doc.y = 50; }
//         const doneN = r.completed + r.onTime;
//         const cr = r.total > 0 ? ((doneN/r.total)*100).toFixed(0) : 0;
//         const otr = r.total > 0 ? ((r.onTime/r.total)*100).toFixed(0) : 0;
//         tableRow(
//           [r.routeNumber, r.routeName.slice(0,22), r.total, doneN, r.delayed, r.cancelled, `${cr}%`, `${otr}%`],
//           rw, doc.y
//         );
//         doc.moveDown(0.9);
//       });
//     }

//     if (type === 'fuel' || type === 'full') {
//       heading('FUEL CONSUMPTION');
//       const fuels = await Fuel.find({ date: { $gte: start, $lte: end } })
//         .populate('vehicle', 'registrationNumber make')
//         .populate('driver', 'name')
//         .sort({ date: -1 });

//       const totCost   = fuels.reduce((s,r)=>s+r.totalCost,0);
//       const totLiters = fuels.reduce((s,r)=>s+r.liters,0);
//       const avgEff    = fuels.filter(r=>r.efficiency).length
//         ? (fuels.reduce((s,r)=>s+(r.efficiency||0),0)/fuels.filter(r=>r.efficiency).length).toFixed(2)
//         : 'N/A';

//       kv('Total Records:',    fuels.length);
//       kv('Total Fuel:',       `${totLiters.toFixed(0)} L`);
//       kv('Total Cost:',       `Rs. ${totCost.toLocaleString()}`);
//       kv('Avg. Efficiency:',  `${avgEff} km/L`);
//       doc.moveDown(0.5);

//       const fw = [65, 95, 90, 65, 65, 75, 60];
//       const fh = ['Date','Vehicle','Driver','Liters','Cost/L','Total(Rs.)','km/L'];
//       tableRow(fh, fw, doc.y, true);
//       doc.moveDown(1.1);
//       fuels.slice(0, 50).forEach(r => {
//         if (doc.y > 750) { doc.addPage(); doc.y = 50; }
//         tableRow([
//           new Date(r.date).toLocaleDateString('en-LK'),
//           r.vehicle?.registrationNumber || '-',
//           (r.driver?.name || '-').slice(0,16),
//           r.liters.toFixed(1),
//           r.costPerLiter.toFixed(2),
//           r.totalCost.toLocaleString(),
//           r.efficiency?.toFixed(2) || '-'
//         ], fw, doc.y);
//         doc.moveDown(0.9);
//       });
//       if (fuels.length > 50) {
//         doc.fontSize(8).fillColor('#64748b').text(`  … and ${fuels.length - 50} more records`);
//         doc.moveDown(0.5);
//       }
//     }

//     if (type === 'vehicles' || type === 'full') {
//       heading('VEHICLE FLEET');
//       const veh = await Vehicle.find().populate('assignedRoute','routeNumber name').sort({ registrationNumber: 1 });
//       const statusOrder = ['available','in-service','maintenance'];
//       statusOrder.forEach(s => {
//         const c = veh.filter(v=>v.status===s).length;
//         kv(`${s.charAt(0).toUpperCase()+s.slice(1)}:`, c);
//       });
//       doc.moveDown(0.4);
//       const vw = [75, 100, 50, 65, 80, 80, 80];
//       tableRow(['Reg#','Make/Model','Year','Seats','Status','Route','Next Maint.'], vw, doc.y, true);
//       doc.moveDown(1.1);
//       veh.forEach(v => {
//         if (doc.y > 750) { doc.addPage(); doc.y = 50; }
//         tableRow([
//           v.registrationNumber,
//           `${v.make} ${v.model}`.slice(0,18),
//           v.year,
//           v.seatingCapacity,
//           v.status,
//           v.assignedRoute?.routeNumber || 'N/A',
//           v.nextMaintenanceDue ? new Date(v.nextMaintenanceDue).toLocaleDateString('en-LK') : '—'
//         ], vw, doc.y);
//         doc.moveDown(0.9);
//       });
//     }

//     if (type === 'drivers' || type === 'full') {
//       heading('DRIVER REGISTER');
//       const drivers = await Driver.find().populate('assignedRoute','routeNumber name').sort({ name: 1 });
//       kv('Total Drivers:', drivers.length);
//       const expiring = drivers.filter(d => {
//         const days = (new Date(d.licenseExpiry) - new Date()) / 86400000;
//         return days <= 30 && days > 0;
//       });
//       if (expiring.length) kv('Licenses expiring in 30 days:', expiring.length, '#f59e0b');
//       doc.moveDown(0.4);
//       const dw = [60, 110, 65, 80, 70, 70, 60];
//       tableRow(['EmpID','Name','License#','Expiry','Route','Status','Class'], dw, doc.y, true);
//       doc.moveDown(1.1);
//       drivers.forEach(d => {
//         if (doc.y > 750) { doc.addPage(); doc.y = 50; }
//         const expDays = (new Date(d.licenseExpiry) - new Date()) / 86400000;
//         tableRow([
//           d.employeeId,
//           d.name.slice(0,18),
//           d.licenseNumber,
//           new Date(d.licenseExpiry).toLocaleDateString('en-LK'),
//           d.assignedRoute?.routeNumber || 'N/A',
//           d.status,
//           d.licenseClass
//         ], dw, doc.y);
//         doc.moveDown(0.9);
//       });
//     }

//     if (type === 'full') {
//       heading('MAINTENANCE SUMMARY');
//       const maint = await Maintenance.find({ serviceDate: { $gte: start, $lte: end } })
//         .populate('vehicle','registrationNumber make');
//       const mCost = maint.reduce((s,m)=>s+(m.cost||0),0);
//       kv('Total Jobs:',  maint.length);
//       kv('Total Cost:',  `Rs. ${mCost.toLocaleString()}`);
//       const byType = {};
//       maint.forEach(m => { byType[m.type] = (byType[m.type]||0)+1; });
//       Object.entries(byType).forEach(([type, count]) => kv(`  ${type}:`, count));
//     }

//     // ── Footer ────────────────────────────────────────────────────────────
//     doc.moveDown(2);
//     rule(doc);
//     doc.fontSize(8).font('Helvetica').fillColor('#475569')
//        .text('This report is system-generated by SRMSS and is intended for authorized depot management personnel only.', { align: 'center' })
//        .text(`© ${new Date().getFullYear()} Sri Lanka Transport Depot — Smart Route Management & Scheduling System`, { align: 'center' });

//     doc.end();
//   } catch (error) {
//     console.error('PDF error:', error);
//     if (!res.headersSent) {
//       res.status(500).json({ success: false, message: error.message });
//     }
//   }
// });

// module.exports = router;


const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Route = require('../models/Rout');
const Schedule = require('../models/Schedule');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const Maintenance = require('../models/Maintenance');
const Fuel = require('../models/Fuel');
const { auth } = require('../middleware/auth');

// ─── helpers ────────────────────────────────────────────────────────────────
function periodBounds(query) {
  const { startDate, endDate } = query;
  const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
  const end   = endDate   ? new Date(endDate)   : new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

// Draw a horizontal rule in PDF
function rule(doc) {
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#334155').stroke();
  doc.moveDown(0.4);
}

// ─── GET /api/reports/summary ─────────────────────────────────────────────
router.get('/summary', auth, async (req, res) => {
  try {
    const { start, end } = periodBounds(req.query);
    const { period = 'monthly' } = req.query; // 'weekly' | 'monthly'

    // Group fuel & maintenance by week or month
    const dateGroup = period === 'weekly'
      ? { year: { $year: '$date' }, week: { $week: '$date' } }
      : { year: { $year: '$date' }, month: { $month: '$date' } };

    const maintDateGroup = period === 'weekly'
      ? { year: { $year: '$serviceDate' }, week: { $week: '$serviceDate' } }
      : { year: { $year: '$serviceDate' }, month: { $month: '$serviceDate' } };

    const [
      routeStats,
      driverStats,
      vehicleStats,
      fuelData,
      maintenanceData,
      tripStats,
      routePerformance
    ] = await Promise.all([

      // Route breakdown by status
      Route.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Driver breakdown by status
      Driver.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Vehicle breakdown by status
      Vehicle.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Fuel: grouped by week/month
      Fuel.aggregate([
        { $match: { date: { $gte: start, $lte: end } } },
        { $group: {
            _id: dateGroup,
            totalCost:     { $sum: '$totalCost' },
            totalLiters:   { $sum: '$liters' },
            avgEfficiency: { $avg: '$efficiency' },
            count:         { $sum: 1 }
        }},
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } }
      ]),

      // Maintenance: grouped by week/month
      Maintenance.aggregate([
        { $match: { serviceDate: { $gte: start, $lte: end } } },
        { $group: {
            _id:        '$type',
            count:      { $sum: 1 },
            totalCost:  { $sum: '$cost' }
        }}
      ]),

      // Trip completion rates — flatten all trips from schedules in period
      Schedule.aggregate([
        { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
        { $unwind: '$trips' },
        { $group: {
            _id:       '$trips.status',
            count:     { $sum: 1 }
        }}
      ]),

      // Route performance — trips per route with on-time/delayed counts
      Schedule.aggregate([
        { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
        { $unwind: '$trips' },
        { $lookup: {
            from: 'routes',
            localField: 'route',
            foreignField: '_id',
            as: 'routeInfo'
        }},
        { $unwind: '$routeInfo' },
        { $group: {
            _id:           '$route',
            routeNumber:   { $first: '$routeInfo.routeNumber' },
            routeName:     { $first: '$routeInfo.name' },
            totalTrips:    { $sum: 1 },
            completed:     { $sum: { $cond: [{ $eq: ['$trips.status', 'completed'] }, 1, 0] } },
            onTime:        { $sum: { $cond: [{ $eq: ['$trips.status', 'on-time']   }, 1, 0] } },
            delayed:       { $sum: { $cond: [{ $eq: ['$trips.status', 'delayed']   }, 1, 0] } },
            cancelled:     { $sum: { $cond: [{ $eq: ['$trips.status', 'cancelled'] }, 1, 0] } }
        }},
        { $addFields: {
            completionRate: {
              $cond: [
                { $gt: ['$totalTrips', 0] },
                { $multiply: [{ $divide: [{ $add: ['$completed', '$onTime'] }, '$totalTrips'] }, 100] },
                0
              ]
            }
        }},
        { $sort: { completionRate: -1 } }
      ])
    ]);

    // Operational efficiency KPIs
    const totalTrips   = tripStats.reduce((s, t) => s + t.count, 0);
    const doneTrips    = tripStats.filter(t => ['completed','on-time'].includes(t._id)).reduce((s,t)=>s+t.count,0);
    const delayedTrips = tripStats.find(t => t._id === 'delayed')?.count || 0;
    const cancelledTrips = tripStats.find(t => t._id === 'cancelled')?.count || 0;
    const overallCompletionRate = totalTrips > 0 ? parseFloat(((doneTrips / totalTrips) * 100).toFixed(1)) : 0;
    const onTimeRate = totalTrips > 0
      ? parseFloat(((tripStats.find(t=>t._id==='on-time')?.count||0) / totalTrips * 100).toFixed(1))
      : 0;

    const totalFuelCost  = fuelData.reduce((s, f) => s + f.totalCost, 0);
    const totalFuelLiters= fuelData.reduce((s, f) => s + f.totalLiters, 0);
    const avgEfficiency  = fuelData.length
      ? parseFloat((fuelData.reduce((s,f)=>s+(f.avgEfficiency||0),0)/fuelData.length).toFixed(2))
      : 0;
    const totalMaintCost = maintenanceData.reduce((s,m)=>s+m.totalCost,0);

    res.json({
      success: true,
      data: {
        period: { start, end, type: period },
        // fleet overview
        routes:   routeStats,
        drivers:  driverStats,
        vehicles: vehicleStats,
        // time-series
        fuelData,
        maintenanceData,
        // trip analytics
        tripStats,
        routePerformance,
        // KPIs
        kpis: {
          totalTrips,
          doneTrips,
          delayedTrips,
          cancelledTrips,
          overallCompletionRate,
          onTimeRate,
          totalFuelCost,
          totalFuelLiters,
          avgEfficiency,
          totalMaintCost
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── GET /api/reports/pdf/:type ───────────────────────────────────────────
router.get('/pdf/:type', auth, async (req, res) => {
  try {
    const { type } = req.params;
    const { start, end } = periodBounds(req.query);

    const REPORT_TITLES = {
      full:     'Operational Analytics Report',
      trips:    'Trip Completion Report',
      fuel:     'Fuel Consumption Report',
      vehicles: 'Vehicle Fleet Report',
      drivers:  'Driver Report',
    };

    const doc = new PDFDocument({ margin: 0, size: 'A4', bufferPages: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=srmss_${type}_report_${Date.now()}.pdf`);
    doc.pipe(res);

    const PW = 595.28;   // A4 width  in pts
    const PH = 841.89;   // A4 height in pts
    const ML = 45;       // margin left
    const MR = 45;       // margin right
    const CW = PW - ML - MR; // content width = 505.28
    const C = {
      navy:    '#1e3a5f',
      blue:    '#2563eb',
      blueL:   '#dbeafe',
      green:   '#16a34a',
      greenL:  '#dcfce7',
      amber:   '#d97706',
      amberL:  '#fef3c7',
      red:     '#dc2626',
      redL:    '#fee2e2',
      slate:   '#475569',
      slateL:  '#f1f5f9',
      border:  '#cbd5e1',
      black:   '#0f172a',
      white:   '#ffffff',
      muted:   '#64748b',
    };

    let curY = 0;

    // ── Page header (called on first page and after addPage) ───────────────
    const drawPageHeader = () => {
      // Top navy bar
      doc.rect(0, 0, PW, 52).fill(C.navy);
      // Logo area
      doc.rect(ML, 12, 6, 28).fill(C.blue);
      doc.fillColor(C.white).fontSize(16).font('Helvetica-Bold')
         .text('SRMSS', ML + 12, 16, { lineBreak: false });
      doc.fillColor('#93c5fd').fontSize(9).font('Helvetica')
         .text('Smart Route Management & Scheduling System', ML + 12, 32, { lineBreak: false });
      // Report title right side
      doc.fillColor(C.white).fontSize(11).font('Helvetica-Bold')
         .text(REPORT_TITLES[type] || 'Report', ML, 18, { width: CW, align: 'right', lineBreak: false });
      doc.fillColor('#93c5fd').fontSize(8).font('Helvetica')
         .text(
           `Period: ${start.toLocaleDateString('en-GB')} – ${end.toLocaleDateString('en-GB')}   |   Generated: ${new Date().toLocaleString('en-GB')}`,
           ML, 34, { width: CW, align: 'right', lineBreak: false }
         );
      curY = 68;
    };

    // ── Section heading ────────────────────────────────────────────────────
    const sectionHeading = (title, icon = '') => {
      if (curY > PH - 120) { doc.addPage(); drawPageHeader(); }
      curY += 14;
      doc.rect(ML, curY, CW, 22).fill(C.navy);
      doc.fillColor(C.white).fontSize(10).font('Helvetica-Bold')
         .text(`  ${icon}  ${title}`.trim(), ML + 8, curY + 6, { lineBreak: false });
      curY += 28;
    };

    // ── KPI boxes row ──────────────────────────────────────────────────────
    const kpiRow = (items) => {
      // items: [{label, value, color}]  max 4
      if (curY > PH - 90) { doc.addPage(); drawPageHeader(); }
      const boxW = (CW - (items.length - 1) * 8) / items.length;
      items.forEach((item, i) => {
        const bx = ML + i * (boxW + 8);
        const bgColor = item.bg || C.slateL;
        const valColor = item.color || C.blue;
        doc.rect(bx, curY, boxW, 48).fill(bgColor);
        doc.rect(bx, curY, 3, 48).fill(valColor);
        doc.fillColor(C.muted).fontSize(7.5).font('Helvetica')
           .text(item.label.toUpperCase(), bx + 10, curY + 8, { width: boxW - 14, lineBreak: false });
        doc.fillColor(valColor).fontSize(17).font('Helvetica-Bold')
           .text(String(item.value), bx + 10, curY + 18, { width: boxW - 14, lineBreak: false });
        if (item.sub) {
          doc.fillColor(C.muted).fontSize(7).font('Helvetica')
             .text(item.sub, bx + 10, curY + 38, { width: boxW - 14, lineBreak: false });
        }
      });
      curY += 56;
    };

    // ── Table ──────────────────────────────────────────────────────────────
    const drawTable = (headers, rows, colWidths, opts = {}) => {
      const rowH     = opts.rowH     || 18;
      const headerH  = opts.headerH  || 20;
      const fontSize = opts.fontSize || 8;

      // Header row
      if (curY + headerH > PH - 60) { doc.addPage(); drawPageHeader(); }
      doc.rect(ML, curY, CW, headerH).fill(C.navy);
      let hx = ML;
      headers.forEach((h, i) => {
        doc.fillColor(C.white).fontSize(fontSize).font('Helvetica-Bold')
           .text(String(h), hx + 4, curY + 5, { width: colWidths[i] - 6, lineBreak: false });
        hx += colWidths[i];
      });
      curY += headerH;

      // Data rows
      rows.forEach((row, ri) => {
        if (curY + rowH > PH - 60) { doc.addPage(); drawPageHeader(); }
        // Alternating background
        if (ri % 2 === 0) {
          doc.rect(ML, curY, CW, rowH).fill(C.slateL);
        } else {
          doc.rect(ML, curY, CW, rowH).fill(C.white);
        }
        // Bottom border
        doc.rect(ML, curY + rowH - 0.5, CW, 0.5).fill(C.border);

        let cx = ML;
        row.forEach((cell, ci) => {
          const cellColor = (cell && cell.__color) ? cell.__color : C.black;
          const cellText  = (cell && cell.__color) ? cell.__text  : String(cell ?? '—');
          doc.fillColor(cellColor).fontSize(fontSize).font('Helvetica')
             .text(cellText, cx + 4, curY + 5, { width: colWidths[ci] - 6, lineBreak: false });
          cx += colWidths[ci];
        });
        curY += rowH;
      });
      curY += 6; // small gap after table
    };

    // Colored cell helper
    const cc = (text, color) => ({ __text: String(text ?? '—'), __color: color });

    // ── Plain text line ────────────────────────────────────────────────────
    const infoLine = (label, value, valColor = C.black) => {
      if (curY > PH - 60) { doc.addPage(); drawPageHeader(); }
      doc.fillColor(C.muted).fontSize(8.5).font('Helvetica-Bold')
         .text(label, ML + 4, curY, { continued: true, width: 180 });
      doc.fillColor(valColor).font('Helvetica')
         .text(`  ${value}`, { lineBreak: false });
      curY += 14;
    };

    // ── Thin horizontal divider ────────────────────────────────────────────
    const divider = () => {
      curY += 6;
      doc.rect(ML, curY, CW, 0.5).fill(C.border);
      curY += 10;
    };

    // ══════════════════════════════════════════════════════════════════════
    // DRAW FIRST PAGE HEADER
    // ══════════════════════════════════════════════════════════════════════
    drawPageHeader();

    // ══════════════════════════════════════════════════════════════════════
    // TRIPS SECTION
    // ══════════════════════════════════════════════════════════════════════
    if (type === 'trips' || type === 'full') {
      const schedules = await Schedule.find({
        validFrom: { $lte: end }, validTo: { $gte: start }
      }).populate('route', 'routeNumber name startPoint endPoint');

      const sc = {};
      let total = 0;
      schedules.forEach(s => s.trips.forEach(t => {
        total++;
        sc[t.status] = (sc[t.status] || 0) + 1;
      }));
      const done    = (sc['completed'] || 0) + (sc['on-time'] || 0);
      const compPct = total > 0 ? ((done / total) * 100).toFixed(1) : 0;
      const otPct   = total > 0 ? (((sc['on-time']||0) / total) * 100).toFixed(1) : 0;

      sectionHeading('TRIP COMPLETION SUMMARY');
      kpiRow([
        { label: 'Total Trips',        value: total,      color: C.blue,  bg: C.blueL  },
        { label: 'Completion Rate',    value: `${compPct}%`, color: C.green, bg: C.greenL },
        { label: 'On-Time Rate',       value: `${otPct}%`,   color: C.blue,  bg: C.blueL  },
        { label: 'Cancelled',          value: sc['cancelled'] || 0, color: C.red, bg: C.redL },
      ]);

      infoLine('Completed + On-Time:',  done,                   C.green);
      infoLine('Delayed:',              sc['delayed']   || 0,   C.amber);
      infoLine('Cancelled:',            sc['cancelled'] || 0,   C.red);
      infoLine('Scheduled (pending):', sc['scheduled'] || 0,   C.slate);
      divider();

      // Route performance table
      const rPerf = await Schedule.aggregate([
        { $match: { validFrom: { $lte: end }, validTo: { $gte: start } } },
        { $unwind: '$trips' },
        { $lookup: { from: 'routes', localField: 'route', foreignField: '_id', as: 'ri' } },
        { $unwind: '$ri' },
        { $group: {
            _id:         '$route',
            routeNumber: { $first: '$ri.routeNumber' },
            routeName:   { $first: '$ri.name' },
            total:       { $sum: 1 },
            completed:   { $sum: { $cond: [{ $eq: ['$trips.status','completed'] }, 1, 0] } },
            onTime:      { $sum: { $cond: [{ $eq: ['$trips.status','on-time']   }, 1, 0] } },
            delayed:     { $sum: { $cond: [{ $eq: ['$trips.status','delayed']   }, 1, 0] } },
            cancelled:   { $sum: { $cond: [{ $eq: ['$trips.status','cancelled'] }, 1, 0] } },
        }},
        { $sort: { total: -1 } }
      ]);

      sectionHeading('ROUTE PERFORMANCE');
      const rh  = ['Route #', 'Route Name', 'Total', 'Done+OT', 'Delayed', 'Cancelled', 'Comp %', 'OT %'];
      const rw  = [55, 155, 45, 55, 50, 60, 48, 42];
      const rows = rPerf.map(r => {
        const doneN = r.completed + r.onTime;
        const cr    = r.total > 0 ? ((doneN / r.total) * 100).toFixed(0) : 0;
        const otr   = r.total > 0 ? ((r.onTime / r.total) * 100).toFixed(0) : 0;
        const crCol = cr >= 80 ? C.green : cr >= 50 ? C.amber : C.red;
        return [
          cc(r.routeNumber, C.blue),
          r.routeName.slice(0, 26),
          r.total,
          cc(doneN, C.green),
          cc(r.delayed,   r.delayed   > 0 ? C.amber : C.muted),
          cc(r.cancelled, r.cancelled > 0 ? C.red   : C.muted),
          cc(`${cr}%`,  crCol),
          cc(`${otr}%`, C.blue),
        ];
      });
      drawTable(rh, rows, rw);
    }

    // ══════════════════════════════════════════════════════════════════════
    // FUEL SECTION
    // ══════════════════════════════════════════════════════════════════════
    if (type === 'fuel' || type === 'full') {
      const fuels = await Fuel.find({ date: { $gte: start, $lte: end } })
        .populate('vehicle', 'registrationNumber make')
        .populate('driver', 'name')
        .sort({ date: -1 });

      const totCost   = fuels.reduce((s, r) => s + r.totalCost, 0);
      const totLiters = fuels.reduce((s, r) => s + r.liters, 0);
      const effRecs   = fuels.filter(r => r.efficiency);
      const avgEff    = effRecs.length
        ? (effRecs.reduce((s, r) => s + r.efficiency, 0) / effRecs.length).toFixed(2)
        : 'N/A';

      sectionHeading('FUEL CONSUMPTION REPORT');
      kpiRow([
        { label: 'Total Records',    value: fuels.length,                    color: C.blue,  bg: C.blueL  },
        { label: 'Total Fuel (L)',   value: `${totLiters.toFixed(0)} L`,     color: C.green, bg: C.greenL },
        { label: 'Total Cost (Rs.)', value: `Rs.${(totCost/1000).toFixed(0)}K`, color: C.amber, bg: C.amberL },
        { label: 'Avg Efficiency',   value: `${avgEff} km/L`,                 color: C.blue,  bg: C.blueL  },
      ]);
      divider();

      const fh = ['Date', 'Vehicle', 'Driver', 'Liters', 'Cost/L (Rs.)', 'Total (Rs.)', 'km/L'];
      const fw = [60, 85, 95, 45, 65, 75, 45];
      const frows = fuels.slice(0, 60).map(r => [
        new Date(r.date).toLocaleDateString('en-GB'),
        r.vehicle?.registrationNumber || '-',
        (r.driver?.name || '-').slice(0, 18),
        r.liters.toFixed(1),
        r.costPerLiter.toFixed(2),
        cc(r.totalCost.toLocaleString(), C.blue),
        r.efficiency ? cc(r.efficiency.toFixed(2), r.efficiency >= 4 ? C.green : C.amber) : '—',
      ]);
      drawTable(fh, frows, fw);
      if (fuels.length > 60) {
        doc.fillColor(C.muted).fontSize(8).font('Helvetica')
           .text(`  … and ${fuels.length - 60} more records not shown`, ML + 4, curY);
        curY += 14;
      }
    }

    // ══════════════════════════════════════════════════════════════════════
    // VEHICLES SECTION
    // ══════════════════════════════════════════════════════════════════════
    if (type === 'vehicles' || type === 'full') {
      const veh = await Vehicle.find()
        .populate('assignedRoute', 'routeNumber name')
        .sort({ registrationNumber: 1 });

      const avail  = veh.filter(v => v.status === 'available').length;
      const inServ = veh.filter(v => v.status === 'in-service').length;
      const maint  = veh.filter(v => v.status === 'maintenance').length;

      sectionHeading('VEHICLE FLEET REPORT');
      kpiRow([
        { label: 'Total Vehicles', value: veh.length, color: C.blue,  bg: C.blueL  },
        { label: 'Available',      value: avail,       color: C.green, bg: C.greenL },
        { label: 'In Service',     value: inServ,      color: C.blue,  bg: C.blueL  },
        { label: 'In Maintenance', value: maint,       color: C.amber, bg: C.amberL },
      ]);
      divider();

      const vh = ['Reg. No.', 'Make & Model', 'Year', 'Seats', 'Mileage (km)', 'Status', 'Assigned Route', 'Next Maint.'];
      const vw = [65, 100, 36, 36, 68, 65, 75, 65];
      const vrows = veh.map(v => {
        const stCol = v.status === 'available' ? C.green : v.status === 'in-service' ? C.blue : C.amber;
        const nd    = v.nextMaintenanceDue ? new Date(v.nextMaintenanceDue) : null;
        const ndCol = nd && nd < new Date() ? C.red : nd && (nd - new Date()) < 30 * 86400000 ? C.amber : C.black;
        return [
          cc(v.registrationNumber, C.blue),
          `${v.make} ${v.model}`.slice(0, 20),
          v.year,
          v.seatingCapacity,
          (v.currentMileage || 0).toLocaleString(),
          cc(v.status, stCol),
          v.assignedRoute ? `${v.assignedRoute.routeNumber}` : cc('Unassigned', C.muted),
          nd ? cc(nd.toLocaleDateString('en-GB'), ndCol) : cc('—', C.muted),
        ];
      });
      drawTable(vh, vrows, vw);
    }

    // ══════════════════════════════════════════════════════════════════════
    // DRIVERS SECTION
    // ══════════════════════════════════════════════════════════════════════
    if (type === 'drivers' || type === 'full') {
      const drivers = await Driver.find()
        .populate('assignedRoute', 'routeNumber')
        .sort({ name: 1 });

      const active    = drivers.filter(d => d.status === 'active').length;
      const expiring  = drivers.filter(d => {
        const days = (new Date(d.licenseExpiry) - new Date()) / 86400000;
        return days <= 30 && days > 0;
      }).length;
      const expired = drivers.filter(d => new Date(d.licenseExpiry) < new Date()).length;

      sectionHeading('DRIVER REPORT');
      kpiRow([
        { label: 'Total Drivers',        value: drivers.length, color: C.blue,  bg: C.blueL  },
        { label: 'Active',               value: active,         color: C.green, bg: C.greenL },
        { label: 'Licenses Expiring <30d', value: expiring,     color: C.amber, bg: C.amberL },
        { label: 'Licenses Expired',     value: expired,        color: C.red,   bg: C.redL   },
      ]);
      divider();

      const dh = ['Emp. ID', 'Full Name', 'License No.', 'Class', 'Expiry Date', 'Route', 'Status'];
      const dw = [55, 120, 80, 36, 72, 52, 65];
      const drows = drivers.map(d => {
        const expDate = new Date(d.licenseExpiry);
        const days    = (expDate - new Date()) / 86400000;
        const expCol  = days < 0 ? C.red : days <= 30 ? C.amber : C.green;
        const stCol   = d.status === 'active' ? C.green : d.status === 'on-leave' ? C.amber : C.red;
        return [
          cc(d.employeeId, C.blue),
          d.name.slice(0, 22),
          d.licenseNumber,
          d.licenseClass,
          cc(expDate.toLocaleDateString('en-GB'), expCol),
          d.assignedRoute?.routeNumber || cc('—', C.muted),
          cc(d.status, stCol),
        ];
      });
      drawTable(dh, drows, dw);
    }

    // ══════════════════════════════════════════════════════════════════════
    // MAINTENANCE SECTION (full report only)
    // ══════════════════════════════════════════════════════════════════════
    if (type === 'full') {
      const maint = await Maintenance.find({ serviceDate: { $gte: start, $lte: end } })
        .populate('vehicle', 'registrationNumber make model')
        .sort({ serviceDate: -1 });

      const mCost     = maint.reduce((s, m) => s + (m.cost || 0), 0);
      const completed = maint.filter(m => m.status === 'completed').length;
      const pending   = maint.filter(m => ['scheduled','in-progress'].includes(m.status)).length;

      sectionHeading('MAINTENANCE SUMMARY');
      kpiRow([
        { label: 'Total Jobs',    value: maint.length, color: C.blue,  bg: C.blueL  },
        { label: 'Completed',     value: completed,    color: C.green, bg: C.greenL },
        { label: 'Pending/Active',value: pending,      color: C.amber, bg: C.amberL },
        { label: 'Total Cost',    value: `Rs.${(mCost/1000).toFixed(0)}K`, color: C.red, bg: C.redL },
      ]);
      divider();

      const mh = ['Vehicle', 'Type', 'Description', 'Service Date', 'Cost (Rs.)', 'Status'];
      const mw = [85, 65, 160, 65, 65, 65];
      const mrows = maint.slice(0, 40).map(m => {
        const stCol = m.status === 'completed' ? C.green : m.status === 'in-progress' ? C.amber : C.blue;
        return [
          m.vehicle?.registrationNumber || '—',
          m.type,
          (m.description || '').slice(0, 30),
          new Date(m.serviceDate).toLocaleDateString('en-GB'),
          cc((m.cost || 0).toLocaleString(), C.blue),
          cc(m.status, stCol),
        ];
      });
      drawTable(mh, mrows, mw);
    }

    // ══════════════════════════════════════════════════════════════════════
    // FOOTER on every page
    // ══════════════════════════════════════════════════════════════════════
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      // Bottom bar
      doc.rect(0, PH - 30, PW, 30).fill(C.navy);
      doc.fillColor('#93c5fd').fontSize(7.5).font('Helvetica')
         .text(
           'SRMSS — Smart Route Management & Scheduling System  |  Confidential — For authorized depot management use only',
           ML, PH - 20, { width: CW - 60, lineBreak: false }
         );
      doc.fillColor(C.white).fontSize(7.5)
         .text(`Page ${i + 1} of ${pageCount}`, ML, PH - 20, { width: CW, align: 'right', lineBreak: false });
    }

    doc.end();
  } catch (error) {
    console.error('PDF error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
});

module.exports = router;