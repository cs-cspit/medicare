const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { authenticateToken, isDoctor, isDoctorOrAdmin, canAccessPatientData } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/medical-records/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and documents are allowed'));
    }
  }
});

// Create new medical record (doctors only)
router.post('/', [
  authenticateToken,
  isDoctor,
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('recordType').isIn(['consultation', 'lab-report', 'imaging', 'surgery', 'vaccination', 'other']).withMessage('Valid record type is required'),
  body('title').notEmpty().withMessage('Title is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const {
      patientId,
      appointmentId,
      recordType,
      title,
      description,
      diagnosis,
      treatment,
      medications,
      allergies,
      chronicConditions,
      familyHistory,
      socialHistory,
      vitalSigns,
      labResults,
      notes,
      followUpRequired,
      followUpDate,
      isConfidential
    } = req.body;

    // Verify patient exists
    const patient = await User.findOne({ _id: patientId, role: 'patient' });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // If appointmentId is provided, verify the appointment exists and belongs to this doctor
    if (appointmentId) {
      const appointment = await Appointment.findOne({
        _id: appointmentId,
        doctorId: req.user._id,
        patientId
      });
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found or access denied' });
      }
    }

    const record = new MedicalRecord({
      patientId,
      doctorId: req.user._id,
      appointmentId,
      recordType,
      title,
      description,
      diagnosis: diagnosis || [],
      treatment,
      medications: medications || [],
      allergies: allergies || [],
      chronicConditions: chronicConditions || [],
      familyHistory: familyHistory || [],
      socialHistory: socialHistory || {},
      vitalSigns: vitalSigns || {},
      labResults: labResults || [],
      notes,
      followUpRequired: followUpRequired || false,
      followUpDate,
      isConfidential: isConfidential || false
    });

    await record.save();
    await record.populate([
      { path: 'patientId', select: 'firstName lastName email' },
      { path: 'doctorId', select: 'firstName lastName specialization' },
      { path: 'appointmentId', select: 'date' }
    ]);

    res.status(201).json({
      message: 'Medical record created successfully',
      record
    });
  } catch (error) {
    console.error('Create medical record error:', error);
    res.status(500).json({ message: 'Failed to create medical record' });
  }
});

// Get medical record by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone dateOfBirth gender')
      .populate('doctorId', 'firstName lastName specialization')
      .populate('appointmentId', 'date');

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }

    // Check if user has access to this record
    const isPatientOwner = req.user.role === 'patient' && record.patientId._id.toString() === req.user._id.toString();
    const isDoctorOwner = req.user.role === 'doctor' && record.doctorId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatientOwner && !isDoctorOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Hide confidential records from patients if marked as confidential
    if (record.isConfidential && req.user.role === 'patient') {
      return res.status(403).json({ message: 'This record is confidential' });
    }

    res.json({ record });
  } catch (error) {
    console.error('Get medical record error:', error);
    res.status(500).json({ message: 'Failed to get medical record' });
  }
});

// Update medical record (doctors only)
router.put('/:id', [
  authenticateToken,
  isDoctor
], async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }

    // Check if doctor owns this record
    if (record.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = req.body;
    delete updates.patientId; // Prevent changing patient
    delete updates.doctorId; // Prevent changing doctor

    const updatedRecord = await MedicalRecord.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate([
      { path: 'patientId', select: 'firstName lastName email' },
      { path: 'doctorId', select: 'firstName lastName specialization' },
      { path: 'appointmentId', select: 'date' }
    ]);

    res.json({
      message: 'Medical record updated successfully',
      record: updatedRecord
    });
  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({ message: 'Failed to update medical record' });
  }
});

// Get medical records by patient
router.get('/patient/:patientId', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const { patientId } = req.params;
    const { 
      recordType,
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { patientId };
    
    if (recordType) {
      query.recordType = recordType;
    }

    // Hide confidential records from patients
    if (req.user.role === 'patient') {
      query.isConfidential = { $ne: true };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const records = await MedicalRecord.find(query)
      .populate('doctorId', 'firstName lastName specialization')
      .populate('appointmentId', 'date')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MedicalRecord.countDocuments(query);

    res.json({
      records,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get patient medical records error:', error);
    res.status(500).json({ message: 'Failed to get medical records' });
  }
});

// Get medical records by doctor
router.get('/doctor/:doctorId', [
  authenticateToken,
  isDoctorOrAdmin
], async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    // Check if doctor is accessing their own records or if user is admin
    if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { 
      recordType,
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { doctorId };
    
    if (recordType) {
      query.recordType = recordType;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const records = await MedicalRecord.find(query)
      .populate('patientId', 'firstName lastName email')
      .populate('appointmentId', 'date')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MedicalRecord.countDocuments(query);

    res.json({
      records,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get doctor medical records error:', error);
    res.status(500).json({ message: 'Failed to get medical records' });
  }
});

// Upload file to medical record
router.post('/:id/upload', [
  authenticateToken,
  isDoctor,
  upload.single('file')
], async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }

    // Check if doctor owns this record
    if (record.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const attachment = {
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype
    };

    record.attachments.push(attachment);
    await record.save();

    res.json({
      message: 'File uploaded successfully',
      attachment
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ message: 'Failed to upload file' });
  }
});

module.exports = router;