import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';
import { handleApiError } from '@/utils/errorHandler';
import { getMockSoilData } from '@/data/mockData';

// GET /api/soil-data - Get all soil data with optional filtering
export async function GET(request: NextRequest) {
  try {
    // Try to connect to MongoDB
    const db = await connectDB();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const skip = parseInt(searchParams.get('skip') || '0');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    // If MongoDB is unavailable (db is null), use mock data
    if (db === null) {
      console.log('Using mock soil data for GET /api/soil-data');
      const mockResult = getMockSoilData(limit, 1, sortOrder === 'desc' ? `-${sortBy}` : sortBy);
      
      return NextResponse.json({
        success: true,
        count: mockResult.data.length,
        total: mockResult.pagination.total,
        data: mockResult.data,
        isMockData: true
      });
    }
    
    // Build sort object
    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const soilData = await SoilData.find({})
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .select('moisture temperature humidity createdAt');
    
    const total = await SoilData.countDocuments({});
    
    return NextResponse.json({
      success: true,
      count: soilData.length,
      total,
      data: soilData
    });
  } catch (error) {
    console.error('Error fetching soil data:', error);
    
    // Handle MongoDB connection errors properly
    if (error instanceof Error && (error.message.includes('ECONNREFUSED') || error.message.includes('MongoNetworkError'))) {
      console.log('Falling back to mock data due to connection error');
      const { searchParams } = new URL(request.url);
      const limit = parseInt(searchParams.get('limit') || '100');
      const sortBy = searchParams.get('sortBy') || 'createdAt';
      const sortOrder = searchParams.get('sortOrder') || 'desc';
      
      const mockResult = getMockSoilData(limit, 1, sortOrder === 'desc' ? `-${sortBy}` : sortBy);
      
      return NextResponse.json({
        success: true,
        count: mockResult.data.length,
        total: mockResult.pagination.total,
        data: mockResult.data,
        isMockData: true
      });
    }
    
    // Improved error handling with specific error types
    if (error instanceof Error) {
      if (error.name === 'ValidationError') {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid query parameters',
            error: error.message
          },
          { status: 400 }
        );
      } else if (error.name === 'MongoServerError') {
        return NextResponse.json(
          {
            success: false,
            message: 'Database operation failed',
            error: 'Database error occurred'
          },
          { status: 503 }
        );
      }
    }
    
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/soil-data - Create new soil data entry
export async function POST(request: NextRequest) {
  try {
    // Try to connect to MongoDB
    const db = await connectDB();
    
    const body = await request.json();
    const { moisture, temperature, humidity } = body;
    
    // Validate required fields
    if (moisture === undefined || temperature === undefined || humidity === undefined) {
      return NextResponse.json(
        {
          success: false,
          message: 'Moisture, temperature, and humidity are required fields'
        },
        { status: 400 }
      );
    }
    
    // If MongoDB is unavailable (db is null), simulate successful creation with mock data
    if (db === null) {
      console.log('Using mock mode for POST /api/soil-data');
      
      // Create a mock response with the submitted data plus generated fields
      const mockResponse = {
        moisture,
        temperature,
        humidity,
        _id: `mock-soil-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return NextResponse.json(
        {
          success: true,
          message: 'Soil data created successfully (Mock Mode)',
          data: mockResponse,
          isMockData: true
        },
        { status: 201 }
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
        message: 'Soil data created successfully',
        data: savedSoilData
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating soil data:', error);
    
    // If there's a connection error, simulate success with mock data
    if (error instanceof Error && error.message.includes('ECONNREFUSED')) {
      console.log('Falling back to mock data due to connection error');
      
      try {
        const body = await request.json();
        const { moisture, temperature, humidity } = body;
        
        // Create a mock response
        const mockResponse = {
          moisture,
          temperature,
          humidity,
          _id: `mock-soil-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return NextResponse.json(
          {
            success: true,
            message: 'Soil data created successfully (Mock Mode)',
            data: mockResponse,
            isMockData: true
          },
          { status: 201 }
        );
      } catch (jsonError) {
        // Handle case where we can't parse the body again
        return NextResponse.json(
          {
            success: false,
            message: 'Failed to create soil data',
            error: 'Invalid request body'
          },
          { status: 400 }
        );
      }
    }
    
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
        message: 'Failed to create soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
