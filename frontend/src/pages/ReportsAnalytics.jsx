import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];

const ReportsAnalytics = () => {
  const [bloodDistribution, setBloodDistribution] = useState([]);
  const [donationTrends, setDonationTrends] = useState([]);
  const [utilization, setUtilization] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const [distRes, trendsRes, utilRes] = await Promise.all([
        api.get('/reports/blood-distribution'),
        api.get('/reports/donation-trends'),
        api.get('/reports/utilization'),
      ]);
      setBloodDistribution(distRes.data);
      setDonationTrends(trendsRes.data);
      setUtilization(utilRes.data);
    } catch (error) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-300">Reports & Analytics</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blood Group Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Blood Stock Distribution</h3>
          <PieChart width={400} height={300}>
            <Pie
              data={bloodDistribution}
              cx={200}
              cy={150}
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="units"
              nameKey="bloodGroup"
            >
              {bloodDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        {/* Donation Trends */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Donation Trends (Last 12 Months)</h3>
          <LineChart width={450} height={300} data={donationTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id.month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="totalUnits" stroke="#ef4444" name="Units Donated" />
          </LineChart>
        </div>

        {/* Blood Utilization */}
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Blood Utilization by Group</h3>
          <BarChart width={800} height={300} data={utilization}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalIssued" fill="#3b82f6" name="Units Issued" />
          </BarChart>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-r from-primary-500 to-primary-600 text-white">
          <p className="text-sm opacity-90">Total Blood Collected (Year)</p>
          <p className="text-3xl font-bold mt-2">
            {donationTrends.reduce((sum, item) => sum + item.totalUnits, 0)}
          </p>
          <p className="text-sm mt-2 opacity-80">units</p>
        </div>
        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">Total Blood Issued (Year)</p>
          <p className="text-3xl font-bold mt-2">
            {utilization.reduce((sum, item) => sum + item.totalIssued, 0)}
          </p>
          <p className="text-sm mt-2 opacity-80">units</p>
        </div>
        <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Average Donations per Month</p>
          <p className="text-3xl font-bold mt-2">
            {donationTrends.length ? Math.round(donationTrends.reduce((sum, item) => sum + item.count, 0) / donationTrends.length) : 0}
          </p>
          <p className="text-sm mt-2 opacity-80">donations</p>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;