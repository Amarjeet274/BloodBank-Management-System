import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

const DonorManagement = () => {
  const [donors, setDonors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDonor, setEditingDonor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: '',
    dateOfBirth: '',
    gender: 'Male',
    address: { street: '', city: '', state: '', zipCode: '' }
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
      // Build a clean payload — strip empty address subfields and read-only Mongoose fields
      const { _id, donorId, createdAt, updatedAt, __v, totalDonations, lastDonationDate, isEligible, ...fields } = formData;

      // Only include non-empty address fields
      const address = {};
      if (fields.address?.street)  address.street  = fields.address.street;
      if (fields.address?.city)    address.city    = fields.address.city;
      if (fields.address?.state)   address.state   = fields.address.state;
      if (fields.address?.zipCode) address.zipCode = fields.address.zipCode;

      const payload = {
        ...fields,
        ...(Object.keys(address).length > 0 ? { address } : {}),
      };

      if (editingDonor) {
        await api.put(`/donors/${editingDonor._id}`, payload);
        toast.success('Donor updated successfully');
      } else {
        await api.post('/donors', payload);
        toast.success('Donor registered successfully');
      }
      setShowModal(false);
      resetForm();
      fetchDonors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this donor?')) {
      try {
        await api.delete(`/donors/${id}`);
        toast.success('Donor deleted successfully');
        fetchDonors();
      } catch (error) {
        toast.error('Failed to delete donor');
      }
    }
  };

  const resetForm = () => {
    setEditingDonor(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      bloodGroup: '',
      dateOfBirth: '',
      gender: 'Male',
      address: { street: '', city: '', state: '', zipCode: '' }
    });
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-300">Donor Management</h2>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus /> <span>Register Donor</span>
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 *:dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Donor ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Phone</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Blood Group</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {donors.map((donor) => (
                <tr key={donor._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{donor.donorId}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{donor.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{donor.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{donor.phone}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                      {donor.bloodGroup}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm space-x-2">
                    <button
                      onClick={() => {
                        setEditingDonor(donor);
                        setFormData(donor);
                        setShowModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(donor._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">{editingDonor ? 'Edit Donor' : 'Register New Donor'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input type="text" className="input-field" value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <input type="email" className="input-field" value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone *</label>
                  <input type="tel" className="input-field" value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Blood Group *</label>
                  <select className="input-field" value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })} required>
                    <option value="">Select Blood Group</option>
                    {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Birth</label>
                  <input type="date" className="input-field" value={formData.dateOfBirth?.split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Gender</label>
                  <select className="input-field" value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingDonor ? 'Update' : 'Register'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonorManagement;