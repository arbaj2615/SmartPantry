import React, { useState, useEffect } from 'react';
import { ChefHat, TrendingUp } from 'lucide-react';
import { DishForm } from '../components/DishForm';
import { DishTable } from '../components/DishTable';
import { DeleteConfirmation } from '../components/DeleteConfirmation';
import { DishService } from '../services/dishService';
import { Dish } from '../types/dish';

export const DishesPage: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [editingDish, setEditingDish] = useState<Dish | undefined>();
  const [dishToDelete, setDishToDelete] = useState<Dish | undefined>();
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setDishes(DishService.getAllDishes());
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddDish = (dishName: string, price: number) => {
    try {
      const newDish = DishService.addDish(dishName, price);
      setDishes(DishService.getAllDishes());
      showNotification(`"${newDish.dishName}" has been added successfully!`, 'success');
    } catch (error) {
      showNotification('Failed to add dish. Please try again.', 'error');
    }
  };

  const handleUpdateDish = (dishName: string, price: number) => {
    if (!editingDish) return;
    
    try {
      const success = DishService.updateDish(editingDish.dishId, dishName, price);
      if (success) {
        setDishes(DishService.getAllDishes());
        setEditingDish(undefined);
        showNotification(`"${dishName}" has been updated successfully!`, 'success');
      } else {
        showNotification('Failed to update dish. Please try again.', 'error');
      }
    } catch (error) {
      showNotification('Failed to update dish. Please try again.', 'error');
    }
  };

  const handleDeleteDish = () => {
    if (!dishToDelete) return;
    
    try {
      const success = DishService.deleteDish(dishToDelete.dishId);
      if (success) {
        setDishes(DishService.getAllDishes());
        setDishToDelete(undefined);
        showNotification(`"${dishToDelete.dishName}" has been deleted successfully!`, 'success');
      } else {
        showNotification('Failed to delete dish. Please try again.', 'error');
      }
    } catch (error) {
      showNotification('Failed to delete dish. Please try again.', 'error');
    }
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
  };

  const handleCancelEdit = () => {
    setEditingDish(undefined);
  };

  const handleDeleteRequest = (dishId: number) => {
    const dish = dishes.find(d => d.dishId === dishId);
    if (dish) {
      setDishToDelete(dish);
    }
  };

  const averagePrice = dishes.length > 0 
    ? dishes.reduce((sum, dish) => sum + dish.price, 0) / dishes.length 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Dishes</p>
                <p className="text-2xl font-bold text-gray-800">{dishes.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Price</p>
                <p className="text-2xl font-bold text-gray-800">${averagePrice.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Menu Value</p>
                <p className="text-2xl font-bold text-gray-800">
                  ${dishes.reduce((sum, dish) => sum + dish.price, 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-bold text-lg">$</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <DishForm
              onSubmit={editingDish ? handleUpdateDish : handleAddDish}
              onCancel={editingDish ? handleCancelEdit : undefined}
              editingDish={editingDish}
              isEditing={!!editingDish}
            />
          </div>
          
          <div className="xl:col-span-2">
            <DishTable
              dishes={dishes}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
            />
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {dishToDelete && (
        <DeleteConfirmation
          dish={dishToDelete}
          onConfirm={handleDeleteDish}
          onCancel={() => setDishToDelete(undefined)}
        />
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