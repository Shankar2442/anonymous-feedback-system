import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { StudentFeedback } from './components/StudentFeedback';
import { FacultyDashboard } from './components/FacultyDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ReactNode } from 'react';
import { UserRole } from './types';

// ─── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles: UserRole[];
}) => {
  const { currentUser, isInitializing } = useAuth();
  if (isInitializing) {
    return <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center">Loading session...</div>;
  }
  if (!currentUser) return <Navigate to="/" replace />;
  if (!allowedRoles.includes(currentUser.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

// ─── Root Redirect ────────────────────────────────────────────────────────────
const RootRedirect = () => {
  const { currentUser, isInitializing } = useAuth();
  if (isInitializing) {
    return <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center">Loading session...</div>;
  }
  if (!currentUser) return <Login />;
  if (currentUser.role === 'student') return <Navigate to="/student" replace />;
  if (currentUser.role === 'faculty') return <Navigate to="/faculty" replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
  return <Login />;
};

// ─── App ──────────────────────────────────────────────────────────────────────
export function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentFeedback />
                </ProtectedRoute>
              }
            />

            <Route
              path="/faculty"
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
