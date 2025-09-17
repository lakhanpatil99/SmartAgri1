import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from './jwt';

/**
 * Middleware to authenticate farmer requests
 * @param request - Next.js request object
 * @returns Authenticated farmer data or error response
 */
export function authenticateFarmer(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const farmer = authenticateRequest(authHeader);
  
  if (!farmer) {
    return NextResponse.json(
      {
        success: false,
        message: 'Authentication required. Please login to access this resource.',
        error: 'UNAUTHORIZED'
      },
      { status: 401 }
    );
  }
  
  return farmer;
}

/**
 * Higher-order function to wrap API routes with authentication
 * @param handler - API route handler function
 * @returns Wrapped handler with authentication
 */
export function withAuth(handler: (request: NextRequest, farmer: unknown) => Promise<NextResponse>) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const authHeader = request.headers.get('authorization');
    const farmer = authenticateRequest(authHeader);
    
    if (!farmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'Authentication required. Please login to access this resource.',
          error: 'UNAUTHORIZED'
        },
        { status: 401 }
      );
    }
    
    return handler(request, farmer);
  };
}
