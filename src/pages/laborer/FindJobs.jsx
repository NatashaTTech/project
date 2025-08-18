import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import { SKILL_CATEGORIES } from '../../utils/skills';
import { MapPin, Clock, DollarSign, Users, Search, Filter, X, Eye } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import Modal from '../../components/shared/Modal';
import { useModal } from '../../hooks/useModal';

const FindJobs = () => {
  const { user } = useAuthStore();
  const { jobCircles, fetchAvailableJobs, fetchLaborerApplications, applyToJob, hasAppliedToJob, loading } = useJobStore();
  const [applying, setApplying] = useState({});
  
  // Modal state
  const { isOpen, modalConfig, closeModal, showSuccess, showError } = useModal();
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    jobType: '',
    workType: '',
    minPay: '',
    location: '',
    requiredSkills: []
  });
  const [showFilters, setShowFilters] = useState(false);
  
  // Lazy loading state
  const [displayedJobsCount, setDisplayedJobsCount] = useState(20);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerRef = useRef();
  const loadMoreRef = useRef();

  useEffect(() => {
    fetchAvailableJobs();
    
    // Fetch user's applications to track what jobs they've applied to
    if (user?.id) {
      fetchLaborerApplications(user.id);
    }
  }, [fetchAvailableJobs, fetchLaborerApplications, user?.id]);

  // Filter and search logic
  const filteredJobs = useMemo(() => {
    const filtered = jobCircles.filter(job => {
      // Text search
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        job.title?.toLowerCase().includes(searchLower) ||
        job.description?.toLowerCase().includes(searchLower) ||
        job.address?.toLowerCase().includes(searchLower);

      // Job type filter
      const matchesJobType = !filters.jobType || job.job_type === filters.jobType;

      // Work type filter  
      const matchesWorkType = !filters.workType || job.work_type === filters.workType;

      // Pay range filter
      const matchesMinPay = !filters.minPay || job.hourly_rate >= parseFloat(filters.minPay);

      // Location filter
      const matchesLocation = !filters.location || 
        job.address?.toLowerCase().includes(filters.location.toLowerCase());

      // Skills filter - job should have at least one of the selected skills
      const matchesSkills = filters.requiredSkills.length === 0 ||
        filters.requiredSkills.some(skill => 
          job.required_skills?.includes(skill)
        );

      return matchesSearch && matchesJobType && matchesWorkType && 
             matchesMinPay && matchesLocation && matchesSkills;
    });
    
    // Reset displayed count when filters change
    if (displayedJobsCount > 20) {
      setDisplayedJobsCount(20);
    }
    
    return filtered;
  }, [jobCircles, searchTerm, filters]);

  // Jobs to actually display (limited by lazy loading)
  const displayedJobs = useMemo(() => {
    return filteredJobs.slice(0, displayedJobsCount);
  }, [filteredJobs, displayedJobsCount]);

  // Load more jobs function
  const loadMoreJobs = useCallback(() => {
    if (isLoadingMore || displayedJobsCount >= filteredJobs.length) return;
    
    setIsLoadingMore(true);
    
    // Simulate network delay for better UX
    setTimeout(() => {
      setDisplayedJobsCount(prev => Math.min(prev + 20, filteredJobs.length));
      setIsLoadingMore(false);
    }, 500);
  }, [isLoadingMore, displayedJobsCount, filteredJobs.length]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && displayedJobsCount < filteredJobs.length) {
          loadMoreJobs();
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current = observer;

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMoreJobs, displayedJobsCount, filteredJobs.length]);

  // Helper functions
  const clearAllFilters = () => {
    setSearchTerm('');
    setFilters({
      jobType: '',
      workType: '',
      minPay: '',
      location: '',
      requiredSkills: []
    });
    setDisplayedJobsCount(20); // Reset to initial count
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleSkillFilter = (skill, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setFilters(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.includes(skill)
        ? prev.requiredSkills.filter(s => s !== skill)
        : [...prev.requiredSkills, skill]
    }));
  };

  // Comprehensive filter options
  const jobTypes = [
    'Construction',
    'Renovation',
    'Landscaping',
    'Moving',
    'Cleanup',
    'Demolition',
    'Painting',
    'Electrical',
    'Plumbing',
    'Roofing',
    'Flooring',
    'HVAC',
    'Carpentry',
    'Masonry',
    'Concrete',
    'Welding',
    'Maintenance',
    'Repair',
    'Installation',
    'Other'
  ];

  const workTypes = [
    'Full-time',
    'Part-time',
    'One-time',
    'Contract',
    'Temporary',
    'Seasonal'
  ];

  const handleApply = async (jobId) => {
    if (!user?.id) return;
    
    setApplying(prev => ({ ...prev, [jobId]: true }));
    
    try {
      await applyToJob(jobId, user.id, 'Interested in this position');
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
      setApplying(prev => ({ ...prev, [jobId]: false }));
    }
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
        <h1 className="text-3xl font-bold text-gray-900">Find Jobs</h1>
        <p className="text-gray-600 mt-1">Discover available job circles in your area</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs by title, description, or location..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {Object.values(filters).some(v => v && (Array.isArray(v) ? v.length > 0 : true)) && (
              <span className="ml-2 bg-primary text-white text-xs rounded-full px-2 py-0.5">
                Active
              </span>
            )}
          </button>

          {/* Clear Filters Button */}
          {(searchTerm || Object.values(filters).some(v => v && (Array.isArray(v) ? v.length > 0 : true))) && (
            <button
              onClick={clearAllFilters}
              className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <X className="h-4 w-4 mr-2" />
              Clear All
            </button>
          )}
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Job Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={filters.jobType}
                  onChange={(e) => updateFilter('jobType', e.target.value)}
                >
                  <option value="">All Types</option>
                  {jobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Work Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Type</label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={filters.workType}
                  onChange={(e) => updateFilter('workType', e.target.value)}
                >
                  <option value="">All Work Types</option>
                  {workTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="Enter city, state, or zip"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={filters.location}
                  onChange={(e) => updateFilter('location', e.target.value)}
                />
              </div>

              {/* Min Pay Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Pay ($/hour)</label>
                <input
                  type="number"
                  min="0"
                  step="0.50"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={filters.minPay}
                  onChange={(e) => updateFilter('minPay', e.target.value)}
                />
              </div>
            </div>

            {/* Skills Filter */}
            <div className="mt-4 col-span-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">Required Skills</label>
              <p className="text-sm text-gray-600 mb-3">
                Filter jobs that require specific skills. Select any skills you have.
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
                          onClick={(e) => toggleSkillFilter(skill, e)}
                          className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                            filters.requiredSkills.includes(skill)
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
              {filters.requiredSkills.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">
                    Filtering by skills ({filters.requiredSkills.length}):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {filters.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-white"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={(e) => toggleSkillFilter(skill, e)}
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
          </div>
        )}

        {/* Results Count */}
        <div className="mt-4 text-sm text-gray-600">
          Showing {displayedJobs.length} of {filteredJobs.length} jobs
          {filteredJobs.length !== jobCircles.length && ` (${jobCircles.length} total)`}
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-400 mb-4">
            <Clock className="mx-auto h-16 w-16" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {jobCircles.length === 0 ? 'No Jobs Available' : 'No Jobs Match Your Filters'}
          </h3>
          <p className="text-gray-500">
            {jobCircles.length === 0 
              ? 'There are no job circles available at the moment. Check back later for new opportunities.'
              : 'Try adjusting your search terms or filters to find more job opportunities.'
            }
          </p>
          {jobCircles.length > 0 && (
            <button
              onClick={clearAllFilters}
              className="mt-4 text-primary hover:text-primary-dark font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6">
            {displayedJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h2>
                    <div className="flex items-center text-gray-500 text-sm mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{job.address}</span>
                    </div>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                <p className="text-gray-700 mb-4 line-clamp-3">{job.description}</p>

                <div className="flex flex-wrap gap-4 mb-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <DollarSign className="w-4 h-4 mr-1" />
                    <span>${job.hourly_rate}/hour</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="w-4 h-4 mr-1" />
                    <span>{job.workers_needed} workers needed</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{job.work_type}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {job.job_type}
                  </span>
                  {job.start_date && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      Starts: {new Date(job.start_date).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Posted {new Date(job.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex items-center space-x-3">
                    <Link
                      to={`/laborer/jobs/${job.id}`}
                      className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View Details
                    </Link>
                    {(() => {
                      const hasApplied = hasAppliedToJob(job.id, user?.id);
                      const isJobOpen = job.status === 'open';
                      const isApplying = applying[job.id];
                      
                      if (hasApplied) {
                        return (
                          <span className="bg-gray-500 text-white px-6 py-2 rounded-md cursor-not-allowed flex items-center">
                            Already Applied
                          </span>
                        );
                      }
                      
                      if (!isJobOpen) {
                        return (
                          <span className="bg-gray-400 text-white px-6 py-2 rounded-md cursor-not-allowed flex items-center">
                            Not Available
                          </span>
                        );
                      }
                      
                      return (
                        <button
                          onClick={() => handleApply(job.id)}
                          disabled={isApplying}
                          className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        >
                          {isApplying && <LoadingSpinner size="small" className="mr-2" />}
                          Apply Now
                        </button>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
            ))}
          </div>
          
          {/* Load More Section */}
          {displayedJobsCount < filteredJobs.length && (
            <div ref={loadMoreRef} className="flex justify-center py-8">
              {isLoadingMore ? (
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="medium" />
                  <span className="text-gray-600">Loading more jobs...</span>
                </div>
              ) : (
                <button
                  onClick={loadMoreJobs}
                  className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary-dark transition-colors flex items-center"
                >
                  Load More Jobs ({filteredJobs.length - displayedJobsCount} remaining)
                </button>
              )}
            </div>
          )}
        </>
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

export default FindJobs;