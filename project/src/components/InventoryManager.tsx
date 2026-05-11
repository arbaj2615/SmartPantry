import React, { useState } from 'react';
import { Package, Edit2, History, TrendingUp, TrendingDown } from 'lucide-react';
import { useRealtime } from '../hooks/useRealtime';
import { SupabaseService } from '../services/supabaseService';
import { Ingredient, InventoryLog } from '../types/database';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const InventoryManager: React.FC = () => {
  const { data: ingredients, loading } = useRealtime<Ingredient>('ingredients');
  const { data: inventoryLogs } = useRealtime<InventoryLog>('inventory_log');
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [updateData, setUpdateData] = useState({
    quantity: '',
    reason: '',
  });

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedIngredient) return;

    try {
      await SupabaseService.updateIngredientStock(
        selectedIngredient.id,
        parseFloat(updateData.quantity),
        updateData.reason
      );

      toast.success('Inventory updated successfully!');
      resetForm();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update inventory');
    }
  };

  const resetForm = () => {
    setUpdateData({ quantity: '', reason: '' });
    setSelectedIngredient(null);
    setShowUpdateForm(false);
  };

  const openUpdateForm = (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient);
    setUpdateData({
      quantity: ingredient.quantity.toString(),
      reason: 'Manual stock adjustment',
    });
    setShowUpdateForm(true);
  };

  const getStockStatus = (quantity: number) => {
    if (quantity < 50) return { color: 'text-red-600 bg-red-100', label: 'Critical', icon: TrendingDown };
    if (quantity < 100) return { color: 'text-orange-600 bg-orange-100', label: 'Low', icon: TrendingDown };
    if (quantity < 500) return { color: 'text-yellow-600 bg-yellow-100', label: 'Medium', icon: TrendingUp };
    return { color: 'text-green-600 bg-green-100', label: 'Good', icon: TrendingUp };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Package className="w-8 h-8 text-orange-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory Management</h1>
          <p className="text-gray-600">Monitor and update ingredient stock levels</p>
        </div>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ingredients.map((ingredient) => {
          const status = getStockStatus(ingredient.quantity);
          const StatusIcon = status.icon;
          const recentLogs = inventoryLogs
            .filter(log => log.ingredient_id === ingredient.id)
            .slice(0, 3);

          return (
            <div key={ingredient.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 mb-1">{ingredient.name}</h3>
                  <p className="text-2xl font-bold text-gray-800">
                    {ingredient.quantity.toLocaleString()} {ingredient.unit}
                  </p>
                </div>
                <button
                  onClick={() => openUpdateForm(ingredient)}
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${status.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {status.label}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Price per {ingredient.unit}:</span>
                  <span className="font-medium">
                    {CurrencyService.formatPrice(ingredient.price_per_unit)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Value:</span>
                  <span className="font-medium text-green-600">
                    {CurrencyService.formatPrice(ingredient.quantity * ingredient.price_per_unit)}
                  </span>
                </div>

                {recentLogs.length > 0 && (
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1 mb-2">
                      <History className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-600">Recent Activity</span>
                    </div>
                    <div className="space-y-1">
                      {recentLogs.map((log) => (
                        <div key={log.id} className="text-xs text-gray-500">
                          {log.action === 'add' ? '+' : log.action === 'use' ? '-' : '±'}
                          {Math.abs(log.quantity_changed)} {ingredient.unit}
                          <span className="ml-1">
                            ({new Date(log.created_at).toLocaleDateString()})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Update Stock Form Modal */}
      {showUpdateForm && selectedIngredient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Update Stock: {selectedIngredient.name}
            </h2>

            <form onSubmit={handleUpdateStock} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Stock: {selectedIngredient.quantity} {selectedIngredient.unit}
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Quantity ({selectedIngredient.unit})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={updateData.quantity}
                  onChange={(e) => setUpdateData({ ...updateData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Change
                </label>
                <input
                  type="text"
                  value={updateData.reason}
                  onChange={(e) => setUpdateData({ ...updateData, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="e.g., New delivery, Stock correction"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};