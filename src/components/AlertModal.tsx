'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, X, Bell } from 'lucide-react';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AlertModal({ isOpen, onClose }: AlertModalProps) {
  const { t } = useTranslation();
  const [alertThreshold, setAlertThreshold] = useState(30);
  const [alertType, setAlertType] = useState('rainfall');
  const [notificationMethod, setNotificationMethod] = useState('app');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Simulate API call to save alert settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would call an API endpoint here
      // const response = await fetch('/api/alerts', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ alertThreshold, alertType, notificationMethod }),
      // });
      // const result = await response.json();
      
      setSuccess(t('alerts.saved', 'Alert settings saved successfully!'));
      
      // Close modal after success
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(t('alerts.error', 'An error occurred while saving alert settings.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <Bell className="h-6 w-6 mr-2 text-purple-600" />
              {t('alerts.title', 'Set Alerts')}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Alert Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('alerts.type', 'Alert Type')}
              </label>
              <select
                value={alertType}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="rainfall">{t('alerts.rainfall', 'Rainfall Alert')}</option>
                <option value="storage">{t('alerts.storage', 'Storage Level Alert')}</option>
                <option value="irrigation">{t('alerts.irrigation', 'Irrigation Alert')}</option>
              </select>
            </div>

            {/* Threshold */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('alerts.threshold', 'Alert Threshold')}
              </label>
              <div className="flex items-center">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <span className="ml-3 text-gray-700 dark:text-gray-300 w-10 text-center">
                  {alertThreshold}%
                </span>
              </div>
            </div>

            {/* Notification Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('alerts.method', 'Notification Method')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setNotificationMethod('app')}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${notificationMethod === 'app' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  {t('alerts.app', 'App')}
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationMethod('sms')}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${notificationMethod === 'sms' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  {t('alerts.sms', 'SMS')}
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationMethod('email')}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${notificationMethod === 'email' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  {t('alerts.email', 'Email')}
                </button>
              </div>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-green-600 dark:text-green-400 text-sm">
                  {success}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? t('common.saving', 'Saving...') : t('alerts.save', 'Save Alert Settings')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}