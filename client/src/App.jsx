import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import AttendanceMark from './pages/AttendanceMark';
import AttendanceReport from './pages/AttendanceReport';
import DepartmentList from './pages/DepartmentList';
import ActivityLogs from './pages/ActivityLogs';

// React Toastify imports
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public login route */}
          <Route path="/login" element={<Login />} />

          {/* Secure authenticated dashboard layout wrapper */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Redirect root to dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            {/* Dashboard summary page */}
            <Route path="dashboard" element={<Dashboard />} />

            {/* Employee Directory routes */}
            <Route path="employees" element={<EmployeeList />} />
            <Route
              path="employees/new"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <EmployeeForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="employees/edit/:id"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Editor']}>
                  <EmployeeForm />
                </ProtectedRoute>
              }
            />

            {/* Attendance routes */}
            <Route path="attendance" element={<AttendanceMark />} />
            <Route path="attendance/report" element={<AttendanceReport />} />

            {/* Departments directory */}
            <Route path="departments" element={<DepartmentList />} />

            {/* System activity logs (Admin Only) */}
            <Route
              path="activities"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ActivityLogs />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Fallback wildcard path */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        {/* Global Alert Notification Wrapper */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
