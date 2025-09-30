import jwt from 'jsonwebtoken';
import { validateJwtSecret } from './env-validator';

// Use centralized validator for JWT secret
const JWT_SECRET = validateJwtSecret();
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface JWTPayload {
  farmerId: string;
  phone: string;
  name: string;
  language: string;
}

/**
 * Generate JWT token for farmer
 * @param payload - Farmer data to encode in token
 * @returns JWT token string
 */
export function generateToken(payload: JWTPayload): string {
  if (!JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot generate token: JWT_SECRET is not defined in production');
    } else {
      console.warn('Using insecure fallback secret for development only');
      return jwt.sign(payload, 'insecure-dev-secret-do-not-use-in-production', {
        expiresIn: JWT_EXPIRES_IN,
        issuer: 'smart-agri',
        audience: 'farmers'
      } as jwt.SignOptions);
    }
  }
  
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'smart-agri',
    audience: 'farmers'
  } as jwt.SignOptions);
}

/**
 * Verify and decode JWT token
 * @param token - JWT token to verify
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token: string): JWTPayload | null {
  // Support mock token in development
  if (process.env.NODE_ENV === 'development' && token === 'mock-jwt-token-for-development-only') {
    return {
      farmerId: 'mock-farmer-id',
      name: 'Demo Farmer',
      phone: 'demo',
      language: 'en'
    };
  }

  try {
    if (!JWT_SECRET) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET is not defined in production environment');
      } else {
        // In development, use fallback secret (same as in generateToken)
        console.warn('Using insecure fallback secret for development only');
        const decoded = jwt.verify(token, 'insecure-dev-secret-do-not-use-in-production', {
          issuer: 'smart-agri',
          audience: 'farmers'
        } as jwt.VerifyOptions) as JWTPayload;
        return decoded;
      }
    }
    
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'smart-agri',
      audience: 'farmers'
    } as jwt.VerifyOptions) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}

/**
 * Extract token from Authorization header
 * @param authHeader - Authorization header value
 * @returns Token string or null
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
}

/**
 * Create authentication middleware for API routes
 * @param req - Next.js request object
 * @returns Decoded farmer data or null
 */
export function authenticateRequest(authHeader: string | null): JWTPayload | null {
  const token = extractTokenFromHeader(authHeader);
  if (!token) {
    return null;
  }
  return verifyToken(token);
}
