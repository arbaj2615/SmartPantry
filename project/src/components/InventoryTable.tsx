import React, { useState } from 'react';
import { Package, AlertTriangle, TrendingDown, Search } from 'lucide-react';
import { InventoryItem } from '../types/mapping';

interface InventoryTableProps {
  inventory: InventoryItem[];
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ inventory }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.ingredientName?.toLowerCase().includes(searchTerm.toLowerCase());
    const isLowStock = (item.quantityAvailable / item.initialStock) < 0.2;
    const matchesFilter = !showLowStockOnly || isLowStock;
    return matchesSearch && matchesFilter;
  });

  const getStockStatus = (current: number, initial: number) => {
    const percentage = (current / initial) * 100;
    if (percentage < 10) return { status: 'critical', color: 'text-red-600 bg-red-100', label: 'Critical' };
    if (percentage < 20) return { status: 'low', color: 'text-orange-600 bg-orange-100', label: 'Low Stock' };
    if (percentage < 50) return { status: 'medium', color: 'text-yellow-600 bg-yellow-100', label: 'Medium' };
    return { status: 'good', color: 'text-green-600 bg-green-100', label: 'Good' };
  };

  const formatQuantity = (quantity: number, unit?: string) => {
    if (unit && quantity < 1 && (unit === 'g' || unit === 'ml')) {
      return `${(quantity * 1000).toFixed(0)}m${unit}`;
    }
    return `${quantity.toLocaleString()}${unit || ''}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Current Inventory</h2>
            <p className="text-sm text-gray-600">
              {filteredInventory.length} ingredient{filteredInventory.length !== 1 ? 's' : ''} in stock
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
            
            <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-all">
              <input
                type="checkbox"
                checked={showLowStockOnly}
                onChange={(e) => setShowLowStockOnly(e.target.checked)}
                className="rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <span className="text-sm text-gray-700">Low stock only</span>
            </label>
          </div>
        </div>
      </div>

      {filteredInventory.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            {searchTerm || showLowStockOnly ? 'No ingredients found' : 'No inventory data'}
          </h3>
          <p className="text-gray-600">
            {searchTerm || showLowStockOnly
              ? 'Try adjusting your search or filter'
              : 'Start by updating ingredient stock levels'
            }
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Ingredient
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Current Stock
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Initial Stock
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Stock Level
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredInventory.map((item, index) => {
                const stockStatus = getStockStatus(item.quantityAvailable, item.initialStock);
                const stockPercentage = Math.round((item.quantityAvailable / item.initialStock) * 100);
                
                return (
                  <tr 
                    key={item.inventoryId} 
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-800">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{item.ingredientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      {formatQuantity(item.quantityAvailable, item.ingredientUnit)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatQuantity(item.initialStock, item.ingredientUnit)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              stockPercentage < 10 ? 'bg-red-500' :
                              stockPercentage < 20 ? 'bg-orange-500' :
                              stockPercentage < 50 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {stockPercentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.color}`}>
                        {stockStatus.status === 'critical' && <AlertTriangle className="w-3 h-3 mr-1" />}
                        {stockStatus.status === 'low' && <TrendingDown className="w-3 h-3 mr-1" />}
                        {stockStatus.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.lastUpdated.toLocaleDateString()}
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