import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

import {
  FaTachometerAlt,
  FaUserPlus,
  FaTint,
  FaUsers,
  FaHospital,
  FaChartLine,
  FaUserCog,
  FaCog,
  FaSignOutAlt,
  FaHandHoldingHeart,
} from 'react-icons/fa';

const Sidebar = () => {
  const { user, logout } = useAuth();

  let menuItems = [
    { path: '/', name: 'Dashboard', icon: FaTachometerAlt },
    { path: '/public-registration', name: 'Public Registration', icon: FaUserPlus },
  ];

  if (user) {
    menuItems = [
      { path: '/', name: 'Dashboard', icon: FaTachometerAlt },
      { path: '/donors', name: 'Donor Registration', icon: FaUserPlus },
      { path: '/blood-stock', name: 'Blood Stock', icon: FaTint },
      { path: '/patients', name: 'Patient Management', icon: FaUsers },
      { path: '/hospitals', name: 'Hospitals', icon: FaHospital },
      { path: '/reports', name: 'Reports & Analytics', icon: FaChartLine },
      { path: '/staff', name: 'Staff Management', icon: FaUserCog },
      { path: '/settings', name: 'System Settings', icon: FaCog },
    ];
  }

  return (
    <div className="w-64 bg-gradient-to-b from-primary-800 to-primary-900 text-white flex flex-col transition-colors duration-200">
      <div className="p-6 border-b border-primary-700">
        <div className="flex items-center space-x-3">
          <FaHandHoldingHeart className="text-3xl text-primary-300" />
          <div>
            <h1 className="text-xl font-bold">Blood Bank</h1>
            <p className="text-xs text-primary-300">Management System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 mt-6">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-6 py-3 transition-colors duration-200 ${isActive
                ? 'bg-primary-700 border-l-4 border-white'
                : 'hover:bg-primary-700'
              }`
            }
          >
            <item.icon className="text-xl" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {user && (
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-6 py-4 border-t border-primary-700 hover:bg-primary-700 transition-colors duration-200"
        >
          <FaSignOutAlt className="text-xl" />
          <span>Logout</span>
        </button>
      )}
    </div>
  );
};

export default Sidebar;
