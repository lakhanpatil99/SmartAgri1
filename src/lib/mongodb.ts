import mongoose from 'mongoose';

// Check if we're in development mode
const isDev = process.env.NODE_ENV === 'development';
// Allow using mock data in development mode
const USE_MOCK_DATA = process.env.USE_MOCK_DATA === 'true';

import { validateMongoDBUri } from './env-validator';

// Validate MongoDB URI using centralized validator
const MONGODB_URI = validateMongoDBUri();

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isConnected: boolean;
  connectionAttempts: number;
  useMockData: boolean;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongoose || { 
  conn: null, 
  promise: null, 
  isConnected: false,
  connectionAttempts: 0,
  useMockData: USE_MOCK_DATA
};

if (!global.mongoose) {
  global.mongoose = cached;
}

/**
 * Connects to MongoDB using Mongoose with connection caching
 * Prevents multiple connections in development environment
 * Supports mock data mode for development
 * @returns Promise<mongoose> - The mongoose connection instance or null in mock mode
 */
async function connectDB(): Promise<typeof mongoose | null> {
  // If using mock data, return null to indicate mock mode
  if (cached.useMockData) {
    if (!cached.isConnected) {
      console.log('🔄 Using mock data mode - no MongoDB connection required');
      cached.isConnected = true;
    }
    return null;
  }

  // Return existing connection if available
  if (cached.conn) {
    return cached.conn;
  }

  // Limit connection attempts in development to reduce console spam
  const MAX_DEV_ATTEMPTS = 3;
  if (isDev && cached.connectionAttempts >= MAX_DEV_ATTEMPTS) {
    console.log('⚠️ Max MongoDB connection attempts reached in development mode');
    console.log('💡 Set USE_MOCK_DATA=true in .env.local to use mock data instead');
    return null;
  }

  // Create new connection if no promise exists
  if (!cached.promise) {
    cached.connectionAttempts++;
    
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
      console.log('✅ MongoDB connected successfully');
      cached.isConnected = true;
      return mongoose;
    }).catch((error) => {
      if (isDev) {
        console.log('❌ MongoDB connection failed - this is normal if you don\'t have MongoDB running locally');
        console.log('💡 Set USE_MOCK_DATA=true in .env.local to use mock data instead');
      } else {
        console.error('❌ MongoDB connection error:', error);
        // In production, we should handle this more gracefully
        if (process.env.NODE_ENV === 'production') {
          // Log the error for monitoring systems to pick up
          console.error('CRITICAL: Failed to connect to MongoDB in production environment');
        }
      }
      
      cached.promise = null;
      
      // Only retry in production or if we haven't reached max attempts
      if (!isDev || cached.connectionAttempts < MAX_DEV_ATTEMPTS) {
        setTimeout(() => {
          console.log('Retrying MongoDB connection...');
          connectDB();
        }, 5000);
      }
      
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    // Don't log detailed errors in development mode to reduce console spam
    if (!isDev) {
      console.error('❌ Failed to establish MongoDB connection:', error);
    }
    throw error;
  }

  return cached.conn;
}

export default connectDB;
