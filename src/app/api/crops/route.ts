import { NextResponse } from 'next/server';
import { getAllCropRecommendations } from '@/utils/recommendCrop';

// GET /api/crops - Get all available crop recommendations with their conditions
export async function GET() {
  try {
    const crops = getAllCropRecommendations();
    
    return NextResponse.json({
      success: true,
      crops,
      total: crops.length,
      description: 'Available crop recommendations based on soil and weather conditions'
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch crop recommendations',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
