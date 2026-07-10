import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FaTint, FaUsers, FaHospital, FaHeartbeat } from 'react-icons/fa';

const Landing = () => {
  const [stats, setStats] = useState({ totalDonors: 0, totalUnits: 0, totalHospitals: 0 });
  const [urgent, setUrgent] = useState([]);

  useEffect(() => {
    fetchPublicStats();
  }, []);

  const fetchPublicStats = async () => {
    try {
      const [statsRes, urgentRes] = await Promise.all([
        api.get('/public/stats'),
        api.get('/public/urgent')
      ]);
      setStats(statsRes.data);
      setUrgent(urgentRes.data);
    } catch (error) {
      console.error('Failed to load public data');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-4">Save Lives, Donate Blood</h1>
          <p className="text-xl mb-8">Every drop counts. Join us in making a difference.</p>
          <Link to="/login" className="bg-white text-red-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Login / Register
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <FaUsers className="text-4xl text-red-500 mx-auto mb-4" />
            <h3 className="text-3xl font-bold">{stats.totalDonors}</h3>
            <p>Registered Donors</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <FaTint className="text-4xl text-red-500 mx-auto mb-4" />
            <h3 className="text-3xl font-bold">{stats.totalUnits}</h3>
            <p>Units Available</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <FaHospital className="text-4xl text-red-500 mx-auto mb-4" />
            <h3 className="text-3xl font-bold">{stats.totalHospitals}</h3>
            <p>Partner Hospitals</p>
          </div>
        </div>
      </div>

      {/* Urgent Requirements */}
      <div className="bg-gray-100 py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-8">Urgent Blood Requirements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {urgent.map(item => (
              <div key={item.bloodGroup} className="bg-white p-4 rounded-lg shadow text-center border-l-4 border-red-500">
                <span className="text-2xl font-bold text-red-600">{item.bloodGroup}</span>
                <p className="text-gray-600">{item.unitsAvailable} units left</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Landing;