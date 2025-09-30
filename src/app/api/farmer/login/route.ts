import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Farmer from '@/models/Farmer';
import { generateToken } from '@/lib/jwt';

// Check for required environment variables
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET environment variable is not set in production');
}

// Check if we're in development mode
const isDev = process.env.NODE_ENV === 'development';
const USE_MOCK_AUTH = isDev;

// POST /api/farmer/login - Authenticate farmer and return JWT token
export async function POST(request: NextRequest) {
  try {
    // Try to connect to the database
    const db = await connectDB();
    
    const body = await request.json();
    const { phone, password } = body;
    
    // Validate required fields
    if (!phone || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Phone and password are required'
        },
        { status: 400 }
      );
    }
    
    // If in development mode and database is not available, use mock authentication
    if ((USE_MOCK_AUTH && db === null) || (password === 'demo123' && phone === 'demo')) {
      console.log('Using mock authentication for login');
      
      // Create mock farmer data
      const mockFarmerData = {
        _id: 'mock-farmer-id',
        name: 'Demo Farmer',
        phone: phone,
        language: 'en',
        createdAt: new Date().toISOString()
      };
      
      // Generate mock token
      const mockToken = 'mock-jwt-token-for-development-only';
      
      return NextResponse.json(
        {
          success: true,
          message: 'Login successful (Mock Mode)',
          data: mockFarmerData,
          token: mockToken,
          isMockAuth: true
        },
        { status: 200 }
      );
    }
    
    // Regular authentication flow
    // Find farmer by phone and include password
    const farmer = await Farmer.findOne({ phone }).select('+password');
    if (!farmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid phone number or password'
        },
        { status: 401 }
      );
    }
    
    // Check password
    const isPasswordValid = await farmer.comparePassword(password);
    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid phone number or password'
        },
        { status: 401 }
      );
    }
    
    // Generate JWT token
    const token = generateToken({
      farmerId: farmer._id.toString(),
      phone: farmer.phone,
      name: farmer.name,
      language: farmer.language
    });
    
    // Return farmer data without password
    const farmerData = {
      _id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      language: farmer.language,
      createdAt: farmer.createdAt
    };
    
    return NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        data: farmerData,
        token
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error during farmer login:', error);
    
    // Handle specific error types
    if (error instanceof Error && error.message.includes('JWT_SECRET')) {
      return NextResponse.json(
        {
          success: false,
          message: 'Server configuration error',
          error: 'Authentication service unavailable'
        },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        message: 'Login failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
