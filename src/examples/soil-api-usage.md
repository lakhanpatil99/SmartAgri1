# Soil API Usage Examples

## POST /api/soil - Add New Soil Data

### Request
```bash
curl -X POST http://localhost:3000/api/soil \
  -H "Content-Type: application/json" \
  -d '{
    "moisture": 45.5,
    "temperature": 28.3,
    "humidity": 65.2
  }'
```

### Response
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
  "message": "Soil data added successfully"
}
```

## GET /api/soil - Fetch Last 5 Soil Entries

### Request
```bash
curl http://localhost:3000/api/soil
```

### Response
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8b2c1a1b2c3d4e5f6g7h8",
      "moisture": 45.5,
      "temperature": 28.3,
      "humidity": 65.2,
      "createdAt": "2023-09-14T15:30:00.000Z"
    },
    {
      "_id": "64f8b2c1a1b2c3d4e5f6g7h7",
      "moisture": 42.1,
      "temperature": 26.8,
      "humidity": 58.9,
      "createdAt": "2023-09-14T15:25:00.000Z"
    }
    // ... up to 5 entries
  ],
  "message": "Last 5 soil entries fetched successfully"
}
```

## Error Responses

### Validation Error
```json
{
  "success": false,
  "data": null,
  "message": "Moisture, temperature, and humidity are required fields"
}
```

### Server Error
```json
{
  "success": false,
  "data": null,
  "message": "Failed to add soil data",
  "error": "Database connection failed"
}
```
