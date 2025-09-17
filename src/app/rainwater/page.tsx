'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import AlertModal from '@/components/AlertModal';
import HistoryModal from '@/components/HistoryModal';
import { useTranslation } from 'react-i18next';

interface FarmerData {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

interface RainfallData {
  day: string;
  rainfall: number;
  prediction: number;
}

interface StorageData {
  time: string;
  level: number;
  capacity: number;
}

export default function RainwaterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [farmer, setFarmer] = useState<FarmerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [rainfallData, setRainfallData] = useState<RainfallData[]>([]);
  const [storageData, setStorageData] = useState<StorageData[]>([]);
  const [currentStorageLevel, setCurrentStorageLevel] = useState(0);
  const [storageCapacity] = useState(10000); // 10,000 liters capacity
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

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

  // Generate rainfall prediction data
  useEffect(() => {
    const generateRainfallData = () => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const data = days.map((day, index) => ({
        day,
        rainfall: Math.random() * 20, // Random rainfall 0-20mm
        prediction: Math.random() * 25 + 5, // Random prediction 5-30mm
      }));
      setRainfallData(data);
    };

    generateRainfallData();
  }, []);

  // Generate storage level data
  useEffect(() => {
    const generateStorageData = () => {
      const hours = Array.from({ length: 24 }, (_, i) => {
        const hour = i.toString().padStart(2, '0');
        return `${hour}:00`;
      });
      
      const data = hours.map((time, index) => {
        // Simulate storage level changes throughout the day
        const baseLevel = 6000 + Math.sin(index * 0.3) * 2000;
        const randomVariation = (Math.random() - 0.5) * 1000;
        const level = Math.max(0, Math.min(storageCapacity, baseLevel + randomVariation));
        
        return {
          time,
          level: Math.round(level),
          capacity: storageCapacity,
        };
      });
      
      setStorageData(data);
      setCurrentStorageLevel(data[data.length - 1].level);
    };

    generateStorageData();
  }, [storageCapacity]);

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

  // Calculate storage percentage and status
  const storagePercentage = (currentStorageLevel / storageCapacity) * 100;
  const isStorageLow = storagePercentage < 30;
  const isStorageHigh = storagePercentage > 80;

  // Generate pie chart data for storage visualization
  const pieData = [
    { name: 'Used', value: currentStorageLevel, color: '#3B82F6' },
    { name: 'Available', value: storageCapacity - currentStorageLevel, color: '#E5E7EB' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            💧 {t('rainwater.title', 'Rainwater Management')}
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            {t('rainwater.subtitle', 'Monitor rainfall predictions and water storage levels')}
          </p>
        </div>

        {/* Storage Alert */}
        <div className={`mb-8 p-4 rounded-lg border-l-4 ${
          isStorageLow 
            ? 'bg-red-50 dark:bg-red-900/20 border-red-500' 
            : isStorageHigh 
            ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
            : 'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
        }`}>
          <div className="flex items-center">
            <div className="text-2xl mr-3">
              {isStorageLow ? '⚠️' : isStorageHigh ? '✅' : '💧'}
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${
                isStorageLow 
                  ? 'text-red-800 dark:text-red-200' 
                  : isStorageHigh 
                  ? 'text-green-800 dark:text-green-200'
                  : 'text-blue-800 dark:text-blue-200'
              }`}>
                {isStorageLow 
                  ? t('rainwater.storageLow', 'Storage Low - Conserve Water!') 
                  : isStorageHigh 
                  ? t('rainwater.storageSufficient', 'Storage Sufficient')
                  : t('rainwater.storageNormal', 'Storage Normal')
                }
              </h3>
              <p className={`text-sm ${
                isStorageLow 
                  ? 'text-red-600 dark:text-red-300' 
                  : isStorageHigh 
                  ? 'text-green-600 dark:text-green-300'
                  : 'text-blue-600 dark:text-blue-300'
              }`}>
                {t('rainwater.currentLevel', 'Current level')}: {currentStorageLevel.toLocaleString()}L ({storagePercentage.toFixed(1)}% {t('rainwater.ofCapacity', 'of')} {storageCapacity.toLocaleString()}L {t('rainwater.capacity', 'capacity')})
              </p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Rainfall Prediction Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              🌧️ {t('rainwater.rainfallPrediction', '7-Day Rainfall Prediction')}
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rainfallData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#6B7280"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#6B7280"
                    fontSize={12}
                    label={{ value: t('rainwater.axisRainfall', 'Rainfall (mm)'), angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rainfall" 
                    stroke="#3B82F6" 
                    strokeWidth={3}
                    name={t('rainwater.actualRain', 'Actual Rainfall')}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="prediction" 
                    stroke="#10B981" 
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    name={t('rainwater.predictedRain', 'Predicted Rainfall')}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Storage Level Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              💧 {t('rainwater.storage24h', '24-Hour Storage Level')}
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storageData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#6B7280"
                    fontSize={10}
                    interval={2}
                  />
                  <YAxis 
                    stroke="#6B7280"
                    fontSize={12}
                    label={{ value: t('rainwater.axisStorage', 'Storage (L)'), angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                    formatter={(value) => [`${value}L`, t('rainwater.storageLevel', 'Storage Level')]}
                  />
                  <Bar 
                    dataKey="level" 
                    fill="#3B82F6"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Storage Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Storage Pie Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              📊 {t('rainwater.storageOverview', 'Storage Overview')}
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                    formatter={(value) => [`${value}L`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {storagePercentage.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('rainwater.capacityUsed', 'Storage Capacity Used')}
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              📈 {t('rainwater.quickStats', 'Quick Stats')}
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">{t('rainwater.currentLevel', 'Current Level')}</span>
                <span className="text-2xl font-bold text-blue-600">
                  {currentStorageLevel.toLocaleString()}L
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">{t('rainwater.available', 'Available')}</span>
                <span className="text-lg font-semibold text-green-600">
                  {(storageCapacity - currentStorageLevel).toLocaleString()}L
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">{t('rainwater.capacity', 'Capacity')}</span>
                <span className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                  {storageCapacity.toLocaleString()}L
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mt-4">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    isStorageLow ? 'bg-red-500' : isStorageHigh ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${storagePercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Weather Forecast */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              🌤️ {t('rainwater.weather', 'Weather Forecast')}
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">{t('rainwater.today', 'Today')}</span>
                <span className="text-green-600 font-medium">{t('rainwater.rainExpected', 'Rain Expected')}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">{t('rainwater.tomorrow', 'Tomorrow')}</span>
                <span className="text-yellow-600 font-medium">{t('rainwater.partlyCloudy', 'Partly Cloudy')}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">{t('rainwater.next3days', 'Next 3 days')}</span>
                <span className="text-blue-600 font-medium">{t('rainwater.lightRain', 'Light Rain')}</span>
              </div>
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  {t('rainwater.expected', 'Expected rainfall')}: 15-25mm {t('rainwater.overNext3', 'over next 3 days')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            🚀 {t('rainwater.quickActions', 'Quick Actions')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
              {t('rainwater.refresh', 'Refresh Data')}
            </button>
            <button className="bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors">
              {t('rainwater.schedule', 'Schedule Irrigation')}
            </button>
            <button 
              className="bg-yellow-600 text-white py-3 px-4 rounded-lg hover:bg-yellow-700 transition-colors"
              onClick={() => setIsHistoryModalOpen(true)}
            >
              {t('rainwater.viewHistory', 'View History')}
            </button>
            <button 
              className="bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors"
              onClick={() => setIsAlertModalOpen(true)}
            >
              {t('alerts.title', 'Set Alerts')}
            </button>
          </div>
        </div>
      </div>

      {/* Alert Modal */}
      <AlertModal 
        isOpen={isAlertModalOpen} 
        onClose={() => setIsAlertModalOpen(false)} 
      />
      
      {/* History Modal */}
      <HistoryModal 
        isOpen={isHistoryModalOpen} 
        onClose={() => setIsHistoryModalOpen(false)} 
        rainfallData={rainfallData}
        storageData={storageData}
      />
    </div>
  );
}
