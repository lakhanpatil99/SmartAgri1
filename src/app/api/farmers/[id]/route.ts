import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Farmer from '@/models/Farmer';

// GET /api/farmers/[id] - Get a specific farmer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const { id } = await params;
    const farmer = await Farmer.findById(id);
    
    if (!farmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'Farmer not found'
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: farmer
    });
  } catch (error) {
    console.error('Error fetching farmer:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch farmer',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PUT /api/farmers/[id] - Update a specific farmer
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { name, phone, language } = body;
    
    const { id } = await params;
    const farmer = await Farmer.findById(id);
    
    if (!farmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'Farmer not found'
        },
        { status: 404 }
      );
    }
    
    // Update fields if provided
    if (name) farmer.name = name;
    if (phone) farmer.phone = phone;
    if (language) farmer.language = language;
    
    const updatedFarmer = await farmer.save();
    
    return NextResponse.json({
      success: true,
      message: 'Farmer updated successfully',
      data: updatedFarmer
    });
  } catch (error) {
    console.error('Error updating farmer:', error);
    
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
        message: 'Failed to update farmer',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/farmers/[id] - Delete a specific farmer
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const { id } = await params;
    const farmer = await Farmer.findByIdAndDelete(id);
    
    if (!farmer) {
      return NextResponse.json(
        {
          success: false,
          message: 'Farmer not found'
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Farmer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting farmer:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to delete farmer',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
