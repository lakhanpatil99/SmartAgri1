import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Farmer from '@/models/Farmer';
import { generateToken } from '@/lib/jwt';

// POST /api/auth/register - Create new farmer account
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { name, phone, password, language = 'en' } = body;
    
    // Validate required fields
    if (!name || !phone || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name, phone, and password are required fields'
        },
        { status: 400 }
      );
    }
    
    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'Password must be at least 6 characters long'
        },
        { status: 400 }
      );
    }
    
    // Check if farmer with this phone already exists
    const existingFarmer = await Farmer.findOne({ phone });
    if (existingFarmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'A farmer with this phone number already exists'
        },
        { status: 409 }
      );
    }
    
    // Create new farmer
    const farmer = new Farmer({
      name,
      phone,
      password,
      language
    });
    
    const savedFarmer = await farmer.save();
    
    // Generate JWT token
    const token = generateToken({
      farmerId: savedFarmer._id.toString(),
      phone: savedFarmer.phone,
      name: savedFarmer.name,
      language: savedFarmer.language
    });
    
    // Return farmer data without password
    const farmerData = {
      _id: savedFarmer._id,
      name: savedFarmer.name,
      phone: savedFarmer.phone,
      language: savedFarmer.language,
      createdAt: savedFarmer.createdAt
    };
    
    return NextResponse.json(
      {
        success: true,
        message: 'Farmer account created successfully',
        data: farmerData,
        token
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating farmer account:', error);
    
    // Handle validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation error',
          error: error.message
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to create farmer account',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
