import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ContractorDashboard from './pages/contractor/ContractorDashboard';
import CreateJobCircle from './pages/contractor/CreateJobCircle';
import ManageWorkers from './pages/contractor/ManageWorkers';
import LaborerDashboard from './pages/laborer/LaborerDashboard';
import FindJobs from './pages/laborer/FindJobs';
import JobApplications from './pages/laborer/JobApplications';
import JobDetails from './pages/laborer/JobDetails';
import ProfilePage from './pages/profile/ProfilePage';
import ProfileSetup from './pages/profile/ProfileSetup';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { auth } from './lib/authClient';

function App() {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    // Check for existing session
    auth.getSession().then(({ data: { session } }) => {
      if (session) {
        // Get the profile to get role and name
        const userId = session.user.id;
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        fetch(`${API_BASE_URL}/profiles/user/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        .then(response => response.ok ? response.json() : null)
        .then(result => {
          console.log('App.jsx profile fetch result:', result);
          if (result && result.data) {
            const profile = result.data;
            console.log('App.jsx setting user with role:', profile.role, 'name:', profile.name);
            
            // Check if profile is complete for existing sessions
            const isProfileComplete = profile.role === 'contractor'
              ? !!(profile.name && profile.phone && profile.address && profile.bio && profile.company_name)
              : !!(profile.name && profile.phone && profile.address && profile.bio && profile.skills?.length);
            
            setUser({
              id: session.user.id,
              email: session.user.email || '',
              role: profile.role || 'laborer',
              name: profile.name || '',
              profileComplete: isProfileComplete,
            });
          } else {
            // If no profile exists, create a minimal user with incomplete profile
            setUser({
              id: session.user.id,
              email: session.user.email || '',
              role: 'laborer',
              name: '',
              profileComplete: undefined, // undefined means we don't force redirect
            });
          }
        })
        .catch(() => {
          // If profile fetch fails, use minimal user
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            role: 'laborer',
            name: '',
            profileComplete: undefined, // undefined means we don't force redirect
          });
        });
      }
    });

    // Listen for auth changes - simplified since we handle auth state in components
    const checkAuth = async () => {
      const { data: { user } } = await auth.getUser();
      if (!user) {
        clearUser();
      }
    };
    
    checkAuth();
  }, [setUser, clearUser]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        
        {/* Contractor Routes */}
        <Route path="contractor" element={
          <ProtectedRoute role="contractor">
            <ContractorDashboard />
          </ProtectedRoute>
        } />
        <Route path="contractor/create-job" element={
          <ProtectedRoute role="contractor">
            <CreateJobCircle />
          </ProtectedRoute>
        } />
        <Route path="contractor/edit-job/:id" element={
          <ProtectedRoute role="contractor">
            <CreateJobCircle />
          </ProtectedRoute>
        } />
        <Route path="contractor/manage/:jobId" element={
          <ProtectedRoute role="contractor">
            <ManageWorkers />
          </ProtectedRoute>
        } />
        
        {/* Laborer Routes */}
        <Route path="laborer" element={
          <ProtectedRoute role="laborer">
            <LaborerDashboard />
          </ProtectedRoute>
        } />
        <Route path="laborer/find-jobs" element={
          <ProtectedRoute role="laborer">
            <FindJobs />
          </ProtectedRoute>
        } />
        <Route path="laborer/applications" element={
          <ProtectedRoute role="laborer">
            <JobApplications />
          </ProtectedRoute>
        } />
        <Route path="laborer/jobs/:id" element={
          <ProtectedRoute role="laborer">
            <JobDetails />
          </ProtectedRoute>
        } />
        
        {/* Common Routes */}
        <Route path="profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="profile/setup" element={
          <ProtectedRoute requireCompleteProfile={false}>
            <ProfileSetup />
          </ProtectedRoute>
        } />
        
        <Route path="404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" />} />
      </Route>
    </Routes>
  );
}

export default App;