const express = require('express');
const router = express.Router();
const Schedule = require('../models/Schedule');
const { auth, authorize } = require('../middleware/auth');

// GET all schedules
router.get('/', auth, async (req, res) => {
  try {
    const { status, routeId, date } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (routeId) filter.route = routeId;
    if (date) {
      const d = new Date(date);
      filter.validFrom = { $lte: d };
      filter.validTo = { $gte: d };
    }
    const schedules = await Schedule.find(filter)
      .populate('route', 'routeNumber name startPoint endPoint')
      .populate('trips.driver', 'name employeeId')
      .populate('trips.vehicle', 'registrationNumber make model')
      .sort({ validFrom: -1 });
    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET today's trips
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][today.getDay()];
    const schedules = await Schedule.find({
      status: 'active',
      validFrom: { $lte: today },
      validTo: { $gte: today },
      operatingDays: dayName
    })
      .populate('route', 'routeNumber name startPoint endPoint totalDistance')
      .populate('trips.driver', 'name employeeId phone')
      .populate('trips.vehicle', 'registrationNumber make model seatingCapacity');
    res.json({ success: true, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST create schedule
router.post('/', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    // Check for conflicts
    const { route, validFrom, validTo, operatingDays, trips } = req.body;
    const existing = await Schedule.find({
      route,
      status: 'active',
      $or: [
        { validFrom: { $lte: new Date(validTo) }, validTo: { $gte: new Date(validFrom) } }
      ],
      operatingDays: { $in: operatingDays }
    });
    if (existing.length > 0) {
      // Check for trip time overlaps within same vehicle/driver
      const conflicts = [];
      for (const ex of existing) {
        for (const newTrip of trips) {
          for (const exTrip of ex.trips) {
            if (newTrip.vehicle && exTrip.vehicle && newTrip.vehicle.toString() === exTrip.vehicle.toString()) {
              if (newTrip.departureTime === exTrip.departureTime) {
                conflicts.push(`Vehicle conflict at ${newTrip.departureTime}`);
              }
            }
          }
        }
      }
      if (conflicts.length > 0) {
        return res.status(400).json({ success: false, message: 'Schedule conflict detected: ' + conflicts.join(', ') });
      }
    }
    const schedule = await Schedule.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single schedule
router.get('/:id', auth, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('route')
      .populate('trips.driver', 'name employeeId phone')
      .populate('trips.vehicle', 'registrationNumber make model');
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT update schedule
router.put('/:id', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH update trip status
router.patch('/:id/trips/:tripId', auth, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    const trip = schedule.trips.id(req.params.tripId);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    Object.assign(trip, req.body);
    await schedule.save();
    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE schedule
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;