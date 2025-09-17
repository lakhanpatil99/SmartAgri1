import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';
import { authenticateFarmer } from '@/lib/authMiddleware';

// GET /api/soil - Fetch last 5 soil entries sorted by createdAt desc
export async function GET() {
  try {
    await connectDB();
    
    const soilData = await SoilData.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select('moisture temperature humidity ph nitrogen phosphorus potassium createdAt');
    
    return NextResponse.json({
      success: true,
      data: soilData,
      message: 'Last 5 soil entries fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching soil data:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to fetch soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/soil - Add new soil data (moisture, temperature, humidity) - Protected route
export async function POST(request: NextRequest) {
  try {
    // Authenticate farmer
    const authResult = authenticateFarmer(request);
    if (authResult instanceof NextResponse) {
      return authResult; // Return authentication error
    }
    const farmer = authResult;
    
    await connectDB();
    
    const body = await request.json();
    const { moisture, temperature, humidity, ph, nitrogen, phosphorus, potassium } = body;
    
    // Validate required fields
    if (moisture === undefined || temperature === undefined || humidity === undefined) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          message: 'Moisture, temperature, and humidity are required fields'
        },
        { status: 400 }
      );
    }
    
    // Validate data types and ranges
    if (typeof moisture !== 'number' || typeof temperature !== 'number' || typeof humidity !== 'number') {
      return NextResponse.json(
        {
          success: false,
          data: null,
          message: 'Moisture, temperature, and humidity must be numbers'
        },
        { status: 400 }
      );
    }
    
    const soilData = new SoilData({
      moisture,
      temperature,
      humidity
    });
    
    const savedSoilData = await soilData.save();
    
    return NextResponse.json(
      {
        success: true,
        data: savedSoilData,
        message: 'Soil data added successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating soil data:', error);
    
    // Handle validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        {
          success: false,
          data: null,
          message: 'Validation error: ' + error.message
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to add soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
