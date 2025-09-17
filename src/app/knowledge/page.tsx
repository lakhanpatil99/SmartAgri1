'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

interface FarmerData {
  _id: string;
  name: string;
  phone: string;
  language: string;
  createdAt: string;
}

interface Crop {
  id: string;
  name: string;
  nameHi: string;
  nameMr: string;
  type: 'cereal' | 'pulse' | 'vegetable' | 'fruit' | 'spice';
  conditions: string[];
  conditionsHi: string[];
  conditionsMr: string[];
  season: 'kharif' | 'rabi' | 'zaid' | 'all';
  waterRequirement: 'low' | 'medium' | 'high';
  soilType: string[];
  benefits: string[];
  benefitsHi: string[];
  benefitsMr: string[];
  image: string;
}

interface BestPractice {
  id: string;
  title: string;
  titleHi: string;
  titleMr: string;
  category: 'soil' | 'irrigation' | 'conservation' | 'pest' | 'harvest';
  description: string;
  descriptionHi: string;
  descriptionMr: string;
  steps: string[];
  stepsHi: string[];
  stepsMr: string[];
  tips: string[];
  tipsHi: string[];
  tipsMr: string[];
  image: string;
}

export default function KnowledgePage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [farmer, setFarmer] = useState<FarmerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPractice, setSelectedPractice] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Crop data with multi-language support
  const crops: Crop[] = [
    {
      id: '1',
      name: 'Pearl Millet (Bajra)',
      nameHi: 'बाजरा',
      nameMr: 'बाजरी',
      type: 'cereal',
      conditions: ['Dry areas', 'Low rainfall', 'Sandy soil', 'High temperature'],
      conditionsHi: ['शुष्क क्षेत्र', 'कम वर्षा', 'रेतली मिट्टी', 'उच्च तापमान'],
      conditionsMr: ['कोरडे प्रदेश', 'कम पाऊस', 'वाळूची माती', 'उच्च तापमान'],
      season: 'kharif',
      waterRequirement: 'low',
      soilType: ['Sandy', 'Loamy'],
      benefits: ['Drought resistant', 'High nutrition', 'Low input cost', 'Good for dry farming'],
      benefitsHi: ['सूखा प्रतिरोधी', 'उच्च पोषण', 'कम लागत', 'शुष्क खेती के लिए अच्छा'],
      benefitsMr: ['दुष्काळ प्रतिरोधक', 'उच्च पोषण', 'कमी खर्च', 'कोरड्या शेतीसाठी चांगले'],
      image: '🌾'
    },
    {
      id: '2',
      name: 'Rice',
      nameHi: 'चावल',
      nameMr: 'तांदूळ',
      type: 'cereal',
      conditions: ['Wet areas', 'High rainfall', 'Clay soil', 'Warm climate'],
      conditionsHi: ['गीले क्षेत्र', 'अधिक वर्षा', 'चिकनी मिट्टी', 'गर्म जलवायु'],
      conditionsMr: ['ओले प्रदेश', 'जास्त पाऊस', 'चिकणमाती', 'उबदार हवामान'],
      season: 'kharif',
      waterRequirement: 'high',
      soilType: ['Clay', 'Loamy'],
      benefits: ['High yield', 'Staple food', 'Good market price', 'Multiple varieties'],
      benefitsHi: ['उच्च उत्पादन', 'मुख्य भोजन', 'अच्छी बाजार कीमत', 'कई किस्में'],
      benefitsMr: ['उच्च उत्पादन', 'मुख्य अन्न', 'चांगली बाजार किंमत', 'अनेक प्रकार'],
      image: '🍚'
    },
    {
      id: '3',
      name: 'Chickpea (Chana)',
      nameHi: 'चना',
      nameMr: 'हरभरा',
      type: 'pulse',
      conditions: ['Moderate rainfall', 'Well-drained soil', 'Cool climate', 'Winter season'],
      conditionsHi: ['मध्यम वर्षा', 'अच्छी जल निकासी', 'ठंडा जलवायु', 'सर्दी का मौसम'],
      conditionsMr: ['मध्यम पाऊस', 'चांगली पाण्याची निगा', 'थंड हवामान', 'हिवाळी हंगाम'],
      season: 'rabi',
      waterRequirement: 'medium',
      soilType: ['Loamy', 'Sandy loam'],
      benefits: ['Nitrogen fixation', 'High protein', 'Drought tolerant', 'Good for rotation'],
      benefitsHi: ['नाइट्रोजन स्थिरीकरण', 'उच्च प्रोटीन', 'सूखा सहिष्णु', 'फसल चक्र के लिए अच्छा'],
      benefitsMr: ['नायट्रोजन निर्धारण', 'उच्च प्रथिने', 'दुष्काळ सहनशील', 'पिक चक्रासाठी चांगले'],
      image: '🫘'
    },
    {
      id: '4',
      name: 'Tomato',
      nameHi: 'टमाटर',
      nameMr: 'टोमॅटो',
      type: 'vegetable',
      conditions: ['Moderate temperature', 'Well-drained soil', 'Regular watering', 'Sunny location'],
      conditionsHi: ['मध्यम तापमान', 'अच्छी जल निकासी', 'नियमित सिंचाई', 'धूप वाली जगह'],
      conditionsMr: ['मध्यम तापमान', 'चांगली पाण्याची निगा', 'नियमित पाणी', 'सूर्यप्रकाश जागा'],
      season: 'all',
      waterRequirement: 'medium',
      soilType: ['Loamy', 'Sandy loam'],
      benefits: ['High value crop', 'Multiple harvests', 'Good nutrition', 'Market demand'],
      benefitsHi: ['उच्च मूल्य की फसल', 'कई कटाई', 'अच्छा पोषण', 'बाजार की मांग'],
      benefitsMr: ['उच्च मूल्य पीक', 'अनेक कापणी', 'चांगले पोषण', 'बाजार मागणी'],
      image: '🍅'
    },
    {
      id: '5',
      name: 'Mango',
      nameHi: 'आम',
      nameMr: 'आंबा',
      type: 'fruit',
      conditions: ['Tropical climate', 'Deep soil', 'Good drainage', 'Warm temperature'],
      conditionsHi: ['उष्णकटिबंधीय जलवायु', 'गहरी मिट्टी', 'अच्छी जल निकासी', 'गर्म तापमान'],
      conditionsMr: ['उष्णकटिबंधीय हवामान', 'खोल माती', 'चांगली पाण्याची निगा', 'उबदार तापमान'],
      season: 'all',
      waterRequirement: 'medium',
      soilType: ['Loamy', 'Clay loam'],
      benefits: ['High market value', 'Long-term crop', 'Multiple uses', 'Export potential'],
      benefitsHi: ['उच्च बाजार मूल्य', 'दीर्घकालिक फसल', 'कई उपयोग', 'निर्यात की संभावना'],
      benefitsMr: ['उच्च बाजार मूल्य', 'दीर्घकालीन पीक', 'अनेक उपयोग', 'निर्यात क्षमता'],
      image: '🥭'
    }
  ];

  // Best practices data with multi-language support
  const bestPractices: BestPractice[] = [
    {
      id: '1',
      title: 'Terrace Farming',
      titleHi: 'सीढ़ीदार खेती',
      titleMr: 'पायऱ्यांची शेती',
      category: 'conservation',
      description: 'Building terraces on hillsides to prevent soil erosion and retain water.',
      descriptionHi: 'मिट्टी के कटाव को रोकने और पानी को बनाए रखने के लिए पहाड़ियों पर सीढ़ियां बनाना।',
      descriptionMr: 'मातीचा कटाव रोखण्यासाठी आणि पाणी टिकवण्यासाठी डोंगरावर पायऱ्या बनवणे.',
      steps: [
        'Survey the hillside slope',
        'Mark terrace levels',
        'Build retaining walls',
        'Add drainage channels',
        'Plant crops on terraces'
      ],
      stepsHi: [
        'पहाड़ी ढलान का सर्वेक्षण करें',
        'सीढ़ी स्तर चिह्नित करें',
        'रिटेनिंग दीवारें बनाएं',
        'जल निकासी चैनल जोड़ें',
        'सीढ़ियों पर फसल लगाएं'
      ],
      stepsMr: [
        'डोंगराच्या उताराचे सर्वेक्षण करा',
        'पायऱ्यांचे स्तर चिन्हांकित करा',
        'राखण भिंती बनवा',
        'पाण्याची निगा चॅनेल जोडा',
        'पायऱ्यांवर पीके लावा'
      ],
      tips: [
        'Use local stones for walls',
        'Maintain proper drainage',
        'Plant cover crops',
        'Regular maintenance needed'
      ],
      tipsHi: [
        'दीवारों के लिए स्थानीय पत्थर का उपयोग करें',
        'उचित जल निकासी बनाए रखें',
        'कवर फसल लगाएं',
        'नियमित रखरखाव की आवश्यकता'
      ],
      tipsMr: [
        'भिंतीसाठी स्थानिक दगड वापरा',
        'योग्य पाण्याची निगा राखा',
        'कव्हर पीके लावा',
        'नियमित देखभाल आवश्यक'
      ],
      image: '🏔️'
    },
    {
      id: '2',
      title: 'Drip Irrigation',
      titleHi: 'ड्रिप सिंचाई',
      titleMr: 'ड्रिप सिंचाई',
      category: 'irrigation',
      description: 'Efficient water delivery system that saves water and improves crop yield.',
      descriptionHi: 'पानी बचाने और फसल उत्पादन बढ़ाने वाली कुशल जल वितरण प्रणाली।',
      descriptionMr: 'पाणी वाचवणारी आणि पीक उत्पादन वाढवणारी कार्यक्षम पाणी वितरण प्रणाली.',
      steps: [
        'Plan irrigation layout',
        'Install main water line',
        'Connect drip lines',
        'Install emitters',
        'Test the system'
      ],
      stepsHi: [
        'सिंचाई लेआउट की योजना बनाएं',
        'मुख्य पानी की लाइन स्थापित करें',
        'ड्रिप लाइनें जोड़ें',
        'एमिटर स्थापित करें',
        'सिस्टम का परीक्षण करें'
      ],
      stepsMr: [
        'सिंचन लेआउटची योजना करा',
        'मुख्य पाणी लाइन स्थापित करा',
        'ड्रिप लाइन जोडा',
        'एमिटर स्थापित करा',
        'सिस्टमची चाचणी करा'
      ],
      tips: [
        'Filter water before use',
        'Regular maintenance',
        'Adjust pressure as needed',
        'Monitor soil moisture'
      ],
      tipsHi: [
        'उपयोग से पहले पानी को फिल्टर करें',
        'नियमित रखरखाव',
        'आवश्यकतानुसार दबाव समायोजित करें',
        'मिट्टी की नमी की निगरानी करें'
      ],
      tipsMr: [
        'वापरापूर्वी पाणी गाळा',
        'नियमित देखभाल',
        'गरजेनुसार दाब समायोजित करा',
        'मातीची आर्द्रता लक्षात ठेवा'
      ],
      image: '💧'
    },
    {
      id: '3',
      title: 'Compost Making',
      titleHi: 'कंपोस्ट बनाना',
      titleMr: 'कंपोस्ट बनवणे',
      category: 'soil',
      description: 'Creating organic fertilizer from farm waste to improve soil health.',
      descriptionHi: 'मिट्टी की सेहत सुधारने के लिए खेत के कचरे से जैविक खाद बनाना।',
      descriptionMr: 'मातीचे आरोग्य सुधारण्यासाठी शेताच्या कचऱ्यापासून जैविक खत बनवणे.',
      steps: [
        'Collect organic waste',
        'Layer green and brown materials',
        'Add water and mix',
        'Turn regularly',
        'Wait for decomposition'
      ],
      stepsHi: [
        'जैविक कचरा एकत्र करें',
        'हरे और भूरे पदार्थों की परतें बनाएं',
        'पानी डालें और मिलाएं',
        'नियमित रूप से पलटें',
        'विघटन का इंतजार करें'
      ],
      stepsMr: [
        'जैविक कचरा गोळा करा',
        'हिरव्या आणि तपकिरी सामग्रीचे थर बनवा',
        'पाणी टाका आणि मिक्स करा',
        'नियमितपणे फिरवा',
        'विघटनाची वाट पहा'
      ],
      tips: [
        'Maintain proper moisture',
        'Balance carbon and nitrogen',
        'Aerate regularly',
        'Use finished compost'
      ],
      tipsHi: [
        'उचित नमी बनाए रखें',
        'कार्बन और नाइट्रोजन का संतुलन',
        'नियमित रूप से हवा दें',
        'तैयार कंपोस्ट का उपयोग करें'
      ],
      tipsMr: [
        'योग्य आर्द्रता राखा',
        'कार्बन आणि नायट्रोजनचा संतुलन',
        'नियमितपणे हवा द्या',
        'तयार कंपोस्ट वापरा'
      ],
      image: '🌱'
    }
  ];

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('farmer_token');
    const farmerData = localStorage.getItem('farmer_data');

    if (!token || !farmerData) {
      router.push('/login');
      return;
    }

    try {
      const parsedData = JSON.parse(farmerData);
      setFarmer(parsedData);
      // Set language based on farmer preference
      if (parsedData.language && ['en', 'hi', 'mr'].includes(parsedData.language)) {
        i18n.changeLanguage(parsedData.language);
      }
    } catch (error) {
      console.error('Error parsing farmer data:', error);
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router, i18n]);

  const getLocalizedText = (en: string, hi: string, mr: string) => {
    switch (i18n.language) {
      case 'hi': return hi;
      case 'mr': return mr;
      default: return en;
    }
  };

  const filteredCrops = crops.filter(crop => {
    const matchesCategory = selectedCategory === 'all' || crop.type === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.nameHi.includes(searchTerm) ||
      crop.nameMr.includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const filteredPractices = bestPractices.filter(practice => {
    const matchesCategory = selectedPractice === 'all' || practice.category === selectedPractice;
    const matchesSearch = searchTerm === '' || 
      practice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      practice.titleHi.includes(searchTerm) ||
      practice.titleMr.includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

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
            📚 Agricultural Knowledge Hub
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Learn about crop recommendations and farming best practices
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Search crops or practices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Crop Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Crop Type
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="cereal">Cereals</option>
                <option value="pulse">Pulses</option>
                <option value="vegetable">Vegetables</option>
                <option value="fruit">Fruits</option>
                <option value="spice">Spices</option>
              </select>
            </div>

            {/* Practice Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Practice Type
              </label>
              <select
                value={selectedPractice}
                onChange={(e) => setSelectedPractice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Practices</option>
                <option value="soil">Soil Management</option>
                <option value="irrigation">Irrigation</option>
                <option value="conservation">Conservation</option>
                <option value="pest">Pest Control</option>
                <option value="harvest">Harvesting</option>
              </select>
            </div>
          </div>
        </div>

        {/* Crop Recommendations */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            🌾 Recommended Crops
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <div key={crop.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">{crop.image}</span>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {getLocalizedText(crop.name, crop.nameHi, crop.nameMr)}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {crop.type} • {crop.season} • {crop.waterRequirement} water
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Suitable Conditions:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {crop.conditions.map((condition, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                      >
                        {getLocalizedText(condition, crop.conditionsHi[index], crop.conditionsMr[index])}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Benefits:
                  </h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    {crop.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {getLocalizedText(benefit, crop.benefitsHi[index], crop.benefitsMr[index])}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Soil: {crop.soilType.join(', ')}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      crop.waterRequirement === 'low' ? 'bg-green-100 text-green-800' :
                      crop.waterRequirement === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {crop.waterRequirement} water
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Best Practices */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            🚀 Farming Best Practices
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPractices.map((practice) => (
              <div key={practice.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">{practice.image}</span>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {getLocalizedText(practice.title, practice.titleHi, practice.titleMr)}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {practice.category} • Hilly Farming
                    </p>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  {getLocalizedText(practice.description, practice.descriptionHi, practice.descriptionMr)}
                </p>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Steps:
                  </h4>
                  <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    {practice.steps.map((step, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-6 h-6 bg-green-500 text-white text-xs rounded-full flex items-center justify-center mr-2 mt-0.5">
                          {index + 1}
                        </span>
                        {getLocalizedText(step, practice.stepsHi[index], practice.stepsMr[index])}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Tips:
                  </h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                    {practice.tips.map((tip, index) => (
                      <li key={index} className="flex items-center">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                        {getLocalizedText(tip, practice.tipsHi[index], practice.tipsMr[index])}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
