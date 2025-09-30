'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, History, Calendar, Download } from 'lucide-react';

interface RainfallDataItem {
  date: string;
  rainfall: number;
  prediction: number;
  accuracy: number;
}

interface StorageDataItem {
  date: string;
  level: number;
  usage: number;
  refill: number;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  rainfallData: RainfallDataItem[];
  storageData: StorageDataItem[];
}

export default function HistoryModal({ isOpen, onClose, rainfallData, storageData }: HistoryModalProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('rainfall');
  const [dateRange, setDateRange] = useState('week');

  if (!isOpen) return null;

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Generate mock historical data if real data is not available
  const generateMockData = (type: string) => {
    const today = new Date();
    const data = [];
    
    for (let i = 0; i < 10; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      if (type === 'rainfall') {
        data.push({
          date: date.toISOString(),
          rainfall: Math.round(Math.random() * 25),
          prediction: Math.round(Math.random() * 30),
          accuracy: Math.round(Math.random() * 100)
        });
      } else {
        data.push({
          date: date.toISOString(),
          level: Math.round(Math.random() * 8000 + 2000),
          usage: Math.round(Math.random() * 1000),
          refill: Math.random() > 0.7 ? Math.round(Math.random() * 2000) : 0
        });
      }
    }
    
    return data;
  };

  const rainfallHistory = rainfallData.length > 0 ? rainfallData : generateMockData('rainfall');
  const storageHistory = storageData.length > 0 ? storageData : generateMockData('storage');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <History className="h-6 w-6 mr-2 text-yellow-600" />
            {t('history.title', 'Rainwater History')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            {/* Tabs */}
            <div className="flex bg-gray-200 dark:bg-gray-600 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('rainfall')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'rainfall' ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow' : 'text-gray-700 dark:text-gray-300'}`}
              >
                {t('history.rainfallTab', 'Rainfall Data')}
              </button>
              <button
                onClick={() => setActiveTab('storage')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'storage' ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow' : 'text-gray-700 dark:text-gray-300'}`}
              >
                {t('history.storageTab', 'Storage Levels')}
              </button>
            </div>

            {/* Date Range */}
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1 text-sm"
              >
                <option value="week">{t('history.last7', 'Last 7 days')}</option>
                <option value="month">{t('history.last30', 'Last 30 days')}</option>
                <option value="year">{t('history.last365', 'Last 365 days')}</option>
              </select>
              <button className="bg-gray-200 dark:bg-gray-600 p-1 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">
                <Download className="h-5 w-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-auto flex-grow">
          {activeTab === 'rainfall' ? (
            <div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.date', 'Date')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.actualRain', 'Actual Rainfall (mm)')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.predicted', 'Predicted (mm)')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.accuracy', 'Prediction Accuracy')}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {rainfallHistory.map((entry, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700/50' : ''}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{formatDate(entry.date)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{entry.rainfall} mm</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{entry.prediction} mm</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.accuracy > 80 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : entry.accuracy > 50 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                            {entry.accuracy}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.date', 'Date')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.storageLevel', 'Storage Level (L)')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.waterUsage', 'Water Usage (L)')}</th>
                      <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('history.refill', 'Refill Amount (L)')}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {storageHistory.map((entry, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700/50' : ''}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{formatDate(entry.date)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{entry.level ? entry.level.toLocaleString() : '0'} L</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{entry.usage ? entry.usage.toLocaleString() : '0'} L</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{entry.refill ? entry.refill.toLocaleString() : '0'} L</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
          >
            {t('common.close', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}