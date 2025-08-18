import { create } from 'zustand';
import { apiClient } from '../lib/apiClient';

export const useJobStore = create((set, get) => ({
  jobCircles: [],
  myJobCircles: [],
  userApplications: [], // Track user's applications to prevent duplicates
  loading: false,
  error: null,
  
  createJobCircle: async (jobData) => {
    set({ loading: true, error: null });
    const result = await apiClient.post('/job-circles', { ...jobData, status: 'open' });
    
    if (result.error) {
      set({ error: result.error, loading: false });
      return null;
    }
    
    set((state) => ({
      myJobCircles: [...state.myJobCircles, result.data],
      loading: false,
    }));
    
    return result.data;
  },
  
  fetchContractorJobs: async (contractorId) => {
    set({ loading: true, error: null });
    const result = await apiClient.get(`/job-circles?contractor_id=${contractorId}`);
    
    set({ 
      myJobCircles: result.data || [], 
      error: result.error, 
      loading: false 
    });
  },
  
  updateJobCircle: async (id, updates) => {
    set({ loading: true, error: null });
    const result = await apiClient.put(`/job-circles/${id}`, updates);
    
    if (result.error) {
      set({ error: result.error, loading: false });
      return false;
    }
    
    set((state) => ({
      myJobCircles: state.myJobCircles.map(job => 
        job.id === id ? { ...job, ...result.data } : job
      ),
      loading: false,
    }));
    
    return result.data;
  },
  
  selectWorker: async (jobId, laborerId) => {
    set({ loading: true, error: null });
    
    // Find the application
    const findResult = await apiClient.get(`/job-applications?job_circle_id=${jobId}&laborer_id=${laborerId}`);
    
    if (findResult.error || !findResult.data || findResult.data.length === 0) {
      set({ error: findResult.error || 'Application not found', loading: false });
      return;
    }
    
    // Update the application status
    const application = findResult.data[0];
    const updateResult = await apiClient.put(`/job-applications/${application.id}`, { status: 'selected' });
    
    set({ 
      error: updateResult.error, 
      loading: false 
    });
  },
  
  fetchAvailableJobs: async () => {
    set({ loading: true, error: null });
    const result = await apiClient.get('/job-circles?status=open');
    
    set({ 
      jobCircles: result.data || [], 
      error: result.error, 
      loading: false 
    });
  },
  
  applyToJob: async (jobId, laborerId, note) => {
    // Check if user has already applied to this job
    const state = get();
    const existingApplication = state.userApplications.find(
      app => app.job_circle_id === jobId && app.laborer_id === laborerId
    );
    
    if (existingApplication) {
      set({ error: 'You have already applied to this job', loading: false });
      throw new Error('You have already applied to this job');
    }
    
    set({ loading: true, error: null });
    const result = await apiClient.post('/job-applications', {
      job_circle_id: jobId,
      laborer_id: laborerId,
      status: 'pending',
      note: note || null
    });
    
    if (result.error) {
      set({ error: result.error, loading: false });
      throw new Error(result.error);
    }
    
    // Add the new application to userApplications
    set((state) => ({
      userApplications: [...state.userApplications, result.data],
      loading: false
    }));
    
    return result.data;
  },
  
  fetchLaborerApplications: async (laborerId) => {
    set({ loading: true, error: null });
    const result = await apiClient.get(`/job-applications?laborer_id=${laborerId}&include_job_circle=true`);
    
    // Update userApplications to track what jobs user has applied to
    set({ 
      userApplications: result.data || [],
      error: result.error, 
      loading: false 
    });
    return result.data || [];
  },
  
  confirmJob: async (applicationId) => {
    set({ loading: true, error: null });
    const result = await apiClient.put(`/job-applications/${applicationId}`, { status: 'confirmed' });
    
    set({ error: result.error, loading: false });
  },

  cancelApplication: async (applicationId) => {
    set({ loading: true, error: null });
    const result = await apiClient.delete(`/job-applications/${applicationId}`);
    
    if (!result.error) {
      // Remove the cancelled application from userApplications
      set((state) => ({
        userApplications: state.userApplications.filter(app => app.id !== applicationId),
        loading: false
      }));
    } else {
      set({ error: result.error, loading: false });
    }
    
    return !result.error;
  },

  // Helper method to check if user has applied to a specific job
  hasAppliedToJob: (jobId, laborerId) => {
    const state = get();
    return state.userApplications.some(
      app => app.job_circle_id === jobId && app.laborer_id === laborerId
    );
  },
}));