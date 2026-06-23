const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { status, search } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (search) filter.$or = [
      { registrationNumber: new RegExp(search, 'i') },
      { make: new RegExp(search, 'i') },
      { model: new RegExp(search, 'i') }
    ];
    const vehicles = await Vehicle.find(filter).populate('assignedRoute', 'routeNumber name').sort({ registrationNumber: 1 });
    res.json({ success: true, count: vehicles.length, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/due-maintenance', auth, async (req, res) => {
  try {
    const today = new Date();
    const vehicles = await Vehicle.find({
      nextMaintenanceDue: { $lte: today },
      status: { $ne: 'retired' }
    }).select('registrationNumber make model nextMaintenanceDue currentMileage status');
    res.json({ success: true, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('assignedRoute');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Registration number already exists.' });
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;