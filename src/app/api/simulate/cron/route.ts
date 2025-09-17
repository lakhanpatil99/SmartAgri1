import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import SoilData from '@/models/SoilData';
import { generateSingleSoilData, generateRealisticSoilData } from '@/utils/generateSoilData';

// POST /api/simulate/cron - Simulate cron job for auto-generating soil data
export async function POST() {
  try {
    await connectDB();
    
    // Generate realistic soil data (with correlations)
    const soilData = generateRealisticSoilData();
    
    // Save to database
    const newSoilData = new SoilData(soilData);
    const savedData = await newSoilData.save();
    
    // Get recent data count for dashboard
    const recentCount = await SoilData.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });
    
    return NextResponse.json(
      {
        success: true,
        data: savedData,
        message: 'Soil data generated and saved successfully',
        dashboard: {
          recentEntries24h: recentCount,
          timestamp: new Date().toISOString()
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in cron simulation:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to generate soil data in cron simulation',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/simulate/cron - Get cron job status and next execution info
export async function GET() {
  try {
    await connectDB();
    
    // Get the most recent entry
    const latestEntry = await SoilData.findOne({})
      .sort({ createdAt: -1 })
      .select('createdAt');
    
    // Calculate time since last entry
    const now = new Date();
    const lastEntryTime = latestEntry?.createdAt || new Date(0);
    const timeSinceLastEntry = now.getTime() - lastEntryTime.getTime();
    const minutesSinceLastEntry = Math.floor(timeSinceLastEntry / (1000 * 60));
    
    // Get count of entries in last 5 minutes
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const recentEntries = await SoilData.countDocuments({
      createdAt: { $gte: fiveMinutesAgo }
    });
    
    return NextResponse.json({
      success: true,
      cron: {
        lastEntry: latestEntry?.createdAt || null,
        minutesSinceLastEntry,
        recentEntries5min: recentEntries,
        nextRecommendedExecution: Math.max(0, 5 - minutesSinceLastEntry),
        status: minutesSinceLastEntry < 5 ? 'recent' : 'ready'
      },
      message: 'Cron job status retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching cron status:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Failed to fetch cron job status',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
