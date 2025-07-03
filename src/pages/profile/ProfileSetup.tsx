import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, HardHat, Briefcase, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../lib/authClient';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import ProfileImageUpload from '../../components/profile/ProfileImageUpload';
import { SKILL_CATEGORIES } from '../../utils/skills';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

const ProfileSetup = () => {
  const { user, checkProfileCompletion } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    address: '',
    skills: [] as string[],
    company_name: '',
    company_description: '',
    license_number: '',
  });

  useEffect(() => {
    const initializeProfile = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        // Fetch existing profile
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        const response = await fetch(`${API_BASE_URL}/profiles/user/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        let existingProfile = null;
        if (response.ok) {
          const result = await response.json();
          existingProfile = result.data;
        } else if (response.status !== 404) {
          throw new Error('Failed to fetch profile');
        }

        if (existingProfile) {
          setProfile(existingProfile);
          setFormData({
            name: existingProfile.name || '',
            phone: existingProfile.phone || '',
            bio: existingProfile.bio || '',
            address: existingProfile.address || '',
            skills: existingProfile.skills || [],
            company_name: existingProfile.company_name || '',
            company_description: existingProfile.company_description || '',
            license_number: existingProfile.license_number || '',
          });

          // Check if profile is already complete
          const isComplete = await checkProfileCompletion(user.id);
          if (isComplete) {
            navigate(user.role === 'contractor' ? '/contractor' : '/laborer');
            return;
          }
        } else {
          setFormData(prev => ({ ...prev, name: user.name }));
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setError('Failed to load profile information');
      } finally {
        setLoading(false);
      }
    };

    initializeProfile();
  }, [user, navigate, checkProfileCompletion]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const getCompletionStatus = () => {
    if (!user) return { completed: 0, total: 0, missing: [] };
    
    const requiredFields = ['name', 'phone', 'address', 'bio'];
    const missing: string[] = [];
    let completed = 0;
    
    requiredFields.forEach(field => {
      const value = formData[field as keyof typeof formData];
      if (value && value.toString().trim()) {
        completed++;
      } else {
        missing.push(field.charAt(0).toUpperCase() + field.slice(1));
      }
    });
    
    let total = requiredFields.length;
    
    if (user.role === 'contractor') {
      total++;
      if (formData.company_name && formData.company_name.trim()) {
        completed++;
      } else {
        missing.push('Company name');
      }
    } else if (user.role === 'laborer') {
      total++;
      if (formData.skills.length > 0) {
        completed++;
      } else {
        missing.push('At least one skill');
      }
    }
    
    return { completed, total, missing };
  };

  const validateForm = () => {
    if (!user) return false;

    const requiredFields = ['name', 'phone', 'address', 'bio'];
    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData]) {
        setError(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        return false;
      }
    }

    if (user.role === 'contractor' && !formData.company_name) {
      setError('Company name is required');
      return false;
    }

    if (user.role === 'laborer' && formData.skills.length === 0) {
      setError('At least one skill is required');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !validateForm()) return;

    setSaving(true);
    setError(null);

    try {
      const profileData = {
        user_id: user.id,
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        address: formData.address,
        role: user.role,
        ...(user.role === 'contractor' ? {
          company_name: formData.company_name,
          company_description: formData.company_description,
          license_number: formData.license_number,
        } : {
          skills: formData.skills,
        }),
      };

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      if (profile?.id) {
        // Update existing profile
        const response = await fetch(`${API_BASE_URL}/profiles/${profile.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(profileData)
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'Failed to update profile');
        }
      } else {
        // Create new profile
        const response = await fetch(`${API_BASE_URL}/profiles`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ...profileData, user_id: user.id })
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'Failed to create profile');
        }
      }

      // Update profile completion status
      await checkProfileCompletion(user.id);
      
      // Navigate to dashboard
      navigate(user.role === 'contractor' ? '/contractor' : '/laborer');
    } catch (error) {
      console.error('Error saving profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!profile) return;
    
    setUploadingImage(true);
    setError(null);
    
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const formData = new FormData();
      formData.append('profileImage', file);
      
      const response = await fetch(`${API_BASE_URL}/profiles/${profile.id}/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload image');
      }
      
      const result = await response.json();
      
      // Update profile with new image URL
      setProfile(prev => {
        if (!prev) return null;
        return {
          ...prev,
          profile_image_url: result.data.imageUrl
        };
      });
      
    } catch (error) {
      console.error('Error uploading image:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-8 border-b border-gray-200 bg-gradient-to-r from-primary to-secondary text-white">
            <div className="flex items-center justify-center mb-4">
              {user.role === 'contractor' ? (
                <Briefcase className="h-12 w-12" />
              ) : (
                <HardHat className="h-12 w-12" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-center">Complete Your Profile</h1>
            <p className="text-center mt-2 opacity-90">
              Help others learn more about you and your {user.role === 'contractor' ? 'company' : 'skills'}
            </p>
          </div>

          <div className="px-6 py-8">
            {/* Progress Indicator */}
            {(() => {
              const { completed, total, missing } = getCompletionStatus();
              const isComplete = completed === total;
              const progressPercentage = (completed / total) * 100;
              
              return (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Profile Completion</span>
                    <span className="text-sm text-gray-500">{completed}/{total} fields</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isComplete ? 'bg-green-500' : 'bg-primary'
                      }`}
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                  
                  {!isComplete && missing.length > 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                      <div className="flex items-start">
                        <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5 mr-2 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800">
                            Complete your profile to access the dashboard
                          </p>
                          <p className="text-sm text-yellow-700 mt-1">
                            Missing: {missing.join(', ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {isComplete && (
                    <div className="bg-green-50 border border-green-200 rounded-md p-3">
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <p className="text-sm font-medium text-green-800">
                          Profile complete! Submit to continue to your dashboard.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {error && (
              <div className="mb-6 rounded-md bg-error-light p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-error" />
                  <span className="ml-2 text-sm text-error">{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center mb-6">
                <ProfileImageUpload
                  currentImageUrl={profile?.profile_image_url}
                  onImageUpload={handleImageUpload}
                  loading={uploadingImage}
                />
              </div>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={user.email}
                    disabled
                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-gray-50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Address *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, City, State, ZIP"
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    Bio *
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    rows={4}
                    required
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder={`Tell others about your ${user.role === 'contractor' ? 'experience and company' : 'work experience and what you bring to the job'}`}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                {user.role === 'laborer' && (
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Skills * (Select all that apply)
                    </label>
                    <div className="border border-gray-300 rounded-md p-4 max-h-80 overflow-y-auto bg-gray-50">
                      {Object.entries(SKILL_CATEGORIES).map(([category, skills]) => (
                        <div key={category} className="mb-4">
                          <button
                            type="button"
                            onClick={() => toggleCategory(category)}
                            className="flex items-center justify-between w-full text-left p-2 bg-white border border-gray-200 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                          >
                            <span className="font-medium text-gray-900">{category}</span>
                            {expandedCategories[category] ? (
                              <ChevronUp className="h-4 w-4 text-gray-500" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-gray-500" />
                            )}
                          </button>
                          
                          {expandedCategories[category] && (
                            <div className="mt-2 pl-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {skills.map(skill => (
                                <label key={skill} className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={formData.skills.includes(skill)}
                                    onChange={() => handleSkillToggle(skill)}
                                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                                  />
                                  <span className="ml-2 text-sm text-gray-700">{skill}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {formData.skills.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Selected Skills ({formData.skills.length}):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {formData.skills.map(skill => (
                            <span
                              key={skill}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-light text-primary"
                            >
                              {skill}
                              <button
                                type="button"
                                onClick={() => handleSkillToggle(skill)}
                                className="ml-1 h-3 w-3 text-primary hover:text-primary-dark"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <p className="mt-2 text-sm text-gray-500">
                      Select your skills to help contractors find you for relevant jobs. You can expand categories to see more options.
                    </p>
                  </div>
                )}

                {user.role === 'contractor' && (
                  <>
                    <div className="sm:col-span-2">
                      <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        id="company_name"
                        name="company_name"
                        required
                        value={formData.company_name}
                        onChange={handleChange}
                        className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="license_number" className="block text-sm font-medium text-gray-700">
                        License Number (Optional)
                      </label>
                      <input
                        type="text"
                        id="license_number"
                        name="license_number"
                        value={formData.license_number}
                        onChange={handleChange}
                        className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="company_description" className="block text-sm font-medium text-gray-700">
                        Company Description (Optional)
                      </label>
                      <textarea
                        id="company_description"
                        name="company_description"
                        rows={3}
                        value={formData.company_description}
                        onChange={handleChange}
                        placeholder="Describe your company, specialties, and what sets you apart"
                        className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="pt-6 border-t border-gray-200">
                {(() => {
                  const { completed, total } = getCompletionStatus();
                  const isComplete = completed === total;
                  
                  return (
                    <button
                      type="submit"
                      disabled={saving || !isComplete}
                      className={`w-full flex justify-center items-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${
                        isComplete && !saving
                          ? 'bg-primary hover:bg-primary-dark'
                          : 'bg-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {saving ? (
                        <>
                          <LoadingSpinner size="small" className="mr-2" />
                          Saving Profile...
                        </>
                      ) : isComplete ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Complete Profile & Continue
                        </>
                      ) : (
                        <>
                          <AlertCircle className="mr-2 h-4 w-4" />
                          Complete Required Fields ({completed}/{total})
                        </>
                      )}
                    </button>
                  );
                })()}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;