import React, { useState } from 'react';
import { forecastAPI, posAPI } from '../services/api';

const QuickActions: React.FC = () => {
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  const handleQuickAction = async (action: string, actionFn: () => Promise<any>) => {
    setLoading(prev => ({ ...prev, [action]: true }));
    try {
      await actionFn();
      // Show success message (you could add a toast notification here)
    } catch (error) {
      console.error(`Error with ${action}:`, error);
      // Show error message
    } finally {
      setLoading(prev => ({ ...prev, [action]: false }));
    }
  };

  const generateTodaysForecast = () => {
    const today = new Date().toISOString().split('T')[0];
    return forecastAPI.generateForecast(today);
  };

  const generateWeeklyForecasts = () => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return forecastAPI.getForecasts(
      today.toISOString().split('T')[0],
      nextWeek.toISOString().split('T')[0]
    );
  };

  const actions = [
    {
      id: 'forecast-today',
      title: 'Generate Today\'s Forecast',
      description: 'Create a forecast for today based on your POS data',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      action: generateTodaysForecast,
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      id: 'forecast-week',
      title: 'Generate Weekly Forecasts',
      description: 'Create forecasts for the next 7 days',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      action: generateWeeklyForecasts,
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      id: 'pos-stats',
      title: 'Refresh POS Stats',
      description: 'Update your POS integration statistics',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      action: posAPI.getStats,
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      id: 'demo-data',
      title: 'Load Demo Data',
      description: 'Load sample POS data to explore features',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      action: async () => {
        // This would load demo data - for now just a placeholder
        console.log('Loading demo data...');
      },
      color: 'bg-orange-500 hover:bg-orange-600',
    },
  ];

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Quick Actions
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action.id, action.action)}
              disabled={loading[action.id]}
              className={`${action.color} text-white p-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex flex-col items-center text-center">
                <div className="mb-2">
                  {loading[action.id] ? (
                    <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    action.icon
                  )}
                </div>
                <h4 className="text-sm font-medium mb-1">{action.title}</h4>
                <p className="text-xs opacity-90">{action.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickActions;