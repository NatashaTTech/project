import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Edit, HardHat, Briefcase, UserCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../lib/authClient';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import ProfileImageUpload from '../../components/profile/ProfileImageUpload';
import { SKILL_CATEGORIES } from '../../utils/skills';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

const ProfilePage = () => {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    const fetchProfile = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const token = localStorage.getItem('WorkCircle_token');
        
        const response = await fetch(`${API_BASE_URL}/profiles/user/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) throw new Error('Failed to fetch profile');
        
        const result = await response.json();
        const data = result.data;
        setProfile(data);
        setFormData({
          name: data.name || '',
          phone: data.phone || '',
          bio: data.bio || '',
          address: data.address || '',
          skills: data.skills || [],
          company_name: data.company_name || '',
          company_description: data.company_description || '',
          license_number: data.license_number || '',
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError(error instanceof Error ? error.message : 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [user]);
  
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
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    
    setSaving(true);
    setError(null);
    
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('WorkCircle_token');
      
      const response = await fetch(`${API_BASE_URL}/profiles/${profile.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          bio: formData.bio,
          address: formData.address,
          skills: formData.skills,
          company_name: formData.company_name,
          company_description: formData.company_description,
          license_number: formData.license_number,
        })
      });
      
      if (!response.ok) throw new Error('Failed to update profile');
      
      setProfile(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ...formData,
        };
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to update profile');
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
      <div className="flex items-center justify-center min-h-[calc(100vh-16rem)]">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">{error || 'Profile not found'}</p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <Link
          to={profile.role === 'contractor' ? '/contractor' : '/laborer'}
          className="inline-flex items-center text-gray-700 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">My Profile</h1>
          
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm leading-5 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:border-primary focus:shadow-outline-blue transition-colors"
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit Profile
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm leading-5 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:border-primary focus:shadow-outline-blue transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
        
        <div className="px-6 py-6">
          {error && (
            <div className="mb-4 bg-error-light text-error p-3 rounded-md">
              {error}
            </div>
          )}
          
          {!isEditing ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center">
                <div className="sm:mr-6 mb-4 sm:mb-0">
                  <ProfileImageUpload
                    currentImageUrl={profile.profile_image_url}
                    onImageUpload={handleImageUpload}
                    loading={uploadingImage}
                    editable={false}
                  />
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
                  <p className="text-gray-500">
                    {profile.role === 'contractor' ? 'Contractor' : 'Laborer'}
                  </p>
                  {profile.rating !== null && (
                    <div className="mt-1 flex items-center">
                      <span className="text-yellow-400">★</span>
                      <span className="ml-1 text-gray-700">{profile.rating} / 5</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900">Contact Information</h3>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="mt-1 text-gray-900">{user?.email || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone</p>
                    <p className="mt-1 text-gray-900">{profile.phone || 'Not provided'}</p>
                  </div>
                  
                  <div className="sm:col-span-2">
                    <p className="text-sm font-medium text-gray-500">Address</p>
                    <p className="mt-1 text-gray-900">{profile.address || 'Not provided'}</p>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-medium text-gray-900">About</h3>
                <p className="mt-3 text-gray-700 whitespace-pre-wrap">
                  {profile.bio || 'No bio provided yet.'}
                </p>
              </div>
              
              {profile.role === 'laborer' && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-900">Skills</h3>
                  {profile.skills && profile.skills.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {profile.skills.map((skill, index) => (
                        <span 
                          key={index} 
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-light text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-gray-500">No skills listed yet.</p>
                  )}
                </div>
              )}
              
              {profile.role === 'contractor' && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-900">Company Information</h3>
                  <div className="mt-3 space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Company Name</p>
                      <p className="mt-1 text-gray-900">{profile.company_name || 'Not provided'}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-500">License Number</p>
                      <p className="mt-1 text-gray-900">{profile.license_number || 'Not provided'}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-500">Company Description</p>
                      <p className="mt-1 text-gray-700 whitespace-pre-wrap">
                        {profile.company_description || 'No company description provided yet.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center items-center mb-6">
                <ProfileImageUpload
                  currentImageUrl={profile.profile_image_url}
                  onImageUpload={handleImageUpload}
                  loading={uploadingImage}
                  editable={true}
                />
              </div>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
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
                    value={user?.email || ''}
                    disabled
                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-gray-50"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Contact support to change your email address
                  </p>
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    rows={4}
                    value={formData.bio}
                    onChange={handleChange}
                    className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                
                {profile.role === 'laborer' && (
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Skills (Select all that apply)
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
                  </div>
                )}
                
                {profile.role === 'contractor' && (
                  <>
                    <div className="sm:col-span-2">
                      <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                        Company Name
                      </label>
                      <input
                        type="text"
                        id="company_name"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleChange}
                        className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div className="sm:col-span-2">
                      <label htmlFor="license_number" className="block text-sm font-medium text-gray-700">
                        License Number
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
                        Company Description
                      </label>
                      <textarea
                        id="company_description"
                        name="company_description"
                        rows={4}
                        value={formData.company_description}
                        onChange={handleChange}
                        className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                        placeholder="Tell us about your company..."
                      />
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-70"
                >
                  {saving ? (
                    <LoadingSpinner size="small" className="mr-2" />
                  ) : (
                    <Check className="mr-1 h-4 w-4" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;