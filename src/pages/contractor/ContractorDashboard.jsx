import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { Plus, Briefcase, Users, Clock } from 'lucide-react';
import StatsCard from '../../components/shared/StatsCard';
import StatusBadge from '../../components/shared/StatusBadge';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const ContractorDashboard = () => {
  const { user } = useAuthStore();
  const { myJobCircles, fetchContractorJobs, loading } = useJobStore();

  useEffect(() => {
    if (user?.id) {
      fetchContractorJobs(user.id);
    }
  }, [user?.id, fetchContractorJobs]);

  const activeJobs = myJobCircles.filter(job => job.status === 'open').length;
  const filledJobs = myJobCircles.filter(job => job.status === 'filled').length;
  const totalJobs = myJobCircles.length;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contractor Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.name}!</p>
        </div>
        <Link
          to="/contractor/create-job"
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Job Circle
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Active Jobs"
          value={activeJobs}
          icon={Clock}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Filled Jobs"
          value={filledJobs}
          icon={Users}
          iconColor="text-green-600"
        />
        <StatsCard
          title="Total Jobs"
          value={totalJobs}
          icon={Briefcase}
          iconColor="text-purple-600"
        />
      </div>

      {/* Recent Job Circles */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Job Circles</h2>
        </div>
        
        {myJobCircles.length === 0 ? (
          <div className="p-6 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No job circles</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating your first job circle.</p>
            <div className="mt-6">
              <Link
                to="/contractor/create-job"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                <Plus className="-ml-1 mr-2 h-4 w-4" />
                Create Job Circle
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {myJobCircles.slice(0, 5).map((job) => (
                <li key={job.id || job._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{job.title}</h3>
                      <div className="mt-1 flex items-center text-sm text-gray-500">
                        <span>{job.job_type}</span>
                        <span className="mx-1">•</span>
                        <span>{job.workers_needed} workers needed</span>
                        <span className="mx-1">•</span>
                        <span>${job.hourly_rate}/hour</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <StatusBadge status={job.status} />
                      <Link
                        to={`/contractor/edit-job/${job.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/contractor/manage/${job.id}`}
                        className="text-primary hover:text-primary-dark text-sm"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            
            {myJobCircles.length > 5 && (
              <div className="bg-gray-50 px-6 py-3">
                <Link
                  to="/contractor/jobs"
                  className="text-sm font-medium text-primary hover:text-primary-dark"
                >
                  View all job circles ({myJobCircles.length})
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorDashboard;