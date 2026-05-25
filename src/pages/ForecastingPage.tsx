import React, { useState, useEffect } from 'react';
import { Brain, Download, RefreshCw } from 'lucide-react';
import { ForecastingStats } from '../components/ForecastingStats';
import { ForecastChart } from '../components/ForecastChart';
import { ForecastTable } from '../components/ForecastTable';
import { ForecastingService } from '../services/forecastingService';
import { ForecastData, ForecastingStats as ForecastingStatsType } from '../types/forecasting';

export const ForecastingPage: React.FC = () => {
  const [forecasts, setForecasts] = useState<ForecastData[]>([]);
  const [stats, setStats] = useState<ForecastingStatsType>({
    totalIngredients: 0,
    ingredientsNeedingReorder: 0,
    averageConfidence: 0,
    forecastPeriod: 7
  });
  const [selectedIngredients, setSelectedIngredients] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    generateForecasts();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const generateForecasts = async () => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newForecasts = ForecastingService.generateForecasts();
      const newStats = ForecastingService.getForecastingStats();
      
      setForecasts(newForecasts);
      setStats(newStats);
      showNotification('AI forecasting completed successfully!', 'success');
    } catch (error) {
      showNotification('Failed to generate forecasts. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const exportForecasts = () => {
    const csvContent = [
      ['Ingredient', 'Current Stock', 'Predicted Usage (7 days)', 'Recommended Order', 'Confidence', 'Unit'].join(','),
      ...forecasts.map(f => [
        f.ingredientName,
        f.currentStock,
        f.totalPredicted,
        f.recommendedOrder,
        (f.confidence * 100).toFixed(1) + '%',
        f.unit
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-forecast-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showNotification('Forecast data exported successfully!', 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">AI-Powered Forecasting</h1>
                <p className="text-gray-600">Predict ingredient requirements using machine learning</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={generateForecasts}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? 'Generating...' : 'Refresh Forecast'}
              </button>
              
              <button
                onClick={exportForecasts}
                disabled={forecasts.length === 0}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:ring-4 focus:ring-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-blue-600 animate-pulse" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">Analyzing Sales Data</h3>
            <p className="text-gray-600">AI is processing historical sales patterns and generating forecasts...</p>
            <div className="mt-4 w-64 mx-auto bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
          </div>
        )}

        {/* Stats */}
        {!isLoading && forecasts.length > 0 && (
          <ForecastingStats stats={stats} />
        )}

        {/* Chart */}
        {!isLoading && forecasts.length > 0 && (
          <div className="mb-8">
            <ForecastChart 
              forecasts={forecasts} 
              selectedIngredients={selectedIngredients}
            />
          </div>
        )}

        {/* Forecast Table */}
        {!isLoading && forecasts.length > 0 && (
          <ForecastTable 
            forecasts={forecasts}
            onIngredientSelect={setSelectedIngredients}
          />
        )}

        {/* Empty State */}
        {!isLoading && forecasts.length === 0 && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No Forecast Data</h3>
            <p className="text-gray-600 mb-6">Click "Refresh Forecast" to generate AI-powered predictions</p>
            <button
              onClick={generateForecasts}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all"
            >
              Generate Forecasts
            </button>
          </div>
        )}
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 transition-all ${
          notification.type === 'success' 
            ? 'bg-green-600 text-white' 
            : 'bg-red-600 text-white'
        }`}>
          {notification.message}
        </div>
      )}
    </div>
  );
};