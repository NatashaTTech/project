import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { MapPin, Clock, DollarSign, Users, Calendar, ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import Modal from '../../components/shared/Modal';
import { useModal } from '../../hooks/useModal';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { applyToJob, fetchLaborerApplications, hasAppliedToJob } = useJobStore();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState(null);
  
  // Modal state
  const { isOpen, modalConfig, closeModal, showSuccess, showError } = useModal();

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE_URL}/job-circles/${id}`);
        
        if (!response.ok) {
          throw new Error('Job not found');
        }
        
        const result = await response.json();
        setJob(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchJobDetails();
      
      // Fetch user's applications to check if they've already applied
      if (user?.id) {
        fetchLaborerApplications(user.id);
      }
    }
  }, [id, user?.id, fetchLaborerApplications]);

  const handleApply = async () => {
    if (!user?.id || !job) return;
    
    setApplying(true);
    
    try {
      await applyToJob(job.id, user.id, 'Interested in this position');
      showSuccess(
        'Application Submitted!',
        'Your job application has been submitted successfully. The contractor will review your application and contact you if selected.'
      );
    } catch (error) {
      showError(
        'Application Failed',
        error.message || 'Failed to submit your application. Please try again.'
      );
    } finally {
      setApplying(false);
    }
  };

  const handleGoBack = () => {
    navigate(-1); // Go back to previous page
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Job Not Found</h3>
          <p className="text-gray-500 mb-4">
            {error || 'The job you are looking for could not be found.'}
          </p>
          <button
            onClick={handleGoBack}
            className="text-primary hover:text-primary-dark font-medium"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={handleGoBack}
        className="flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </button>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex items-center text-gray-500 mb-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{job.address}</span>
              </div>
            </div>
            <StatusBadge status={job.status} variant="large" />
          </div>

          {/* Job Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="flex items-center">
              <DollarSign className="w-5 h-5 mr-3 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Hourly Rate</p>
                <p className="font-semibold text-lg">${job.hourly_rate}/hour</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-3 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Workers Needed</p>
                <p className="font-semibold text-lg">{job.workers_needed}</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <Clock className="w-5 h-5 mr-3 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">Work Type</p>
                <p className="font-semibold">{job.work_type}</p>
              </div>
            </div>
            
            {job.start_date && (
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-3 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-semibold">
                    {new Date(job.start_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Job Type Badge */}
          <div className="mb-6">
            <span className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
              {job.job_type}
            </span>
            {job.end_date && (
              <span className="ml-2 bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">
                Ends: {new Date(job.end_date).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Job Description</h2>
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
            </div>
          </div>

          {/* Required Skills */}
          {job.required_skills && job.required_skills.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.required_skills.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Apply Button */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              Posted {new Date(job.created_at).toLocaleDateString()}
            </div>
            
            {(() => {
              const hasApplied = hasAppliedToJob(job.id, user?.id);
              const isJobOpen = job.status === 'open';
              
              if (hasApplied) {
                return (
                  <span className="bg-gray-500 text-white px-8 py-3 rounded-md cursor-not-allowed flex items-center text-lg font-medium">
                    Already Applied
                  </span>
                );
              }
              
              if (!isJobOpen) {
                return (
                  <span className="text-gray-500 font-medium text-lg">Position Not Available</span>
                );
              }
              
              return (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="bg-primary text-white px-8 py-3 rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center text-lg font-medium"
                >
                  {applying && <LoadingSpinner size="small" className="mr-2" />}
                  Apply Now
                </button>
              );
            })()}
          </div>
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

export default JobDetails;