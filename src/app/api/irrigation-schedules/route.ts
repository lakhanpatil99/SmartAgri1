import { NextRequest, NextResponse } from 'next/server';
import { 
  getSchedules, 
  getScheduleById, 
  createSchedule, 
  updateSchedule, 
  deleteSchedule,
  IrrigationSchedule
} from './models';

// GET all schedules
export async function GET(request: NextRequest) {
  try {
    const schedules = getSchedules();
    return NextResponse.json(schedules);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
  }
}

// POST new schedule
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.title || !data.start || !data.duration || !data.zone) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      );
    }
    
    // Convert string dates to Date objects if needed
    const schedule = {
      ...data,
      start: new Date(data.start),
      end: new Date(data.end || new Date(new Date(data.start).getTime() + data.duration * 60000))
    };
    
    const newSchedule = createSchedule(schedule);
    return NextResponse.json(newSchedule, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 });
  }
}