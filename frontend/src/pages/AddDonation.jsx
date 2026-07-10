import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const AddDonation = () => {
  const navigate = useNavigate();
  const [donors, setDonors] = useState([]);
  const [formData, setFormData] = useState({
    donorId: '',
    units: 1,
    notes: ''
  });

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      const response = await api.get('/donors');
      setDonors(response.data);
    } catch (error) {
      toast.error('Failed to fetch donors');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/donations', formData);
      toast.success('Blood donation recorded successfully');
      navigate('/blood-stock');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record donation');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Record Blood Donation</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Select Donor *</label>
            <select
              className="input-field"
              value={formData.donorId}
              onChange={(e) => setFormData({ ...formData, donorId: e.target.value })}
              required
            >
              <option value="">Select Donor</option>
              {donors.map((donor) => (
                <option key={donor._id} value={donor.donorId}>
                  {donor.name} - {donor.bloodGroup}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Units Donated *</label>
            <input
              type="number"
              min="1"
              max="10"
              className="input-field"
              value={formData.units}
              onChange={(e) => setFormData({ ...formData, units: parseInt(e.target.value) })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              className="input-field"
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            ></textarea>
          </div>
          <div className="flex space-x-3">
            <button type="submit" className="btn-primary">Record Donation</button>
            <button type="button" onClick={() => navigate('/')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDonation;
