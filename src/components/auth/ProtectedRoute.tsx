import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import LoadingSpinner from '../shared/LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
  role?: 'contractor' | 'laborer';
  requireCompleteProfile?: boolean;
}

const ProtectedRoute = ({ children, role, requireCompleteProfile = true }: ProtectedRouteProps) => {
  const { user, isAuthenticated, loading, profileComplete, checkProfileCompletion } = useAuthStore();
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

  // Redirect to profile setup if profile is incomplete (unless we're already on profile setup)
  if (requireCompleteProfile && !profileComplete && location.pathname !== '/profile/setup') {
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