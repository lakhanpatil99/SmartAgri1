import { NextRequest, NextResponse } from 'next/server';
import { recommendCrop, recommendCropDetailed, getAllCropRecommendations } from '@/utils/recommendCrop';

// GET /api/recommend-crop - Get crop recommendation based on query parameters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const moisture = parseFloat(searchParams.get('moisture') || '');
    const temperature = parseFloat(searchParams.get('temperature') || '');
    const humidity = parseFloat(searchParams.get('humidity') || '');
    
    // Check if all parameters are provided
    if (isNaN(moisture) || isNaN(temperature) || isNaN(humidity)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing or invalid parameters. Please provide moisture, temperature, and humidity.',
          example: '/api/recommend-crop?moisture=45&temperature=28&humidity=65'
        },
        { status: 400 }
      );
    }
    
    const recommendation = recommendCropDetailed({
      moisture,
      temperature,
      humidity
    });
    
    return NextResponse.json({
      success: true,
      recommendation
    });
  } catch (error) {
    console.error('Error getting crop recommendation:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to get crop recommendation',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/recommend-crop - Get crop recommendation from request body
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { moisture, temperature, humidity } = body;
    
    // Validate required fields
    if (moisture === undefined || temperature === undefined || humidity === undefined) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields. Please provide moisture, temperature, and humidity.',
          required: ['moisture', 'temperature', 'humidity']
        },
        { status: 400 }
      );
    }
    
    const recommendation = recommendCropDetailed({
      moisture,
      temperature,
      humidity
    });
    
    return NextResponse.json({
      success: true,
      recommendation
    });
  } catch (error) {
    console.error('Error getting crop recommendation:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to get crop recommendation',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
