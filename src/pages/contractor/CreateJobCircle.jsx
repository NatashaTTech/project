import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { SKILL_CATEGORIES } from '../../utils/skills';
import { apiClient } from '../../lib/apiClient';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const CreateJobCircle = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    job_type: '',
    work_type: '',
    workers_needed: 1,
    address: '',
    start_date: '',
    end_date: '',
    hourly_rate: 0,
    required_skills: []
  });
  const [error, setError] = useState(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const { user } = useAuthStore();
  const { createJobCircle, updateJobCircle, loading } = useJobStore();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  useEffect(() => {
    if (isEditing && id) {
      const fetchJobCircle = async () => {
        setInitialLoading(true);
        try {
          const result = await apiClient.get(`/job-circles/${id}`);
          if (result.data) {
            const job = result.data;
            setFormData({
              title: job.title || '',
              description: job.description || '',
              job_type: job.job_type || '',
              work_type: job.work_type || '',
              workers_needed: job.workers_needed || 1,
              address: job.address || '',
              start_date: job.start_date ? job.start_date.split('T')[0] : '',
              end_date: job.end_date ? job.end_date.split('T')[0] : '',
              hourly_rate: job.hourly_rate || 0,
              required_skills: job.required_skills || []
            });
          } else {
            setError('Job circle not found');
          }
        } catch (err) {
          setError('Failed to load job circle');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchJobCircle();
    }
  }, [isEditing, id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user?.id) {
      setError('You must be logged in to create a job circle');
      return;
    }

    const jobData = {
      ...formData,
      contractor_id: user.id,
      workers_needed: parseInt(formData.workers_needed),
      hourly_rate: parseFloat(formData.hourly_rate)
    };

    let result;
    if (isEditing) {
      result = await updateJobCircle(id, jobData);
    } else {
      result = await createJobCircle(jobData);
    }
    
    if (result !== false) {
      navigate('/contractor');
    } else {
      setError(isEditing ? 'Failed to update job circle' : 'Failed to create job circle');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSkillToggle = (skill, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setFormData(prev => ({
      ...prev,
      required_skills: prev.required_skills.includes(skill)
        ? prev.required_skills.filter(s => s !== skill)
        : [...prev.required_skills, skill]
    }));
  };

  if (initialLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto flex justify-center items-center h-64">
          <LoadingSpinner size="large" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-0">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {isEditing ? 'Edit Job Circle' : 'Create New Job Circle'}
          </h1>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Title *
              </label>
              <input
                type="text"
                name="title"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Kitchen Renovation Helper Needed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                required
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the work, requirements, and what you're looking for in workers..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Type *
                </label>
                <select
                  name="job_type"
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.job_type}
                  onChange={handleChange}
                >
                  <option value="">Select job type</option>
                  <option value="Construction">Construction</option>
                  <option value="Renovation">Renovation</option>
                  <option value="Landscaping">Landscaping</option>
                  <option value="Moving">Moving</option>
                  <option value="Cleanup">Cleanup</option>
                  <option value="Demolition">Demolition</option>
                  <option value="Painting">Painting</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Roofing">Roofing</option>
                  <option value="Flooring">Flooring</option>
                  <option value="HVAC">HVAC</option>
                  <option value="Carpentry">Carpentry</option>
                  <option value="Masonry">Masonry</option>
                  <option value="Concrete">Concrete</option>
                  <option value="Welding">Welding</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Repair">Repair</option>
                  <option value="Installation">Installation</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Work Type *
                </label>
                <select
                  name="work_type"
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.work_type}
                  onChange={handleChange}
                >
                  <option value="">Select work type</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="One-time">One-time</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workers Needed *
                </label>
                <input
                  type="number"
                  name="workers_needed"
                  min="1"
                  max="20"
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.workers_needed}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hourly Rate ($) *
                </label>
                <input
                  type="number"
                  name="hourly_rate"
                  min="0"
                  step="0.50"
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.hourly_rate}
                  onChange={handleChange}
                  placeholder="25.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Address *
              </label>
              <input
                type="text"
                name="address"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main St, City, State"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="start_date"
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.start_date}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  name="end_date"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={formData.end_date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Required Skills
              </label>
              <p className="text-sm text-gray-600 mb-3">
                Select the skills that workers will need for this job. This helps match you with qualified candidates.
              </p>
              <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-md p-4 bg-gray-50">
                {Object.entries(SKILL_CATEGORIES).map(([category, skills]) => (
                  <div key={category} className="mb-6 last:mb-0">
                    <h4 className="text-sm font-semibold text-gray-800 mb-3 pb-1 border-b border-gray-300">
                      {category}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {skills.map((skill) => (
                        <div
                          key={skill}
                          onClick={(e) => handleSkillToggle(skill, e)}
                          className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                            formData.required_skills.includes(skill)
                              ? 'bg-primary text-white'
                              : 'bg-white hover:bg-gray-100'
                          }`}
                        >
                          <span className="text-sm">{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {formData.required_skills.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">
                    Selected skills ({formData.required_skills.length}):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {formData.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-white"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={(e) => handleSkillToggle(skill, e)}
                          className="ml-1 hover:bg-primary-dark rounded-full p-0.5"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => navigate('/contractor')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || initialLoading}
                className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center"
              >
                {(loading || initialLoading) && <LoadingSpinner size="small" className="mr-2" />}
                {isEditing ? 'Update Job Circle' : 'Create Job Circle'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateJobCircle;