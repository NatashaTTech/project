import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, CheckCircle, DollarSign, MapPin, Search, XCircle, EyeOff, Eye } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import type { Database } from '../../lib/database.types';

type JobApplication = Database['public']['Tables']['job_applications']['Row'] & {
  job_circle?: Database['public']['Tables']['job_circles']['Row'];
};

const JobApplications = () => {
  const { user } = useAuthStore();
  const { fetchLaborerApplications, confirmJob, loading } = useJobStore();
  
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (user) {
      const loadApplications = async () => {
        try {
          const data = await fetchLaborerApplications(user.id);
          setApplications(data as JobApplication[]);
        } catch (error) {
          setError('Failed to load your applications. Please try again.');
          console.error(error);
        }
      };
      
      loadApplications();
    }
  }, [user, fetchLaborerApplications]);
  
  const handleConfirm = async (applicationId: string) => {
    await confirmJob(applicationId);
    
    // Update local state
    setApplications(prevApps => 
      prevApps.map(app => 
        app.id === applicationId
          ? { ...app, status: 'confirmed' }
          : app
      )
    );
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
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
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Job Applications</h1>
          <p className="mt-1 text-gray-600">
            Manage your job applications and confirmations
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <Link
            to="/laborer/find-jobs"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <Search className="mr-2 h-4 w-4" />
            Find More Jobs
          </Link>
          
          <Link
            to="/laborer"
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
      
      {/* Applications List */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Applications ({applications.length})
          </h2>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : error ? (
          <div className="px-6 py-4 text-center">
            <p className="text-error">{error}</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <XCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No applications yet</h3>
            <p className="mt-1 text-gray-500">Start applying to job circles to see them here.</p>
            <div className="mt-6">
              <Link
                to="/laborer/find-jobs"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                <Search className="mr-2 h-4 w-4" />
                Find Jobs
              </Link>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {applications.map((application) => (
              <li key={application.id} className="p-6 hover:bg-gray-50">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                  <div className="mb-4 md:mb-0 md:flex-grow md:mr-6">
                    <div className="flex items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {application.job_circle?.title || 'Job Title'}
                        </h3>
                        
                        <div className="mt-2 flex items-center space-x-4">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClasses(application.status)}`}>
                            {application.status.toUpperCase()}
                          </span>
                          
                          <span className="text-sm text-gray-500">
                            Applied on {formatDate(application.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                      <div className="flex items-center text-sm text-gray-700">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>{application.job_circle?.address || 'Location'}</span>
                        {application.job_circle?.partial_address && (
                          <div className="ml-2 flex items-center text-xs text-gray-500">
                            {application.status === 'selected' || application.status === 'confirmed' ? (
                              <>
                                <Eye className="h-3 w-3 mr-1" />
                                <span>Full address visible</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3 mr-1" />
                                <span>Full address available upon acceptance</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-700">
                        <CalendarCheck className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>
                          Start: {application.job_circle?.start_date 
                            ? formatDate(application.job_circle.start_date)
                            : 'N/A'
                          }
                        </span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-700">
                        <DollarSign className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>${application.job_circle?.hourly_rate || 0}/hour</span>
                      </div>
                    </div>
                    
                    {application.job_circle?.description && (
                      <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                        {application.job_circle.description}
                      </p>
                    )}
                    
                    {application.note && (
                      <div className="mt-3 bg-gray-50 p-3 rounded-md border border-gray-200">
                        <p className="text-xs text-gray-500">Your note:</p>
                        <p className="text-sm text-gray-700 italic">"{application.note}"</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0 flex flex-col items-center md:items-end space-y-3">
                    {application.status === 'selected' && (
                      <button
                        onClick={() => handleConfirm(application.id)}
                        disabled={loading}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-70"
                      >
                        <CheckCircle className="mr-1 h-4 w-4" />
                        Confirm Job
                      </button>
                    )}
                    
                    {application.status === 'confirmed' && (
                      <div className="flex items-center text-success font-medium">
                        <CheckCircle className="mr-1 h-5 w-5" />
                        Confirmed
                      </div>
                    )}
                    
                    {application.status === 'completed' && (
                      <div className="flex items-center text-secondary font-medium">
                        <CheckCircle className="mr-1 h-5 w-5" />
                        Completed
                      </div>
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

export default JobApplications;