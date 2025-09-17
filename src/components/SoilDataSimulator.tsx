'use client';

import { useState, useEffect } from 'react';

interface SimulationStatus {
  isRunning: boolean;
  interval: number;
  lastGenerated: string | null;
  count: number;
}

export default function SoilDataSimulator() {
  const [status, setStatus] = useState<SimulationStatus>({
    isRunning: false,
    interval: 300000, // 5 minutes in milliseconds
    lastGenerated: null,
    count: 0
  });
  
  const [isGenerating, setIsGenerating] = useState(false);

  // Function to generate soil data
  const generateSoilData = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/simulate/cron', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (result.success) {
        setStatus(prev => ({
          ...prev,
          lastGenerated: new Date().toISOString(),
          count: prev.count + 1
        }));
      } else {
        console.error('Failed to generate soil data:', result.message);
      }
    } catch (error) {
      console.error('Error generating soil data:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-generation effect
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    if (status.isRunning) {
      intervalId = setInterval(() => {
        generateSoilData();
      }, status.interval);
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [status.isRunning, status.interval]);

  const toggleSimulation = () => {
    setStatus(prev => ({
      ...prev,
      isRunning: !prev.isRunning
    }));
  };

  const formatTime = (timestamp: string | null) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatInterval = (ms: number) => {
    const minutes = ms / 60000;
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        🌱 Soil Data Simulator
      </h3>
      
      <div className="space-y-4">
        {/* Status Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-300">Status</div>
            <div className={`font-semibold ${status.isRunning ? 'text-green-600' : 'text-gray-500'}`}>
              {status.isRunning ? '🟢 Running' : '🔴 Stopped'}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-300">Generated</div>
            <div className="font-semibold text-gray-900 dark:text-white">
              {status.count} entries
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3">
          <button
            onClick={toggleSimulation}
            disabled={isGenerating}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              status.isRunning
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-green-600 text-white hover:bg-green-700'
            } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {status.isRunning ? 'Stop Simulation' : 'Start Simulation'}
          </button>
          
          <button
            onClick={generateSoilData}
            disabled={isGenerating}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? 'Generating...' : 'Generate Now'}
          </button>
        </div>

        {/* Settings */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Interval: {formatInterval(status.interval)}
          </label>
          <input
            type="range"
            min="60000"
            max="1800000"
            step="60000"
            value={status.interval}
            onChange={(e) => setStatus(prev => ({ ...prev, interval: parseInt(e.target.value) }))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>1 min</span>
            <span>30 min</span>
          </div>
        </div>

        {/* Last Generated */}
        <div className="text-sm text-gray-600 dark:text-gray-300">
          Last generated: {formatTime(status.lastGenerated)}
        </div>

        {/* Data Ranges */}
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
          <div className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
            Generated Data Ranges:
          </div>
          <div className="text-xs text-green-700 dark:text-green-300 space-y-1">
            <div>• Moisture: 20-80%</div>
            <div>• Temperature: 15-35°C</div>
            <div>• Humidity: 30-70%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
