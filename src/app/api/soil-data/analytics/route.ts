import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';

// GET /api/soil-data/analytics - Get soil data analytics and statistics
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const hours = parseInt(searchParams.get('hours') || '24'); // Default to last 24 hours
    const startDate = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    // Get recent data within the specified time range
    const recentData = await SoilData.find({
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });
    
    if (recentData.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No soil data found for the specified time range',
        analytics: {
          count: 0,
          timeRange: `${hours} hours`,
          averages: null,
          ranges: null,
          latest: null
        }
      });
    }
    
    // Calculate statistics
    const moistureValues = recentData.map(d => d.moisture);
    const temperatureValues = recentData.map(d => d.temperature);
    const humidityValues = recentData.map(d => d.humidity);
    
    const analytics = {
      count: recentData.length,
      timeRange: `${hours} hours`,
      averages: {
        moisture: Number((moistureValues.reduce((a, b) => a + b, 0) / moistureValues.length).toFixed(2)),
        temperature: Number((temperatureValues.reduce((a, b) => a + b, 0) / temperatureValues.length).toFixed(2)),
        humidity: Number((humidityValues.reduce((a, b) => a + b, 0) / humidityValues.length).toFixed(2))
      },
      ranges: {
        moisture: {
          min: Math.min(...moistureValues),
          max: Math.max(...moistureValues)
        },
        temperature: {
          min: Math.min(...temperatureValues),
          max: Math.max(...temperatureValues)
        },
        humidity: {
          min: Math.min(...humidityValues),
          max: Math.max(...humidityValues)
        }
      },
      latest: {
        moisture: recentData[0].moisture,
        temperature: recentData[0].temperature,
        humidity: recentData[0].humidity,
        timestamp: recentData[0].createdAt
      }
    };
    
    return NextResponse.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Error fetching soil data analytics:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch soil data analytics',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
