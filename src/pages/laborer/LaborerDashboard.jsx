import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { Search, Clock, CheckCircle, MapPin } from 'lucide-react';
import StatsCard from '../../components/shared/StatsCard';
import StatusBadge from '../../components/shared/StatusBadge';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Modal from '../../components/shared/Modal';
import { useModal } from '../../hooks/useModal';

const LaborerDashboard = () => {
  const { user } = useAuthStore();
  const { fetchAvailableJobs, fetchLaborerApplications, cancelApplication, jobCircles, loading } = useJobStore();
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  
  // Modal state
  const { isOpen, modalConfig, closeModal, showSuccess, showError, showConfirm } = useModal();

  useEffect(() => {
    fetchAvailableJobs();
    
    if (user?.id) {
      const fetchApplications = async () => {
        setApplicationsLoading(true);
        const userApplications = await fetchLaborerApplications(user.id);
        setApplications(userApplications);
        setApplicationsLoading(false);
      };
      fetchApplications();
    }
  }, [fetchAvailableJobs, fetchLaborerApplications, user?.id]);

  const availableJobs = jobCircles.length;
  const pendingApplications = applications.filter(app => app.status === 'pending').length;
  const confirmedJobs = applications.filter(app => app.status === 'confirmed').length;

  const handleCancelApplication = (applicationId) => {
    showConfirm(
      'Cancel Application',
      'Are you sure you want to cancel this application? This action cannot be undone.',
      async () => {
        try {
          const success = await cancelApplication(applicationId);
          if (success) {
            // Refresh applications
            const userApplications = await fetchLaborerApplications(user.id);
            setApplications(userApplications);
            showSuccess(
              'Application Cancelled',
              'Your job application has been successfully cancelled.'
            );
          } else {
            showError(
              'Cancellation Failed',
              'Failed to cancel your application. Please try again.'
            );
          }
        } catch (error) {
          showError(
            'Cancellation Failed',
            'Failed to cancel your application. Please try again.'
          );
        }
      }
    );
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Laborer Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.name}!</p>
        </div>
        <Link
          to="/laborer/find-jobs"
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors flex items-center"
        >
          <Search className="w-4 h-4 mr-2" />
          Find Jobs
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Available Jobs"
          value={availableJobs}
          icon={Search}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Pending Applications"
          value={pendingApplications}
          icon={Clock}
          iconColor="text-yellow-600"
        />
        <StatsCard
          title="Confirmed Jobs"
          value={confirmedJobs}
          icon={CheckCircle}
          iconColor="text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Available Job Circles */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Job Opportunities</h2>
          </div>
          
          {jobCircles.length === 0 ? (
            <div className="p-6 text-center">
              <Search className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No jobs available</h3>
              <p className="mt-1 text-sm text-gray-500">Check back later for new opportunities.</p>
            </div>
          ) : (
            <div className="overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {jobCircles.slice(0, 5).map((job) => (
                  <li key={job.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900">{job.title}</h3>
                        <div className="mt-1 flex items-center text-sm text-gray-500">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{job.address}</span>
                        </div>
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
                          to={`/laborer/jobs/${job.id}`}
                          className="text-primary hover:text-primary-dark"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              
              {jobCircles.length > 5 && (
                <div className="bg-gray-50 px-6 py-3">
                  <Link
                    to="/laborer/find-jobs"
                    className="text-sm font-medium text-primary hover:text-primary-dark"
                  >
                    View all available jobs ({jobCircles.length})
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">My Applications</h2>
          </div>
          
          {applicationsLoading ? (
            <div className="p-6 flex justify-center">
              <LoadingSpinner size="medium" />
            </div>
          ) : applications.length === 0 ? (
            <div className="p-6 text-center">
              <Clock className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No applications yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Start applying to job circles to see your applications here.
              </p>
              <div className="mt-6">
                <Link
                  to="/laborer/applications"
                  className="text-primary hover:text-primary-dark"
                >
                  View All Applications
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {applications.slice(0, 5).map((application) => (
                  <li key={application.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900">
                          {application.job_circle?.title || 'Job Application'}
                        </h3>
                        <div className="mt-1 flex items-center text-sm text-gray-500">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{application.job_circle?.address || 'Location not available'}</span>
                        </div>
                        <div className="mt-1 flex items-center text-sm text-gray-500">
                          <span>{application.job_circle?.job_type}</span>
                          <span className="mx-1">•</span>
                          <span>${application.job_circle?.hourly_rate}/hour</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <StatusBadge status={application.status} />
                        {application.status === 'pending' && (
                          <button
                            onClick={() => handleCancelApplication(application.id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              
              {applications.length > 5 && (
                <div className="bg-gray-50 px-6 py-3">
                  <Link
                    to="/laborer/applications"
                    className="text-sm font-medium text-primary hover:text-primary-dark"
                  >
                    View all applications ({applications.length})
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Modal */}
      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        showCancel={modalConfig.showCancel}
      />
    </div>
  );
};

export default LaborerDashboard;