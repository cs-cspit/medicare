import React from 'react';
import {
  Calendar,
  Users,
  FileText,
  Clock,
  TrendingUp,
  Activity
} from 'lucide-react';

const DoctorDashboard = () => {
  // Mock user data for demo
  const user = { lastName: 'Smith' };

  const todayAppointments = [
    {
      id: 1,
      patient: 'John Smith',
      time: '9:00 AM',
      type: 'Regular Checkup',
      status: 'confirmed'
    },
    {
      id: 2,
      patient: 'Sarah Wilson',
      time: '10:30 AM',
      type: 'Follow-up',
      status: 'confirmed'
    },
    {
      id: 3,
      patient: 'Mike Johnson',
      time: '2:00 PM',
      type: 'Consultation',
      status: 'pending'
    }
  ];

  const recentPatients = [
    {
      id: 1,
      name: 'Emma Davis',
      lastVisit: '2024-01-28',
      condition: 'Hypertension',
      status: 'Stable'
    },
    {
      id: 2,
      name: 'Robert Brown',
      lastVisit: '2024-01-27',
      condition: 'Diabetes',
      status: 'Monitoring'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Good morning, Dr. {user?.lastName}!
        </h1>
        <p className="text-primary-100">
          You have {todayAppointments.length} appointments scheduled for today
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-2 sm:p-3 rounded-lg">
              <Calendar className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">8</p>
              <p className="text-gray-600 text-xs sm:text-sm">Today's Appointments</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-2 sm:p-3 rounded-lg">
              <Users className="w-4 h-4 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">156</p>
              <p className="text-gray-600 text-xs sm:text-sm">Total Patients</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-purple-100 p-2 sm:p-3 rounded-lg">
              <FileText className="w-4 h-4 sm:w-6 sm:h-6 text-purple-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">42</p>
              <p className="text-gray-600 text-xs sm:text-sm">Records Updated</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-orange-100 p-2 sm:p-3 rounded-lg">
              <TrendingUp className="w-4 h-4 sm:w-6 sm:h-6 text-orange-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">4.8</p>
              <p className="text-gray-600 text-xs sm:text-sm">Patient Rating</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Today's Appointments
            </h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-4">
              {todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center p-3 sm:p-4 bg-gray-50 rounded-lg"
                >
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
                  </div>
                  <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">
                        {appointment.patient}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        appointment.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {appointment.type}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {appointment.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Patients */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Recent Patients
            </h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-4">
              {recentPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex items-center p-3 sm:p-4 bg-gray-50 rounded-lg"
                >
                  <div className="bg-secondary-100 p-2 rounded-lg">
                    <Users className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-600" />
                  </div>
                  <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">
                        {patient.name}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        patient.status === 'Stable' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {patient.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {patient.condition}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Last visit: {patient.lastVisit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <button className="flex items-center p-3 sm:p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
            <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mr-2 sm:mr-3" />
            <span className="font-medium text-primary-700 text-sm sm:text-base">View Schedule</span>
          </button>
          <button className="flex items-center p-3 sm:p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-secondary-600 mr-2 sm:mr-3" />
            <span className="font-medium text-secondary-700 text-sm sm:text-base">Add Record</span>
          </button>
          <button className="flex items-center p-3 sm:p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 mr-2 sm:mr-3" />
            <span className="font-medium text-purple-700 text-sm sm:text-base">View Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;