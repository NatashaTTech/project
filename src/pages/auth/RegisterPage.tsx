import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HardHat, Briefcase, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../lib/authClient';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

type UserRole = 'contractor' | 'laborer';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('laborer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Sign up the user
      const { data, error } = await auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
          },
        },
      });
      
      if (error) throw error;

      if (data.user) {
        // Create a profile record via API
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        const profileResponse = await fetch(`${API_BASE_URL}/profiles`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            user_id: data.user.id,
            name,
            role,
          })
        });
        
        if (!profileResponse.ok) {
          throw new Error('Failed to create profile');
        }
        
        // Set the user in store
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          role,
          name,
          profileComplete: false,
        });
        
        // Navigate to profile setup to complete their profile
        navigate('/profile/setup');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error instanceof Error ? error.message : 'Failed to register. Please try again.');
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
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Create your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link to="/login" className="font-medium text-primary hover:text-primary-dark transition-colors">
              sign in to your existing account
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
          
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                I am a:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div
                  className={`cursor-pointer border rounded-md p-4 flex flex-col items-center ${
                    role === 'contractor'
                      ? 'border-primary bg-primary-light'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setRole('contractor')}
                >
                  <Briefcase className={`h-8 w-8 ${role === 'contractor' ? 'text-primary' : 'text-gray-400'}`} />
                  <span className={`mt-2 font-medium ${role === 'contractor' ? 'text-primary' : 'text-gray-700'}`}>
                    Contractor
                  </span>
                </div>
                
                <div
                  className={`cursor-pointer border rounded-md p-4 flex flex-col items-center ${
                    role === 'laborer'
                      ? 'border-secondary bg-secondary-light'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setRole('laborer')}
                >
                  <HardHat className={`h-8 w-8 ${role === 'laborer' ? 'text-secondary' : 'text-gray-400'}`} />
                  <span className={`mt-2 font-medium ${role === 'laborer' ? 'text-secondary' : 'text-gray-700'}`}>
                    Day Laborer
                  </span>
                </div>
              </div>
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
              Create Account
            </button>
          </div>
          
          <div className="text-center text-sm text-gray-600">
            By signing up, you agree to our{' '}
            <a href="/terms" className="font-medium text-primary">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="font-medium text-primary">
              Privacy Policy
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;