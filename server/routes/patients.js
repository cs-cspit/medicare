const express = require('express');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const { authenticateToken, isPatient, canAccessPatientData } = require('../middleware/auth');

const router = express.Router();

// Get patient profile
router.get('/:id', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patient = await User.findOne({ 
      _id: req.params.id, 
      role: 'patient' 
    }).select('-password');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ patient });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ message: 'Failed to get patient' });
  }
});

// Update patient profile
router.put('/:id', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patientId = req.params.id;
    
    // Only patient can update their own profile (not doctors or admins for security)
    if (req.user.role === 'patient' && req.user._id.toString() !== patientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = req.body;
    delete updates.password; // Prevent password update through this route
    delete updates.role; // Prevent role change
    delete updates.email; // Prevent email change

    const patient = await User.findOneAndUpdate(
      { _id: patientId, role: 'patient' },
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ 
      message: 'Profile updated successfully', 
      patient 
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Get patient's appointments
router.get('/:id/appointments', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patientId = req.params.id;
    const { 
      status, 
      upcoming = false,
      page = 1, 
      limit = 10,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    const query = { patientId };
    
    if (status) {
      query.status = status;
    }
    
    if (upcoming === 'true') {
      query.date = { $gte: new Date() };
      query.status = { $in: ['scheduled', 'confirmed'] };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const appointments = await Appointment.find(query)
      .populate('doctorId', 'firstName lastName specialization consultationFee')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({ message: 'Failed to get appointments' });
  }
});

// Get patient's prescriptions
router.get('/:id/prescriptions', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patientId = req.params.id;
    const { 
      active = false,
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { patientId };
    
    if (active === 'true') {
      query.isActive = true;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const prescriptions = await Prescription.find(query)
      .populate('doctorId', 'firstName lastName specialization')
      .populate('appointmentId', 'date')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Prescription.countDocuments(query);

    res.json({
      prescriptions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ message: 'Failed to get prescriptions' });
  }
});

// Get patient's medical history
router.get('/:id/medical-history', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patientId = req.params.id;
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

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const records = await MedicalRecord.find(query)
      .populate('doctorId', 'firstName lastName specialization')
      .populate('appointmentId', 'date')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MedicalRecord.countDocuments(query);

    // Get summary statistics
    const stats = await MedicalRecord.aggregate([
      { $match: { patientId: require('mongoose').Types.ObjectId(patientId) } },
      {
        $group: {
          _id: '$recordType',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      records,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      stats
    });
  } catch (error) {
    console.error('Get medical history error:', error);
    res.status(500).json({ message: 'Failed to get medical history' });
  }
});

// Get patient dashboard summary
router.get('/:id/dashboard', [
  authenticateToken,
  canAccessPatientData
], async (req, res) => {
  try {
    const patientId = req.params.id;

    // Get upcoming appointments
    const upcomingAppointments = await Appointment.find({
      patientId,
      date: { $gte: new Date() },
      status: { $in: ['scheduled', 'confirmed'] }
    })
    .populate('doctorId', 'firstName lastName specialization')
    .sort({ date: 1 })
    .limit(3);

    // Get recent prescriptions
    const recentPrescriptions = await Prescription.find({
      patientId,
      isActive: true
    })
    .populate('doctorId', 'firstName lastName specialization')
    .sort({ createdAt: -1 })
    .limit(3);

    // Get recent medical records
    const recentRecords = await MedicalRecord.find({
      patientId
    })
    .populate('doctorId', 'firstName lastName specialization')
    .sort({ createdAt: -1 })
    .limit(3);

    // Get statistics
    const stats = {
      totalAppointments: await Appointment.countDocuments({ patientId }),
      completedAppointments: await Appointment.countDocuments({ 
        patientId, 
        status: 'completed' 
      }),
      activePrescriptions: await Prescription.countDocuments({ 
        patientId, 
        isActive: true 
      }),
      totalRecords: await MedicalRecord.countDocuments({ patientId })
    };

    res.json({
      upcomingAppointments,
      recentPrescriptions,
      recentRecords,
      stats
    });
  } catch (error) {
    console.error('Get patient dashboard error:', error);
    res.status(500).json({ message: 'Failed to get dashboard data' });
  }
});

module.exports = router;