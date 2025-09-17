# Soil Data Simulation System Usage

## Overview

The soil data simulation system automatically generates realistic soil data for testing and demonstration purposes. It simulates IoT sensors collecting soil moisture, temperature, and humidity data.

## API Endpoints

### 1. Generate Single Entry (Cron Simulation)
```bash
POST /api/simulate/cron
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "64f8b2c1a1b2c3d4e5f6g7h8",
    "moisture": 45.5,
    "temperature": 28.3,
    "humidity": 65.2,
    "createdAt": "2023-09-14T15:30:00.000Z"
  },
  "message": "Soil data generated and saved successfully",
  "dashboard": {
    "recentEntries24h": 15,
    "timestamp": "2023-09-14T15:30:00.000Z"
  }
}
```

### 2. Generate Multiple Entries
```bash
POST /api/simulate?count=5
```

**Response:**
```json
{
  "success": true,
  "data": [/* array of 5 soil data entries */],
  "message": "Successfully generated 5 soil data entries",
  "summary": {
    "count": 5,
    "moistureRange": "20-80%",
    "temperatureRange": "15-35°C",
    "humidityRange": "30-70%"
  }
}
```

### 3. Check Simulation Status
```bash
GET /api/simulate/cron
```

**Response:**
```json
{
  "success": true,
  "cron": {
    "lastEntry": "2023-09-14T15:25:00.000Z",
    "minutesSinceLastEntry": 3,
    "recentEntries5min": 1,
    "nextRecommendedExecution": 2,
    "status": "ready"
  },
  "message": "Cron job status retrieved successfully"
}
```

## Data Ranges

The simulation generates data within these ranges:
- **Moisture**: 20-80% (with 1 decimal precision)
- **Temperature**: 15-35°C (with 1 decimal precision)
- **Humidity**: 30-70% (with 1 decimal precision)

## Realistic Correlations

The system includes realistic correlations between parameters:
- Higher moisture → Lower temperature (cooling effect)
- Higher moisture → Higher humidity (evaporation)
- Temperature and humidity have inverse relationship

## Web Interface

The homepage includes a **Soil Data Simulator** component that provides:
- Start/stop automatic generation
- Adjustable interval (1-30 minutes)
- Manual generation button
- Real-time status display
- Generation counter

## Production Deployment

For production environments, consider:
1. **External Cron Service**: Use services like Vercel Cron, GitHub Actions, or external cron services
2. **Database Triggers**: Set up database triggers for automatic data generation
3. **IoT Integration**: Replace simulation with real IoT sensor data
4. **Rate Limiting**: Implement rate limiting for API endpoints

## Example Cron Job (External Service)

```bash
# Run every 5 minutes
*/5 * * * * curl -X POST https://your-domain.com/api/simulate/cron
```

## Testing

```bash
# Test single generation
curl -X POST http://localhost:3000/api/simulate/cron

# Test multiple generation
curl -X POST "http://localhost:3000/api/simulate?count=3"

# Check status
curl http://localhost:3000/api/simulate/cron
```
