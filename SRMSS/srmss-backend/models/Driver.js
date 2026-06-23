const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  nic: { type: String, required: true, unique: true },
  dateOfBirth: { type: Date, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  address: { type: String },
  licenseNumber: { type: String, required: true, unique: true },
  licenseClass: { type: String, required: true },
  licenseExpiry: { type: Date, required: true },
  joiningDate: { type: Date, required: true },
  status: { type: String, enum: ['active', 'suspended', 'retired'], default: 'active' },
  assignedRoute: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  totalHoursThisMonth: { type: Number, default: 0 },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  notes: { type: String }
}, { timestamps: true });

driverSchema.virtual('isLicenseExpired').get(function() {
  return new Date() > this.licenseExpiry;
});

driverSchema.virtual('isLicenseExpiringSoon').get(function() {
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  return this.licenseExpiry <= thirtyDaysFromNow && this.licenseExpiry >= new Date();
});

module.exports = mongoose.model('Driver', driverSchema);