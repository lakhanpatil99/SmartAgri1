# Farmer Authentication System

## Overview

The Smart Agriculture platform includes a comprehensive farmer authentication system with JWT-based authentication, secure password hashing, and persistent login sessions.

## Features

- **Secure Signup**: Password hashing with bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Persistent Sessions**: Login persists across browser sessions
- **Route Protection**: Protected API endpoints for authenticated farmers
- **Multi-language Support**: Language preference stored in user profile
- **Responsive UI**: Mobile-friendly authentication components

## API Endpoints

### POST /api/farmer/signup

Create a new farmer account.

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "password": "password123",
  "language": "en"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Farmer account created successfully",
  "data": {
    "_id": "farmer_id",
    "name": "John Doe",
    "phone": "+1234567890",
    "language": "en",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "A farmer with this phone number already exists"
}
```

### POST /api/farmer/login

Authenticate farmer and return JWT token.

**Request Body:**
```json
{
  "phone": "+1234567890",
  "password": "password123"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "farmer_id",
    "name": "John Doe",
    "phone": "+1234567890",
    "language": "en",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Invalid phone number or password"
}
```

## Protected Routes

### POST /api/soil

Adding soil data now requires authentication.

**Headers Required:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "moisture": 45,
  "temperature": 25,
  "humidity": 60
}
```

**Response (Unauthorized):**
```json
{
  "success": false,
  "message": "Authentication required. Please login to access this resource.",
  "error": "UNAUTHORIZED"
}
```

## Frontend Integration

### Authentication Context

The `AuthContext` provides authentication state and methods:

```typescript
const { 
  farmer,           // Current farmer data
  token,            // JWT token
  isAuthenticated,  // Boolean authentication status
  isLoading,        // Loading state
  login,            // Login function
  signup,           // Signup function
  logout,           // Logout function
  updateLanguage    // Update language preference
} = useAuth();
```

### Login Example

```typescript
const handleLogin = async () => {
  const result = await login(phone, password);
  if (result.success) {
    // User is now logged in
    console.log('Login successful');
  } else {
    // Show error message
    console.error(result.message);
  }
};
```

### Signup Example

```typescript
const handleSignup = async () => {
  const result = await signup(name, phone, password, language);
  if (result.success) {
    // User account created and logged in
    console.log('Account created successfully');
  } else {
    // Show error message
    console.error(result.message);
  }
};
```

## Security Features

### Password Security
- **bcrypt Hashing**: Passwords are hashed with bcrypt (cost factor 12)
- **Minimum Length**: Passwords must be at least 6 characters
- **No Plain Text**: Passwords are never stored in plain text

### JWT Security
- **Secret Key**: JWT signed with secret key (configurable via environment)
- **Expiration**: Tokens expire after 7 days (configurable)
- **Issuer/Audience**: Tokens include issuer and audience claims
- **Secure Storage**: Tokens stored in localStorage with automatic cleanup

### Route Protection
- **Middleware**: Authentication middleware protects sensitive routes
- **Token Validation**: JWT tokens are validated on each request
- **Automatic Headers**: Axios automatically includes Authorization header

## Environment Variables

Add these to your `.env.local` file:

```env
# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

## Database Schema

### Farmer Model
```typescript
interface IFarmer {
  _id: string;
  name: string;           // Required
  phone: string;          // Required, unique
  password: string;       // Required, hashed
  language: string;       // Default: 'en', enum: ['en', 'hi', 'mr']
  createdAt: Date;
  updatedAt: Date;
}
```

## UI Components

### AuthModal
- **Responsive Design**: Works on mobile and desktop
- **Form Validation**: Client-side validation with error messages
- **Loading States**: Visual feedback during API calls
- **Mode Switching**: Toggle between login and signup

### UserProfile
- **Profile Display**: Shows farmer name and phone
- **Language Selection**: Change language preference
- **Logout Function**: Secure logout with cleanup
- **Dropdown Menu**: Clean, accessible interface

## Usage Examples

### cURL Examples

**Signup:**
```bash
curl -X POST http://localhost:3000/api/farmer/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","phone":"+1234567890","password":"password123","language":"en"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/farmer/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+1234567890","password":"password123"}'
```

**Protected Route:**
```bash
curl -X POST http://localhost:3000/api/soil \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt_token>" \
  -d '{"moisture":45,"temperature":25,"humidity":60}'
```

### JavaScript Examples

**Using Axios:**
```javascript
// Login
const loginResponse = await axios.post('/api/farmer/login', {
  phone: '+1234567890',
  password: 'password123'
});

// Store token
localStorage.setItem('farmer_token', loginResponse.data.token);

// Use protected route
const soilResponse = await axios.post('/api/soil', {
  moisture: 45,
  temperature: 25,
  humidity: 60
}, {
  headers: {
    Authorization: `Bearer ${loginResponse.data.token}`
  }
});
```

## Error Handling

### Common Error Responses

**Validation Error:**
```json
{
  "success": false,
  "message": "Validation error",
  "error": "Phone number is required"
}
```

**Authentication Error:**
```json
{
  "success": false,
  "message": "Authentication required. Please login to access this resource.",
  "error": "UNAUTHORIZED"
}
```

**Server Error:**
```json
{
  "success": false,
  "message": "Login failed",
  "error": "Database connection error"
}
```

## Best Practices

1. **Environment Variables**: Always use environment variables for secrets
2. **Token Expiration**: Set appropriate token expiration times
3. **Password Strength**: Enforce strong password requirements
4. **Error Messages**: Provide clear, user-friendly error messages
5. **Loading States**: Show loading indicators during authentication
6. **Logout Cleanup**: Always clear tokens and data on logout
7. **HTTPS**: Use HTTPS in production for secure token transmission
