const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { authenticateToken, isDoctor, isDoctorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all doctors with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const { 
      specialization, 
      page = 1, 
      limit = 10, 
      search,
      sortBy = 'firstName',
      sortOrder = 'asc'
    } = req.query;

    const query = { role: 'doctor', isActive: true };
    
    // Add filters
    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const doctors = await User.find(query)
      .select('-password')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      doctors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Failed to get doctors' });
  }
});

// Get doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const doctor = await User.findOne({ 
      _id: req.params.id, 
      role: 'doctor', 
      isActive: true 
    }).select('-password');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get doctor's rating and review count (you can implement this later)
    const appointmentStats = await Appointment.aggregate([
      { $match: { doctorId: doctor._id } },
      {
        $group: {
          _id: null,
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      }
    ]);

    const stats = appointmentStats[0] || { totalAppointments: 0, completedAppointments: 0 };

    res.json({
      doctor: {
        ...doctor.toObject(),
        stats
      }
    });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ message: 'Failed to get doctor' });
  }
});

// Get doctor's availability for a specific date
router.get('/:id/availability', async (req, res) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const doctor = await User.findOne({ 
      _id: req.params.id, 
      role: 'doctor', 
      isActive: true 
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const appointmentDate = new Date(date);
    const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

    // Get doctor's availability for the day
    const availability = doctor.availability.find(avail => avail.day === dayName);
    
    if (!availability) {
      return res.json({ 
        available: false, 
        message: 'Doctor is not available on this day' 
      });
    }

    // Get existing appointments for the date
    const appointments = await Appointment.find({
      doctorId: req.params.id,
      date: appointmentDate,
      status: { $in: ['scheduled', 'confirmed'] }
    });

    res.json({
      available: true,
      availability,
      bookedSlots: appointments.map(apt => apt.timeSlot)
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Failed to get availability' });
  }
});

// Update doctor profile (only by the doctor themselves or admin)
router.put('/:id', [
  authenticateToken,
  isDoctorOrAdmin
], async (req, res) => {
  try {
    const doctorId = req.params.id;
    
    // Check if doctor is updating their own profile or if user is admin
    if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = req.body;
    delete updates.password; // Prevent password update through this route
    delete updates.role; // Prevent role change
    delete updates.email; // Prevent email change

    const doctor = await User.findOneAndUpdate(
      { _id: doctorId, role: 'doctor' },
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ 
      message: 'Profile updated successfully', 
      doctor 
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Get doctor's appointments
router.get('/:id/appointments', [
  authenticateToken,
  isDoctorOrAdmin
], async (req, res) => {
  try {
    const doctorId = req.params.id;
    
    // Check if doctor is accessing their own appointments or if user is admin
    if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { 
      status, 
      date, 
      page = 1, 
      limit = 10,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    const query = { doctorId };
    
    if (status) {
      query.status = status;
    }
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const appointments = await Appointment.find(query)
      .populate('patientId', 'firstName lastName email phone dateOfBirth gender')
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
    console.error('Get doctor appointments error:', error);
    res.status(500).json({ message: 'Failed to get appointments' });
  }
});

// Get doctor's patients
router.get('/:id/patients', [
  authenticateToken,
  isDoctorOrAdmin
], async (req, res) => {
  try {
    const doctorId = req.params.id;
    
    // Check if doctor is accessing their own patients or if user is admin
    if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get unique patients who have appointments with this doctor
    const patientIds = await Appointment.distinct('patientId', { doctorId });
    
    const patients = await User.find({
      _id: { $in: patientIds },
      role: 'patient'
    }).select('-password');

    // Get appointment count for each patient
    const patientsWithStats = await Promise.all(
      patients.map(async (patient) => {
        const appointmentCount = await Appointment.countDocuments({
          patientId: patient._id,
          doctorId
        });
        
        const lastAppointment = await Appointment.findOne({
          patientId: patient._id,
          doctorId
        }).sort({ date: -1 });

        return {
          ...patient.toObject(),
          appointmentCount,
          lastAppointmentDate: lastAppointment?.date
        };
      })
    );

    res.json({ patients: patientsWithStats });
  } catch (error) {
    console.error('Get doctor patients error:', error);
    res.status(500).json({ message: 'Failed to get patients' });
  }
});

// Update doctor availability
router.put('/:id/availability', [
  authenticateToken,
  isDoctor,
  body('availability').isArray().withMessage('Availability must be an array')
], async (req, res) => {
  try {
    const doctorId = req.params.id;
    
    // Check if doctor is updating their own availability
    if (req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { availability } = req.body;

    const doctor = await User.findOneAndUpdate(
      { _id: doctorId, role: 'doctor' },
      { availability },
      { new: true, runValidators: true }
    ).select('-password');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ 
      message: 'Availability updated successfully', 
      availability: doctor.availability 
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Failed to update availability' });
  }
});

module.exports = router;