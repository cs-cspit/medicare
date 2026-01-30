const express = require('express');
const { body, validationResult } = require('express-validator');
const Prescription = require('../models/Prescription');
const { authenticateToken, isDoctor, canAccessPatientData } = require('../middleware/auth');

const router = express.Router();

// Create new prescription
router.post('/', [authenticateToken, isDoctor], [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('diagnosis').notEmpty().withMessage('Diagnosis is required'),
  body('medicines').isArray({ min: 1 }).withMessage('At least one medicine is required'),
  body('medicines.*.name').notEmpty().withMessage('Medicine name is required'),
  body('medicines.*.dosage').notEmpty().withMessage('Medicine dosage is required'),
  body('medicines.*.frequency').notEmpty().withMessage('Medicine frequency is required'),
  body('medicines.*.duration').notEmpty().withMessage('Medicine duration is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const prescriptionData = {
      ...req.body,
      doctorId: req.user._id
    };

    const prescription = new Prescription(prescriptionData);
    await prescription.save();
    
    await prescription.populate(['patientId', 'doctorId'], 'firstName lastName email');

    res.status(201).json({
      message: 'Prescription created successfully',
      prescription
    });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ message: 'Failed to create prescription' });
  }
});

// Get prescription by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone dateOfBirth')
      .populate('doctorId', 'firstName lastName email specialization')
      .populate('appointmentId', 'date timeSlot');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Check access permissions
    const hasAccess = 
      req.user.role === 'admin' ||
      prescription.patientId._id.toString() === req.user._id.toString() ||
      prescription.doctorId._id.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ prescription });
  } catch (error) {
    console.error('Get prescription error:', error);
    res.status(500).json({ message: 'Failed to get prescription' });
  }
});

// Update prescription
router.put('/:id', [authenticateToken, isDoctor], async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Check if doctor owns this prescription
    if (prescription.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = req.body;
    delete updates.patientId; // Prevent changing patient
    delete updates.doctorId; // Prevent changing doctor

    Object.assign(prescription, updates);
    await prescription.save();

    await prescription.populate(['patientId', 'doctorId'], 'firstName lastName email');

    res.json({
      message: 'Prescription updated successfully',
      prescription
    });
  } catch (error) {
    console.error('Update prescription error:', error);
    res.status(500).json({ message: 'Failed to update prescription' });
  }
});

// Get prescriptions by patient
router.get('/patient/:patientId', [authenticateToken, canAccessPatientData], async (req, res) => {
  try {
    const { page = 1, limit = 10, isActive } = req.query;
    const skip = (page - 1) * limit;

    let query = { patientId: req.params.patientId };
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const prescriptions = await Prescription.find(query)
      .populate('doctorId', 'firstName lastName specialization')
      .populate('appointmentId', 'date')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    res.json({
      prescriptions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ message: 'Failed to get patient prescriptions' });
  }
});

// Get prescriptions by doctor
router.get('/doctor/:doctorId', [authenticateToken, isDoctor], async (req, res) => {
  try {
    // Check if doctor is accessing their own prescriptions
    if (req.user._id.toString() !== req.params.doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { page = 1, limit = 10, patientId } = req.query;
    const skip = (page - 1) * limit;

    let query = { doctorId: req.params.doctorId };
    
    if (patientId) {
      query.patientId = patientId;
    }

    const prescriptions = await Prescription.find(query)
      .populate('patientId', 'firstName lastName email phone')
      .populate('appointmentId', 'date')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    res.json({
      prescriptions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get doctor prescriptions error:', error);
    res.status(500).json({ message: 'Failed to get doctor prescriptions' });
  }
});

// Deactivate prescription
router.put('/:id/deactivate', [authenticateToken, isDoctor], async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Check if doctor owns this prescription
    if (prescription.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    prescription.isActive = false;
    await prescription.save();

    res.json({ message: 'Prescription deactivated successfully' });
  } catch (error) {
    console.error('Deactivate prescription error:', error);
    res.status(500).json({ message: 'Failed to deactivate prescription' });
  }
});

module.exports = router;