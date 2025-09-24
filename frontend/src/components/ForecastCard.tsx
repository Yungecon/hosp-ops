import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface Forecast {
  date: string;
  predictedCovers: number;
  confidenceLevel: number;
  topMovers: Array<{
    name: string;
    predictedQuantity: number;
    confidence: number;
  }>;
  wasteAlerts: Array<{
    ingredient: string;
    severity: string;
    recommendation: string;
  }>;
  reasoning: string[];
}

const ForecastCard: React.FC = () => {
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodaysForecast();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTodaysForecast = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await api.get(`/forecasts/${today}`);
      setForecast(response.data.data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        // No forecast exists, try to generate one
        await generateForecast();
      } else {
        setError('Failed to load forecast');
      }
    } finally {
      setLoading(false);
    }
  };

  const generateForecast = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await api.post('/forecasts/generate', { date: today });
      setForecast(response.data.data);
    } catch (err) {
      setError('Failed to generate forecast');
    }
  };

  if (loading) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Forecast Error</h3>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={generateForecast}
              className="text-sm bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!forecast) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No Forecast Available</h3>
            <p className="mt-1 text-sm text-gray-500">Upload POS data to generate forecasts</p>
            <div className="mt-6">
              <button
                onClick={generateForecast}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
              >
                Generate Forecast
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Today's Forecast</h3>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            forecast.confidenceLevel > 0.7 ? 'bg-green-100 text-green-800' :
            forecast.confidenceLevel > 0.4 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {Math.round(forecast.confidenceLevel * 100)}% confidence
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <dt className="text-sm font-medium text-gray-500">Predicted Covers</dt>
            <dd className="text-2xl font-bold text-gray-900">{forecast.predictedCovers}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Top Mover</dt>
            <dd className="text-lg font-medium text-gray-900">
              {forecast.topMovers[0]?.name || 'N/A'}
              {forecast.topMovers[0] && (
                <span className="text-sm text-gray-500 ml-2">
                  ({forecast.topMovers[0].predictedQuantity} expected)
                </span>
              )}
            </dd>
          </div>
        </div>

        {forecast.wasteAlerts.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Waste Alerts</h4>
            <div className="space-y-2">
              {forecast.wasteAlerts.slice(0, 2).map((alert, index) => (
                <div key={index} className={`p-2 rounded text-sm ${
                  alert.severity === 'CRITICAL' ? 'bg-red-50 text-red-800' :
                  alert.severity === 'HIGH' ? 'bg-orange-50 text-orange-800' :
                  'bg-yellow-50 text-yellow-800'
                }`}>
                  <span className="font-medium">{alert.ingredient}:</span> {alert.recommendation}
                </div>
              ))}
            </div>
          </div>
        )}

        {forecast.reasoning.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Reasoning</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {forecast.reasoning.slice(0, 3).map((reason, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-gray-400 mr-2">•</span>
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForecastCard;