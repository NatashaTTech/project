import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X, AlertCircle } from 'lucide-react';

interface ProfileImageUploadProps {
  currentImageUrl?: string | null;
  onImageUpload: (file: File) => Promise<void>;
  loading?: boolean;
  className?: string;
  onUploadSuccess?: () => void;
  editable?: boolean;
}

const ProfileImageUpload = ({ 
  currentImageUrl, 
  onImageUpload, 
  loading = false,
  className = "",
  onUploadSuccess,
  editable = true
}: ProfileImageUploadProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear preview when currentImageUrl changes (after successful upload)
  useEffect(() => {
    if (currentImageUrl && previewUrl) {
      setPreviewUrl(null);
    }
  }, [currentImageUrl]);

  const validateFile = (file: File): string | null => {
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return 'Only image files are allowed (JPEG, PNG, GIF, WebP)';
    }

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return 'File size must be less than 5MB';
    }

    return null;
  };

  const handleFileSelect = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    onImageUpload(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const clearPreview = () => {
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getImageUrl = () => {
    if (previewUrl) return previewUrl;
    if (currentImageUrl) {
      // Handle both relative and absolute URLs
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      // Remove /api from base URL for static file serving
      const staticBaseUrl = baseUrl.replace('/api', '');
      const fullUrl = currentImageUrl.startsWith('http') 
        ? currentImageUrl 
        : `${staticBaseUrl}${currentImageUrl}`;
      return fullUrl;
    }
    return null;
  };

  const imageUrl = getImageUrl();

  return (
    <div className={`relative ${className}`}>
      <div
        className={`relative w-32 h-32 rounded-full border-2 border-dashed transition-colors ${
          dragOver 
            ? 'border-primary bg-primary-light' 
            : 'border-gray-300 hover:border-gray-400'
        } ${loading ? 'opacity-50' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {imageUrl ? (
          <div className="relative w-full h-full">
            <img
              src={imageUrl}
              alt="Profile"
              className="w-full h-full object-cover rounded-full"
            />
            {!loading && editable && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 rounded-full flex items-center justify-center transition-all group"
              >
                <Camera className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            )}
            {previewUrl && editable && (
              <button
                type="button"
                onClick={clearPreview}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : editable ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="w-full h-full flex flex-col items-center justify-center text-gray-500 hover:text-gray-700 transition-colors disabled:cursor-not-allowed"
          >
            <Upload className="w-8 h-8 mb-2" />
            <span className="text-sm font-medium">Upload Photo</span>
            <span className="text-xs text-gray-400">or drag & drop</span>
          </button>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
            <Upload className="w-8 h-8 mb-2" />
            <span className="text-sm font-medium">No Photo</span>
          </div>
        )}
        
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {error && (
        <div className="mt-2 flex items-center text-red-600 text-sm">
          <AlertCircle className="w-4 h-4 mr-1" />
          <span>{error}</span>
        </div>
      )}

      {editable && (
        <p className="mt-2 text-xs text-gray-500 text-center">
          Max size: 5MB. Formats: JPEG, PNG, GIF, WebP
        </p>
      )}
    </div>
  );
};

export default ProfileImageUpload;