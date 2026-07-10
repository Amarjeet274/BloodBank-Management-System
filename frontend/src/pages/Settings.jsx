import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [systemSettings, setSystemSettings] = useState({
    lowStockThreshold: 10,
    criticalStockThreshold: 5,
    emailNotifications: true,
    smsAlerts: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile(prev => ({ ...prev, name: user.name, email: user.email, phone: user.phone || '' }));
    }
    fetchSettings();
  }, [user]);

  const fetchSettings = async () => {
    try {
      // You can extend backend to store system settings in DB
      // For now, we'll use local state or mock fetch
      const saved = localStorage.getItem('systemSettings');
      if (saved) setSystemSettings(JSON.parse(saved));
    } catch (error) {
      console.error('Failed to load settings');
    }
  };

  const saveSettings = () => {
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
    toast.success('Settings saved successfully');
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const updateData = {
        name: profile.name,
        phone: profile.phone,
        email: profile.email
      };
      if (profile.newPassword) {
        if (!profile.currentPassword) {
          toast.error('Please enter your current password to change password');
          setLoading(false);
          return;
        }
        updateData.password = profile.newPassword;
        updateData.currentPassword = profile.currentPassword;
      }
      // send update to backend
      const res = await api.put('/auth/profile', updateData);
      toast.success('Profile updated successfully');
      setProfile(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-300">System Settings</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">Profile Settings</h3>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input type="text" className="input-field" value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input type="email" className="input-field" value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
              <p className="text-xs text-gray-500 mt-1">You can change your email address here</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input type="tel" className="input-field" value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
            </div>
            <hr className="my-4" />
            <div>
              <label className="block text-sm font-medium mb-1">Current Password</label>
              <input type="password" className="input-field" value={profile.currentPassword}
                onChange={(e) => setProfile({ ...profile, currentPassword: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input type="password" className="input-field" value={profile.newPassword}
                onChange={(e) => setProfile({ ...profile, newPassword: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm New Password</label>
              <input type="password" className="input-field" value={profile.confirmPassword}
                onChange={(e) => setProfile({ ...profile, confirmPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* System Preferences */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">System Preferences</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Low Stock Threshold (units)</label>
              <input type="number" className="input-field" value={systemSettings.lowStockThreshold}
                onChange={(e) => setSystemSettings({ ...systemSettings, lowStockThreshold: parseInt(e.target.value) })} />
              <p className="text-xs text-gray-500 mt-1">Alert when stock falls below this level</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Critical Stock Threshold (units)</label>
              <input type="number" className="input-field" value={systemSettings.criticalStockThreshold}
                onChange={(e) => setSystemSettings({ ...systemSettings, criticalStockThreshold: parseInt(e.target.value) })} />
              <p className="text-xs text-gray-500 mt-1">Urgent alert when stock falls below this level</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium">Email Notifications</label>
                <p className="text-xs text-gray-500">Receive alerts via email</p>
              </div>
              <button
                onClick={() => setSystemSettings({ ...systemSettings, emailNotifications: !systemSettings.emailNotifications })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  systemSettings.emailNotifications ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  systemSettings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium">SMS Alerts</label>
                <p className="text-xs text-gray-500">Receive critical alerts via SMS</p>
              </div>
              <button
                onClick={() => setSystemSettings({ ...systemSettings, smsAlerts: !systemSettings.smsAlerts })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  systemSettings.smsAlerts ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  systemSettings.smsAlerts ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            <button onClick={saveSettings} className="btn-primary w-full mt-4">Save Preferences</button>
          </div>
        </div>

        {/* System Info */}
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-4">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Version</p>
              <p className="font-medium">1.0.0</p>
            </div>
            <div>
              <p className="text-gray-500">Last Backup</p>
              <p className="font-medium">Auto daily at 2:00 AM</p>
            </div>
            <div>
              <p className="text-gray-500">Database Status</p>
              <p className="font-medium text-green-600">Connected</p>
            </div>
            <div>
              <p className="text-gray-500">Storage Used</p>
              <p className="font-medium">156 MB / 5 GB</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
