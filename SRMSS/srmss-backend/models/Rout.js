const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  order: { type: Number, required: true },
  estimatedTime: { type: Number, default: 0 } // minutes from start
});

const routeSchema = new mongoose.Schema({
  routeNumber: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  startPoint: { type: String, required: true },
  endPoint: { type: String, required: true },
  stops: [stopSchema],
  totalDistance: { type: Number, required: true }, // km
  estimatedDuration: { type: Number, required: true }, // minutes
  serviceType: { type: String, enum: ['express', 'normal', 'night', 'school'], default: 'normal' },
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  assignedVehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
  assignedDrivers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Driver' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Route', routeSchema);