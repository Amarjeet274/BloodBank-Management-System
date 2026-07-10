import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import DonorManagement from './pages/DonorManagement';
import BloodStock from './pages/BloodStock';
import PatientManagement from './pages/PatientManagement';
import HospitalManagement from './pages/HospitalManagement';
import ReportsAnalytics from './pages/ReportsAnalytics';
import StaffManagement from './pages/StaffManagement';
import Settings from './pages/Settings';
import AddDonation from './pages/AddDonation';
import IssueBlood from './pages/IssueBlood';
import PublicRegistration from './pages/PublicRegistration';


// Layout component (must be defined before use)
function Layout() {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Main Application Layout wrapper */}
            <Route path="/" element={<Layout />}>
              {/* Public/Dashboard route is the index */}
              <Route index element={<Dashboard />} />
              <Route path="public-registration" element={<PublicRegistration />} />

              <Route path="*" element={<Navigate to="/" replace />} />

              {/* Protected Internal Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="donors" element={<DonorManagement />} />
                <Route path="blood-stock" element={<BloodStock />} />
                <Route path="patients" element={<PatientManagement />} />
                <Route path="hospitals" element={<HospitalManagement />} />
                <Route path="reports" element={<ReportsAnalytics />} />
                <Route path="staff" element={<StaffManagement />} />
                <Route path="settings" element={<Settings />} />
                <Route path="add-donation" element={<AddDonation />} />
                <Route path="issue-blood" element={<IssueBlood />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </Router>
    </ThemeProvider >
  );
}

export default App;