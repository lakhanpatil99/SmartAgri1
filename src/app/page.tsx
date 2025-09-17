'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import SoilDataSimulator from '@/components/SoilDataSimulator';
import AuthModal from '@/components/AuthModal';
import UserProfile from '@/components/UserProfile';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const router = useRouter();
  
  useEffect(() => {
    // Redirect authenticated users to dashboard
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-6">
            <div></div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
              🌱 {t('home.title', 'Smart Agriculture Dashboard')}
            </h1>
            <div className="flex items-center space-x-4">
              {isLoading ? (
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
              ) : isAuthenticated ? (
                <UserProfile />
              ) : (
                <div className="flex items-center space-x-2">
                  <a
                    href="/login"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    {t('auth.login', 'Login')}
                  </a>
                  <a
                    href="/register"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {t('auth.signup', 'Sign Up')}
                  </a>
                </div>
              )}
            </div>
          </div>
          
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6">
            {t('welcome')}
          </p>
          
          <LanguageSwitcher />
        </div>

        {/* Main Content */}
        {isAuthenticated ? (
          <div className="text-center">
            <p className="text-lg">{t('home.redirecting', 'Redirecting to dashboard...')}</p>
          </div>
        ) : (
          <>
            {/* Soil Data Simulator */}
            <div className="mb-8">
              <SoilDataSimulator />
            </div>

            {/* System Status */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                🚀 {t('systemStatus.title', 'System Status')}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus.next', 'Next.js')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus.ts', 'TypeScript')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus.tailwind', 'Tailwind CSS')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus.mongodb', 'MongoDB')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus.i18n', 'i18next')}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Auth Modal */}
        {isAuthModalOpen && (
          <AuthModal onClose={() => setIsAuthModalOpen(false)} />
        )}
      </div>
    </div>
  );
}
