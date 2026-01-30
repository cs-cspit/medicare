const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid token or user inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Role-based authorization
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required roles: ${roles.join(', ')}` 
      });
    }

    next();
  };
};

// Check if user is patient
const isPatient = authorizeRoles('patient');

// Check if user is doctor
const isDoctor = authorizeRoles('doctor');

// Check if user is admin
const isAdmin = authorizeRoles('admin');

// Check if user is doctor or admin
const isDoctorOrAdmin = authorizeRoles('doctor', 'admin');

// Check if user can access patient data (patient themselves, their doctor, or admin)
const canAccessPatientData = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const user = req.user;

    // Admin can access all data
    if (user.role === 'admin') {
      return next();
    }

    // Patient can access their own data
    if (user.role === 'patient' && user._id.toString() === patientId) {
      return next();
    }

    // Doctor can access their patient's data (check if they have appointments)
    if (user.role === 'doctor') {
      const Appointment = require('../models/Appointment');
      const hasAppointment = await Appointment.findOne({
        patientId: patientId,
        doctorId: user._id
      });

      if (hasAppointment) {
        return next();
      }
    }

    return res.status(403).json({ message: 'Access denied to patient data' });
  } catch (error) {
    return res.status(500).json({ message: 'Authorization check failed' });
  }
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  isPatient,
  isDoctor,
  isAdmin,
  isDoctorOrAdmin,
  canAccessPatientData
};