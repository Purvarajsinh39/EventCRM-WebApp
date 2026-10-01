import React from "react";
import { Navigate } from "react-router-dom";

const AuthRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  let userRole = null;

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      userRole = payload.role;
    } catch (e) {
      console.error('Invalid token format');
    }
  }

  if (!userRole) {
    userRole = localStorage.getItem('role');
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    if (userRole === 'scanner') {
      return <Navigate to="/scanner-dashboard" />;
    }
    if (userRole === 'organization' || userRole === 'organizer') {
      return <Navigate to="/dashboard" />;
    }
    return <Navigate to="/login" />;
  }

  return children;
};
export default AuthRoute;