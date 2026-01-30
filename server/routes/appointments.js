const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { authenticateToken, isPatient, isDoctor, isDoctorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Get available time slots for a doctor on a specific date
router.get('/time-slots', authenticateToken, async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ message: 'Doctor ID and date are required' });
    }

    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const appointmentDate = new Date(date);
    const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

    // Get doctor's availability for the day
    const availability = doctor.availability.find(avail => avail.day === dayName);
    if (!availability) {
      return res.json({ availableSlots: [] });
    }

    // Generate time slots (30-minute intervals)
    const slots = [];
    const startTime = new Date(`${date} ${availability.startTime}`);
    const endTime = new Date(`${date} ${availability.endTime}`);

    for (let time = new Date(startTime); time < endTime; time.setMinutes(time.getMinutes() + 30)) {
      const slotStart = time.toTimeString().slice(0, 5);
      const slotEnd = new Date(time.getTime() + 30 * 60000).toTimeString().slice(0, 5);
      
      slots.push({
        startTime: slotStart,
        endTime: slotEnd,
        available: true
      });
    }

    // Check existing appointments
    const existingAppointments = await Appointment.find({
      doctorId,
      date: appointmentDate,
      status: { $in: ['scheduled', 'confirmed'] }
    });

    // Mark booked slots as unavailable
    existingAppointments.forEach(appointment => {
      const bookedSlot = slots.find(slot => slot.startTime === appointment.timeSlot.startTime);
      if (bookedSlot) {
        bookedSlot.available = false;
      }
    });

    res.json({ availableSlots: slots });
  } catch (error) {
    console.error('Get time slots error:', error);
    res.status(500).json({ message: 'Failed to get time slots' });
  }
});

// Create new appointment
router.post('/', [
  authenticateToken,
  isPatient,
  body('doctorId').notEmpty().withMessage('Doctor ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('timeSlot.startTime').notEmpty().withMessage('Start time is required'),
  body('timeSlot.endTime').notEmpty().withMessage('End time is required'),
  body('reason').notEmpty().withMessage('Reason for appointment is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { doctorId, date, timeSlot, reason, symptoms, consultationType } = req.body;

    // Verify doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if time slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: new Date(date),
      'timeSlot.startTime': timeSlot.startTime,
      status: { $in: ['scheduled', 'confirmed'] }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'Time slot is not available' });
    }

    const appointment = new Appointment({
      patientId: req.user._id,
      doctorId,
      date: new Date(date),
      timeSlot,
      reason,
      symptoms: symptoms || [],
      consultationFee: doctor.consultationFee,
      consultationType: consultationType || 'in-person'
    });

    await appointment.save();
    await appointment.populate(['patientId', 'doctorId'], 'firstName lastName email specialization');

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    if (error.code === 'SLOT_UNAVAILABLE') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to book appointment' });
  }
});

// Get appointment by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone dateOfBirth gender')
      .populate('doctorId', 'firstName lastName email specialization consultationFee');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user has access to this appointment
    const isPatientOwner = req.user.role === 'patient' && appointment.patientId._id.toString() === req.user._id.toString();
    const isDoctorOwner = req.user.role === 'doctor' && appointment.doctorId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatientOwner && !isDoctorOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Failed to get appointment' });
  }
});

// Update appointment
router.put('/:id', [
  authenticateToken,
  isDoctorOrAdmin
], async (req, res) => {
  try {
    const { status, notes, meetingLink } = req.body;
    
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if doctor owns this appointment
    if (req.user.role === 'doctor' && appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = {};
    if (status) updates.status = status;
    if (meetingLink) updates.meetingLink = meetingLink;
    if (notes) {
      updates[`notes.${req.user.role}`] = notes;
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate(['patientId', 'doctorId'], 'firstName lastName email specialization');

    res.json({
      message: 'Appointment updated successfully',
      appointment: updatedAppointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Failed to update appointment' });
  }
});

// Cancel appointment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user can cancel this appointment
    const isPatientOwner = req.user.role === 'patient' && appointment.patientId.toString() === req.user._id.toString();
    const isDoctorOwner = req.user.role === 'doctor' && appointment.doctorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatientOwner && !isDoctorOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ message: 'Failed to cancel appointment' });
  }
});

// Reschedule appointment
router.put('/:id/reschedule', [
  authenticateToken,
  body('date').isISO8601().withMessage('Valid date is required'),
  body('timeSlot.startTime').notEmpty().withMessage('Start time is required'),
  body('timeSlot.endTime').notEmpty().withMessage('End time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { date, timeSlot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user can reschedule this appointment
    const isPatientOwner = req.user.role === 'patient' && appointment.patientId.toString() === req.user._id.toString();
    const isDoctorOwner = req.user.role === 'doctor' && appointment.doctorId.toString() === req.user._id.toString();

    if (!isPatientOwner && !isDoctorOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if new time slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId: appointment.doctorId,
      date: new Date(date),
      'timeSlot.startTime': timeSlot.startTime,
      status: { $in: ['scheduled', 'confirmed'] },
      _id: { $ne: appointment._id }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'New time slot is not available' });
    }

    appointment.date = new Date(date);
    appointment.timeSlot = timeSlot;
    appointment.status = 'scheduled';
    await appointment.save();

    await appointment.populate(['patientId', 'doctorId'], 'firstName lastName email specialization');

    res.json({
      message: 'Appointment rescheduled successfully',
      appointment
    });
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    res.status(500).json({ message: 'Failed to reschedule appointment' });
  }
});

module.exports = router;