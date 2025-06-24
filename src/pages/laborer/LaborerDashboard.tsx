import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle, Clock, MapPin, Search, XCircle } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import type { Database } from '../../lib/database.types';

type JobApplication = Database['public']['Tables']['job_applications']['Row'] & {
  job_circle?: Database['public']['Tables']['job_circles']['Row'];
};

const LaborerDashboard = () => {
  const { user } = useAuthStore();
  const { fetchLaborerApplications, loading } = useJobStore();
  
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [stats, setStats] = useState({
    pending: 0,
    selected: 0,
    confirmed: 0,
    completed: 0,
  });
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (user) {
      const loadApplications = async () => {
        try {
          const data = await fetchLaborerApplications(user.id);
          setApplications(data as JobApplication[]);
          
          // Calculate stats
          const statCount = {
            pending: data.filter((app: JobApplication) => app.status === 'pending').length,
            selected: data.filter((app: JobApplication) => app.status === 'selected').length,
            confirmed: data.filter((app: JobApplication) => app.status === 'confirmed').length,
            completed: data.filter((app: JobApplication) => app.status === 'completed').length,
          };
          
          setStats(statCount);
        } catch (error) {
          setError('Failed to load your applications. Please try again.');
          console.error(error);
        }
      };
      
      loadApplications();
    }
  }, [user, fetchLaborerApplications]);
  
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
          <h1 className="text-2xl font-bold text-gray-900">Worker Dashboard</h1>
          <p className="mt-1 text-gray-600">
            Manage your job applications and job status
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/laborer/find-jobs"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <Search className="mr-2 h-4 w-4" />
            Find New Jobs
          </Link>
        </div>
      </div>
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-primary-light">
                <Clock className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Pending</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-warning-light">
                <CalendarCheck className="h-5 w-5 text-warning" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Selected</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats.selected}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-success-light">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Confirmed</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats.confirmed}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-secondary-light">
                <CheckCircle className="h-5 w-5 text-secondary" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Completed</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Recent Applications */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Applications</h2>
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
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Job Title
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pay Rate
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.slice(0, 5).map((application) => (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {application.job_circle?.title || 'Job Title'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {application.job_circle?.job_type || 'Job Type'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-700">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                        <span>{application.job_circle?.address || 'Location'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {application.job_circle?.start_date 
                          ? formatDate(application.job_circle.start_date)
                          : 'N/A'
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ${application.job_circle?.hourly_rate || 0}/hr
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClasses(application.status)}`}>
                        {application.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {applications.length > 5 && (
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <Link
                  to="/laborer/applications"
                  className="text-primary hover:text-primary-dark transition-colors"
                >
                  View all applications ({applications.length})
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LaborerDashboard;