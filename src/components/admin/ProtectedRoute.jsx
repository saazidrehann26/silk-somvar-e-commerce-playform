import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const ADMIN_AUTH_KEY = 'silk_admin_auth';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const isAuthenticated = sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';

  if (!isAuthenticated) {
    // Redirect to AdminLogin screen, keeping track of intended path
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
