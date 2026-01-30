const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  timeSlot: {
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  reason: {
    type: String,
    required: true
  },
  symptoms: [String],
  notes: {
    patient: String,
    doctor: String
  },
  consultationFee: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  meetingLink: String,
  consultationType: {
    type: String,
    enum: ['in-person', 'video-call', 'phone-call'],
    default: 'in-person'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
appointmentSchema.index({ patientId: 1, date: 1 });
appointmentSchema.index({ doctorId: 1, date: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ date: 1 });

// Compound index for checking availability
appointmentSchema.index({ 
  doctorId: 1, 
  date: 1, 
  'timeSlot.startTime': 1,
  status: 1 
});

// Update updatedAt on save
appointmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Prevent double booking
appointmentSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('date') || this.isModified('timeSlot') || this.isModified('doctorId')) {
    const existingAppointment = await this.constructor.findOne({
      doctorId: this.doctorId,
      date: this.date,
      'timeSlot.startTime': this.timeSlot.startTime,
      status: { $in: ['scheduled', 'confirmed'] },
      _id: { $ne: this._id }
    });

    if (existingAppointment) {
      const error = new Error('Time slot already booked');
      error.code = 'SLOT_UNAVAILABLE';
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);