# 🌱 Smart Agriculture Platform

A modern full-stack Next.js application for smart agriculture management, built with TypeScript, Tailwind CSS, and integrated with MongoDB, NextAuth.js, and internationalization support.

## 🚀 Features

- **Next.js 15** with App Router and TypeScript
- **Tailwind CSS** for modern, responsive UI design
- **MongoDB** with Mongoose for database management
- **NextAuth.js** for authentication
- **i18next** for internationalization (English/Spanish)
- **Axios** for HTTP requests
- **Full-stack** development ready

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, MongoDB, Mongoose
- **Authentication**: NextAuth.js
- **Internationalization**: i18next, react-i18next
- **HTTP Client**: Axios
- **Development**: ESLint, TypeScript

## 📦 Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd smart-agri
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/smart-agri
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

## 🚀 Getting Started

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts  # NextAuth API routes
│   │   ├── farmers/
│   │   │   ├── route.ts                 # Farmers CRUD operations
│   │   │   └── [id]/route.ts            # Individual farmer operations
│   │   ├── soil-data/
│   │   │   ├── route.ts                 # Soil data CRUD operations
│   │   │   ├── [id]/route.ts            # Individual soil data operations
│   │   │   └── analytics/route.ts       # Soil data analytics
│   │   ├── soil/
│   │   │   └── route.ts                 # Simplified soil API
│   │   └── health/route.ts              # Health check endpoint
│   ├── globals.css                      # Global styles
│   ├── layout.tsx                       # Root layout
│   └── page.tsx                         # Home page
├── components/
│   ├── I18nProvider.tsx                 # i18n provider wrapper
│   ├── LanguageSwitcher.tsx             # Language switching component
│   ├── SoilDataSimulator.tsx           # Soil data simulation component
│   ├── Dashboard.tsx                    # Main dashboard component
│   ├── AuthModal.tsx                    # Authentication modal component
│   └── UserProfile.tsx                  # User profile dropdown component
├── lib/
│   ├── auth.ts                          # NextAuth configuration
│   ├── i18n.ts                          # Internationalization setup
│   ├── mongodb.ts                       # MongoDB connection utility
│   ├── jwt.ts                           # JWT utility functions
│   └── authMiddleware.ts                # Authentication middleware
├── locales/
│   ├── en.json                          # English translations
│   ├── hi.json                          # Hindi translations
│   └── mr.json                          # Marathi translations
├── models/
│   ├── Farmer.ts                        # Farmer mongoose model (with authentication)
│   ├── SoilData.ts                      # Soil data mongoose model
│   └── index.ts                          # Model exports
├── contexts/
│   └── AuthContext.tsx                   # Authentication context provider
└── utils/
    ├── recommendCrop.ts                  # Crop recommendation utility
    ├── generateSoilData.ts               # Soil data generation utilities
    └── __tests__/
        └── recommendCrop.test.ts        # Unit tests for crop recommendation
```

## 🔧 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint

## 🌐 API Endpoints

- `GET /api/health` - Health check endpoint
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js authentication routes

### Farmers API
- `GET /api/farmers` - Get all farmers
- `POST /api/farmers` - Create a new farmer
- `GET /api/farmers/[id]` - Get a specific farmer
- `PUT /api/farmers/[id]` - Update a specific farmer
- `DELETE /api/farmers/[id]` - Delete a specific farmer

### Soil Data API
- `GET /api/soil-data` - Get soil data with filtering and pagination
- `POST /api/soil-data` - Create new soil data entry
- `GET /api/soil-data/[id]` - Get specific soil data entry
- `PUT /api/soil-data/[id]` - Update soil data entry
- `DELETE /api/soil-data/[id]` - Delete soil data entry
- `GET /api/soil-data/analytics` - Get soil data analytics and statistics

### Crop Recommendation API
- `GET /api/recommend-crop` - Get crop recommendation based on soil conditions
- `POST /api/recommend-crop` - Get crop recommendation from request body
- `GET /api/crops` - Get all available crop recommendations with conditions

### Simplified Soil API
- `GET /api/soil` - Fetch last 5 soil entries sorted by createdAt desc
- `POST /api/soil` - Add new soil data (moisture, temperature, humidity)

### Soil Data Simulation API
- `GET /api/simulate` - Get simulation status and recent data
- `POST /api/simulate` - Generate random soil data (count parameter)
- `GET /api/simulate/cron` - Get cron job status and timing info
- `POST /api/simulate/cron` - Simulate cron job execution (auto-generate data)

## 🔐 Authentication

The project includes NextAuth.js setup with credentials provider. Default credentials:
- Email: `admin@smartagri.com`
- Password: `password`

## 🌍 Internationalization

The application supports multiple languages with i18next and react-i18next:
- **English** (default)
- **Hindi** (हिन्दी)
- **Marathi** (मराठी)

### Features:
- Language detection from localStorage and browser
- Dynamic language switching
- Reusable LanguageSwitcher component
- Translation files in JSON format
- SSR-compatible setup

### Translation Keys:
- `welcome` - Welcome message
- `soil` - Soil monitoring
- `recommend` - Recommendations
- `irrigationNeeded` - Irrigation needed
- `noIrrigation` - No irrigation required

Language switching is available on the home page.

## 🗄️ Database

MongoDB connection is configured with Mongoose. The connection utility includes:
- Connection caching
- Error handling
- TypeScript support

## 🌾 Crop Recommendation System

The application includes an intelligent crop recommendation system based on soil and weather conditions:

### Logic:
- **Moisture < 30%** → "Millets (Low water crop)"
- **Temperature > 30°C and Humidity < 40%** → "Maize"
- **Moisture > 60% and Temperature < 25°C** → "Rice"
- **All other conditions** → "Wheat"

## 🤖 Soil Data Simulation System

The application includes an automated soil data generation system for testing and demonstration:

### Features:
- **Auto-generation** every 5 minutes (configurable)
- **Random ranges**: Moisture (20-80%), Temperature (15-35°C), Humidity (30-70%)
- **Realistic correlations** between soil parameters
- **Dashboard integration** with live updates
- **Manual generation** for immediate testing

### Usage:
```bash
# Generate single entry
POST /api/simulate/cron

