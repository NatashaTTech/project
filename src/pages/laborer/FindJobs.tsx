import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, DollarSign, MapPin, Clock, UserPlus, Filter, Search, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useJobStore } from '../../stores/jobStore';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import type { Database } from '../../lib/database.types';

type JobCircle = Database['public']['Tables']['job_circles']['Row'];

const FindJobs = () => {
  const { user } = useAuthStore();
  const { jobCircles, loading, error, fetchAvailableJobs, applyToJob } = useJobStore();
  
  const [applicationNotes, setApplicationNotes] = useState<Record<string, string>>({});
  const [appliedJobs, setAppliedJobs] = useState<Record<string, boolean>>({});
  const [filters, setFilters] = useState({
    jobType: '',
    workType: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    fetchAvailableJobs();
  }, [fetchAvailableJobs]);
  
  // Filter and search jobs
  const filteredJobs = jobCircles.filter(job => {
    // Apply job type filter
    if (filters.jobType && job.job_type !== filters.jobType) {
      return false;
    }
    
    // Apply work type filter
    if (filters.workType && job.work_type !== filters.workType) {
      return false;
    }
    
    // Apply search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        job.title.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower) ||
        job.address.toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });
  
  const handleApply = async (jobId: string) => {
    if (!user) return;
    
    const note = applicationNotes[jobId] || '';
    await applyToJob(jobId, user.id, note);
    
    // Mark this job as applied
    setAppliedJobs(prev => ({
      ...prev,
      [jobId]: true,
    }));
    
    // Clear the note for this job
    setApplicationNotes(prev => ({
      ...prev,
      [jobId]: '',
    }));
  };
  
  const handleNoteChange = (jobId: string, note: string) => {
    setApplicationNotes(prev => ({
      ...prev,
      [jobId]: note,
    }));
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  // Get unique job types and work types for filters
  const jobTypes = [...new Set(jobCircles.map(job => job.job_type))];
  const workTypes = [...new Set(jobCircles.map(job => job.work_type))];
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === 'contractor' ? 'Browse Job Circles' : 'Find Job Circles'}
          </h1>
          <p className="mt-1 text-gray-600">
            {user?.role === 'contractor' 
              ? 'View available jobs posted by other contractors'
              : 'Browse available jobs and join the circles you\'re interested in'
            }
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to={user?.role === 'contractor' ? '/contractor' : '/laborer'}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
      
      {/* Search and Filter Section */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden mb-8">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Search & Filter Jobs</h2>
        </div>
        
        <div className="p-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="search"
                className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                placeholder="Search by job title, description, or location"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">
              Job Type
            </label>
            <select
              id="jobType"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
              value={filters.jobType}
              onChange={(e) => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
            >
              <option value="">All Job Types</option>
              {jobTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label htmlFor="workType" className="block text-sm font-medium text-gray-700 mb-1">
              Work Type
            </label>
            <select
              id="workType"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
              value={filters.workType}
              onChange={(e) => setFilters(prev => ({ ...prev, workType: e.target.value }))}
            >
              <option value="">All Work Types</option>
              {workTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Job Listings */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Available Job Circles ({filteredJobs.length})
            </h2>
            
            <div className="flex items-center text-sm text-gray-500">
              <Filter className="h-4 w-4 mr-1" />
              <span>
                {filteredJobs.length} of {jobCircles.length} jobs
              </span>
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : error ? (
          <div className="px-6 py-4 text-center">
            <p className="text-error">Error loading jobs. Please try again.</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No jobs found</h3>
            <p className="mt-1 text-gray-500">
              {jobCircles.length === 0
                ? "There are no job circles available at the moment. Check back soon!"
                : "Try adjusting your filters to see more results."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {filteredJobs.map((job: JobCircle) => (
              <li key={job.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                  <div className="mb-4 md:mb-0 md:flex-grow md:mr-6">
                    <h3 className="text-lg font-medium text-gray-900">{job.title}</h3>
                    
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                      <div className="flex items-center text-sm text-gray-700">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>{job.address}</span>
                        {job.partial_address && (
                          <div className="ml-2 flex items-center text-xs text-gray-500">
                            <EyeOff className="h-3 w-3 mr-1" />
                            <span>Full address available upon acceptance</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-700">
                        <CalendarCheck className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>Start: {formatDate(job.start_date)}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-700">
                        <DollarSign className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>${job.hourly_rate}/hour</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-700">
                        <Clock className="h-4 w-4 text-gray-400 mr-1 flex-shrink-0" />
                        <span>{job.workers_needed} workers needed</span>
                      </div>
                    </div>
                    
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {job.job_type}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {job.work_type}
                      </span>
                    </div>
                    
                    <p className="mt-3 text-sm text-gray-600 line-clamp-3">{job.description}</p>
                    
                    {user?.role === 'laborer' && !appliedJobs[job.id] && (
                      <div className="mt-4">
                        <label htmlFor={`note-${job.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                          Add a note to your application (optional)
                        </label>
                        <textarea
                          id={`note-${job.id}`}
                          rows={2}
                          className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Why are you a good fit for this job?"
                          value={applicationNotes[job.id] || ''}
                          onChange={(e) => handleNoteChange(job.id, e.target.value)}
                        ></textarea>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0 flex flex-col items-center space-y-3 md:pt-2">
                    {user?.role === 'contractor' ? (
                      <div className="bg-gray-100 text-gray-600 font-medium px-4 py-2 rounded-md flex items-center">
                        <Eye className="h-5 w-5 mr-1" />
                        View Only
                      </div>
                    ) : appliedJobs[job.id] ? (
                      <div className="bg-success-light text-success font-semibold px-4 py-2 rounded-md flex items-center">
                        <UserPlus className="h-5 w-5 mr-1" />
                        Applied
                      </div>
                    ) : (
                      <button
                        onClick={() => handleApply(job.id)}
                        disabled={loading}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-70"
                      >
                        <UserPlus className="mr-1 h-4 w-4" />
                        Join Circle
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default FindJobs;