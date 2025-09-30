/**
 * Environment variable validator
 * Centralizes validation of required environment variables
 */

// Required in all environments
const ALWAYS_REQUIRED = [
  'MONGODB_URI',
  'JWT_SECRET',
  'NEXTAUTH_SECRET'
];

// Required only in production
const PRODUCTION_REQUIRED = [
  'NEXTAUTH_URL'
];

/**
 * Validates that all required environment variables are set
 * Throws error in production, logs warning in development
 */
export function validateEnvironmentVariables(): void {
  const missingVars: string[] = [];
  
  // Check variables required in all environments
  ALWAYS_REQUIRED.forEach(varName => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });
  
  // Check production-only variables
  if (process.env.NODE_ENV === 'production') {
    PRODUCTION_REQUIRED.forEach(varName => {
      if (!process.env[varName]) {
        missingVars.push(varName);
      }
    });
  }
  
  // Handle missing variables
  if (missingVars.length > 0) {
    const message = `Missing required environment variables: ${missingVars.join(', ')}`;
    
    if (process.env.NODE_ENV === 'production') {
      throw new Error(message);
    } else {
      console.warn(`WARNING: ${message}`);
      console.warn('Application may not function correctly without these variables');
    }
  }
}

// Export individual validation functions for specific checks
export function validateMongoDBUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI environment variable is not set');
    } else {
      console.warn('WARNING: MONGODB_URI environment variable is not set');
    }
  }
  return uri || '';
}

export function validateJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is not set');
    } else {
      console.warn('WARNING: JWT_SECRET environment variable is not set');
      return 'insecure-dev-secret-do-not-use-in-production';
    }
  }
  return secret;
}

export function validateNextAuthUrl(): string {
  const url = process.env.NEXTAUTH_URL;
  if (!url && process.env.NODE_ENV === 'production') {
    throw new Error('NEXTAUTH_URL environment variable is not set');
  }
  return url || 'http://localhost:3000';
}