const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  registrationNumber: { type: String, required: true, unique: true, uppercase: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  seatingCapacity: { type: Number, required: true },
  fuelType: { type: String, enum: ['diesel', 'petrol', 'electric', 'hybrid'], default: 'diesel' },
  currentMileage: { type: Number, default: 0 },
  status: { type: String, enum: ['available', 'in-service', 'maintenance', 'retired'], default: 'available' },
  assignedRoute: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  lastMaintenanceDate: { type: Date },
  nextMaintenanceDue: { type: Date },
  insuranceExpiry: { type: Date },
  revenueExpiry: { type: Date },
  emissionTestExpiry: { type: Date },
  depot: { type: String, default: 'Main Depot' },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);