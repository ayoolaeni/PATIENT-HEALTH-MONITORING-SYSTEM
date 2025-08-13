import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './components/Layout/DashboardLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { TestRanges } from './pages/admin/TestRanges';
import { ViewUsers } from './pages/admin/ViewUsers';
import { BloodPressureReport } from './pages/admin/BloodPressureReport';
import { BloodSugarReport } from './pages/admin/BloodSugarReport';
import { TemperatureReport } from './pages/admin/TemperatureReport';
import { AdminProfile } from './pages/admin/AdminProfile';
import { AdminPassword } from './pages/admin/AdminPassword';
import { InputReports } from './pages/admin/InputReports';
import { UserDashboard } from './pages/user/UserDashboard';
import { FamilyManagement } from './pages/user/FamilyManagement';
import { BloodPressureHistory } from './pages/user/BloodPressureHistory';
import { BloodSugarHistory } from './pages/user/BloodSugarHistory';
import { TemperatureHistory } from './pages/user/TemperatureHistory';
import { UserProfile } from './pages/user/UserProfile';
import { UserPassword } from './pages/user/UserPassword';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/user/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/test-ranges"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <TestRanges />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <ViewUsers />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/input-reports"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <InputReports />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports/blood-pressure"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <BloodPressureReport />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports/blood-sugar"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <BloodSugarReport />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports/temperature"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <TemperatureReport />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <AdminProfile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/password"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardLayout>
                  <AdminPassword />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* User Routes */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UserDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/family"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <FamilyManagement />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/blood-pressure"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <BloodPressureHistory />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/blood-sugar"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <BloodSugarHistory />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/temperature"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <TemperatureHistory />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UserProfile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/password"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UserPassword />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;