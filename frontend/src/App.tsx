import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import DepartmentManagement from './pages/DepartmentManagement';
import AuditLogs from './pages/AuditLogs';

// Doctor Pages
import DoctorDashboard from './pages/DoctorDashboard';
import MyPatients from './pages/MyPatients';
import PatientProfileDetail from './pages/PatientProfileDetail';

// Receptionist Pages
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import PatientRegistrar from './pages/PatientRegistrar';
import AppointmentScheduler from './pages/AppointmentScheduler';

// Patient Pages
import PatientDashboard from './pages/PatientDashboard';
import MedicalHistory from './pages/MedicalHistory';
import Prescriptions from './pages/Prescriptions';
import Landing from './pages/Landing';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

// Guard components
const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const RequireRole: React.FC<{ allowedRoles: string[]; children: React.ReactNode }> = ({
  allowedRoles,
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    // Redirect user to their own dashboard
    const defaultRoute = user ? `/dashboard/${user.role.toLowerCase()}` : '/login';
    return <Navigate to={defaultRoute} replace />;
  }

  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={`/dashboard/${user.role.toLowerCase()}`} replace />;
  }

  return <Navigate to="/login" replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Auth Routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              {/* Protected Dashboard Routes */}
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <DashboardLayout />
                  </RequireAuth>
                }
              >
                {/* Admin Routes */}
                <Route
                  path="admin"
                  element={
                    <RequireRole allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="admin/users"
                  element={
                    <RequireRole allowedRoles={['ADMIN']}>
                      <UserManagement />
                    </RequireRole>
                  }
                />
                <Route
                  path="admin/departments"
                  element={
                    <RequireRole allowedRoles={['ADMIN']}>
                      <DepartmentManagement />
                    </RequireRole>
                  }
                />
                <Route
                  path="admin/audit-logs"
                  element={
                    <RequireRole allowedRoles={['ADMIN']}>
                      <AuditLogs />
                    </RequireRole>
                  }
                />

                {/* Doctor Routes */}
                <Route
                  path="doctor"
                  element={
                    <RequireRole allowedRoles={['DOCTOR']}>
                      <DoctorDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="doctor/patients"
                  element={
                    <RequireRole allowedRoles={['DOCTOR']}>
                      <MyPatients />
                    </RequireRole>
                  }
                />
                <Route
                  path="doctor/patients/:id"
                  element={
                    <RequireRole allowedRoles={['DOCTOR']}>
                      <PatientProfileDetail />
                    </RequireRole>
                  }
                />
                <Route
                  path="doctor/appointments"
                  element={
                    <RequireRole allowedRoles={['DOCTOR']}>
                      <AppointmentScheduler />
                    </RequireRole>
                  }
                />

                {/* Receptionist Routes */}
                <Route
                  path="receptionist"
                  element={
                    <RequireRole allowedRoles={['RECEPTIONIST']}>
                      <ReceptionistDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="receptionist/register-patient"
                  element={
                    <RequireRole allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                      <PatientRegistrar />
                    </RequireRole>
                  }
                />
                <Route
                  path="receptionist/appointments"
                  element={
                    <RequireRole allowedRoles={['RECEPTIONIST', 'ADMIN']}>
                      <AppointmentScheduler />
                    </RequireRole>
                  }
                />

                {/* Patient Routes */}
                <Route
                  path="patient"
                  element={
                    <RequireRole allowedRoles={['PATIENT']}>
                      <PatientDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="patient/records"
                  element={
                    <RequireRole allowedRoles={['PATIENT']}>
                      <MedicalHistory />
                    </RequireRole>
                  }
                />
                <Route
                  path="patient/prescriptions"
                  element={
                    <RequireRole allowedRoles={['PATIENT']}>
                      <Prescriptions />
                    </RequireRole>
                  }
                />
                <Route
                  path="patient/appointments"
                  element={
                    <RequireRole allowedRoles={['PATIENT']}>
                      <AppointmentScheduler />
                    </RequireRole>
                  }
                />
              </Route>

              {/* Root / Default Redirects */}
              <Route path="/" element={<Landing />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
};
export default App;