# Generate multiple entries
POST /api/simulate?count=10

# Check simulation status
GET /api/simulate/cron
```

### Web Interface:
The homepage includes a **Soil Data Simulator** component that allows:
- Start/stop automatic generation
- Adjust generation interval (1-30 minutes)
- Manual generation on demand
- Real-time status monitoring

## 📊 Smart Agriculture Dashboard

The application features a comprehensive dashboard with real-time data visualization:

### Features:
- **Real-time Soil Data**: Latest moisture, temperature, and humidity readings
- **Crop Recommendations**: AI-powered crop suggestions based on soil conditions
- **Irrigation Alerts**: Smart irrigation status with color-coded alerts
- **Multi-language Support**: Dashboard available in English, Hindi, and Marathi
- **Responsive Design**: Optimized for both mobile and desktop devices

### Irrigation Alert Logic:
- **Moisture < 30%** → "Irrigation Needed" (Red alert 🚨)
- **Moisture > 70%** → "No Irrigation Needed" (Green status ✅)
- **30-70%** → "Moderate Irrigation" (Yellow warning ⚠️)

### Dashboard Components:
- **Latest Soil Data**: Displays current soil conditions with color-coded metrics
- **Irrigation Status**: Real-time irrigation recommendations
- **Crop Recommendation**: AI-powered crop suggestions with reasoning
- **Soil Data Simulator**: Interactive data generation tool
- **System Status**: Real-time system health indicators

## 🔐 Farmer Authentication System

The platform includes a comprehensive authentication system for farmers:

### Features:
- **Secure Signup/Login**: JWT-based authentication with bcrypt password hashing
- **Persistent Sessions**: Login persists across browser sessions using localStorage
- **Route Protection**: Protected API endpoints for authenticated farmers only
- **Multi-language Support**: Language preference stored in user profile
- **Responsive UI**: Mobile-friendly authentication components

### Authentication Flow:
1. **Signup**: Create account with name, phone, password, and language preference
2. **Login**: Authenticate with phone and password
3. **JWT Token**: Receive secure JWT token for API access
4. **Protected Routes**: Access protected endpoints with Authorization header
5. **Session Persistence**: Automatic login on page refresh

### Protected Endpoints:
- **POST /api/soil**: Adding soil data requires authentication
- **Future endpoints**: Can be easily protected using authentication middleware

### Security Features:
- **Password Hashing**: bcrypt with cost factor 12
- **JWT Tokens**: Secure token-based authentication
- **Token Expiration**: Configurable token expiration (default: 7 days)
- **Input Validation**: Server-side validation for all inputs
- **Error Handling**: Comprehensive error handling and user feedback

### Authentication API:
```bash
# Farmer signup
POST /api/farmer/signup
{
  "name": "John Doe",
  "phone": "+1234567890", 
  "password": "password123",
  "language": "en"
}

# Farmer login
POST /api/farmer/login
{
  "phone": "+1234567890",
  "password": "password123"
}

# Protected soil data (requires Authorization header)
POST /api/soil
Authorization: Bearer <jwt_token>
{
  "moisture": 45,
  "temperature": 25,
  "humidity": 60
}
```

### API Usage:
```bash
# Get crop recommendation
GET /api/recommend-crop?moisture=45&temperature=28&humidity=65

# Get all available crops
GET /api/crops
```

### Example Response:
```json
{
  "success": true,
  "recommendation": {
    "crop": "Wheat",
    "reason": "Moderate conditions are suitable for wheat cultivation",
    "conditions": {
      "moisture": 45,
      "temperature": 28,
      "humidity": 65
    }
  }
}
```

## 📝 Development Notes

- The project uses Next.js 15 with the new App Router
- TypeScript is configured for both client and server-side development
- Tailwind CSS v4 is used for styling
- All dependencies include TypeScript definitions
- ESLint is configured for Next.js projects

## 🚀 Deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [NextAuth.js Documentation](https://next-auth.js.org/) - authentication for Next.js
- [Mongoose Documentation](https://mongoosejs.com/) - MongoDB object modeling
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - utility-first CSS framework
- [i18next Documentation](https://www.i18next.com/) - internationalization framework
