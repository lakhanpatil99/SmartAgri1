import { NextResponse } from 'next/server';

/**
 * Standard API error response format
 */
export interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  errors?: Record<string, string[]>;
  code?: string;
}

/**
 * Error handler for API routes
 * @param error The error object
 * @param defaultMessage Default message to show if error doesn't have one
 */
export function handleApiError(error: unknown, defaultMessage = 'An unexpected error occurred'): NextResponse<ErrorResponse> {
  console.error('API Error:', error);
  
  // Default error response
  let statusCode = 500;
  const errorResponse: ErrorResponse = {
    success: false,
    message: defaultMessage,
  };
  
  // Handle different error types
  if (error instanceof Error) {
    errorResponse.error = error.message;
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      statusCode = 400;
      errorResponse.message = 'Validation failed';
    }
    
    // Handle MongoDB errors
    if (error.name === 'MongoServerError') {
      statusCode = 503;
      errorResponse.message = 'Database operation failed';
      errorResponse.code = 'DB_ERROR';
    }
    
    // Handle authentication errors
    if (error.name === 'AuthenticationError') {
      statusCode = 401;
      errorResponse.message = 'Authentication failed';
      errorResponse.code = 'AUTH_ERROR';
    }
  }
  
  return NextResponse.json(errorResponse, { status: statusCode });
}