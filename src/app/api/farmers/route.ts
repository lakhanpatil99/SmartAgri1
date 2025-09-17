import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Farmer from '@/models/Farmer';

// GET /api/farmers - Get all farmers
export async function GET() {
  try {
    await connectDB();
    
    const farmers = await Farmer.find({}).select('name phone language createdAt').sort({ createdAt: -1 });
    
    return NextResponse.json({
      success: true,
      count: farmers.length,
      data: farmers
    });
  } catch (error) {
    console.error('Error fetching farmers:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch farmers',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/farmers - Create a new farmer
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { name, phone, language = 'en' } = body;
    
    // Validate required fields
    if (!name || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name and phone are required fields'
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
    
    const farmer = new Farmer({
      name,
      phone,
      language
    });
    
    const savedFarmer = await farmer.save();
    
    return NextResponse.json(
      {
        success: true,
        message: 'Farmer created successfully',
        data: savedFarmer
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating farmer:', error);
    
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
        message: 'Failed to create farmer',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
