import React, { useState, useEffect } from 'react';
import { Package, RefreshCw, TrendingDown } from 'lucide-react';
import { InventoryForm } from '../components/InventoryForm';
import { InventoryTable } from '../components/InventoryTable';
import { InventoryService } from '../services/inventoryService';
import { InventoryItem } from '../types/mapping';

export const InventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setInventory(InventoryService.getInventoryWithDetails());
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpdateStock = (ingredientId: number, quantityAvailable: number, initialStock: number) => {
    try {
      const success = InventoryService.updateInventoryStock(ingredientId, quantityAvailable, initialStock);
      if (success) {
        setInventory(InventoryService.getInventoryWithDetails());
        showNotification('Inventory updated successfully!', 'success');
      } else {
        showNotification('Failed to update inventory', 'error');
      }
    } catch (error) {
      showNotification('Failed to update inventory', 'error');
    }
  };

  const totalIngredients = inventory.length;
  const lowStockCount = inventory.filter(item => (item.quantityAvailable / item.initialStock) < 0.2).length;
  const totalValue = inventory.reduce((sum, item) => sum + (item.quantityAvailable * (item.pricePerUnit || 0)), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Ingredients</p>
                <p className="text-2xl font-bold text-gray-800">{totalIngredients}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
                <p className="text-2xl font-bold text-red-600">{lowStockCount}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Inventory Value</p>
                <p className="text-2xl font-bold text-green-600">${totalValue.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-bold text-lg">$</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <InventoryForm onSubmit={handleUpdateStock} />
          </div>
          
          <div className="xl:col-span-2">
            <InventoryTable inventory={inventory} />
          </div>
        </div>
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