const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  departureTime: { type: String, required: true }, // HH:MM
  arrivalTime: { type: String, required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  status: { type: String, enum: ['scheduled', 'on-time', 'delayed', 'completed', 'cancelled'], default: 'scheduled' },
  delayMinutes: { type: Number, default: 0 },
  actualDeparture: { type: String },
  actualArrival: { type: String },
  notes: { type: String }
});

const scheduleSchema = new mongoose.Schema({
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
  scheduleType: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  operatingDays: [{
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  }],
  trips: [tripSchema],
  status: { type: String, enum: ['active', 'inactive', 'expired'], default: 'active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Schedule', scheduleSchema);