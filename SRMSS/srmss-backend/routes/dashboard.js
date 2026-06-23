const express = require('express');
const router = express.Router();
const Route = require('../models/Rout');
const Schedule = require('../models/Schedule');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const Maintenance = require('../models/Maintenance');
const Fuel = require('../models/Fuel');
const { auth } = require('../middleware/auth');

router.get('/stats', auth, async (req, res) => {
  try {
    const today = new Date();
    const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][today.getDay()];
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalRoutes, activeRoutes,
      totalDrivers, activeDrivers,
      totalVehicles, availableVehicles, inServiceVehicles, maintenanceVehicles,
      todaySchedules,
      maintenanceDue,
      monthlyFuel,
      expiringLicenses
    ] = await Promise.all([
      Route.countDocuments(),
      Route.countDocuments({ status: 'active' }),
      Driver.countDocuments(),
      Driver.countDocuments({ status: 'active' }),
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: 'available' }),
      Vehicle.countDocuments({ status: 'in-service' }),
      Vehicle.countDocuments({ status: 'maintenance' }),
      Schedule.find({
        status: 'active',
        validFrom: { $lte: today },
        validTo: { $gte: today },
        operatingDays: dayName
      }).populate('route', 'routeNumber name').populate('trips.driver', 'name').populate('trips.vehicle', 'registrationNumber'),
      Vehicle.countDocuments({ nextMaintenanceDue: { $lte: today }, status: { $ne: 'retired' } }),
      Fuel.aggregate([
        { $match: { date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$totalCost' }, liters: { $sum: '$liters' } } }
      ]),
      Driver.countDocuments({
        licenseExpiry: { $lte: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000) },
        status: { $ne: 'retired' }
      })
    ]);

    // Count trip statuses for today
    let todayTrips = { total: 0, scheduled: 0, onTime: 0, delayed: 0, completed: 0, cancelled: 0 };
    todaySchedules.forEach(s => {
      s.trips.forEach(t => {
        todayTrips.total++;
        if (t.status === 'scheduled') todayTrips.scheduled++;
        else if (t.status === 'on-time') todayTrips.onTime++;
        else if (t.status === 'delayed') todayTrips.delayed++;
        else if (t.status === 'completed') todayTrips.completed++;
        else if (t.status === 'cancelled') todayTrips.cancelled++;
      });
    });

    const fleetUtilization = totalVehicles > 0
      ? Math.round((inServiceVehicles / totalVehicles) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        routes: { total: totalRoutes, active: activeRoutes },
        drivers: { total: totalDrivers, active: activeDrivers, expiringLicenses },
        vehicles: { total: totalVehicles, available: availableVehicles, inService: inServiceVehicles, maintenance: maintenanceVehicles, maintenanceDue, fleetUtilization },
        todayTrips,
        monthlyFuel: monthlyFuel[0] || { total: 0, liters: 0 },
        alerts: {
          maintenanceDue,
          expiringLicenses
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/active-trips', auth, async (req, res) => {
  try {
    const today = new Date();
    const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][today.getDay()];
    const schedules = await Schedule.find({
      status: 'active',
      validFrom: { $lte: today },
      validTo: { $gte: today },
      operatingDays: dayName
    })
      .populate('route', 'routeNumber name startPoint endPoint')
      .populate('trips.driver', 'name phone')
      .populate('trips.vehicle', 'registrationNumber make seatingCapacity');
    res.json({ success: true, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;