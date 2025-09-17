// Irrigation Schedule Data Model
export interface IrrigationSchedule {
  id: string;
  title: string;
  start: Date;
  end: Date;
  duration: number; // in minutes
  zone: string;
  waterAmount: number; // in liters or gallons
}

// Mock data store (to be replaced with actual database)
let schedules: IrrigationSchedule[] = [
  {
    id: '1',
    title: 'Water Zone A',
    start: new Date(new Date().setHours(6, 0, 0, 0)),
    end: new Date(new Date().setHours(6, 30, 0, 0)),
    duration: 30,
    zone: 'Zone A',
    waterAmount: 50
  },
  {
    id: '2',
    title: 'Water Zone B',
    start: new Date(new Date().setHours(7, 0, 0, 0)),
    end: new Date(new Date().setHours(7, 45, 0, 0)),
    duration: 45,
    zone: 'Zone B',
    waterAmount: 75
  },
  {
    id: '3',
    title: 'Water Zone C',
    start: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(6, 0, 0, 0),
    end: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(6, 30, 0, 0),
    duration: 30,
    zone: 'Zone C',
    waterAmount: 45
  }
];

// Data access methods
export const getSchedules = (): IrrigationSchedule[] => {
  return schedules;
};

export const getScheduleById = (id: string): IrrigationSchedule | undefined => {
  return schedules.find(schedule => schedule.id === id);
};

export const createSchedule = (schedule: Omit<IrrigationSchedule, 'id'>): IrrigationSchedule => {
  const newSchedule = {
    ...schedule,
    id: Date.now().toString()
  };
  schedules.push(newSchedule);
  return newSchedule;
};

export const updateSchedule = (id: string, schedule: Partial<IrrigationSchedule>): IrrigationSchedule | null => {
  const index = schedules.findIndex(s => s.id === id);
  if (index === -1) return null;
  
  schedules[index] = { ...schedules[index], ...schedule };
  return schedules[index];
};

export const deleteSchedule = (id: string): boolean => {
  const initialLength = schedules.length;
  schedules = schedules.filter(schedule => schedule.id !== id);
  return schedules.length < initialLength;
};