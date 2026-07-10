import React, { useState, useEffect } from 'react';
import { FaPlus, FaMinus } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import BloodProgressBar from '../components/BloodProgressBar';

const BloodStock = () => {
  const [stock, setStock] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [units, setUnits] = useState(1);
  const [action, setAction] = useState('add');

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const response = await api.get('/blood-stock');
      setStock(response.data);
    } catch (error) {
      toast.error('Failed to fetch stock data');
    }
  };

  const handleUpdateStock = async () => {
    try {
      const newUnits = action === 'add' 
        ? selectedGroup.unitsAvailable + units 
        : Math.max(0, selectedGroup.unitsAvailable - units);
      
      await api.put('/blood-stock/update', {
        bloodGroup: selectedGroup.bloodGroup,
        units: newUnits
      });
      toast.success(`Stock updated successfully`);
      setShowModal(false);
      fetchStock();
    } catch (error) {
      toast.error('Failed to update stock');
    }
  };

  const totalUnits = stock.reduce((sum, item) => sum + item.unitsAvailable, 0);
  const lowStockCount = stock.filter(item => item.unitsAvailable <= item.lowThreshold).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-300">Blood Stock Management</h2>
        <div className="flex space-x-4">
          <div className="bg-yellow-100 px-4 py-2 rounded-lg">
            <p className="text-sm text-yellow-800">Low Stock: {lowStockCount}</p>
          </div>
          <div className="bg-green-100 px-4 py-2 rounded-lg">
            <p className="text-sm text-green-800">Total Units: {totalUnits}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stock.map((item) => (
          <div key={item.bloodGroup} className="card">
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-primary-600">{item.bloodGroup}</div>
              <div className="text-2xl font-semibold mt-2">{item.unitsAvailable} units</div>
            </div>
            <BloodProgressBar bloodGroup={item.bloodGroup} units={item.unitsAvailable} />
            <div className="flex space-x-2 mt-4">
              <button
                onClick={() => {
                  setSelectedGroup(item);
                  setAction('add');
                  setUnits(1);
                  setShowModal(true);
                }}
                className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 flex items-center justify-center space-x-1"
              >
                <FaPlus /> <span>Add</span>
              </button>
              <button
                onClick={() => {
                  setSelectedGroup(item);
                  setAction('remove');
                  setUnits(1);
                  setShowModal(true);
                }}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 flex items-center justify-center space-x-1"
              >
                <FaMinus /> <span>Remove</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && selectedGroup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">
              {action === 'add' ? 'Add Blood Units' : 'Remove Blood Units'} - {selectedGroup.bloodGroup}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Current Stock: {selectedGroup.unitsAvailable} units</label>
                <input
                  type="number"
                  min="1"
                  max={action === 'remove' ? selectedGroup.unitsAvailable : 100}
                  value={units}
                  onChange={(e) => setUnits(parseInt(e.target.value) || 0)}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleUpdateStock} className="btn-primary">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodStock;