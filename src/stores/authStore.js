import { create } from 'zustand';
import { auth } from '../lib/authClient';
import { apiClient } from '../lib/apiClient';

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  profileComplete: false,
  setUser: (user) => set({ user, isAuthenticated: true, loading: false, profileComplete: user.profileComplete }),
  clearUser: () => set({ user: null, isAuthenticated: false, loading: false, profileComplete: false }),
  setLoading: (loading) => set({ loading }),
  setProfileComplete: (complete) => set({ profileComplete: complete }),
  
  checkProfileCompletion: async (userId) => {
    const result = await apiClient.get(`/profiles/user/${userId}`);
    
    if (result.error || !result.data) {
      set({ profileComplete: false });
      return false;
    }
    
    const profile = result.data;
    const isComplete = profile.role === 'contractor'
      ? !!(profile.name && profile.phone && profile.address && profile.bio && profile.company_name)
      : !!(profile.name && profile.phone && profile.address && profile.bio && profile.skills?.length);
    
    set({ profileComplete: isComplete });
    return isComplete;
  },
}));