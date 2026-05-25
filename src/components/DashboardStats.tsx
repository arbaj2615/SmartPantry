import React from 'react';
import { AlertTriangle, TrendingUp, Package, DollarSign, Calendar, Clock } from 'lucide-react';
import { DashboardStats as DashboardStatsType } from '../types/mapping';
import { CurrencyService } from '../services/currencyService';

interface DashboardStatsProps {
  stats: DashboardStatsType;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  // Defensive destructuring with default values
  const {
    totalIngredients = 0,
    lowStockCount = 0,
    totalSalesToday = 0,
    totalRevenueToday = 0,
    topDishes = [],
    lowStockIngredients = []
  } = stats || {};

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Ingredients</p>
              <p className="text-2xl font-bold text-blue-600">{totalIngredients}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock Alerts</p>
              <p className="text-2xl font-bold text-red-600">{lowStockCount}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sales Today</p>
              <p className="text-2xl font-bold text-green-600">{totalSalesToday}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenue Today</p>
              <p className="text-2xl font-bold text-purple-600">
                {CurrencyService.formatPrice(totalRevenueToday)}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockIngredients.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-red-200">
          <div className="p-6 border-b border-red-100 bg-red-50">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-red-800">Low Stock Alerts</h3>
            </div>
            <p className="text-sm text-red-600 mt-1">
              These ingredients are running low and need restocking
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lowStockIngredients.map((ingredient, index) => (
                <div key={index} className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-red-800">{ingredient.name}</h4>
                    <span className="text-xs font-bold text-red-600 bg-red-200 px-2 py-1 rounded">
                      LOW
                    </span>
                  </div>
                  <div className="text-sm text-red-700">
                    <p>Stock: {ingredient.quantity.toLocaleString()}{ingredient.unit}</p>
                    {ingredient.expiry_date && (
                      <p className="flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        Expires: {new Date(ingredient.expiry_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Dishes */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-800">Most Popular Dishes</h3>
          </div>
        </div>
        <div className="p-6">
          {topDishes.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">No sales data yet</h3>
              <p className="text-gray-500">Start recording sales to see popular dishes</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topDishes.map((dish, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-green-600">#{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{dish.dish_name}</h4>
                      <p className="text-sm text-gray-600">{dish.total_sold} sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">
                      {CurrencyService.formatPrice(dish.total_revenue)}
                    </p>
                    <p className="text-xs text-gray-500">revenue</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};