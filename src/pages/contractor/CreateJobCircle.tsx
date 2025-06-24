import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HardHat, DollarSign, Calendar, MapPin } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const jobTypes = [
  'Residential Construction',
  'Commercial Construction',
  'Renovation',
  'Landscaping',
  'Cleaning',
  'Demolition',
  'Roofing',
  'Painting',
  'Plumbing',
  'Electrical',
  'Other',
];

const workTypes = [
  'General Labor',
  'Skilled Trade',
  'Equipment Operation',
  'Site Management',
  'Material Handling',
  'Cleanup',
  'Other',
];

const CreateJobCircle = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { createJobCircle, loading, error } = useJobStore();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    job_type: '',
    work_type: '',
    workers_needed: 1,
    address: '',
    location: { lat: 0, lng: 0 },
    start_date: '',
    end_date: '',
    hourly_rate: 15,
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'workers_needed' || name === 'hourly_rate' ? Number(value) : value,
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;
    
    // In a real app, we would get accurate coordinates from a geocoding service
    // For now, we'll use dummy coordinates
    const mockCoordinates = { lat: 34.0522, lng: -118.2437 };
    
    const result = await createJobCircle({
      ...formData,
      location: mockCoordinates,
      contractor_id: user.id,
    });
    
    if (result) {
      navigate('/contractor');
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <button
          onClick={() => navigate('/contractor')}
          className="inline-flex items-center text-gray-700 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back to Dashboard</span>
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h1 className="text-xl font-semibold text-gray-900">Create a Job Circle</h1>
          <p className="mt-1 text-sm text-gray-600">Fill in the details to post a new job circle for workers to join.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-6">
          {error && (
            <div className="rounded-md bg-error-light p-4">
              <p className="text-sm text-error">{error}</p>
            </div>
          )}
          
          <div className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Job Title <span className="text-error">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                placeholder="e.g., Residential Construction Help"
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Job Description <span className="text-error">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                required
                value={formData.description}
                onChange={handleChange}
                className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                placeholder="Describe the job, what workers will be doing, and any requirements..."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="job_type" className="block text-sm font-medium text-gray-700">
                  Job Type <span className="text-error">*</span>
                </label>
                <select
                  id="job_type"
                  name="job_type"
                  required
                  value={formData.job_type}
                  onChange={handleChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                >
                  <option value="">Select a job type</option>
                  {jobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label htmlFor="work_type" className="block text-sm font-medium text-gray-700">
                  Work Type <span className="text-error">*</span>
                </label>
                <select
                  id="work_type"
                  name="work_type"
                  required
                  value={formData.work_type}
                  onChange={handleChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                >
                  <option value="">Select work type</option>
                  {workTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="workers_needed" className="block text-sm font-medium text-gray-700">
                  Number of Workers Needed <span className="text-error">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <HardHat className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    id="workers_needed"
                    name="workers_needed"
                    min="1"
                    required
                    value={formData.workers_needed}
                    onChange={handleChange}
                    className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700">
                  Hourly Rate (USD) <span className="text-error">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    id="hourly_rate"
                    name="hourly_rate"
                    min="1"
                    step="0.01"
                    required
                    value={formData.hourly_rate}
                    onChange={handleChange}
                    className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Job Location <span className="text-error">*</span>
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Enter full address"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Enter the full address of the job site. Workers will not be able to see this when applying.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-gray-700">
                  Start Date <span className="text-error">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="date"
                    id="start_date"
                    name="start_date"
                    required
                    value={formData.start_date}
                    onChange={handleChange}
                    className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-gray-700">
                  End Date (Optional)
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="date"
                    id="end_date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-5 border-t border-gray-200">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigate('/contractor')}
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-70"
              >
                {loading ? <LoadingSpinner size="small" className="mr-2" /> : null}
                Create Job Circle
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateJobCircle;