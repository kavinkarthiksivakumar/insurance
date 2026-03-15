import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Dashboard from './pages/Dashboard';
import Claims from './pages/Claims';
import NewClaim from './pages/NewClaim';
import Reports from './pages/Reports';
import FraudAnalysis from './pages/FraudAnalysis';
import Policies from './pages/Policies';
import Documents from './pages/Documents';
import Payments from './pages/Payments';
import Notifications from './pages/Notifications';
import Support from './pages/Support';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<Layout />}>
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/claims" element={<Claims />} />
              <Route path="/policies" element={<Policies />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/support" element={<Support />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/kyc" element={<Profile />} />
              <Route path="/profile/bank" element={<Profile />} />
              <Route path="/profile/security" element={<Profile />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['CUSTOMER']} />}>
              <Route path="/new-claim" element={<NewClaim />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
              <Route path="/reports" element={<Reports />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['AGENT', 'ADMIN']} />}>
              <Route path="/fraud-analysis" element={<FraudAnalysis />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
