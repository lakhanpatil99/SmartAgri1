/**
 * Utility functions for generating random soil data
 */

export interface SoilDataRange {
  moisture: { min: number; max: number };
  temperature: { min: number; max: number };
  humidity: { min: number; max: number };
}

export interface GeneratedSoilData {
  moisture: number;
  temperature: number;
  humidity: number;
}

// Default ranges for soil data generation
export const DEFAULT_RANGES: SoilDataRange = {
  moisture: { min: 20, max: 80 },
  temperature: { min: 15, max: 35 },
  humidity: { min: 30, max: 70 }
};

/**
 * Generate a single random soil data entry
 * @param ranges - Custom ranges for soil data (optional)
 * @returns Generated soil data object
 */
export function generateSingleSoilData(ranges: SoilDataRange = DEFAULT_RANGES): GeneratedSoilData {
  const moisture = Math.round((Math.random() * (ranges.moisture.max - ranges.moisture.min) + ranges.moisture.min) * 10) / 10;
  const temperature = Math.round((Math.random() * (ranges.temperature.max - ranges.temperature.min) + ranges.temperature.min) * 10) / 10;
  const humidity = Math.round((Math.random() * (ranges.humidity.max - ranges.humidity.min) + ranges.humidity.min) * 10) / 10;

  return {
    moisture,
    temperature,
    humidity
  };
}

/**
 * Generate multiple random soil data entries
 * @param count - Number of entries to generate
 * @param ranges - Custom ranges for soil data (optional)
 * @returns Array of generated soil data objects
 */
export function generateMultipleSoilData(count: number, ranges: SoilDataRange = DEFAULT_RANGES): GeneratedSoilData[] {
  if (count < 1 || count > 1000) {
    throw new Error('Count must be between 1 and 1000');
  }

  const data: GeneratedSoilData[] = [];
  for (let i = 0; i < count; i++) {
    data.push(generateSingleSoilData(ranges));
  }

  return data;
}

/**
 * Generate realistic soil data with some correlation between parameters
 * @param ranges - Custom ranges for soil data (optional)
 * @returns Generated soil data object with realistic correlations
 */
export function generateRealisticSoilData(ranges: SoilDataRange = DEFAULT_RANGES): GeneratedSoilData {
  // Generate base values
  const baseMoisture = Math.random() * (ranges.moisture.max - ranges.moisture.min) + ranges.moisture.min;
  
  // Temperature inversely correlates with moisture (higher moisture = lower temp)
  const moistureFactor = (baseMoisture - ranges.moisture.min) / (ranges.moisture.max - ranges.moisture.min);
  const temperatureOffset = (ranges.temperature.max - ranges.temperature.min) * moistureFactor * 0.3;
  const baseTemperature = ranges.temperature.max - temperatureOffset + (Math.random() - 0.5) * 5;
  
  // Humidity correlates with moisture
  const humidityOffset = (ranges.humidity.max - ranges.humidity.min) * moistureFactor * 0.4;
  const baseHumidity = ranges.humidity.min + humidityOffset + (Math.random() - 0.5) * 10;

  return {
    moisture: Math.round(Math.max(ranges.moisture.min, Math.min(ranges.moisture.max, baseMoisture)) * 10) / 10,
    temperature: Math.round(Math.max(ranges.temperature.min, Math.min(ranges.temperature.max, baseTemperature)) * 10) / 10,
    humidity: Math.round(Math.max(ranges.humidity.min, Math.min(ranges.humidity.max, baseHumidity)) * 10) / 10
  };
}

/**
 * Get statistics about generated data
 * @param data - Array of soil data
 * @returns Statistics object
 */
export function getSoilDataStats(data: GeneratedSoilData[]) {
  if (data.length === 0) {
    return {
      count: 0,
      moisture: { min: 0, max: 0, avg: 0 },
      temperature: { min: 0, max: 0, avg: 0 },
      humidity: { min: 0, max: 0, avg: 0 }
    };
  }

  const moistureValues = data.map(d => d.moisture);
  const temperatureValues = data.map(d => d.temperature);
  const humidityValues = data.map(d => d.humidity);

  return {
    count: data.length,
    moisture: {
      min: Math.min(...moistureValues),
      max: Math.max(...moistureValues),
      avg: Number((moistureValues.reduce((a, b) => a + b, 0) / moistureValues.length).toFixed(2))
    },
    temperature: {
      min: Math.min(...temperatureValues),
      max: Math.max(...temperatureValues),
      avg: Number((temperatureValues.reduce((a, b) => a + b, 0) / temperatureValues.length).toFixed(2))
    },
    humidity: {
      min: Math.min(...humidityValues),
      max: Math.max(...humidityValues),
      avg: Number((humidityValues.reduce((a, b) => a + b, 0) / humidityValues.length).toFixed(2))
    }
  };
}
