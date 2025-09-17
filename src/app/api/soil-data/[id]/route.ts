import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';

// GET /api/soil-data/[id] - Get specific soil data entry
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const { id } = await params;
    const soilData = await SoilData.findById(id);
    
    if (!soilData) {
      return NextResponse.json(
        {
          success: false,
          message: 'Soil data not found'
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: soilData
    });
  } catch (error) {
    console.error('Error fetching soil data:', error);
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

// PUT /api/soil-data/[id] - Update specific soil data entry
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { moisture, temperature, humidity } = body;
    
    const { id } = await params;
    const soilData = await SoilData.findById(id);
    
    if (!soilData) {
      return NextResponse.json(
        {
          success: false,
          message: 'Soil data not found'
        },
        { status: 404 }
      );
    }
    
    // Update fields if provided
    if (moisture !== undefined) soilData.moisture = moisture;
    if (temperature !== undefined) soilData.temperature = temperature;
    if (humidity !== undefined) soilData.humidity = humidity;
    
    const updatedSoilData = await soilData.save();
    
    return NextResponse.json({
      success: true,
      message: 'Soil data updated successfully',
      data: updatedSoilData
    });
  } catch (error) {
    console.error('Error updating soil data:', error);
    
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
        message: 'Failed to update soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/soil-data/[id] - Delete specific soil data entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const { id } = await params;
    const soilData = await SoilData.findByIdAndDelete(id);
    
    if (!soilData) {
      return NextResponse.json(
        {
          success: false,
          message: 'Soil data not found'
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Soil data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting soil data:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to delete soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
