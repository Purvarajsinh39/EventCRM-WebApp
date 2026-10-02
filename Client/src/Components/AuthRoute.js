import React from "react";
import { Navigate } from "react-router-dom";

const AuthRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  let userRole = null;
  let isApproved = true; // Default true for organizers

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      userRole = payload.role;
      // If the token explicitly has isApproved, use it
      if (payload.isApproved !== undefined) {
        isApproved = payload.isApproved;
      }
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

  const currentPath = window.location.pathname;

  if (userRole === 'scanner') {
    if (!isApproved && currentPath !== '/scanner-waiting') {
      return <Navigate to="/scanner-waiting" />;
    }
    if (isApproved && currentPath === '/scanner-waiting') {
      return <Navigate to="/scanner-dashboard" />;
    }
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    if (userRole === 'scanner') {
      return <Navigate to={isApproved ? "/scanner-dashboard" : "/scanner-waiting"} />;
    }
    if (userRole === 'organization' || userRole === 'organizer') {
      return <Navigate to="/dashboard" />;
    }
    return <Navigate to="/login" />;
  }

  return children;
};
export default AuthRoute;