import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Calendar,
  FileText,
  Pill,
  User,
  Settings,
  BookOpen,
  ChevronRight,
  Stethoscope,
  Shield,
  MessageCircle,
  X
} from 'lucide-react';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);

  const getMenuItems = () => {
    return [
      {
        category: 'Dashboards',
        items: [
          {
            name: 'Patient Dashboard',
            href: '/patient-dashboard',
            icon: Home,
            color: 'from-blue-500 to-blue-600',
            description: 'Patient overview'
          },
          {
            name: 'Doctor Dashboard',
            href: '/doctor-dashboard',
            icon: Stethoscope,
            color: 'from-emerald-500 to-emerald-600',
            description: 'Medical practice'
          },
          {
            name: 'Admin Dashboard',
            href: '/admin-dashboard',
            icon: Shield,
            color: 'from-purple-500 to-purple-600',
            description: 'System management'
          }
        ]
      },
      {
        category: 'Healthcare',
        items: [
          {
            name: 'Appointments',
            href: '/book-appointment',
            icon: Calendar,
            color: 'from-indigo-500 to-indigo-600',
            description: 'Schedule visits'
          },
          {
            name: 'Prescriptions',
            href: '/prescriptions',
            icon: Pill,
            color: 'from-pink-500 to-pink-600',
            description: 'Medications'
          },
          {
            name: 'Medical Records',
            href: '/medical-records',
            icon: FileText,
            color: 'from-orange-500 to-orange-600',
            description: 'Health history'
          }
        ]
      },
      {
        category: 'Account',
        items: [
          {
            name: 'Profile',
            href: '/profile',
            icon: User,
            color: 'from-teal-500 to-teal-600',
            description: 'Personal info'
          },
          {
            name: 'Settings',
            href: '/settings',
            icon: Settings,
            color: 'from-gray-500 to-gray-600',
            description: 'Preferences'
          }
        ]
      }
    ];
  };

  const menuCategories = getMenuItems();

  const isActive = (href) => {
    return location.pathname === href;
  };

  const handleLinkClick = () => {
    // Close sidebar on mobile when a link is clicked
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-16 h-full bg-white shadow-lg border-r border-gray-200 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 w-64 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile close button */}
        <div className="lg:hidden flex justify-end p-4 border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-6 h-full overflow-y-auto">
          {menuCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="space-y-2">
              {/* Category Header */}
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-3">
                {category.category}
              </h3>

              {/* Menu Items */}
              <div className="space-y-1">
                {category.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  
                  return (
                    <Link
                      key={itemIndex}
                      to={item.href}
                      onClick={handleLinkClick}
                      className={`group relative flex items-center px-3 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                        active
                          ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                          : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                      onMouseEnter={() => setHoveredItem(item.name)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      {/* Icon */}
                      <div className={`flex-shrink-0 ${active ? 'text-white' : 'text-gray-500 group-hover:text-primary-600'} transition-colors duration-300`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      {/* Text Content */}
                      <div className="ml-3 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="truncate">{item.name}</span>
                          {active && (
                            <ChevronRight className="w-4 h-4 text-white/80" />
                          )}
                        </div>
                        {!active && (
                          <p className="text-xs text-gray-500 group-hover:text-primary-500 mt-0.5 truncate">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Active Indicator */}
                      {active && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Help Section */}
          <div className="mt-auto pt-6">
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-4 border border-primary-200">
              <div className="flex items-center space-x-3 mb-3">
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-lg">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-900">Need Help?</span>
                  <p className="text-xs text-gray-600">24/7 Support</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mb-3">
                Get instant support or learn how to use Medicare effectively
              </p>
              <button className="w-full bg-primary-600 text-white text-xs py-2 px-3 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center">
                <MessageCircle className="w-4 h-4 mr-2" />
                Contact Support
              </button>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;