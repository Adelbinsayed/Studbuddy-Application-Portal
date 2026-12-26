import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';

/**
 * Protected Route Guard Component
 * Restricts access to logged in users with specific roles.
 */
export default function ProtectedRoute({ allowedRoles = [] }) {
  const user = tokenStorage.getUser();
  const token = tokenStorage.getAccessToken();

  if (!user || !token) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  return <Outlet />;
}
