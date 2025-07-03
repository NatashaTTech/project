import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UserCheck, UserX, Users, HardHat, MapPin, DollarSign, ClipboardCheck } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
// Will use direct API calls for data fetching
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import type { Database } from '../../lib/database.types';

type JobCircle = Database['public']['Tables']['job_circles']['Row'];
type JobApplication = Database['public']['Tables']['job_applications']['Row'] & {
  laborer?: {
    id: string;
    name: string;
    skills: string[] | null;
    rating: number | null;
  };
};

const ManageWorkers = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { updateJobCircle, selectWorker, loading } = useJobStore();
  
  const [jobCircle, setJobCircle] = useState<JobCircle | null>(null);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [selectedWorkers, setSelectedWorkers] = useState<string[]>([]);
  const [loadingJob, setLoadingJob] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (!jobId || !user) return;
    
    const fetchJobDetails = async () => {
      setLoadingJob(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        // Fetch job circle
        const jobResponse = await fetch(`${API_BASE_URL}/job-circles/${jobId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!jobResponse.ok) {
          throw new Error('Failed to fetch job details');
        }
        
        const jobResult = await jobResponse.json();
        const jobData = jobResult.data;
        
        if (!jobData || jobData.contractor_id !== user.id) {
          throw new Error('Job not found or you do not have permission to view it');
        }
        
        setJobCircle(jobData);
        
        // Fetch applications for this job with laborer profiles
        const appResponse = await fetch(`${API_BASE_URL}/job-applications?job_circle_id=${jobId}&include_laborer=true`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!appResponse.ok) {
          throw new Error('Failed to fetch applications');
        }
        
        const appResult = await appResponse.json();
        const appData = appResult.data || [];
        
        setApplications(appData as JobApplication[]);
        
        // Get currently selected workers
        const selected = appData
          .filter((app: JobApplication) => app.status === 'selected' || app.status === 'confirmed')
          .map((app: JobApplication) => app.laborer_id);
          
        setSelectedWorkers(selected);
      } catch (error) {
        console.error('Error fetching job details:', error);
        setError(error instanceof Error ? error.message : 'An error occurred while fetching data');
      } finally {
        setLoadingJob(false);
      }
    };
    
    fetchJobDetails();
  }, [jobId, user]);
  
  const handleSelectWorker = async (laborerId: string) => {
    if (!jobCircle || !jobId) return;
    
    try {
      await selectWorker(jobId, laborerId);
      
      // Update local state
      setApplications(prevApps => 
        prevApps.map(app => 
          app.laborer_id === laborerId
            ? { ...app, status: 'selected' }
            : app
        )
      );
      
      setSelectedWorkers(prev => [...prev, laborerId]);
      
      // If we've selected enough workers, update the job status to filled
      if (selectedWorkers.length + 1 >= jobCircle.workers_needed) {
        await updateJobCircle(jobId, { status: 'filled' });
        setJobCircle(prev => prev ? { ...prev, status: 'filled' } : null);
      }
    } catch (error) {
      console.error('Error selecting worker:', error);
    }
  };
  
  const formatDate = (dateInput: string | Date) => {
    const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  const getStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'selected':
        return 'bg-green-100 text-green-800';
      case 'confirmed':
        return 'bg-purple-100 text-purple-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  if (loadingJob) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-16rem)]">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  if (error || !jobCircle) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
        <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">{error || 'Job not found'}</p>
          <Link
            to="/contractor"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <button
          onClick={() => navigate('/contractor')}
          className="inline-flex items-center text-gray-700 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back to Dashboard</span>
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 mb-8">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h1 className="text-xl font-semibold text-gray-900">Manage Workers</h1>
          <p className="mt-1 text-sm text-gray-600">
            Select workers from the pool to complete your crew for this job.
          </p>
        </div>
        
        <div className="px-6 py-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">{jobCircle.title}</h2>
              <p className="text-gray-700 mb-4">{jobCircle.description}</p>
              
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                  <span>{jobCircle.address}</span>
                </div>
                
                <div className="flex items-center text-gray-700">
                  <ClipboardCheck className="h-5 w-5 text-gray-400 mr-2" />
                  <span>Start Date: {formatDate(jobCircle.start_date)}</span>
                </div>
                
                <div className="flex items-center text-gray-700">
                  <DollarSign className="h-5 w-5 text-gray-400 mr-2" />
                  <span>Pay Rate: ${jobCircle.hourly_rate}/hour</span>
                </div>
                
                <div className="flex items-center text-gray-700">
                  <HardHat className="h-5 w-5 text-gray-400 mr-2" />
                  <span>Workers Needed: {jobCircle.workers_needed}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Job Status</h3>
              
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700">Workers Selected:</span>
                  <span className="font-semibold text-gray-900">
                    {selectedWorkers.length} / {jobCircle.workers_needed}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-primary h-2.5 rounded-full" 
                    style={{ 
                      width: `${Math.min(100, (selectedWorkers.length / jobCircle.workers_needed) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
              
              {jobCircle.status === 'filled' ? (
                <div className="bg-success-light p-4 rounded-md">
                  <div className="flex items-center">
                    <UserCheck className="h-5 w-5 text-success mr-2" />
                    <p className="text-success font-medium">
                      All positions filled! Your job circle is complete.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-700">
                  {jobCircle.workers_needed - selectedWorkers.length} more worker(s) needed to complete your crew.
                </p>
              )}
              
              {jobCircle.status === 'open' && applications.length === 0 && (
                <div className="mt-4 bg-primary-light p-4 rounded-md">
                  <p className="text-primary font-medium">
                    No workers have applied yet. Check back soon!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Worker Applications */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Worker Applications ({applications.length})
            </h2>
          </div>
        </div>
        
        {applications.length === 0 ? (
          <div className="p-6 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No applications yet</h3>
            <p className="mt-1 text-gray-500">
              Workers will appear here when they apply to your job circle.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {applications.map((application) => (
              <li key={application.id} className="p-6 hover:bg-gray-50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="mb-4 sm:mb-0">
                    <div className="flex items-center">
                      <HardHat className="h-8 w-8 text-secondary" />
                      <div className="ml-3">
                        <p className="text-lg font-medium text-gray-900">
                          {application.laborer?.name || 'Worker'}
                        </p>
                        <div className="flex items-center">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClasses(application.status)}`}>
                            {application.status.toUpperCase()}
                          </span>
                          {application.laborer?.skills && application.laborer.skills.length > 0 && (
                            <span className="ml-2 text-sm text-gray-500">
                              Skills: {application.laborer.skills.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {application.note && (
                      <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-3 rounded-md border border-gray-200">
                        <p className="italic">"{application.note}"</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    {application.status === 'pending' ? (
                      <button
                        onClick={() => handleSelectWorker(application.laborer_id)}
                        disabled={loading || jobCircle.status === 'filled'}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <UserCheck className="mr-1 h-4 w-4" />
                        Select Worker
                      </button>
                    ) : application.status === 'selected' ? (
                      <span className="text-success font-medium flex items-center">
                        <UserCheck className="mr-1 h-4 w-4" />
                        Selected
                      </span>
                    ) : application.status === 'confirmed' ? (
                      <span className="text-success font-medium flex items-center">
                        <UserCheck className="mr-1 h-4 w-4" />
                        Confirmed
                      </span>
                    ) : (
                      <span className="text-error font-medium flex items-center">
                        <UserX className="mr-1 h-4 w-4" />
                        Rejected
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ManageWorkers;