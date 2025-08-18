import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiClient } from '../../lib/apiClient';
import { CONSTRUCTION_SKILLS, SKILL_CATEGORIES } from '../../utils/skills';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const ProfileSetup = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    address: '',
    skills: [],
    company_name: '',
    company_description: '',
    license_number: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const { user, setProfileComplete } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    
    // Pre-populate with existing profile data if available
    const fetchProfile = async () => {
      const result = await apiClient.get(`/profiles/user/${user.id}`);
      if (result.data) {
        setProfileId(result.data.id);
        setFormData({
          name: result.data.name || '',
          phone: result.data.phone || '',
          bio: result.data.bio || '',
          address: result.data.address || '',
          skills: result.data.skills || [],
          company_name: result.data.company_name || '',
          company_description: result.data.company_description || '',
          license_number: result.data.license_number || ''
        });
      }
    };
    
    fetchProfile();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setError(null);

    try {
      let result;
      
      if (profileId) {
        // Update existing profile using profile ID
        result = await apiClient.put(`/profiles/${profileId}`, formData);
      } else {
        // Create new profile if none exists
        result = await apiClient.post(`/profiles`, {
          ...formData,
          user_id: user.id
        });
      }
      
      if (result.error) {
        throw new Error(result.error);
      }

      setProfileComplete(true);
      navigate(user.role === 'contractor' ? '/contractor' : '/laborer');
    } catch (err) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSkillToggle = (skill, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Profile</h1>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio *
              </label>
              <textarea
                required
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address *
              </label>
              <input
                type="text"
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              />
            </div>

            {user?.role === 'laborer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skills * (Select at least one)
                </label>
                <p className="text-sm text-gray-600 mb-3">
                  Select all the skills you have experience with. This helps contractors find you for relevant jobs.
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
                              formData.skills.includes(skill)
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
                {formData.skills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-2">
                      Selected skills ({formData.skills.length}):
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {formData.skills.map((skill) => (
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
            )}

            {user?.role === 'contractor' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={formData.company_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Description
                  </label>
                  <textarea
                    rows={3}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={formData.company_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, company_description: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    License Number
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={formData.license_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, license_number: e.target.value }))}
                  />
                </div>
              </>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center"
              >
                {loading && <LoadingSpinner size="small" className="mr-2" />}
                Save Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;