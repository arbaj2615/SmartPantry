import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, Scale } from 'lucide-react';
import { IngredientForm } from '../components/IngredientForm';
import { IngredientTable } from '../components/IngredientTable';
import { IngredientDeleteConfirmation } from '../components/IngredientDeleteConfirmation';
import { IngredientService } from '../services/ingredientService';
import { Ingredient } from '../types/ingredient';

export const IngredientsPage: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | undefined>();
  const [ingredientToDelete, setIngredientToDelete] = useState<Ingredient | undefined>();
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setIngredients(IngredientService.getAllIngredients());
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddIngredient = (name: string, unit: string, pricePerUnit: number) => {
    try {
      const newIngredient = IngredientService.addIngredient(name, unit, pricePerUnit);
      setIngredients(IngredientService.getAllIngredients());
      showNotification(`"${newIngredient.name}" has been added successfully!`, 'success');
    } catch (error) {
      showNotification('Failed to add ingredient. Please try again.', 'error');
    }
  };

  const handleUpdateIngredient = (name: string, unit: string, pricePerUnit: number) => {
    if (!editingIngredient) return;
    
    try {
      const success = IngredientService.updateIngredient(editingIngredient.ingredientId, name, unit, pricePerUnit);
      if (success) {
        setIngredients(IngredientService.getAllIngredients());
        setEditingIngredient(undefined);
        showNotification(`"${name}" has been updated successfully!`, 'success');
      } else {
        showNotification('Failed to update ingredient. Please try again.', 'error');
      }
    } catch (error) {
      showNotification('Failed to update ingredient. Please try again.', 'error');
    }
  };

  const handleDeleteIngredient = () => {
    if (!ingredientToDelete) return;
    
    try {
      const success = IngredientService.deleteIngredient(ingredientToDelete.ingredientId);
      if (success) {
        setIngredients(IngredientService.getAllIngredients());
        setIngredientToDelete(undefined);
        showNotification(`"${ingredientToDelete.name}" has been deleted successfully!`, 'success');
      } else {
        showNotification('Failed to delete ingredient. Please try again.', 'error');
      }
    } catch (error) {
      showNotification('Failed to delete ingredient. Please try again.', 'error');
    }
  };

  const handleEdit = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
  };

  const handleCancelEdit = () => {
    setEditingIngredient(undefined);
  };

  const handleDeleteRequest = (ingredientId: number) => {
    const ingredient = ingredients.find(i => i.ingredientId === ingredientId);
    if (ingredient) {
      setIngredientToDelete(ingredient);
    }
  };

  const averagePrice = ingredients.length > 0 
    ? ingredients.reduce((sum, ingredient) => sum + ingredient.pricePerUnit, 0) / ingredients.length 
    : 0;

  const uniqueUnits = new Set(ingredients.map(i => i.unit)).size;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Ingredients</p>
                <p className="text-2xl font-bold text-gray-800">{ingredients.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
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
                <p className="text-sm font-medium text-gray-600">Unit Types</p>
                <p className="text-2xl font-bold text-gray-800">{uniqueUnits}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Scale className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <IngredientForm
              onSubmit={editingIngredient ? handleUpdateIngredient : handleAddIngredient}
              onCancel={editingIngredient ? handleCancelEdit : undefined}
              editingIngredient={editingIngredient}
              isEditing={!!editingIngredient}
            />
          </div>
          
          <div className="xl:col-span-2">
            <IngredientTable
              ingredients={ingredients}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
            />
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {ingredientToDelete && (
        <IngredientDeleteConfirmation
          ingredient={ingredientToDelete}
          onConfirm={handleDeleteIngredient}
          onCancel={() => setIngredientToDelete(undefined)}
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