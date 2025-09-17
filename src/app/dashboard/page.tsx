'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { 
  Droplets, 
  Sun, 
  Thermometer, 
  Leaf, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  CloudRain,
  BookOpen,
  BarChart3,
  Zap
} from 'lucide-react';

interface FarmerData {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

interface SoilData {
  moisture: number;
  temperature: number;
  ph: number;
  nutrients: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  lastUpdated: string;
}

interface CropRecommendation {
  name: string;
  suitability: number;
  season: string;
  waterNeeds: string;
  benefits: string[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [farmer, setFarmer] = useState<FarmerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [soilData, setSoilData] = useState<SoilData | null>(null);
  const [cropRecommendations, setCropRecommendations] = useState<CropRecommendation[]>([]);
  const [irrigationStatus, setIrrigationStatus] = useState<'needed' | 'not-needed' | 'optimal'>('optimal');
  const [isManualMode, setIsManualMode] = useState<boolean>(false);
  const [manualForm, setManualForm] = useState({
    moisture: '',
    temperature: '',
    ph: '',
    nitrogen: '',
    phosphorus: '',
    potassium: ''
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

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
      // Restore manual mode and last entered values
      const savedManualMode = localStorage.getItem('manual_mode');
      const savedManualData = localStorage.getItem('manual_soil_data');
      if (savedManualMode) {
        setIsManualMode(savedManualMode === 'true');
      }
      if (savedManualData) {
        try {
          const parsed = JSON.parse(savedManualData);
          setManualForm({
            moisture: parsed.moisture?.toString() ?? '',
            temperature: parsed.temperature?.toString() ?? '',
            ph: parsed.ph?.toString() ?? '',
            nitrogen: parsed.nitrogen?.toString() ?? '',
            phosphorus: parsed.phosphorus?.toString() ?? '',
            potassium: parsed.potassium?.toString() ?? ''
          });
        } catch {}
      }
      fetchDashboardData();
    } catch (error) {
      console.error('Error parsing farmer data:', error);
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const fetchDashboardData = async () => {
    try {
      // Fetch soil data
      const soilResponse = await fetch('/api/soil-data?limit=1');
      if (soilResponse.ok) {
        const soilResult = await soilResponse.json();
        if (soilResult.success && soilResult.data.length > 0) {
          const latest = soilResult.data[0];
          const updated: SoilData = {
            moisture: latest.moisture || 65,
            temperature: latest.temperature || 28,
            ph: latest.ph || 6.8,
            nutrients: {
              nitrogen: latest.nitrogen || 45,
              phosphorus: latest.phosphorus || 30,
              potassium: latest.potassium || 55
            },
            lastUpdated: latest.createdAt
          };
          setSoilData(updated);
          // Update irrigation status and recommendations based on latest
          setIrrigationStatus(getIrrigationStatus(updated.moisture));
          await updateRecommendationsFromSoil(updated);
        }
      }

      // If no API soil data found but we have previous state, keep it
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const updateRecommendationsFromSoil = async (data: SoilData) => {
    try {
      // Derive a reasonable humidity proxy since manual inputs do not include humidity
      const estimatedHumidity = Math.min(100, Math.max(0, Math.round(0.6 * data.moisture + 30)));
      const res = await fetch(`/api/recommend-crop?moisture=${data.moisture}&temperature=${data.temperature}&humidity=${estimatedHumidity}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.recommendation?.crop) {
          const recommendedName: string = json.recommendation.crop;
          const recs: CropRecommendation[] = [
            {
              name: recommendedName,
              suitability: 90,
              season: data.temperature > 25 ? 'Kharif' : 'Rabi',
              waterNeeds: data.moisture > 60 ? 'High' : data.moisture < 30 ? 'Low' : 'Medium',
              benefits: ['Based on current soil conditions']
            }
          ];
          setCropRecommendations(recs);
          return;
        }
      }
      // Fallback if API fails
      setCropRecommendations([]);
    } catch (e) {
      console.error('Failed to update recommendations:', e);
      setCropRecommendations([]);
    }
  };

  const getIrrigationStatus = (moistureLevel?: number) => {
    // If a specific moisture level is provided, use it; otherwise use the soilData moisture
    const moisture = moistureLevel !== undefined ? moistureLevel : (soilData ? soilData.moisture : 65);
    
    if (moisture < 30) return 'needed';
    if (moisture > 80) return 'not-needed';
    return 'optimal';
  };

  const getIrrigationStatusColor = (status: string) => {
    switch (status) {
      case 'needed': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'not-needed': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20';
      default: return 'text-green-600 bg-green-100 dark:bg-green-900/20';
    }
  };

  const getIrrigationStatusText = (status: string) => {
    switch (status) {
      case 'needed': return 'Irrigation Needed';
      case 'not-needed': return 'No Irrigation Required';
      default: return 'Optimal Moisture';
    }
  };

  const validateManualForm = () => {
    const errors: { [key: string]: string } = {};
    const moisture = Number(manualForm.moisture);
    const temperature = Number(manualForm.temperature);
    const ph = Number(manualForm.ph);
    const nitrogen = Number(manualForm.nitrogen);
    const phosphorus = Number(manualForm.phosphorus);
    const potassium = Number(manualForm.potassium);

    if (Number.isNaN(moisture) || moisture < 0 || moisture > 100) errors.moisture = '0-100%';
    if (Number.isNaN(temperature) || temperature < -50 || temperature > 100) errors.temperature = '-50 to 100°C';
    if (Number.isNaN(ph) || ph < 0 || ph > 14) errors.ph = '0-14';
    if (Number.isNaN(nitrogen) || nitrogen < 0 || nitrogen > 500) errors.nitrogen = '0-500';
    if (Number.isNaN(phosphorus) || phosphorus < 0 || phosphorus > 500) errors.phosphorus = '0-500';
    if (Number.isNaN(potassium) || potassium < 0 || potassium > 500) errors.potassium = '0-500';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateManualForm()) return;

    const submitted = {
      moisture: Number(manualForm.moisture),
      temperature: Number(manualForm.temperature),
      ph: Number(manualForm.ph),
      nitrogen: Number(manualForm.nitrogen),
      phosphorus: Number(manualForm.phosphorus),
      potassium: Number(manualForm.potassium)
    };

    // Persist to localStorage
    localStorage.setItem('manual_soil_data', JSON.stringify(submitted));

    // Update soil data card view
    const newSoilData: SoilData = {
      moisture: submitted.moisture,
      temperature: submitted.temperature,
      ph: submitted.ph,
      nutrients: {
        nitrogen: submitted.nitrogen,
        phosphorus: submitted.phosphorus,
        potassium: submitted.potassium
      },
      lastUpdated: new Date().toISOString()
    };
    setSoilData(newSoilData);
    setIrrigationStatus(getIrrigationStatus(submitted.moisture));

    // Update recommendations dynamically
    await updateRecommendationsFromSoil(newSoilData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading dashboard...</p>
        </div>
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
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🌱 {t('smartAgriDashboard', 'Smart Agriculture Dashboard')}
          </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Welcome back, {farmer.name}! Here&apos;s your farming overview.
            </p>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Soil Data Card */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <BarChart3 className="h-6 w-6 mr-2 text-green-600" />
                  {t('soilData', 'Soil Data')}
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      const next = !isManualMode;
                      setIsManualMode(next);
                      localStorage.setItem('manual_mode', String(next));
                    }}
                    className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                      isManualMode
                        ? 'bg-green-600 text-white border-green-600 hover:bg-green-700'
                        : 'bg-transparent text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {isManualMode ? t('switchToRealtime', 'Switch to Real-time') : t('switchToManual', 'Switch to Manual Input')}
                  </button>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {soilData ? `${t('updated', 'Updated')} ${new Date(soilData.lastUpdated).toLocaleDateString()}` : t('noData', 'No data available')}
                  </span>
                </div>
              </div>

              {isManualMode ? (
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('moisturePercent', 'Moisture (%)')}</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={manualForm.moisture}
                        onChange={(e) => setManualForm({ ...manualForm, moisture: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.moisture ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 55"
                        required
                      />
                      {formErrors.moisture && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.moisture}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('temperatureC', 'Temperature (°C)')}</label>
                      <input
                        type="number"
                        step="0.1"
                        min="-50"
                        max="100"
                        value={manualForm.temperature}
                        onChange={(e) => setManualForm({ ...manualForm, temperature: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.temperature ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 28"
                        required
                      />
                      {formErrors.temperature && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.temperature}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('ph', 'pH')}</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="14"
                        value={manualForm.ph}
                        onChange={(e) => setManualForm({ ...manualForm, ph: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.ph ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 6.8"
                        required
                      />
                      {formErrors.ph && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.ph}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('nitrogen', 'Nitrogen (N)')}</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="500"
                        value={manualForm.nitrogen}
                        onChange={(e) => setManualForm({ ...manualForm, nitrogen: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.nitrogen ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 45"
                        required
                      />
                      {formErrors.nitrogen && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.nitrogen}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('phosphorus', 'Phosphorus (P)')}</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="500"
                        value={manualForm.phosphorus}
                        onChange={(e) => setManualForm({ ...manualForm, phosphorus: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.phosphorus ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 30"
                        required
                      />
                      {formErrors.phosphorus && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.phosphorus}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('potassium', 'Potassium (K)')}</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="500"
                        value={manualForm.potassium}
                        onChange={(e) => setManualForm({ ...manualForm, potassium: e.target.value })}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${formErrors.potassium ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                        placeholder="e.g., 55"
                        required
                      />
                      {formErrors.potassium && <p className="text-xs text-red-600 mt-1">Valid range: {formErrors.potassium}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                      {t('updateRecommendations', 'Update Recommendations')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualForm({ moisture: '', temperature: '', ph: '', nitrogen: '', phosphorus: '', potassium: '' });
                        setFormErrors({});
                        localStorage.removeItem('manual_soil_data');
                      }}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      {t('clear', 'Clear')}
                    </button>
                  </div>
                </form>
              ) : soilData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Moisture Level */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between mb-2">
                      <Droplets className="h-5 w-5 text-blue-600" />
                      <span className="text-2xl font-bold text-blue-600">{soilData.moisture}%</span>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Moisture</p>
                    <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2 mt-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${soilData.moisture}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Temperature */}
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center justify-between mb-2">
                      <Thermometer className="h-5 w-5 text-orange-600" />
                      <span className="text-2xl font-bold text-orange-600">{soilData.temperature}°C</span>
                    </div>
                    <p className="text-sm text-orange-700 dark:text-orange-300">Temperature</p>
                  </div>

                  {/* pH Level */}
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center justify-between mb-2">
                      <Leaf className="h-5 w-5 text-purple-600" />
                      <span className="text-2xl font-bold text-purple-600">{soilData.ph}</span>
                    </div>
                    <p className="text-sm text-purple-700 dark:text-purple-300">pH Level</p>
                  </div>

                  {/* Nutrients */}
                  <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between mb-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      <span className="text-lg font-bold text-green-600">NPK</span>
                    </div>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      N:{soilData.nutrients.nitrogen} P:{soilData.nutrients.phosphorus} K:{soilData.nutrients.potassium}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No soil data available</p>
                  <Link 
                    href="/soil-data" 
                    className="inline-flex items-center mt-4 text-green-600 hover:text-green-700 font-medium"
                  >
                    View Soil Data <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Irrigation Status Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
              <Droplets className="h-6 w-6 mr-2 text-blue-600" />
              {t('irrigationStatus', 'Irrigation Status')}
            </h3>
            
            <div className="text-center">
              <div className={`inline-flex items-center px-4 py-3 rounded-xl mb-4 ${getIrrigationStatusColor(irrigationStatus)}`}>
                {irrigationStatus === 'needed' ? (
                  <AlertTriangle className="h-5 w-5 mr-2" />
                ) : irrigationStatus === 'not-needed' ? (
                  <CheckCircle className="h-5 w-5 mr-2" />
                ) : (
                  <CheckCircle className="h-5 w-5 mr-2" />
                )}
                <span className="font-semibold">{t(irrigationStatus === 'needed' ? 'irrigationNeeded' : irrigationStatus === 'not-needed' ? 'noIrrigation' : 'optimalMoisture', getIrrigationStatusText(irrigationStatus))}</span>
              </div>
              
              {soilData && (
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                  <p>{t('moisturePercent', 'Moisture (%)')}: <span className="font-semibold">{soilData.moisture}%</span></p>
                  <p>{t('temperatureC', 'Temperature (°C)')}: <span className="font-semibold">{soilData.temperature}°C</span></p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Crop Recommendations */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <Leaf className="h-6 w-6 mr-2 text-green-600" />
            {t('cropRecommendations', 'Recommended Crops')}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cropRecommendations.map((crop, index) => (
              <div key={index} className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">{crop.name}</h4>
                  <span className="text-sm font-bold text-green-600">{crop.suitability}%</span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Sun className="h-4 w-4 mr-2" />
                    {crop.season}
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <Droplets className="h-4 w-4 mr-2" />
                    {crop.waterNeeds} water
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${crop.suitability}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Rainwater Management */}
          <Link href="/rainwater" className="group">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <CloudRain className="h-8 w-8 text-white" />
                <ArrowRight className="h-5 w-5 text-white group-hover:translate-x-1 transition-transform" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Rainwater Management</h3>
              <p className="text-blue-100 text-sm">Monitor rainfall predictions and water storage levels</p>
            </div>
          </Link>
          
          {/* Irrigation Scheduler */}
          <Link href="/irrigation-scheduler" className="group">
            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v6M12 22v-6M4.93 10.93l4.24 4.24M14.83 8.83l4.24 4.24M2 16h6M16 16h6M7.17 8.83l-4.24 4.24M19.07 10.93l-4.24 4.24"></path>
                </svg>
                <ArrowRight className="h-5 w-5 text-white group-hover:translate-x-1 transition-transform" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Irrigation Scheduler</h3>
              <p className="text-teal-100 text-sm">Schedule and manage your irrigation system</p>
            </div>
          </Link>

          {/* Knowledge Hub */}
          <Link href="/knowledge-hub" className="group">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <BookOpen className="h-8 w-8 text-white" />
                <ArrowRight className="h-5 w-5 text-white group-hover:translate-x-1 transition-transform" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Knowledge Hub</h3>
              <p className="text-green-100 text-sm">Access farming guides and crop recommendations</p>
            </div>
          </Link>

          {/* Profile */}
          <Link href="/profile" className="group">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <Zap className="h-8 w-8 text-white" />
                <ArrowRight className="h-5 w-5 text-white group-hover:translate-x-1 transition-transform" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Profile Settings</h3>
              <p className="text-purple-100 text-sm">Manage your account and preferences</p>
            </div>
          </Link>
        </div>

        {/* System Status */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <Zap className="h-6 w-6 mr-2 text-yellow-600" />
            System Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-gray-700 dark:text-gray-300">Database</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-green-600 dark:text-green-400 text-sm font-medium">Connected</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-gray-700 dark:text-gray-300">API</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-green-600 dark:text-green-400 text-sm font-medium">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-gray-700 dark:text-gray-300">Authentication</span>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-green-600 dark:text-green-400 text-sm font-medium">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}