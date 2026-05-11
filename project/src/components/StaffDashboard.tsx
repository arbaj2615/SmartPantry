import React, { useState, useEffect } from 'react';
import { ShoppingCart, ChefHat, Clock, TrendingUp, Mic, Volume2 } from 'lucide-react';
import { SalesForm } from './SalesForm';
import { DishService } from '../services/dishService';
import { InventoryService } from '../services/inventoryService';
import { Dish } from '../types/dish';
import { SalesEntry } from '../types/mapping';
import { CurrencyService } from '../services/currencyService';
import { VoiceService } from '../services/voiceService';
import { toast } from 'react-toastify';

export const StaffDashboard: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [todaySales, setTodaySales] = useState<SalesEntry[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setDishes(DishService.getAllDishes());
    loadTodaySales();
  }, []);

  const loadTodaySales = () => {
    const sales = InventoryService.getSalesWithDetails();
    const today = new Date().toISOString().split('T')[0];
    setTodaySales(sales.filter(sale => sale.date === today));
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddSale = (date: string, dishId: number, quantitySold: number) => {
    try {
      InventoryService.addSale(date, dishId, quantitySold);
      loadTodaySales();
      showNotification('Sale recorded successfully!', 'success');
    } catch (error) {
      showNotification('Failed to record sale', 'error');
    }
  };

  const totalSalesToday = todaySales.reduce((sum, sale) => sum + sale.quantitySold, 0);
  const totalRevenueToday = todaySales.reduce((sum, sale) => sum + (sale.quantitySold * (sale.dishPrice || 0)), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <ChefHat className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Kitchen Staff Portal</h1>
              <p className="text-gray-600">Record daily sales and view menu items with voice commands</p>
            </div>
          </div>
        </div>

        {/* Today's Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                <p className="text-sm font-medium text-gray-600">Menu Items</p>
                <p className="text-2xl font-bold text-purple-600">{dishes.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Voice Commands Info Banner */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Mic className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">Voice Commands Available!</h3>
              <p className="text-sm text-gray-600">
                Use voice commands to quickly add sales. Just say "Add 5 Pizza" or "2 Caesar Salad"
              </p>
            </div>
            <Volume2 className="w-6 h-6 text-green-600" />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Sales Form with Voice Commands */}
          <div className="xl:col-span-1">
            <SalesForm onSubmit={handleAddSale} />
          </div>
          
          {/* Menu Items & Recent Sales */}
          <div className="xl:col-span-2 space-y-8">
            {/* Menu Items */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800">Today's Menu</h2>
                <p className="text-sm text-gray-600">Available dishes for sale</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dishes.map(dish => (
                    <div key={dish.dishId} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-medium text-gray-800">{dish.dishName}</h3>
                          <p className="text-sm text-gray-600">ID: #{dish.dishId}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">
                            {CurrencyService.formatPrice(dish.price)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Sales */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-gray-800">Today's Sales</h2>
                </div>
              </div>
              <div className="p-6">
                {todaySales.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-600 mb-2">No sales recorded today</h3>
                    <p className="text-gray-500">Start by recording your first sale using the form or voice commands</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {todaySales.slice().reverse().map(sale => (
                      <div key={sale.salesId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-800">{sale.dishName}</h4>
                          <p className="text-sm text-gray-600">Quantity: {sale.quantitySold}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">
                            {CurrencyService.formatPrice((sale.dishPrice || 0) * sale.quantitySold)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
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