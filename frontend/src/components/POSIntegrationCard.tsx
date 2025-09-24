import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface POSStats {
  totalRecords: number;
  dateRange: {
    earliest: string | null;
    latest: string | null;
  };
  totalRevenue: number;
  averageOrderValue: number;
}

const POSIntegrationCard: React.FC = () => {
  const [stats, setStats] = useState<POSStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    fetchPOSStats();
  }, []);

  const fetchPOSStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/pos/stats');
      setStats(response.data.data);
    } catch (err) {
      // If no POS data exists, stats will be null
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('provider', 'generic'); // Default to generic format

    try {
      const response = await api.post('/pos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        await fetchPOSStats(); // Refresh stats
        // Reset file input
        event.target.value = '';
      } else {
        setUploadError(response.data.error || 'Upload failed');
      }
    } catch (err: any) {
      setUploadError(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">POS Integration</h3>
          {stats && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Connected
            </span>
          )}
        </div>

        {stats ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Total Records</dt>
                <dd className="text-lg font-bold text-gray-900">{stats.totalRecords.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Total Revenue</dt>
                <dd className="text-lg font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</dd>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Avg Order Value</dt>
                <dd className="text-lg font-bold text-gray-900">${stats.averageOrderValue.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Data Range</dt>
                <dd className="text-sm text-gray-900">
                  {stats.dateRange.earliest && stats.dateRange.latest ? (
                    <>
                      {new Date(stats.dateRange.earliest).toLocaleDateString()} - {' '}
                      {new Date(stats.dateRange.latest).toLocaleDateString()}
                    </>
                  ) : (
                    'No data'
                  )}
                </dd>
              </div>
            </div>

            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload More Data
              </label>
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                disabled={uploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
              />
              {uploading && (
                <p className="mt-2 text-sm text-blue-600">Uploading...</p>
              )}
              {uploadError && (
                <p className="mt-2 text-sm text-red-600">{uploadError}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No POS Data</h3>
            <p className="mt-1 text-sm text-gray-500">Upload your sales history to get started</p>
            
            <div className="mt-6">
              <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                {uploading ? 'Uploading...' : 'Upload POS Data'}
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
            
            {uploadError && (
              <p className="mt-2 text-sm text-red-600">{uploadError}</p>
            )}
            
            <div className="mt-4 text-xs text-gray-500">
              Supports CSV and JSON files from Square, Toast, or generic formats
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default POSIntegrationCard;