import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, Clock, CheckCircle, XCircle, CalendarCheck } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import type { Database } from '../../lib/database.types';

type JobCircle = Database['public']['Tables']['job_circles']['Row'];

const ContractorDashboard = () => {
  const { user } = useAuthStore();
  const { myJobCircles, loading, error, fetchContractorJobs } = useJobStore();
  const [jobStats, setJobStats] = useState({
    open: 0,
    inProgress: 0,
    filled: 0,
    completed: 0,
  });
  
  useEffect(() => {
    if (user) {
      fetchContractorJobs(user.id);
    }
  }, [user, fetchContractorJobs]);
  
  useEffect(() => {
    if (myJobCircles.length > 0) {
      const stats = {
        open: myJobCircles.filter(job => job.status === 'open').length,
        inProgress: myJobCircles.filter(job => job.status === 'in_progress').length,
        filled: myJobCircles.filter(job => job.status === 'filled').length,
        completed: myJobCircles.filter(job => job.status === 'completed').length,
      };
      setJobStats(stats);
    }
  }, [myJobCircles]);
  
  const getStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'filled':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contractor Dashboard</h1>
          <p className="mt-1 text-gray-600">
            Manage your job circles and workers
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/contractor/create-job"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Job Circle
          </Link>
        </div>
      </div>
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-primary-light">
                <Plus className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Open Circles</h3>
              <p className="text-2xl font-semibold text-gray-900">{jobStats.open}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-warning-light">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">In Progress</h3>
              <p className="text-2xl font-semibold text-gray-900">{jobStats.inProgress}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="p-3 rounded-md bg-success-light">
                <Users className="h-5 w-5 text-success" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Filled</h3>
              <p className="text-2xl font-semibold text-gray-900">{jobStats.filled}</p>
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
              <p className="text-2xl font-semibold text-gray-900">{jobStats.completed}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Job Circles List */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Your Job Circles</h2>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : error ? (
          <div className="px-6 py-4 text-center">
            <p className="text-error">Error loading job circles. Please try again.</p>
          </div>
        ) : myJobCircles.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <XCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No job circles yet</h3>
            <p className="mt-1 text-gray-500">Get started by creating a new job circle.</p>
            <div className="mt-6">
              <Link
                to="/contractor/create-job"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Job Circle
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
                    Workers
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {myJobCircles.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{job.title}</div>
                      <div className="text-sm text-gray-500">{job.job_type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{job.workers_needed} needed</div>
                      <div className="text-sm text-gray-500">${job.hourly_rate}/hour</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <CalendarCheck className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-900">{formatDate(job.start_date)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClasses(job.status || 'unknown')}`}>
                        {job.status ? job.status.replace('_', ' ').toUpperCase() : 'UNKNOWN'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <Link
                        to={`/contractor/manage/${job.id}`}
                        className="text-primary hover:text-primary-dark transition-colors"
                      >
                        Manage Workers
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorDashboard;