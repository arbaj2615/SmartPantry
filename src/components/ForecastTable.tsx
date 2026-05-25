import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, Search, Filter } from 'lucide-react';
import { ForecastData } from '../types/forecasting';

interface ForecastTableProps {
  forecasts: ForecastData[];
  onIngredientSelect: (ingredientIds: number[]) => void;
}

export const ForecastTable: React.FC<ForecastTableProps> = ({ forecasts, onIngredientSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'reorder' | 'sufficient'>('all');
  const [selectedIngredients, setSelectedIngredients] = useState<number[]>([]);

  const filteredForecasts = forecasts.filter(forecast => {
    const matchesSearch = forecast.ingredientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = 
      filterType === 'all' || 
      (filterType === 'reorder' && forecast.recommendedOrder > 0) ||
      (filterType === 'sufficient' && forecast.recommendedOrder === 0);
    
    return matchesSearch && matchesFilter;
  });

  const handleIngredientToggle = (ingredientId: number) => {
    const newSelection = selectedIngredients.includes(ingredientId)
      ? selectedIngredients.filter(id => id !== ingredientId)
      : [...selectedIngredients, ingredientId];
    
    setSelectedIngredients(newSelection);
    onIngredientSelect(newSelection);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-100';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStockStatus = (currentStock: number, predictedUsage: number) => {
    const ratio = currentStock / predictedUsage;
    if (ratio >= 1.2) return { icon: CheckCircle, color: 'text-green-600', label: 'Sufficient' };
    if (ratio >= 0.8) return { icon: TrendingUp, color: 'text-yellow-600', label: 'Monitor' };
    return { icon: AlertTriangle, color: 'text-red-600', label: 'Reorder' };
  };

  const formatQuantity = (quantity: number, unit: string) => {
    if (unit && quantity < 1 && (unit === 'g' || unit === 'ml')) {
      return `${(quantity * 1000).toFixed(0)}m${unit}`;
    }
    return `${quantity.toLocaleString()}${unit}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">AI Forecasting Results</h2>
            <p className="text-sm text-gray-600">
              {filteredForecasts.length} ingredient{filteredForecasts.length !== 1 ? 's' : ''} analyzed
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search ingredients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all w-full sm:w-64"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Ingredients</option>
              <option value="reorder">Need Reorder</option>
              <option value="sufficient">Sufficient Stock</option>
            </select>
          </div>
        </div>
      </div>

      {filteredForecasts.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">No forecasts found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={selectedIngredients.length === filteredForecasts.length}
                    onChange={(e) => {
                      const newSelection = e.target.checked ? filteredForecasts.map(f => f.ingredientId) : [];
                      setSelectedIngredients(newSelection);
                      onIngredientSelect(newSelection);
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Ingredient</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Current Stock</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Predicted Usage</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Recommended Order</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Confidence</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredForecasts.map((forecast, index) => {
                const status = getStockStatus(forecast.currentStock, forecast.totalPredicted);
                const StatusIcon = status.icon;
                
                return (
                  <tr 
                    key={forecast.ingredientId} 
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIngredients.includes(forecast.ingredientId)}
                        onChange={() => handleIngredientToggle(forecast.ingredientId)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      {forecast.ingredientName}
                      <div className="text-xs text-gray-500">Unit: {forecast.unit}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {formatQuantity(forecast.currentStock, forecast.unit)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">
                      {formatQuantity(forecast.totalPredicted, forecast.unit)}
                      <div className="text-xs text-gray-500">Next 7 days</div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {forecast.recommendedOrder > 0 ? (
                        <span className="font-medium text-red-600">
                          {formatQuantity(forecast.recommendedOrder, forecast.unit)}
                        </span>
                      ) : (
                        <span className="text-green-600 font-medium">Sufficient</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(forecast.confidence)}`}>
                        {(forecast.confidence * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className={`flex items-center gap-1 ${status.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span className="font-medium">{status.label}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};