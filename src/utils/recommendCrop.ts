/**
 * Crop recommendation utility based on soil and weather conditions
 */

export interface SoilConditions {
  moisture: number;
  temperature: number;
  humidity: number;
}

export interface CropRecommendation {
  crop: string;
  reason: string;
  conditions: {
    moisture: number;
    temperature: number;
    humidity: number;
  };
}

/**
 * Recommends a crop based on soil moisture, temperature, and humidity
 * @param moisture - Soil moisture percentage (0-100)
 * @param temperature - Temperature in Celsius
 * @param humidity - Air humidity percentage (0-100)
 * @returns Crop recommendation string
 */
export function recommendCrop(
  moisture: number,
  temperature: number,
  humidity: number
): string {
  // Validate input parameters
  if (moisture < 0 || moisture > 100) {
    throw new Error('Moisture must be between 0 and 100');
  }
  if (temperature < -50 || temperature > 100) {
    throw new Error('Temperature must be between -50 and 100 degrees Celsius');
  }
  if (humidity < 0 || humidity > 100) {
    throw new Error('Humidity must be between 0 and 100');
  }

  // Crop recommendation logic
  if (moisture < 30) {
    return "Millets (Low water crop)";
  }
  
  if (temperature > 30 && humidity < 40) {
    return "Maize";
  }
  
  if (moisture > 60 && temperature < 25) {
    return "Rice";
  }
  
  // Default recommendation
  return "Wheat";
}

/**
 * Recommends a crop with detailed information
 * @param conditions - Soil and weather conditions
 * @returns Detailed crop recommendation object
 */
export function recommendCropDetailed(conditions: SoilConditions): CropRecommendation {
  const { moisture, temperature, humidity } = conditions;
  
  const crop = recommendCrop(moisture, temperature, humidity);
  
  // Determine reason for recommendation
  let reason = '';
  if (moisture < 30) {
    reason = 'Low moisture conditions favor drought-resistant crops';
  } else if (temperature > 30 && humidity < 40) {
    reason = 'High temperature and low humidity conditions are ideal for maize';
  } else if (moisture > 60 && temperature < 25) {
    reason = 'High moisture and cool temperature conditions favor rice cultivation';
  } else {
    reason = 'Moderate conditions are suitable for wheat cultivation';
  }
  
  return {
    crop,
    reason,
    conditions: {
      moisture,
      temperature,
      humidity
    }
  };
}

/**
 * Get all possible crop recommendations with their conditions
 * @returns Array of crop recommendations with their ideal conditions
 */
export function getAllCropRecommendations(): Array<{
  crop: string;
  conditions: string;
  description: string;
}> {
  return [
    {
      crop: "Millets (Low water crop)",
      conditions: "Moisture < 30%",
      description: "Drought-resistant crops suitable for arid conditions"
    },
    {
      crop: "Maize",
      conditions: "Temperature > 30°C and Humidity < 40%",
      description: "Heat-tolerant crop ideal for hot, dry conditions"
    },
    {
      crop: "Rice",
      conditions: "Moisture > 60% and Temperature < 25°C",
      description: "Water-intensive crop suitable for wet, cool conditions"
    },
    {
      crop: "Wheat",
      conditions: "All other conditions",
      description: "Versatile crop suitable for moderate conditions"
    }
  ];
}
