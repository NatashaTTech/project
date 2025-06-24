import { create } from 'zustand';
// Jobs will be handled via direct API calls
import type { Database } from '../lib/database.types';

type JobCircle = Database['public']['Tables']['job_circles']['Row'];
type JobApplication = Database['public']['Tables']['job_applications']['Row'];

interface JobState {
  jobCircles: JobCircle[];
  myJobCircles: JobCircle[];
  loading: boolean;
  error: string | null;
  
  // Contractor actions
  createJobCircle: (jobData: Omit<JobCircle, 'id' | 'created_at' | 'status'>) => Promise<JobCircle | null>;
  fetchContractorJobs: (contractorId: string) => Promise<void>;
  updateJobCircle: (id: string, updates: Partial<JobCircle>) => Promise<void>;
  selectWorker: (jobId: string, laborerId: string) => Promise<void>;
  
  // Laborer actions
  fetchAvailableJobs: () => Promise<void>;
  applyToJob: (jobId: string, laborerId: string, note?: string) => Promise<void>;
  fetchLaborerApplications: (laborerId: string) => Promise<JobApplication[]>;
  confirmJob: (applicationId: string) => Promise<void>;
}

export const useJobStore = create<JobState>((set, get) => ({
  jobCircles: [],
  myJobCircles: [],
  loading: false,
  error: null,
  
  createJobCircle: async (jobData) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('job_circles')
        .insert([{ ...jobData, status: 'open' }])
        .select()
        .single();
        
      if (error) throw error;
      
      set((state) => ({
        myJobCircles: [...state.myJobCircles, data],
        loading: false,
      }));
      
      return data;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
      return null;
    }
  },
  
  fetchContractorJobs: async (contractorId) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('job_circles')
        .select()
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      set({ myJobCircles: data, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
  
  updateJobCircle: async (id, updates) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase
        .from('job_circles')
        .update(updates)
        .eq('id', id);
        
      if (error) throw error;
      
      set((state) => ({
        myJobCircles: state.myJobCircles.map(job => 
          job.id === id ? { ...job, ...updates } : job
        ),
        loading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
  
  selectWorker: async (jobId, laborerId) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase
        .from('job_applications')
        .update({ status: 'selected' })
        .eq('job_circle_id', jobId)
        .eq('laborer_id', laborerId);
        
      if (error) throw error;
      
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
  
  fetchAvailableJobs: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('job_circles')
        .select()
        .eq('status', 'open')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      set({ jobCircles: data, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
  
  applyToJob: async (jobId, laborerId, note) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase
        .from('job_applications')
        .insert([{ 
          job_circle_id: jobId, 
          laborer_id: laborerId,
          status: 'pending',
          note: note || null
        }]);
        
      if (error) throw error;
      
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
  
  fetchLaborerApplications: async (laborerId) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('job_applications')
        .select(`
          *,
          job_circle:job_circles(*)
        `)
        .eq('laborer_id', laborerId);
        
      if (error) throw error;
      
      set({ loading: false });
      return data;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
      return [];
    }
  },
  
  confirmJob: async (applicationId) => {
    set({ loading: true, error: null });
    try {
      const { error } = await supabase
        .from('job_applications')
        .update({ status: 'confirmed' })
        .eq('id', applicationId);
        
      if (error) throw error;
      
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
}));