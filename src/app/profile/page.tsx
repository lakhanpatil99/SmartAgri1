'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { 
  User, 
  Phone, 
  Globe, 
  LogOut, 
  Save, 
  Edit3, 
  Check,
  X,
  AlertCircle
} from 'lucide-react';

interface Farmer {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

export default function ProfilePage() {
  const { farmer, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  
  const [farmerData, setFarmerData] = useState<Farmer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' }
  ];

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('farmer_token');
    const storedFarmerData = localStorage.getItem('farmer_data');
    
    if (!token || !storedFarmerData) {
      router.push('/login');
      return;
    }
    
    try {
      const parsedData = JSON.parse(storedFarmerData);
      setFarmerData(parsedData);
      setSelectedLanguage(parsedData.language || 'en');
    } catch (error) {
      console.error('Error parsing farmer data:', error);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
    
    // Only fetch from API if we have a token
    if (token) {
      fetchFarmerProfile();
    }
  }, [router]);

  const fetchFarmerProfile = async () => {
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      const token = localStorage.getItem('farmer_token');
      
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch('/api/farmers/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        // If API fails, we'll still use localStorage data
        console.warn('API fetch failed, using localStorage data');
        return;
      }

      const data = await response.json();
      if (data && data.farmer) {
        setFarmerData(data.farmer);
        setSelectedLanguage(data.farmer.language || 'en');
        
        // Update localStorage with fresh data
        localStorage.setItem('farmer_data', JSON.stringify(data.farmer));
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      // Don't set error if we already have data from localStorage
      if (!farmerData) {
        setError('Failed to load profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageUpdate = async () => {
    try {
      setSaving(true);
      setError(null);
      
      const token = localStorage.getItem('farmer_token');
      const response = await fetch('/api/farmers/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          language: selectedLanguage
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update language');
      }

      // Update local state
      if (farmerData) {
        setFarmerData({ ...farmerData, language: selectedLanguage });
      }
      
      // Update i18n language
      await i18n.changeLanguage(selectedLanguage);
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      setIsEditing(false);
    } catch (err) {
      setError('Failed to update language. Please try again.');
      console.error('Language update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
      // Force logout even if API call fails
      localStorage.removeItem('farmer_token');
      localStorage.removeItem('farmer_data');
      router.push('/login');
    }
  };

  const getLanguageName = (code: string) => {
    const lang = languages.find(l => l.code === code);
    return lang ? `${lang.flag} ${lang.name}` : code;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error && !farmerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Error Loading Profile</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
            <button
              onClick={fetchFarmerProfile}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {t('profile')}
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {t('manageYourAccount')}
          </p>
        </div>

        {/* Profile Card */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-green-600 to-blue-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {farmerData?.name || 'Farmer'}
                  </h2>
                  <p className="text-green-100">
                    {t('memberSince')} {farmerData?.createdAt ? new Date(farmerData.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-8 space-y-6">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center space-x-3">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <p className="text-red-700 dark:text-red-300">{error}</p>
                </div>
              )}

              {/* Success Message */}
              {saveSuccess && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-500" />
                  <p className="text-green-700 dark:text-green-300">
                    {t('languageUpdatedSuccessfully')}
                  </p>
                </div>
              )}

              {/* Phone Number */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <Phone className="h-6 w-6 text-green-600" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('phoneNumber')}
                  </label>
                  <p className="text-lg text-gray-900 dark:text-white">
                    {farmerData?.phone || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Language Preference */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-4 mb-4">
                  <Globe className="h-6 w-6 text-green-600" />
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('languagePreference')}
                    </label>
                    {!isEditing ? (
                      <div className="flex items-center justify-between">
                        <p className="text-lg text-gray-900 dark:text-white">
                          {getLanguageName(farmerData?.language || 'en')}
                        </p>
                        <button
                          onClick={() => setIsEditing(true)}
                          className="text-green-600 hover:text-green-700 flex items-center space-x-1"
                        >
                          <Edit3 className="h-4 w-4" />
                          <span>{t('edit')}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <select
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          {languages.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                              {lang.flag} {lang.name}
                            </option>
                          ))}
                        </select>
                        <div className="flex space-x-2">
                          <button
                            onClick={handleLanguageUpdate}
                            disabled={saving}
                            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                          >
                            {saving ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                            <span>{saving ? t('saving') : t('save')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsEditing(false);
                              setSelectedLanguage(farmerData?.language || 'en');
                              setError(null);
                            }}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                          >
                            <X className="h-4 w-4" />
                            <span>{t('cancel')}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Account Actions */}
              <div className="pt-6 border-t border-gray-200 dark:border-gray-600">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {t('accountActions')}
                </h3>
                
                <button
                  onClick={handleLogout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <LogOut className="h-5 w-5" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('profileLastUpdated')} {farmerData?.createdAt ? new Date(farmerData.createdAt).toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}