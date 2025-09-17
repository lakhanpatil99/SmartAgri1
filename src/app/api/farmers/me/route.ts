import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { verifyToken } from '@/lib/jwt';
import Farmer from '@/models/Farmer';

// GET /api/farmers/me - Get current farmer's profile
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'No token provided' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Find farmer by ID from token
    const farmer = await Farmer.findById(decoded.farmerId).select('-password');
    
    if (!farmer) {
      return NextResponse.json(
        { success: false, message: 'Farmer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      farmer: {
        _id: farmer._id,
        name: farmer.name,
        phone: farmer.phone,
        language: farmer.language || 'en',
        createdAt: farmer.createdAt
      }
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/farmers/me - Update current farmer's profile
export async function PUT(request: NextRequest) {
  try {
    await connectDB();

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'No token provided' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { language } = body;

    // Validate language
    const validLanguages = ['en', 'hi', 'mr'];
    if (language && !validLanguages.includes(language)) {
      return NextResponse.json(
        { success: false, message: 'Invalid language. Must be en, hi, or mr' },
        { status: 400 }
      );
    }

    // Update farmer
    const updateData: { language?: string } = {};
    if (language) updateData.language = language;

    const farmer = await Farmer.findByIdAndUpdate(
      decoded.farmerId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!farmer) {
      return NextResponse.json(
        { success: false, message: 'Farmer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      farmer: {
        _id: farmer._id,
        name: farmer.name,
        phone: farmer.phone,
        language: farmer.language || 'en',
        createdAt: farmer.createdAt
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
