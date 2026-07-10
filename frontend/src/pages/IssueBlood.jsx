import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const IssueBlood = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [formData, setFormData] = useState({
    patientId: '',
    hospitalId: '',
    unitsIssued: 1,
    reason: '',
    doctorName: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [patientsRes, hospitalsRes] = await Promise.all([
        api.get('/patients'),
        api.get('/hospitals')
      ]);
      setPatients(patientsRes.data);
      setHospitals(hospitalsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.doctorName === '') {
        delete payload.doctorName;
      }

      await api.post('/issuances', payload);
      toast.success('Blood issued successfully');
      navigate('/blood-stock');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to issue blood');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Issue Blood to Patient</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Select Patient *</label>
            <select
              className="input-field"
              value={formData.patientId}
              onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              required
            >
              <option value="">Select Patient</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient.patientId}>
                  {patient.name} - {patient.bloodGroup}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Select Hospital *</label>
            <select
              className="input-field"
              value={formData.hospitalId}
              onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}
              required
            >
              <option value="">Select Hospital</option>
              {hospitals.map((hospital) => (
                <option key={hospital._id} value={hospital.hospitalId}>
                  {hospital.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Units to Issue *</label>
            <input
              type="number"
              min="1"
              className="input-field"
              value={formData.unitsIssued}
              onChange={(e) => setFormData({ ...formData, unitsIssued: parseInt(e.target.value) })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reason for Blood Requirement *</label>
            <textarea
              className="input-field"
              rows="3"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Doctor Name</label>
            <input
              type="text"
              className="input-field"
              value={formData.doctorName}
              onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
            />
          </div>
          <div className="flex space-x-3">
            <button type="submit" className="btn-primary">Issue Blood</button>
            <button type="button" onClick={() => navigate('/')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IssueBlood;
