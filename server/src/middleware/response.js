// Helper function to format MongoDB documents
const formatResponse = (doc) => {
  if (!doc) return null;
  return {
    ...doc,
    id: doc._id?.toString() || doc.id,
    _id: undefined
  };
};

// Response utility functions
const sendSuccess = (res, data, statusCode = 200) => {
  const response = {
    data: data,
    error: null
  };
  res.status(statusCode).json(response);
};

const sendError = (res, error, statusCode = 500) => {
  const response = {
    data: null,
    error: error
  };
  res.status(statusCode).json(response);
};

// Error handling middleware
const errorHandler = (error, req, res, next) => {
  console.error('Error:', error);
  
  // Handle specific error types
  if (error.name === 'ValidationError') {
    return sendError(res, 'Validation failed', 400);
  }
  
  if (error.name === 'CastError') {
    return sendError(res, 'Invalid ID format', 400);
  }
  
  if (error.message.includes('duplicate key')) {
    return sendError(res, 'Resource already exists', 409);
  }
  
  // Default error
  sendError(res, 'Internal server error', 500);
};

// Not found middleware
const notFoundHandler = (req, res) => {
  sendError(res, `Route ${req.originalUrl} not found`, 404);
};

module.exports = {
  formatResponse,
  sendSuccess,
  sendError,
  errorHandler,
  notFoundHandler
};