import { recommendCrop, recommendCropDetailed } from '../recommendCrop';

describe('recommendCrop', () => {
  test('should recommend Millets for low moisture', () => {
    expect(recommendCrop(25, 30, 50)).toBe('Millets (Low water crop)');
    expect(recommendCrop(15, 20, 60)).toBe('Millets (Low water crop)');
  });

  test('should recommend Maize for high temperature and low humidity', () => {
    expect(recommendCrop(50, 35, 30)).toBe('Maize');
    expect(recommendCrop(45, 32, 35)).toBe('Maize');
  });

  test('should recommend Rice for high moisture and low temperature', () => {
    expect(recommendCrop(70, 20, 80)).toBe('Rice');
    expect(recommendCrop(65, 22, 75)).toBe('Rice');
  });

  test('should recommend Wheat for other conditions', () => {
    expect(recommendCrop(40, 25, 60)).toBe('Wheat');
    expect(recommendCrop(50, 28, 50)).toBe('Wheat');
  });

  test('should throw error for invalid moisture', () => {
    expect(() => recommendCrop(-10, 25, 60)).toThrow('Moisture must be between 0 and 100');
    expect(() => recommendCrop(110, 25, 60)).toThrow('Moisture must be between 0 and 100');
  });

  test('should throw error for invalid temperature', () => {
    expect(() => recommendCrop(50, -60, 60)).toThrow('Temperature must be between -50 and 100 degrees Celsius');
    expect(() => recommendCrop(50, 110, 60)).toThrow('Temperature must be between -50 and 100 degrees Celsius');
  });

  test('should throw error for invalid humidity', () => {
    expect(() => recommendCrop(50, 25, -10)).toThrow('Humidity must be between 0 and 100');
    expect(() => recommendCrop(50, 25, 110)).toThrow('Humidity must be between 0 and 100');
  });
});

describe('recommendCropDetailed', () => {
  test('should return detailed recommendation for low moisture', () => {
    const result = recommendCropDetailed({ moisture: 25, temperature: 30, humidity: 50 });
    
    expect(result.crop).toBe('Millets (Low water crop)');
    expect(result.reason).toBe('Low moisture conditions favor drought-resistant crops');
    expect(result.conditions).toEqual({ moisture: 25, temperature: 30, humidity: 50 });
  });

  test('should return detailed recommendation for maize conditions', () => {
    const result = recommendCropDetailed({ moisture: 50, temperature: 35, humidity: 30 });
    
    expect(result.crop).toBe('Maize');
    expect(result.reason).toBe('High temperature and low humidity conditions are ideal for maize');
    expect(result.conditions).toEqual({ moisture: 50, temperature: 35, humidity: 30 });
  });
});
