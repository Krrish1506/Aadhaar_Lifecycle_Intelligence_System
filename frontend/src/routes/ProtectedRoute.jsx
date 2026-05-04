import { Navigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const { isDarkMode } = useTheme();
  const userRole = localStorage.getItem('role');

  // No role found, redirect to login with animation
  if (!userRole) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role not allowed for this route
  if (!allowedRoles.includes(userRole)) {
    // Add visual feedback before redirect
    const event = new CustomEvent('unauthorizedAccess', {
      detail: { attemptedRoute: location.pathname, userRole }
    });
    window.dispatchEvent(event);

    // Redirect to appropriate dashboard based on role
    switch (userRole) {
      case 'Citizen':
        return <Navigate to="/citizen" replace />;
      case 'Operator':
        return <Navigate to="/operator" replace />;
      case 'Admin':
        return <Navigate to="/admin" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // Authorized - render children with theme context
  return (
    <div className={`transition-all duration-500 ${isDarkMode ? 'dark' : ''}`}>
      {children}
    </div>
  );
};

export default ProtectedRoute;