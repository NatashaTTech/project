import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../lib/authClient';
import { HardHat, Briefcase, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();
  
  // Get the redirect path from location state or default to their role's dashboard
  const from = location.state?.from?.pathname || '/';
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      if (data.user) {
        // Get the profile to get role and name
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        const profileResponse = await fetch(`${API_BASE_URL}/profiles/user/${data.user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        const profileResult = profileResponse.ok ? await profileResponse.json() : null;
        const profile = profileResult?.data;
        
        console.log('Profile fetch result:', profileResult);
        console.log('Profile data:', profile);
        
        const userRole = profile?.role || 'laborer';
        const userName = profile?.name || '';
        
        console.log('Setting user with role:', userRole, 'name:', userName);
        
        // Check if profile is complete
        const isProfileComplete = userRole === 'contractor'
          ? !!(profile?.name && profile?.phone && profile?.address && profile?.bio && profile?.company_name)
          : !!(profile?.name && profile?.phone && profile?.address && profile?.bio && profile?.skills?.length);
        
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          role: userRole,
          name: userName,
          profileComplete: isProfileComplete,
        });
        
        // For login, always go to dashboard regardless of profile completion
        // Users can complete their profile later if needed
        const redirectPath = userRole === 'contractor'
          ? '/contractor'
          : '/laborer';
          
        navigate(from === '/' ? redirectPath : from, { replace: true });
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error instanceof Error ? error.message : 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
        <div className="text-center">
          <div className="flex justify-center space-x-2">
            <HardHat className="h-10 w-10 text-primary" />
            <Briefcase className="h-10 w-10 text-secondary" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Sign in to WorkCircle</h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link to="/register" className="font-medium text-primary hover:text-primary-dark transition-colors">
              create a new account
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-error-light p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-error" />
                <span className="ml-2 text-sm text-error">{error}</span>
              </div>
            </div>
          )}
          
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-primary hover:text-primary-dark transition-colors">
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-70"
            >
              {loading ? (
                <LoadingSpinner size="small" className="mr-2" />
              ) : null}
              Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;