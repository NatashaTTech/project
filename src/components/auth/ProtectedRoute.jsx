import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import LoadingSpinner from '../shared/LoadingSpinner';

const ProtectedRoute = ({ children, role, requireCompleteProfile = true }) => {
  const { user, isAuthenticated, loading, checkProfileCompletion } = useAuthStore();
  const location = useLocation();
  const [showProfileWarning, setShowProfileWarning] = useState(false);

  // Check profile completion when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user && requireCompleteProfile) {
      checkProfileCompletion(user.id);
    }
  }, [isAuthenticated, user, requireCompleteProfile, checkProfileCompletion]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user?.role !== role) {
    return <Navigate to={`/${user?.role}`} replace />;
  }

  // Only redirect to profile setup for new registrations that explicitly have profileComplete: false
  // Don't redirect existing users who are logging in with incomplete profiles
  if (requireCompleteProfile && user?.profileComplete === false && location.pathname !== '/profile/setup') {
    // Show a brief flash message before redirecting
    if (!showProfileWarning) {
      setShowProfileWarning(true);
      setTimeout(() => setShowProfileWarning(false), 100);
    }
    return <Navigate to="/profile/setup" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;