/**
 * @fileoverview App.tsx configures global React Router routes, private router guards, and query client contexts.
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { FreelancerDashboard } from './pages/FreelancerDashboard';
import { ClientDashboard } from './pages/ClientDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Invoices } from './pages/Invoices';
import { Chat } from './pages/Chat';
import { Profile } from './pages/Profile';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

// Guard for authenticated pages
const PrivateRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 font-sans font-semibold">
        Verifying AfriPay Session...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect role mismatch to their correct home dashboard
    if (user.role === 'FREELANCER') return <Navigate to="/dashboard/freelancer" replace />;
    if (user.role === 'CLIENT') return <Navigate to="/dashboard/client" replace />;
    return <Navigate to="/dashboard/admin" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Route controller that redirects already-authenticated users away from auth pages
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-400 font-sans font-semibold">
        Loading...
      </div>
    );
  }

  if (isAuthenticated && user) {
    if (user.role === 'FREELANCER') return <Navigate to="/dashboard/freelancer" replace />;
    if (user.role === 'CLIENT') return <Navigate to="/dashboard/client" replace />;
    return <Navigate to="/dashboard/admin" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public landing Page */}
            <Route path="/" element={<Landing />} />

            {/* Auth routes */}
            <Route
              path="/login"
              element={
                <AuthRoute>
                  <Login />
                </AuthRoute>
              }
            />
            <Route
              path="/register"
              element={
                <AuthRoute>
                  <Register />
                </AuthRoute>
              }
            />

            {/* Authenticated routes */}
            <Route
              path="/dashboard/freelancer"
              element={
                <PrivateRoute allowedRoles={['FREELANCER']}>
                  <FreelancerDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard/client"
              element={
                <PrivateRoute allowedRoles={['CLIENT']}>
                  <ClientDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <PrivateRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/invoices"
              element={
                <PrivateRoute>
                  <Invoices />
                </PrivateRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <PrivateRoute>
                  <Chat />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />

            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
