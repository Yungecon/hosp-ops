import React, { useState, useEffect } from 'react';
import { jobAPI } from '../services/api';

interface QueueStats {
  posProcessing: {
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  };
  posHistory: {
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  };
}

const SystemStatus: React.FC = () => {
  const [stats, setStats] = useState<QueueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await jobAPI.getStatus();
      setStats(response.data.queues);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch system stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (active: number, failed: number) => {
    if (failed > 0) return 'text-red-600';
    if (active > 0) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusText = (active: number, failed: number) => {
    if (failed > 0) return 'Issues Detected';
    if (active > 0) return 'Processing';
    return 'Healthy';
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            System Status
          </h3>
          <div className="flex items-center space-x-2">
            <div className={`h-2 w-2 rounded-full ${
              stats && (stats.posProcessing.failed > 0 || stats.posHistory.failed > 0) 
                ? 'bg-red-500' 
                : stats && (stats.posProcessing.active > 0 || stats.posHistory.active > 0)
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}></div>
            <span className={`text-sm font-medium ${
              stats ? getStatusColor(
                stats.posProcessing.active + stats.posHistory.active,
                stats.posProcessing.failed + stats.posHistory.failed
              ) : 'text-gray-500'
            }`}>
              {stats ? getStatusText(
                stats.posProcessing.active + stats.posHistory.active,
                stats.posProcessing.failed + stats.posHistory.failed
              ) : 'Unknown'}
            </span>
          </div>
        </div>

        {stats && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <h4 className="text-sm font-medium text-gray-900 mb-2">POS Processing</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active:</span>
                    <span className="font-medium">{stats.posProcessing.active}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waiting:</span>
                    <span className="font-medium">{stats.posProcessing.waiting}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-medium text-green-600">{stats.posProcessing.completed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Failed:</span>
                    <span className="font-medium text-red-600">{stats.posProcessing.failed}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <h4 className="text-sm font-medium text-gray-900 mb-2">History Processing</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active:</span>
                    <span className="font-medium">{stats.posHistory.active}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Waiting:</span>
                    <span className="font-medium">{stats.posHistory.waiting}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-medium text-green-600">{stats.posHistory.completed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Failed:</span>
                    <span className="font-medium text-red-600">{stats.posHistory.failed}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
              <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
              <button
                onClick={fetchStats}
                className="text-primary-600 hover:text-primary-500 font-medium"
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemStatus;