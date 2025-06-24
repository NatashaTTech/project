import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[calc(100vh-16rem)] flex flex-col items-center justify-center text-center px-4 py-16">
      <AlertTriangle className="h-16 w-16 text-warning mb-6" />
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404 - Page Not Found</h1>
      <p className="text-lg text-gray-600 max-w-md mb-8">
        The page you are looking for might have been removed, had its name changed, 
        or is temporarily unavailable.
      </p>
      <Link
        to="/"
        className="rounded-md bg-primary px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-primary-dark transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;