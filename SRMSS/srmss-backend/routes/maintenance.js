const express = require('express');
const router = express.Router();
const Maintenance = require('../models/Maintenance');
const Vehicle = require('../models/Vehicle');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { status, vehicleId, type } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (vehicleId) filter.vehicle = vehicleId;
    if (type) filter.type = type;
    const records = await Maintenance.find(filter)
      .populate('vehicle', 'registrationNumber make model status')
      .populate('createdBy', 'name')
      .sort({ serviceDate: -1 });
    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const record = await Maintenance.findById(req.params.id).populate('vehicle').populate('createdBy', 'name');
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const record = await Maintenance.create({ ...req.body, createdBy: req.user._id });
    // Update vehicle status and next maintenance date
    if (req.body.vehicle) {
      const updateData = {};
      if (req.body.status === 'in-progress') updateData.status = 'maintenance';
      if (req.body.nextServiceDue) updateData.nextMaintenanceDue = req.body.nextServiceDue;
      if (req.body.serviceDate) updateData.lastMaintenanceDate = req.body.serviceDate;
      if (Object.keys(updateData).length > 0) {
        await Vehicle.findByIdAndUpdate(req.body.vehicle, updateData);
      }
    }
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const record = await Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    // If completed, update vehicle status back to available
    if (req.body.status === 'completed' && record.vehicle) {
      await Vehicle.findByIdAndUpdate(record.vehicle, {
        status: 'available',
        lastMaintenanceDate: req.body.completedDate || new Date(),
        nextMaintenanceDue: req.body.nextServiceDue
      });
    }
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await Maintenance.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;