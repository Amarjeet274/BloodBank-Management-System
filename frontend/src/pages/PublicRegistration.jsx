import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const PublicRegistration = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const typeParam = searchParams.get('type') || 'donor';

  const [activeTab, setActiveTab] = useState(typeParam);

  // States for each form
  const [donorData, setDonorData] = useState({ name: '', age: '', bloodGroup: '', contactNumber: '', email: '', address: '', lastDonationDate: '' });
  const [hospitalData, setHospitalData] = useState({ name: '', address: '', city: '', contactNumber: '', email: '', emergencyContact: '' });
  const [patientData, setPatientData] = useState({ name: '', age: '', bloodGroup: '', contactNumber: '', email: '', address: '', medicalCondition: '', requiredUnits: '' });
  const [requestData, setRequestData] = useState({ patientId: '', hospitalId: '', unitsIssued: 1, reason: '', doctorName: '' });
  const [gender, setGender] = useState('Male', 'Female', 'Other');
  // const [bloodGroup, setBloodGroup] = useState('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-');

  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    setActiveTab(typeParam);
    if (typeParam === 'request-blood') {
      fetchData();
    }
  }, [typeParam]);

  const fetchData = async () => {
    try {
      const [patientsRes, hospitalsRes] = await Promise.all([
        api.get('/public/patients'),
        api.get('/public/hospitals')
      ]);
      setPatients(patientsRes.data);
      setHospitals(hospitalsRes.data);
    } catch (error) {
      toast.error('Failed to load data for requests');
    }
  };

  const handleDonorSubmit = async (e) => {
    e.preventDefault();
    try {
      // Create Donor POST via public endpoint
      // Note: mapping to generic structure from Donor model
      const payload = {
        name: donorData.name,
        email: donorData.email || `${Date.now()}@temp.com`, // workaround if required
        phone: donorData.contactNumber,
        bloodGroup: donorData.bloodGroup,
        gender: gender,
        address: { street: donorData.address },
        dateOfBirth: donorData.age ? new Date(new Date().setFullYear(new Date().getFullYear() - donorData.age)).toISOString() : undefined,
      };
      await api.post('/public/register-donor', payload);
      toast.success('Registration submitted successfully! Pending approval.');
      navigate('/');
    } catch (error) { toast.error(error.response?.data?.message || 'Submission failed'); }
  };

  const handleHospitalSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/public/register-hospital', hospitalData);
      toast.success('Hospital registered successfully! Pending approval.');
      navigate('/');
    } catch (error) { toast.error(error.response?.data?.message || 'Submission failed'); }
  };

  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/public/register-patient', patientData);
      toast.success('Patient registered successfully! Pending approval.');
      navigate('/');
    } catch (error) { toast.error(error.response?.data?.message || 'Submission failed'); }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/public/request-blood', requestData);
      toast.success('Blood request submitted successfully! Pending review.');
      navigate('/');
    } catch (error) { toast.error(error.response?.data?.message || 'Submission failed'); }
  };

  const tabs = [
    { id: 'donor', label: 'Register as Donor' },
    { id: 'hospital', label: 'Register as Hospital' },
    { id: 'patient', label: 'Register as Patient' },
    { id: 'request-blood', label: 'Request Blood' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors duration-200">Public Portal</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Select your intent to proceed</p>
      </div>

      <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id === 'request-blood') fetchData();
            }}
            className={`px-6 py-3 font-medium text-sm transition-colors duration-200 ${activeTab === tab.id
              ? 'border-b-2 border-primary-600 text-primary-600 dark:text-primary-400'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card p-8">
        {activeTab === 'donor' && (
          <form onSubmit={handleDonorSubmit} className="space-y-4">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Donor Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Name *</label>
                <input type="text" required className="input-field" value={donorData.name} onChange={(e) => setDonorData({ ...donorData, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email *</label>
                <input type="email" required className="input-field" value={donorData.email} onChange={(e) => setDonorData({ ...donorData, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Contact Number *</label>
                <input type="tel" required className="input-field" value={donorData.contactNumber} onChange={(e) => setDonorData({ ...donorData, contactNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Age *</label>
                <input type="number" required className="input-field" value={donorData.age} onChange={(e) => setDonorData({ ...donorData, age: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Gender *</label>
                <select required className="input-field" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Last Donation Date</label>
                <input type="date" className="input-field" value={donorData.lastDonationDate} onChange={(e) => setDonorData({ ...donorData, lastDonationDate: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Blood Group *</label>
                <select required className="input-field" value={donorData.bloodGroup} onChange={(e) => setDonorData({ ...donorData, bloodGroup: e.target.value })}>
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Address *</label>
                 <textarea required className="input-field" rows="3" value={requestData.address} onChange={(e) => setRequestData({ ...requestData, address: e.target.value })}></textarea>
              </div>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full">Register Request</button>
          </form>
        )}

        {activeTab === 'hospital' && (
          <form onSubmit={handleHospitalSubmit} className="space-y-4">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Hospital Registration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Hospital Name *</label>
                <input type="text" required className="input-field" value={hospitalData.name} onChange={(e) => setHospitalData({ ...hospitalData, name: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Address *</label>
                <textarea required className="input-field" rows="3" value={hospitalData.address} onChange={(e) => setHospitalData({ ...hospitalData, address: e.target.value })}></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">City *</label>
                <input type="text" required className="input-field" value={hospitalData.city} onChange={(e) => setHospitalData({ ...hospitalData, city: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Contact *</label>
                <input type="tel" required className="input-field" value={hospitalData.contactNumber} onChange={(e) => setHospitalData({ ...hospitalData, contactNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email *</label>
                <input type="email" required className="input-field" value={hospitalData.email} onChange={(e) => setHospitalData({ ...hospitalData, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Emergency Contact *</label>
                <input type="tel" required className="input-field" value={hospitalData.emergencyContact} onChange={(e) => setHospitalData({ ...hospitalData, emergencyContact: e.target.value })} />
              </div>

            </div>
            <button type="submit" className="btn-primary mt-4 w-full">Register Partner Hospital</button>
          </form>
        )}

        {/* Similar rendering for Patient and Request Blood... */}
        {activeTab === 'patient' && (
          <form onSubmit={handlePatientSubmit} className="space-y-4">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Patient Registration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Patient Name *</label>
                <input type="text" required className="input-field" value={patientData.name} onChange={(e) => setPatientData({ ...patientData, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Age *</label>
                <input type="number" required className="input-field" value={patientData.age} onChange={(e) => setPatientData({ ...patientData, age: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Blood Group *</label>
                <select required className="input-field" value={patientData.bloodGroup} onChange={(e) => setPatientData({ ...patientData, bloodGroup: e.target.value })}>
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Contact Number *</label>
                <input type="tel" required className="input-field" value={patientData.contactNumber} onChange={(e) => setPatientData({ ...patientData, contactNumber: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full">Register Patient</button>
          </form>
        )}

        {activeTab === 'request-blood' && (
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Request Blood (Issuance)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Select Patient *</label>
                <select required className="input-field" value={requestData.patientId} onChange={(e) => setRequestData({ ...requestData, patientId: e.target.value })}>
                  <option value="">Select</option>
                  {patients.map(p => <option key={p._id} value={p.patientId}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Select Hospital *</label>
                <select required className="input-field" value={requestData.hospitalId} onChange={(e) => setRequestData({ ...requestData, hospitalId: e.target.value })}>
                  <option value="">Select</option>
                  {hospitals.map(h => <option key={h._id} value={h.hospitalId}>{h.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Units Required *</label>
                <input type="number" min="1" required className="input-field" value={requestData.unitsIssued} onChange={(e) => setRequestData({ ...requestData, unitsIssued: parseInt(e.target.value) })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Reason *</label>
                <textarea required className="input-field" rows="3" value={requestData.reason} onChange={(e) => setRequestData({ ...requestData, reason: e.target.value })}></textarea>
              </div>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full">Submit Request</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PublicRegistration;
