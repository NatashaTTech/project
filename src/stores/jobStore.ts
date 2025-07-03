import { create } from 'zustand';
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-circles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...jobData, status: 'open' })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create job circle');
      }
      
      const result = await response.json();
      const data = result.data;
      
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-circles?contractor_id=${contractorId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch contractor jobs');
      }
      
      const result = await response.json();
      set({ myJobCircles: result.data || [], loading: false });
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-circles/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update job circle');
      }
      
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      // First, find the application to get its ID
      const findResponse = await fetch(`${API_BASE_URL}/job-applications?job_circle_id=${jobId}&laborer_id=${laborerId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!findResponse.ok) {
        throw new Error('Failed to find application');
      }
      
      const findResult = await findResponse.json();
      const applications = findResult.data || [];
      
      if (applications.length === 0) {
        throw new Error('Application not found');
      }
      
      const application = applications[0];
      
      // Now update the application status
      const updateResponse = await fetch(`${API_BASE_URL}/job-applications/${application.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'selected'
        })
      });
      
      if (!updateResponse.ok) {
        throw new Error('Failed to select worker');
      }
      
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-circles?status=open`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch jobs');
      }
      
      const result = await response.json();
      set({ jobCircles: result.data || [], loading: false });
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-applications`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          job_circle_id: jobId,
          laborer_id: laborerId,
          status: 'pending',
          note: note || null
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to apply to job');
      }
      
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-applications?laborer_id=${laborerId}&include_job_circle=true`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }
      
      const result = await response.json();
      set({ loading: false });
      return result.data || [];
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
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/job-applications/${applicationId}/confirm`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to confirm job');
      }
      
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },
}));