'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Leaf, Droplets, Thermometer, Gauge, FlaskRound } from 'lucide-react';

interface FarmerData {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

interface CropRecommendation {
  crop: string;
  reason: string;
  conditions: {
    moisture: number;
    temperature: number;
    humidity: number;
    ph?: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
  };
}

export default function CropRecommendationPage() {
  const router = useRouter();
  const [farmer, setFarmer] = useState<FarmerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recommendation, setRecommendation] = useState<CropRecommendation | null>(null);
  
  const [formData, setFormData] = useState({
    moisture: 50,
    temperature: 25,
    humidity: 50,
    ph: 6.5,
    nitrogen: 40,
    phosphorus: 35,
    potassium: 45
  });

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('farmer_token');
    const farmerData = localStorage.getItem('farmer_data');

    if (!token || !farmerData) {
      router.push('/login');
      return;
    }

    try {
      setFarmer(JSON.parse(farmerData));
    } catch (error) {
      console.error('Error parsing farmer data:', error);
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const queryParams = new URLSearchParams();
      Object.entries(formData).forEach(([key, value]) => {
        queryParams.append(key, value.toString());
      });
      
      const response = await fetch(`/api/recommend-crop?${queryParams.toString()}`);
      const result = await response.json();
      
      if (result.success) {
        setRecommendation(result.recommendation);
      } else {
        console.error('Failed to get recommendation:', result.message);
      }
    } catch (error) {
      console.error('Error getting crop recommendation:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!farmer) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white flex items-center">
            <Leaf className="h-8 w-8 mr-3 text-green-600" />
            Crop Recommendation
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Get personalized crop recommendations based on your soil and weather conditions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Enter Your Conditions
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Moisture */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Droplets className="h-4 w-4 mr-2 text-blue-500" />
                  Soil Moisture (%) <span className="ml-2 text-gray-500">{formData.moisture}%</span>
                </label>
                <input
                  type="range"
                  name="moisture"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.moisture}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Dry (0%)</span>
                  <span>Wet (100%)</span>
                </div>
              </div>
              
              {/* Temperature */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Thermometer className="h-4 w-4 mr-2 text-red-500" />
                  Temperature (°C) <span className="ml-2 text-gray-500">{formData.temperature}°C</span>
                </label>
                <input
                  type="range"
                  name="temperature"
                  min="0"
                  max="50"
                  step="0.5"
                  value={formData.temperature}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0°C</span>
                  <span>50°C</span>
                </div>
              </div>
              
              {/* Humidity */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Droplets className="h-4 w-4 mr-2 text-blue-300" />
                  Air Humidity (%) <span className="ml-2 text-gray-500">{formData.humidity}%</span>
                </label>
                <input
                  type="range"
                  name="humidity"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.humidity}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Dry (0%)</span>
                  <span>Humid (100%)</span>
                </div>
              </div>
              
              {/* pH */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Gauge className="h-4 w-4 mr-2 text-purple-500" />
                  Soil pH <span className="ml-2 text-gray-500">{formData.ph}</span>
                </label>
                <input
                  type="range"
                  name="ph"
                  min="0"
                  max="14"
                  step="0.1"
                  value={formData.ph}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Acidic (0)</span>
                  <span>Neutral (7)</span>
                  <span>Alkaline (14)</span>
                </div>
              </div>
              
              {/* Nitrogen */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Flask className="h-4 w-4 mr-2 text-green-500" />
                  Nitrogen (ppm) <span className="ml-2 text-gray-500">{formData.nitrogen} ppm</span>
                </label>
                <input
                  type="range"
                  name="nitrogen"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.nitrogen}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low (0)</span>
                  <span>High (100)</span>
                </div>
              </div>
              
              {/* Phosphorus */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Flask className="h-4 w-4 mr-2 text-orange-500" />
                  Phosphorus (ppm) <span className="ml-2 text-gray-500">{formData.phosphorus} ppm</span>
                </label>
                <input
                  type="range"
                  name="phosphorus"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.phosphorus}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low (0)</span>
                  <span>High (100)</span>
                </div>
              </div>
              
              {/* Potassium */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Flask className="h-4 w-4 mr-2 text-yellow-500" />
                  Potassium (ppm) <span className="ml-2 text-gray-500">{formData.potassium} ppm</span>
                </label>
                <input
                  type="range"
                  name="potassium"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.potassium}
                  onChange={handleInputChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low (0)</span>
                  <span>High (100)</span>
                </div>
              </div>
              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isSubmitting ? 'Getting Recommendation...' : 'Get Crop Recommendation'}
              </button>
            </form>
          </div>
          
          {/* Results */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Recommended Crop
            </h2>
            
            {recommendation ? (
              <div className="space-y-6">
                <div className="text-center p-6 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
                  <div className="text-5xl mb-4">🌱</div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {recommendation.crop}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {recommendation.reason}
                  </p>
                </div>
                
                <div>
                  <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    Optimal Conditions
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <div className="text-sm text-gray-600 dark:text-gray-300">Moisture</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {recommendation.conditions.moisture}%
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <div className="text-sm text-gray-600 dark:text-gray-300">Temperature</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {recommendation.conditions.temperature}°C
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <div className="text-sm text-gray-600 dark:text-gray-300">Humidity</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {recommendation.conditions.humidity}%
                      </div>
                    </div>
                    {recommendation.conditions.ph !== undefined && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <div className="text-sm text-gray-600 dark:text-gray-300">pH</div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {recommendation.conditions.ph}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    Nutrient Requirements
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    {recommendation.conditions.nitrogen !== undefined && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <div className="text-sm text-gray-600 dark:text-gray-300">Nitrogen</div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {recommendation.conditions.nitrogen} ppm
                        </div>
                      </div>
                    )}
                    {recommendation.conditions.phosphorus !== undefined && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <div className="text-sm text-gray-600 dark:text-gray-300">Phosphorus</div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {recommendation.conditions.phosphorus} ppm
                        </div>
                      </div>
                    )}
                    {recommendation.conditions.potassium !== undefined && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <div className="text-sm text-gray-600 dark:text-gray-300">Potassium</div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {recommendation.conditions.potassium} ppm
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-12">
                <Leaf className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-center">
                  Adjust the parameters and click "Get Crop Recommendation" to see what crop is best for your conditions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}