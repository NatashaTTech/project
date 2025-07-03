import { create } from 'zustand';
import { auth } from '../lib/authClient';

export interface User {
  id: string;
  email: string;
  role: 'contractor' | 'laborer';
  name: string;
  profileComplete?: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  profileComplete: boolean;
  setUser: (user: User) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  checkProfileCompletion: (userId: string) => Promise<boolean>;
  setProfileComplete: (complete: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  profileComplete: false,
  setUser: (user) => set({ user, isAuthenticated: true, loading: false, profileComplete: user.profileComplete || false }),
  clearUser: () => set({ user: null, isAuthenticated: false, loading: false, profileComplete: false }),
  setLoading: (loading) => set({ loading }),
  setProfileComplete: (complete) => set({ profileComplete: complete }),
  
  checkProfileCompletion: async (userId: string) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/profiles/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        set({ profileComplete: false });
        return false;
      }
      
      const result = await response.json();
      const profile = result.data;
      
      if (!profile) {
        set({ profileComplete: false });
        return false;
      }
      
      // Define what constitutes a complete profile based on role
      let isComplete = false;
      
      if (profile.role === 'contractor') {
        isComplete = !!(
          profile.name && 
          profile.phone && 
          profile.address && 
          profile.bio &&
          profile.company_name
        );
      } else if (profile.role === 'laborer') {
        isComplete = !!(
          profile.name && 
          profile.phone && 
          profile.address && 
          profile.bio &&
          profile.skills && 
          profile.skills.length > 0
        );
      }
      set({ profileComplete: isComplete });
      return isComplete;
    } catch (error) {
      console.error('Error checking profile completion:', error);
      set({ profileComplete: false });
      return false;
    }
  },
}));