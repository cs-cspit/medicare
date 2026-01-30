const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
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
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  recordType: {
    type: String,
    enum: ['consultation', 'lab-report', 'imaging', 'surgery', 'vaccination', 'other'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  diagnosis: [String],
  treatment: String,
  medications: [String],
  allergies: [String],
  chronicConditions: [String],
  familyHistory: [String],
  socialHistory: {
    smoking: {
      type: String,
      enum: ['never', 'former', 'current']
    },
    alcohol: {
      type: String,
      enum: ['never', 'occasional', 'regular', 'heavy']
    },
    exercise: String,
    occupation: String
  },
  vitalSigns: {
    bloodPressure: String,
    temperature: String,
    heartRate: String,
    respiratoryRate: String,
    weight: String,
    height: String,
    bmi: String,
    oxygenSaturation: String
  },
  labResults: [{
    testName: String,
    result: String,
    normalRange: String,
    unit: String,
    date: Date
  }],
  attachments: [{
    fileName: String,
    filePath: String,
    fileType: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  notes: String,
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: Date,
  isConfidential: {
    type: Boolean,
    default: false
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

// Indexes
medicalRecordSchema.index({ patientId: 1, createdAt: -1 });
medicalRecordSchema.index({ doctorId: 1, createdAt: -1 });
medicalRecordSchema.index({ recordType: 1 });
medicalRecordSchema.index({ appointmentId: 1 });

// Update updatedAt on save
medicalRecordSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);