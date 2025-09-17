import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';
import { generateSingleSoilData } from '@/utils/generateSoilData';

// POST /api/simulate - Generate and save random soil data
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const count = parseInt(searchParams.get('count') || '1');
    
    // Validate count parameter
    if (count < 1 || count > 100) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          message: 'Count must be between 1 and 100'
        },
        { status: 400 }
      );
    }
    
    const generatedDataArray = [];
    
    // Generate random soil data
    for (let i = 0; i < count; i++) {
      const singleData = generateSingleSoilData();
      
      const soilData = new SoilData({
        moisture: singleData.moisture,
        temperature: singleData.temperature,
        humidity: singleData.humidity,
        ph: singleData.ph,
        nitrogen: singleData.nitrogen,
        phosphorus: singleData.phosphorus,
        potassium: singleData.potassium
      });
      
      const savedData = await soilData.save();
      generatedDataArray.push(savedData);
    }
    
    return NextResponse.json(
      {
        success: true,
        data: generatedDataArray,
        message: `Successfully generated ${count} soil data entries`,
        summary: {
          count: generatedDataArray.length,
          moistureRange: '20-80%',
          temperatureRange: '15-35 C',
          humidityRange: '30-70%',
          phRange: '5.5-8.5',
          nitrogenRange: '10-80 ppm',
          phosphorusRange: '10-70 ppm',
          potassiumRange: '15-90 ppm'
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error generating soil data:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to generate soil data',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/simulate - Get simulation status and recent data
export async function GET() {
  try {
    await connectDB();
    
    // Get recent simulated data (last 10 entries)
    const recentData = await SoilData.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .select('moisture temperature humidity ph nitrogen phosphorus potassium createdAt');
    
    // Calculate statistics
    const totalCount = await SoilData.countDocuments({});
    
    const stats = {
      totalEntries: totalCount,
      recentEntries: recentData.length,
      latestEntry: recentData[0] || null,
      ranges: {
        moisture: '20-80%',
        temperature: '15-35°C',
        humidity: '30-70%',
        ph: '5.5-8.5',
        nitrogen: '10-80 ppm',
        phosphorus: '10-70 ppm',
        potassium: '15-90 ppm'
      }
    };
    
    return NextResponse.json({
      success: true,
      data: recentData,
      stats,
      message: 'Simulation status retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching simulation status:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to fetch simulation status',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
