import React, { useState } from 'react';
import { ShoppingCart, Plus, Calendar, TrendingUp } from 'lucide-react';
import { useRealtime } from '../hooks/useRealtime';
import { SupabaseService } from '../services/supabaseService';
import { Dish, SalesLog } from '../types/database';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const SalesManager: React.FC = () => {
  const { data: dishes } = useRealtime<Dish>('dishes');
  const { data: salesLogs, loading } = useRealtime<SalesLog>('sales_log');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    dish_id: '',
    quantity_sold: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dish = dishes.find(d => d.id === formData.dish_id);
      if (!dish) {
        toast.error('Please select a valid dish');
        return;
      }

      const quantitySold = parseInt(formData.quantity_sold);
      const totalRevenue = dish.price * quantitySold;

      await SupabaseService.addSale({
        dish_id: formData.dish_id,
        date: formData.date,
        quantity_sold: quantitySold,
        total_revenue: totalRevenue,
        user_id: null,
        created_at: '',
      });

      toast.success('Sale recorded successfully!');
      resetForm();
    } catch (error: any) {
      toast.error(error.message || 'Failed to record sale');
    }
  };

  const resetForm = () => {
    setFormData({
      dish_id: '',
      quantity_sold: '',
      date: new Date().toISOString().split('T')[0],
    });
    setShowForm(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const todaySales = salesLogs.filter(sale => sale.date === today);
  const totalSalesToday = todaySales.reduce((sum, sale) => sum + sale.quantity_sold, 0);
  const totalRevenueToday = todaySales.reduce((sum, sale) => sum + sale.total_revenue, 0);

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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-8 h-8 text-orange-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Sales Management</h1>
            <p className="text-gray-600">Record and track daily sales</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Record Sale
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sales Today</p>
              <p className="text-2xl font-bold text-blue-600">{totalSalesToday}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenue Today</p>
              <p className="text-2xl font-bold text-green-600">
                {CurrencyService.formatPrice(totalRevenueToday)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-purple-600">
                {salesLogs.reduce((sum, sale) => sum + sale.quantity_sold, 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Recent Sales</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Date</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Dish</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Quantity</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {salesLogs.slice(0, 10).map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {new Date(sale.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {sale.dish?.name || 'Unknown Dish'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {sale.quantity_sold}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-green-600">
                    {CurrencyService.formatPrice(sale.total_revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Sale Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Record New Sale</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dish
                </label>
                <select
                  value={formData.dish_id}
                  onChange={(e) => setFormData({ ...formData, dish_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                >
                  <option value="">Select a dish...</option>
                  {dishes.map(dish => (
                    <option key={dish.id} value={dish.id}>
                      {dish.name} - {CurrencyService.formatPrice(dish.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity Sold
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity_sold}
                  onChange={(e) => setFormData({ ...formData, quantity_sold: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  Record Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};