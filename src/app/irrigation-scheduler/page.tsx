'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface IrrigationSchedule {
  id: string;
  title: string;
  start: Date;
  end: Date;
  duration: number;
  zone: string;
  waterAmount: number;
}

export default function IrrigationScheduler() {
  const { t } = useTranslation();
  // State for irrigation schedules
  const [schedules, setSchedules] = useState<IrrigationSchedule[]>([]);
  
  // Fetch schedules from API
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const response = await fetch('/api/irrigation-schedules');
        if (response.ok) {
          const data = await response.json();
          // Convert string dates to Date objects
          const formattedData = data.map((schedule: any) => ({
            ...schedule,
            start: new Date(schedule.start),
            end: new Date(schedule.end)
          }));
          setSchedules(formattedData);
        } else {
          console.error('Failed to fetch schedules');
        }
      } catch (error) {
        console.error('Error fetching schedules:', error);
      }
    };
    
    fetchSchedules();
  }, []);

  const [currentView, setCurrentView] = useState<'week' | 'day'>('week');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<{id: string; name: string; waterNeeds: number} | null>(null);
  const [formData, setFormData] = useState<IrrigationSchedule>({
    id: '',
    title: '',
    start: new Date(),
    end: new Date(),
    duration: 30,
    zone: 'Zone A',
    waterAmount: 100
  });

  // Format date to readable string
  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };
  
  // Helper function to format time consistently for server and client
  const formatTime = (date: Date) => {
    const options = { hour: 'numeric', minute: '2-digit', hour12: true };
    // Use a fixed date to ensure consistent rendering
    return new Date(date).toLocaleTimeString('en-US', options);
  };
  
  // Handle input changes in the form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'waterAmount' || name === 'duration' ? Number(value) : value
    }));
  };
  
  // Handle time input changes
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(':').map(Number);
    
    const newStartDate = new Date(formData.start);
    newStartDate.setHours(hours, minutes);
    
    const newEndDate = new Date(newStartDate);
    newEndDate.setMinutes(newEndDate.getMinutes() + formData.duration);
    
    setFormData(prev => ({
      ...prev,
      start: newStartDate,
      end: newEndDate
    }));
    
    setSelectedDate(newStartDate);
  };
  
  // Handle duration changes
  const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const duration = parseInt(e.target.value);
    
    const newEndDate = new Date(formData.start);
    newEndDate.setMinutes(newEndDate.getMinutes() + duration);
    
    setFormData(prev => ({
      ...prev,
      duration,
      end: newEndDate
    }));
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (formData.id) {
        // Update existing schedule
        const response = await fetch(`/api/irrigation-schedules/${formData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const updatedSchedule = await response.json();
          setSchedules(prev => 
            prev.map(schedule => 
              schedule.id === formData.id ? { 
                ...updatedSchedule, 
                start: new Date(updatedSchedule.start),
                end: new Date(updatedSchedule.end)
              } : schedule
            )
          );
        }
      } else {
        // Create new schedule
        const response = await fetch('/api/irrigation-schedules', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const newSchedule = await response.json();
          setSchedules(prev => [...prev, {
            ...newSchedule,
            start: new Date(newSchedule.start),
            end: new Date(newSchedule.end)
          }]);
        }
      }
      
      setShowForm(false);
      setFormData({
        id: '',
        title: '',
        start: new Date(),
        end: new Date(),
        duration: 30,
        zone: 'Zone A',
        waterAmount: 100
      });
    } catch (error) {
      console.error('Error saving schedule:', error);
      // Could add error handling UI here
    }
  };
  
  // Handle selecting an event to edit
  const handleSelectEvent = (schedule: IrrigationSchedule) => {
    setFormData(schedule);
    setSelectedDate(new Date(schedule.start));
    setShowForm(true);
  };
  
  // Get days of the week for the current view
  const getDaysOfWeek = () => {
    const days = [];
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    
    return days;
  };
  
  // Check if a schedule is on a specific day
  const isScheduleOnDay = (schedule: IrrigationSchedule, day: Date) => {
    const scheduleDate = new Date(schedule.start);
    return scheduleDate.getDate() === day.getDate() && 
           scheduleDate.getMonth() === day.getMonth() && 
           scheduleDate.getFullYear() === day.getFullYear();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {t('irrigationScheduler', 'Irrigation Scheduler')}
          </h1>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span>{t('irrigation.addSchedule', 'Add Schedule')}</span>
            </button>
          </div>
        </div>
        
        {/* Calendar View */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4 md:p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setDate(newDate.getDate() - 7);
                  setSelectedDate(newDate);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <h2 className="text-lg font-medium text-gray-800 dark:text-white">
                {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
              
              <button
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setDate(newDate.getDate() + 7);
                  setSelectedDate(newDate);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentView('week')}
                className={`px-3 py-1.5 rounded-lg ${
                  currentView === 'week'
                    ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {t('irrigation.week', 'Week')}
              </button>
              
              <button
                onClick={() => setCurrentView('day')}
                className={`px-3 py-1.5 rounded-lg ${
                  currentView === 'day'
                    ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {t('irrigation.day', 'Day')}
              </button>
            </div>
          </div>
          
          {currentView === 'week' ? (
            <div className="grid grid-cols-7 gap-2">
              {/* Day headers */}
              {getDaysOfWeek().map((day, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">
                    {day.toLocaleString('default', { weekday: 'short' })}
                  </div>
                  <div 
                    className={`text-sm font-medium rounded-full w-8 h-8 flex items-center justify-center mx-auto ${
                      day.getDate() === new Date().getDate() && 
                      day.getMonth() === new Date().getMonth() && 
                      day.getFullYear() === new Date().getFullYear()
                        ? 'bg-green-500 text-white'
                        : 'text-gray-800 dark:text-white'
                    }`}
                  >
                    {day.getDate()}
                  </div>
                </div>
              ))}
              
              {/* Schedule grid */}
              {getDaysOfWeek().map((day, dayIndex) => (
                <div key={dayIndex} className="min-h-[100px] border border-gray-200 dark:border-gray-700 rounded-lg p-1">
                  {schedules
                    .filter(schedule => isScheduleOnDay(schedule, day))
                    .map(schedule => (
                      <div 
                        key={schedule.id}
                        onClick={() => handleSelectEvent(schedule)}
                        className="text-xs p-1 mb-1 rounded bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100 cursor-pointer truncate"
                      >
                        {formatTime(schedule.start)} - {schedule.title}
                      </div>
                    ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-center mb-4">
                <div className="text-lg font-medium text-gray-800 dark:text-white">
                  {selectedDate.toLocaleString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
              </div>
              
              {schedules
                .filter(schedule => isScheduleOnDay(schedule, selectedDate))
                .sort((a, b) => a.start.getTime() - b.start.getTime())
                .map(schedule => (
                  <div 
                    key={schedule.id}
                    onClick={() => handleSelectEvent(schedule)}
                    className="p-3 rounded-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{schedule.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-300">
                          {schedule.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                          {schedule.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-sm font-medium text-green-600 dark:text-green-400">
                        {schedule.zone}
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      Duration: {schedule.duration} minutes | Water: {schedule.waterAmount} L
                    </div>
                  </div>
                ))}
              
              {schedules.filter(schedule => isScheduleOnDay(schedule, selectedDate)).length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  {t('irrigation.noneForDay', 'No irrigation scheduled for this day.')}
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Upcoming Irrigation Schedules */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4 md:p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            {t('irrigation.upcoming', 'Upcoming Irrigation Schedules')}
          </h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead>
                <tr>
                  <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('irrigation.title', 'Title')}</th>
                  <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('irrigation.dateTime', 'Date & Time')}</th>
                  <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('irrigation.duration', 'Duration')}</th>
                  <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('irrigation.zone', 'Zone')}</th>
                  <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('irrigation.waterAmount', 'Water Amount')}</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {schedules
                  .filter(schedule => schedule.start >= new Date())
                  .sort((a, b) => a.start.getTime() - b.start.getTime())
                  .map((schedule) => (
                    <tr key={schedule.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" onClick={() => handleSelectEvent(schedule)}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{schedule.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {formatDate(schedule.start)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {schedule.duration} {t('irrigation.minutes', 'minutes')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{schedule.zone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{schedule.waterAmount} L</td>
                    </tr>
                  ))}
                
                {schedules.filter(schedule => schedule.start >= new Date()).length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      {t('irrigation.noneUpcoming', 'No upcoming irrigation schedules. Click "Add Schedule" to create one.')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Schedule Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
              {formData.id ? t('irrigation.edit', 'Edit Schedule') : t('irrigation.addNew', 'Add New Schedule')}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('irrigation.title', 'Title')}
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder={t('irrigation.titlePh', 'Schedule Title')}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('irrigation.date', 'Date')}
                  </label>
                  <input
                    type="date"
                    value={new Date(selectedDate).toISOString().split('T')[0]}
                    onChange={(e) => {
                      const newDate = new Date(e.target.value);
                      newDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
                      setSelectedDate(newDate);
                      
                      const startDate = new Date(newDate);
                      const endDate = new Date(newDate);
                      endDate.setMinutes(endDate.getMinutes() + formData.duration);
                      
                      setFormData((prev) => ({
                        ...prev,
                        start: startDate,
                        end: endDate,
                      }));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('irrigation.startTime', 'Start Time')}
                  </label>
                  <input
                    type="time"
                    name="startTime"
                    value={`${String(formData.start.getHours()).padStart(2, '0')}:${String(formData.start.getMinutes()).padStart(2, '0')}`}
                    onChange={handleTimeChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('irrigation.durationLabel', 'Duration (minutes)')}
                  </label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleDurationChange}
                    min="5"
                    max="240"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('irrigation.zone', 'Zone')}
                  </label>
                  <select
                    name="zone"
                    value={formData.zone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="Zone A">{t('irrigation.zoneA', 'Zone A')}</option>
                    <option value="Zone B">{t('irrigation.zoneB', 'Zone B')}</option>
                    <option value="Zone C">{t('irrigation.zoneC', 'Zone C')}</option>
                    <option value="All Zones">{t('irrigation.allZones', 'All Zones')}</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('irrigation.waterAmountLabel', 'Water Amount (liters)')}
                </label>
                <input
                  type="number"
                  name="waterAmount"
                  value={formData.waterAmount}
                  onChange={handleInputChange}
                  min="10"
                  max="1000"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-lg transition-colors"
                >
                  {t('cancel', 'Cancel')}
                </button>
                
                {formData.id && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const response = await fetch(`/api/irrigation-schedules/${formData.id}`, {
                          method: 'DELETE'
                        });
                        
                        if (response.ok) {
                          setSchedules(schedules.filter(s => s.id !== formData.id));
                          setShowForm(false);
                        }
                      } catch (error) {
                        console.error('Error deleting schedule:', error);
                      }
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    {t('irrigation.delete', 'Delete')}
                  </button>
                )}
                
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  {formData.id ? t('irrigation.update', 'Update') : t('irrigation.create', 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}