import React, { useState, useEffect } from 'react';
import { ShoppingCart, TrendingUp, DollarSign, Plus, Edit2, Trash2, Search } from 'lucide-react';
import { SalesForm } from '../components/SalesForm';
import { InventoryService } from '../services/inventoryService';
import { SalesEntry } from '../types/mapping';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const SalesPage: React.FC = () => {
  const [sales, setSales] = useState<SalesEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSale, setEditingSale] = useState<SalesEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; dishName: string } | null>(null);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setSales(InventoryService.getSalesWithDetails());
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddSale = (date: string, dishId: number, quantitySold: number) => {
    try {
      InventoryService.addSale(date, dishId, quantitySold);
      setSales(InventoryService.getSalesWithDetails());
      showNotification('Sale recorded successfully! Inventory has been updated.', 'success');
    } catch (error) {
      showNotification('Failed to record sale', 'error');
    }
  };

  const handleDeleteSale = (saleId: number) => {
    try {
      // Get the current sales data
      const currentSales = InventoryService.getAllSales();
      const filteredSales = currentSales.filter(sale => sale.salesId !== saleId);
      
      // Update localStorage with filtered sales
      localStorage.setItem('smartpantry_sales', JSON.stringify(filteredSales));
      
      // Refresh the sales list
      setSales(InventoryService.getSalesWithDetails());
      setDeleteConfirm(null);
      showNotification('Sale deleted successfully!', 'success');
    } catch (error) {
      showNotification('Failed to delete sale', 'error');
    }
  };

  const openEditSale = (sale: SalesEntry) => {
    setEditingSale(sale);
    setShowForm(true);
  };

  const resetForm = () => {
    setEditingSale(null);
    setShowForm(false);
  };

  const filteredSales = sales.filter(sale =>
    sale.dishName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.date.includes(searchTerm)
  );

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(sale => sale.date === today);
  const totalSalesToday = todaySales.reduce((sum, sale) => sum + sale.quantitySold, 0);
  const totalRevenueToday = todaySales.reduce((sum, sale) => sum + (sale.quantitySold * (sale.dishPrice || 0)), 0);
  const totalSales = sales.reduce((sum, sale) => sum + sale.quantitySold, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sales Today</p>
                <p className="text-2xl font-bold text-gray-800">{totalSalesToday}</p>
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
                <p className="text-2xl font-bold text-green-600">{CurrencyService.formatPrice(totalRevenueToday)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-2xl font-bold text-purple-600">{totalSales}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <SalesForm onSubmit={handleAddSale} />
          </div>
          
          <div className="xl:col-span-2">
            {/* Sales Management */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">Sales Management</h2>
                    <p className="text-sm text-gray-600">Manage all sales records with edit and delete options</p>
                  </div>
                  
                  <div className="flex gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Search sales..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <button
                      onClick={() => setShowForm(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      Add Sale
                    </button>
                  </div>
                </div>
              </div>
              
              {filteredSales.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    {searchTerm ? 'No sales found' : 'No sales recorded yet'}
                  </h3>
                  <p className="text-gray-600">
                    {searchTerm 
                      ? 'Try adjusting your search terms'
                      : 'Start by recording your first sale'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Date</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Dish</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Quantity</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Unit Price</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Revenue</th>
                        <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredSales.slice().reverse().map((sale, index) => (
                        <tr key={sale.salesId} className={`hover:bg-gray-50 transition-colors ${
                          index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                        }`}>
                          <td className="px-6 py-4 text-sm text-gray-800">
                            {new Date(sale.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-800">
                            {sale.dishName}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {sale.quantitySold}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {CurrencyService.formatPrice(sale.dishPrice || 0)}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-green-600">
                            {CurrencyService.formatPrice((sale.dishPrice || 0) * sale.quantitySold)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditSale(sale)}
                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                title="Edit sale"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ id: sale.salesId, dishName: sale.dishName || 'Unknown Dish' })}
                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                title="Delete sale"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Sale Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingSale ? 'Edit Sale' : 'Record New Sale'}
            </h2>
            <SalesForm 
              onSubmit={handleAddSale}
              editingSale={editingSale}
            />
            <button
              onClick={resetForm}
              className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the sale record for "{deleteConfirm.dishName}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteSale(deleteConfirm.id)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Sale
              </button>
            </div>
          </div>
        </div>
      )}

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