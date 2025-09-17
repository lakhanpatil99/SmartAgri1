'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

interface FarmerData {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

export default function KnowledgeHubPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [farmer, setFarmer] = useState<FarmerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            📚 {t('knowledgeHub', 'Knowledge Hub')}
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            {t('knowledge.subtitle', 'Learn about smart farming techniques and best practices')}
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder={t('knowledge.searchPh', 'Search articles, guides, and resources...')}
                className="w-full px-4 py-3 pl-10 pr-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Crop Management */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">🌾</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.cropManagement', 'Crop Management')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.cropDesc', 'Learn about planting, growing, and harvesting techniques for various crops.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countA', '15 articles • 3 videos')}
            </div>
          </div>

          {/* Soil Health */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">🌱</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.soilHealth', 'Soil Health')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.soilDesc', 'Understand soil composition, testing, and improvement methods.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countB', '12 articles • 5 videos')}
            </div>
          </div>

          {/* Irrigation */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">💧</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.irrigation', 'Irrigation')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.irrigationDesc', 'Efficient water management and irrigation system setup.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countC', '8 articles • 2 videos')}
            </div>
          </div>

          {/* Pest Control */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">🐛</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.pest', 'Pest Control')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.pestDesc', 'Natural and chemical methods for pest and disease management.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countD', '10 articles • 4 videos')}
            </div>
          </div>

          {/* Technology */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.tech', 'Smart Technology')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.techDesc', 'IoT sensors, automation, and digital farming tools.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countE', '6 articles • 7 videos')}
            </div>
          </div>

          {/* Market Trends */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {t('knowledge.market', 'Market Trends')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('knowledge.marketDesc', 'Market prices, demand patterns, and selling strategies.')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('knowledge.countF', '9 articles • 1 video')}
            </div>
          </div>
        </div>

        {/* Featured Articles */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            📖 {t('knowledge.featured', 'Featured Articles')}
          </h3>
          <div className="space-y-4">
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('knowledge.art1Title', 'Complete Guide to Organic Farming')}
              </h4>
              <p className="text-gray-600 dark:text-gray-300 mb-2">
                {t('knowledge.art1Desc', 'Learn the fundamentals of organic farming practices and certification requirements.')}
              </p>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <span>{t('knowledge.read5', '5 min read')}</span>
                <span className="mx-2">•</span>
                <span>{t('knowledge.updated2d', 'Updated 2 days ago')}</span>
              </div>
            </div>
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('knowledge.art2Title', 'Smart Irrigation Systems Setup')}
              </h4>
              <p className="text-gray-600 dark:text-gray-300 mb-2">
                {t('knowledge.art2Desc', 'Step-by-step guide to installing and configuring automated irrigation systems.')}
              </p>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <span>{t('knowledge.read8', '8 min read')}</span>
                <span className="mx-2">•</span>
                <span>{t('knowledge.updated1w', 'Updated 1 week ago')}</span>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('knowledge.art3Title', 'Soil Testing and Analysis')}
              </h4>
              <p className="text-gray-600 dark:text-gray-300 mb-2">
                {t('knowledge.art3Desc', 'How to test your soil and interpret results for better crop yields.')}
              </p>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <span>{t('knowledge.read6', '6 min read')}</span>
                <span className="mx-2">•</span>
                <span>{t('knowledge.updated3d', 'Updated 3 days ago')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
