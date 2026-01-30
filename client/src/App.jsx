import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import PatientDashboard from './pages/dashboard/PatientDashboard';
import DoctorDashboard from './pages/dashboard/DoctorDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import AppointmentBooking from './pages/appointments/AppointmentBooking';
import AppointmentDetails from './pages/appointments/AppointmentDetails';
import PrescriptionViewer from './pages/prescriptions/PrescriptionViewer';
import MedicalRecords from './pages/records/MedicalRecords';
import Profile from './pages/profile/Profile';
import NotFound from './pages/NotFound';

// Chatbot
import ChatbotWidget from './components/chatbot/ChatbotWidget';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Direct access to dashboards */}
        <Route path="/" element={<Navigate to="/patient-dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/home" element={<HomePage />} />

        {/* Dashboard Routes with Layout */}
        <Route element={<Layout />}>
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/book-appointment" element={<AppointmentBooking />} />
          <Route path="/appointments/:id" element={<AppointmentDetails />} />
          <Route path="/prescriptions" element={<PrescriptionViewer />} />
          <Route path="/medical-records" element={<MedicalRecords />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Always show chatbot */}
      <ChatbotWidget />
    </div>
  );
}

export default App;