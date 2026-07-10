import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaTint, FaUserInjured, FaHospital, FaPlus, FaEye } from 'react-icons/fa';
import StatCard from '../components/StatCard';
import BloodProgressBar from '../components/BloodProgressBar';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalBloodUnits: 0,
    totalPatients: 0,
    totalHospitals: 0,
  });
  const [bloodStock, setBloodStock] = useState([]);
  const [urgentRequirements, setUrgentRequirements] = useState([]);
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, stockRes, urgentRes, donationsRes] = await Promise.allSettled([
        api.get('/reports/dashboard-stats'),
        api.get('/blood-stock'),
        api.get('/blood-stock/urgent'),
        api.get('/donations/recent'),
      ]);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data.stats);
      }
      if (stockRes.status === 'fulfilled') {
        setBloodStock(stockRes.value.data);
      }
      if (urgentRes.status === 'fulfilled') {
        setUrgentRequirements(urgentRes.value.data);
      }
      if (donationsRes.status === 'fulfilled') {
        setRecentDonations(donationsRes.value.data);
      }

      const anyFailed = [statsRes, stockRes, urgentRes, donationsRes].some(r => r.status === 'rejected');
      if (anyFailed) {
        toast.error('Some dashboard data could not be loaded');
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const { user } = useAuth();
  const quickActions = user ? [
    { label: 'Register Donor', icon: FaUsers, color: 'text-blue-500', path: '/donors' },
    { label: 'Add Blood Unit', icon: FaPlus, color: 'text-green-500', path: '/add-donation' },
    { label: 'Issue Blood', icon: FaTint, color: 'text-red-500', path: '/issue-blood' },
    { label: 'View Reports', icon: FaEye, color: 'text-purple-500', path: '/reports' },
  ] : [
    { label: 'Register as Donor', icon: FaUsers, color: 'text-blue-500', path: '/register?type=donor' },
    { label: 'Register as Hospital', icon: FaHospital, color: 'text-purple-500', path: '/register?type=hospital' },
    { label: 'Register as Patient', icon: FaUserInjured, color: 'text-green-500', path: '/register?type=patient' },
    { label: 'Request Blood', icon: FaTint, color: 'text-red-500', path: '/register?type=request-blood' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Donors" value={stats.totalDonors} icon={FaUsers} color="blue" />
        <StatCard title="Available Blood Units" value={stats.totalBloodUnits} icon={FaTint} color="red" />
        <StatCard title="Patients Served" value={stats.totalPatients} icon={FaUserInjured} color="green" />
        <StatCard title="Partner Hospitals" value={stats.totalHospitals} icon={FaHospital} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blood Stock Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Blood Stock Distribution</h3>
          <div className="space-y-3">
            {bloodStock.map((stock) => (
              <BloodProgressBar
                key={stock.bloodGroup}
                bloodGroup={stock.bloodGroup}
                units={stock.unitsAvailable}
              />
            ))}
          </div>
        </div>

        {/* Urgent Blood Requirements */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Urgent Blood Requirements</h3>
          <div className="space-y-3">
            {urgentRequirements.map((req) => (
              <div
                key={req.bloodGroup}
                className={`p-3 rounded-lg border-l-4 transition-colors duration-200 ${req.urgency === 'Critical'
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : req.urgency === 'Low'
                    ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                    : 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                  }`}
              >
                <div className="flex justify-between items-center text-gray-800 dark:text-gray-100">
                  <span className="font-bold text-lg">{req.bloodGroup}</span>
                  <span className="text-sm font-medium">{req.unitsAvailable} units left</span>
                </div>
                <p className="text-sm mt-1">
                  Status:{' '}
                  <span
                    className={`font-semibold ${req.urgency === 'Critical'
                      ? 'text-red-600'
                      : req.urgency === 'Low'
                        ? 'text-yellow-600'
                        : 'text-orange-600'
                      }`}
                  >
                    {req.urgency}
                  </span>
                </p>
              </div>
            ))}
            {urgentRequirements.length === 0 && (
              <p className="text-gray-500 text-center py-4">All blood groups have sufficient stock</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="flex flex-col items-center p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all group"
            >
              <action.icon className={`text-3xl ${action.color} mb-2`} />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors duration-200">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Donations Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Recent Donations</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 *:dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Donor Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Blood Group</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Units</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentDonations.map((donation) => (
                <tr key={donation._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700">{donation.donor?.name}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                      {donation.bloodGroup}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{donation.units}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(donation.donationDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Upcoming Events</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <div>
              <p className="font-medium text-blue-800">Blood Donation Camp</p>
              <p className="text-sm text-blue-600">City Community Center</p>
            </div>
            <span className="text-sm text-blue-700">Dec 25, 2024</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <div>
              <p className="font-medium text-green-800">Staff Training Workshop</p>
              <p className="text-sm text-green-600">Main Office</p>
            </div>
            <span className="text-sm text-green-700">Dec 28, 2024</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
