import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Users,
  Calendar,
  Activity,
  TrendingUp,
  FileText,
  Shield,
  Settings,
  AlertTriangle
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();

  const systemStats = [
    { label: 'Total Users', value: '1,234', change: '+12%', icon: Users, color: 'blue' },
    { label: 'Appointments Today', value: '89', change: '+5%', icon: Calendar, color: 'green' },
    { label: 'Active Doctors', value: '156', change: '+3%', icon: Activity, color: 'purple' },
    { label: 'System Uptime', value: '99.9%', change: '0%', icon: TrendingUp, color: 'orange' }
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'user_registration',
      message: 'New doctor registered: Dr. Sarah Johnson',
      time: '2 minutes ago',
      icon: Users
    },
    {
      id: 2,
      type: 'appointment',
      message: '15 appointments scheduled for tomorrow',
      time: '5 minutes ago',
      icon: Calendar
    },
    {
      id: 3,
      type: 'system',
      message: 'Database backup completed successfully',
      time: '1 hour ago',
      icon: Shield
    }
  ];

  const alerts = [
    {
      id: 1,
      type: 'warning',
      message: 'Server storage is 85% full',
      priority: 'medium'
    },
    {
      id: 2,
      type: 'info',
      message: 'Scheduled maintenance in 2 days',
      priority: 'low'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Admin Dashboard
        </h1>
        <p className="text-primary-100">
          System overview and management tools
        </p>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {systemStats.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600',
            green: 'bg-green-100 text-green-600',
            purple: 'bg-purple-100 text-purple-600',
            orange: 'bg-orange-100 text-orange-600'
          };

          return (
            <div key={index} className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-gray-600 text-xs sm:text-sm">{stat.label}</p>
                  <p className={`text-xs mt-1 ${
                    stat.change.startsWith('+') ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`p-2 sm:p-3 rounded-lg ${colorClasses[stat.color]}`}>
                  <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-yellow-500" />
              System Alerts
            </h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 sm:p-4 rounded-lg border-l-4 ${
                    alert.type === 'warning' 
                      ? 'bg-yellow-50 border-yellow-400'
                      : 'bg-blue-50 border-blue-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-700 flex-1 pr-2">{alert.message}</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      alert.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Recent Activities
            </h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start">
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <Icon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Management Tools */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Management Tools
            </h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <button className="flex flex-col items-center p-3 sm:p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary-600 mb-2" />
                <span className="text-xs sm:text-sm font-medium text-primary-700">Manage Users</span>
              </button>
              <button className="flex flex-col items-center p-3 sm:p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors">
                <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-secondary-600 mb-2" />
                <span className="text-xs sm:text-sm font-medium text-secondary-700">Appointments</span>
              </button>
              <button className="flex flex-col items-center p-3 sm:p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 mb-2" />
                <span className="text-xs sm:text-sm font-medium text-purple-700">Reports</span>
              </button>
              <button className="flex flex-col items-center p-3 sm:p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <Settings className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600 mb-2" />
                <span className="text-xs sm:text-sm font-medium text-orange-700">Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">
            System Health
          </h2>
        </div>
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
              </div>
              <h3 className="font-medium text-gray-900 text-sm sm:text-base">Security</h3>
              <p className="text-xs sm:text-sm text-green-600">All systems secure</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              </div>
              <h3 className="font-medium text-gray-900 text-sm sm:text-base">Performance</h3>
              <p className="text-xs sm:text-sm text-blue-600">Optimal performance</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
              </div>
              <h3 className="font-medium text-gray-900 text-sm sm:text-base">Usage</h3>
              <p className="text-xs sm:text-sm text-purple-600">Growing steadily</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;