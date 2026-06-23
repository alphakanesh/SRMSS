const express = require('express');
const router = express.Router();
const Fuel = require('../models/Fuel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { vehicleId, driverId, startDate, endDate } = req.query;
    let filter = {};
    if (vehicleId) filter.vehicle = vehicleId;
    if (driverId) filter.driver = driverId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const records = await Fuel.find(filter)
      .populate('vehicle', 'registrationNumber make model')
      .populate('driver', 'name employeeId')
      .populate('route', 'routeNumber name')
      .sort({ date: -1 });
    const totalCost = records.reduce((sum, r) => sum + r.totalCost, 0);
    const totalLiters = records.reduce((sum, r) => sum + r.liters, 0);
    res.json({ success: true, count: records.length, totalCost, totalLiters, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/stats/monthly', auth, async (req, res) => {
  try {
    const stats = await Fuel.aggregate([
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          totalCost: { $sum: '$totalCost' },
          totalLiters: { $sum: '$liters' },
          avgEfficiency: { $avg: '$efficiency' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const record = await Fuel.findById(req.params.id).populate('vehicle').populate('driver').populate('route');
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const record = await Fuel.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const record = await Fuel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await Fuel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;