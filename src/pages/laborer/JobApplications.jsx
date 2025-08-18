import { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { MapPin, Clock, DollarSign } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import Modal from '../../components/shared/Modal';
import { useModal } from '../../hooks/useModal';

const JobApplications = () => {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { fetchLaborerApplications, confirmJob, cancelApplication } = useJobStore();
  
  // Modal state
  const { isOpen, modalConfig, closeModal, showSuccess, showError, showConfirm } = useModal();

  useEffect(() => {
    const loadApplications = async () => {
      if (!user?.id) return;
      
      setLoading(true);
      try {
        const apps = await fetchLaborerApplications(user.id);
        setApplications(apps || []);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [user?.id, fetchLaborerApplications]);

  const handleConfirmJob = async (applicationId) => {
    try {
      await confirmJob(applicationId);
      // Refresh applications
      const apps = await fetchLaborerApplications(user.id);
      setApplications(apps || []);
      showSuccess(
        'Job Confirmed!',
        'You have successfully confirmed this job. The contractor will be notified of your confirmation.'
      );
    } catch (error) {
      showError(
        'Confirmation Failed',
        'Failed to confirm the job. Please try again.'
      );
    }
  };

  const handleCancelApplication = (applicationId) => {
    showConfirm(
      'Cancel Application',
      'Are you sure you want to cancel this application? This action cannot be undone.',
      async () => {
        try {
          const success = await cancelApplication(applicationId);
          if (success) {
            // Refresh applications
            const apps = await fetchLaborerApplications(user.id);
            setApplications(apps || []);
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Job Applications</h1>
        <p className="text-gray-600 mt-1">Track the status of your job applications</p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-400 mb-4">
            <Clock className="mx-auto h-16 w-16" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications Yet</h3>
          <p className="text-gray-500 mb-4">
            You haven't applied to any job circles yet. Start exploring available opportunities!
          </p>
          <a
            href="/laborer/find-jobs"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark"
          >
            Find Jobs
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {applications.map((application) => (
            <div key={application.id} className="bg-white rounded-lg shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                      {application.job_circle?.title || 'Job Title Not Available'}
                    </h2>
                    <div className="flex items-center text-gray-500 text-sm mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{application.job_circle?.address || 'Address not available'}</span>
                    </div>
                  </div>
                  <StatusBadge status={application.status} variant="large" />
                </div>

                {application.job_circle && (
                  <>
                    <p className="text-gray-700 mb-4 line-clamp-2">
                      {application.job_circle.description}
                    </p>

                    <div className="flex flex-wrap gap-4 mb-4 text-sm">
                      <div className="flex items-center text-gray-600">
                        <DollarSign className="w-4 h-4 mr-1" />
                        <span>${application.job_circle.hourly_rate}/hour</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{application.job_circle.work_type}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        {application.job_circle.job_type}
                      </span>
                      {application.job_circle.start_date && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          Starts: {new Date(application.job_circle.start_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Applied {new Date(application.created_at).toLocaleDateString()}
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    {application.status === 'selected' && (
                      <button
                        onClick={() => handleConfirmJob(application.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                      >
                        Confirm Job
                      </button>
                    )}
                    
                    {application.status === 'confirmed' && (
                      <span className="text-green-600 font-medium">Job Confirmed</span>
                    )}
                    
                    {application.status === 'rejected' && (
                      <span className="text-red-600 font-medium">Application Declined</span>
                    )}
                    
                    {application.status === 'pending' && (
                      <>
                        <span className="text-yellow-600 font-medium">Awaiting Response</span>
                        <button
                          onClick={() => handleCancelApplication(application.id)}
                          className="bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {application.note && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Your note:</span> {application.note}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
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

export default JobApplications;