const express = require('express');
const router = express.Router();
const Route = require('../models/Rout');
const { auth, authorize } = require('../middleware/auth');

// GET all routes
router.get('/', auth, async (req, res) => {
  try {
    const { status, serviceType, search } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (serviceType) filter.serviceType = serviceType;
    if (search) filter.$or = [
      { routeNumber: new RegExp(search, 'i') },
      { name: new RegExp(search, 'i') },
      { startPoint: new RegExp(search, 'i') },
      { endPoint: new RegExp(search, 'i') }
    ];
    const routes = await Route.find(filter)
      .populate('assignedVehicles', 'registrationNumber make model')
      .populate('assignedDrivers', 'name employeeId')
      .sort({ routeNumber: 1 });
    res.json({ success: true, count: routes.length, data: routes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single route
router.get('/:id', auth, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('assignedVehicles')
      .populate('assignedDrivers');
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, data: route });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST create route
router.post('/', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const route = await Route.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: route });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Route number already exists.' });
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT update route
router.put('/:id', auth, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, data: route });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE route
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, message: 'Route deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;