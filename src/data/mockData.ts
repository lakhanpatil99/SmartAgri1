/**
 * Mock data for development when MongoDB is unavailable
 */

export interface MockSoilData {
  _id: string;
  farmerId: string;
  location: string;
  soilType: string;
  pH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  createdAt: string;
  updatedAt: string;
}

// Generate mock soil data entries
export const mockSoilData: MockSoilData[] = [
  {
    _id: 'mock-soil-1',
    farmerId: 'mock-farmer-1',
    location: 'North Field',
    soilType: 'Clay Loam',
    pH: 6.8,
    nitrogen: 45,
    phosphorus: 32,
    potassium: 21,
    temperature: 28,
    humidity: 65,
    rainfall: 120,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'mock-soil-2',
    farmerId: 'mock-farmer-1',
    location: 'South Field',
    soilType: 'Sandy Loam',
    pH: 7.2,
    nitrogen: 38,
    phosphorus: 28,
    potassium: 25,
    temperature: 30,
    humidity: 58,
    rainfall: 95,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'mock-soil-3',
    farmerId: 'mock-farmer-2',
    location: 'East Field',
    soilType: 'Silt Loam',
    pH: 6.5,
    nitrogen: 52,
    phosphorus: 35,
    potassium: 28,
    temperature: 27,
    humidity: 70,
    rainfall: 150,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'mock-soil-4',
    farmerId: 'mock-farmer-2',
    location: 'West Field',
    soilType: 'Clay',
    pH: 6.2,
    nitrogen: 48,
    phosphorus: 30,
    potassium: 22,
    temperature: 26,
    humidity: 72,
    rainfall: 160,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Mock farmer data
export interface MockFarmer {
  _id: string;
  name: string;
  email: string;
  location: string;
  farmSize: number;
  createdAt: string;
  updatedAt: string;
}

export const mockFarmers: MockFarmer[] = [
  {
    _id: 'mock-farmer-1',
    name: 'John Doe',
    email: 'john@example.com',
    location: 'Maharashtra',
    farmSize: 5.5,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'mock-farmer-2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    location: 'Karnataka',
    farmSize: 8.2,
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Helper functions to work with mock data
export function getMockSoilData(limit: number = 10, page: number = 1, sort: string = '-createdAt') {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const sortedData = [...mockSoilData];
  
  // Sort data if needed
  if (sort) {
    const isDesc = sort.startsWith('-');
    const field = isDesc ? sort.substring(1) : sort;
    sortedData.sort((a, b) => {
      const valA = a[field as keyof typeof a];
      const valB = b[field as keyof typeof b];
      return isDesc ? (valB > valA ? 1 : -1) : (valA > valB ? 1 : -1);
    });
  }
  
  return {
    data: sortedData.slice(startIndex, endIndex),
    pagination: {
      total: mockSoilData.length,
      page,
      limit,
      pages: Math.ceil(mockSoilData.length / limit)
    }
  };
}

export function getMockFarmerById(id: string) {
  return mockFarmers.find(farmer => farmer._id === id) || null;
}