import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiClient } from '../../lib/apiClient';
import { ArrowLeft, Users, MapPin, DollarSign, Calendar } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';

const ManageWorkers = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [jobCircle, setJobCircle] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!jobId) return;
      
      setLoading(true);
      try {
        // In a real app, you'd fetch both job details and applications
        // For now, we'll show a simplified version
        const mockJobCircle = {
          id: jobId,
          title: 'Kitchen Renovation Helper',
          description: 'Need experienced workers for kitchen renovation project.',
          job_type: 'Construction',
          work_type: 'Full-time',
          workers_needed: 3,
          address: '123 Main St, City, State',
          start_date: '2024-02-01',
          hourly_rate: 25,
          status: 'open'
        };
        
        setJobCircle(mockJobCircle);
        setApplications([]); // Mock empty applications
      } catch (err) {
        setError('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId]);

  const handleSelectWorker = async (applicationId) => {
    // In a real app, this would update the application status to 'selected'
    alert('Worker selected! They will be notified to confirm the job.');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate('/contractor')}
            className="mt-2 text-red-600 underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/contractor')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </button>
        
        <h1 className="text-3xl font-bold text-gray-900">Manage Workers</h1>
        <p className="text-gray-600 mt-1">Review and select workers for your job circle</p>
      </div>

      {jobCircle && (
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{jobCircle.title}</h2>
                <div className="flex items-center text-gray-500 text-sm mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{jobCircle.address}</span>
                </div>
              </div>
              <StatusBadge status={jobCircle.status} variant="large" />
            </div>

            <p className="text-gray-700 mb-4">{jobCircle.description}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center text-gray-600">
                <DollarSign className="w-4 h-4 mr-1" />
                <span>${jobCircle.hourly_rate}/hour</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Users className="w-4 h-4 mr-1" />
                <span>{jobCircle.workers_needed} workers needed</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-4 h-4 mr-1" />
                <span>{jobCircle.work_type}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {jobCircle.job_type}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Applications Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Worker Applications</h2>
          <p className="text-sm text-gray-500">
            {applications.length} application{applications.length !== 1 ? 's' : ''} received
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No applications yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Workers haven't applied to this job circle yet. Check back later.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {applications.map((application) => (
              <div key={application.id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {application.laborer?.name}
                    </h3>
                    
                    {application.laborer?.skills && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-500 mb-2">Skills:</p>
                        <div className="flex flex-wrap gap-1">
                          {application.laborer.skills.slice(0, 5).map((skill) => (
                            <span
                              key={skill}
                              className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {application.note && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-500">Application note:</p>
                        <p className="text-sm text-gray-700 mt-1">{application.note}</p>
                      </div>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                      Applied {new Date(application.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="ml-4 flex items-center space-x-3">
                    <StatusBadge status={application.status} />
                    
                    {application.status === 'pending' && (
                      <button
                        onClick={() => handleSelectWorker(application.id)}
                        className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors text-sm"
                      >
                        Select Worker
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageWorkers;