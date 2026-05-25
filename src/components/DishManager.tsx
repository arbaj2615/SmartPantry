import React, { useState } from 'react';
import { ChefHat, Plus, Edit2, Trash2, Search } from 'lucide-react';
import { useRealtime } from '../hooks/useRealtime';
import { SupabaseService } from '../services/supabaseService';
import { Dish, Ingredient } from '../types/database';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const DishManager: React.FC = () => {
  const { data: dishes, loading: dishesLoading } = useRealtime<Dish>('dishes');
  const { data: ingredients } = useRealtime<Ingredient>('ingredients');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    instructions: '',
    ingredients_needed: [] as any[],
  });

  const filteredDishes = dishes.filter(dish =>
    dish.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dishData = {
        name: formData.name,
        price: parseFloat(formData.price),
        instructions: formData.instructions || null,
        ingredients_needed: formData.ingredients_needed,
        user_id: null,
      };

      if (editingDish) {
        await SupabaseService.updateDish(editingDish.id, dishData);
        toast.success('Dish updated successfully!');
      } else {
        await SupabaseService.addDish(dishData);
        toast.success('Dish added successfully!');
      }

      resetForm();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save dish');
    }
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      price: dish.price.toString(),
      instructions: dish.instructions || '',
      ingredients_needed: dish.ingredients_needed || [],
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this dish?')) {
      try {
        await SupabaseService.deleteDish(id);
        toast.success('Dish deleted successfully!');
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete dish');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      instructions: '',
      ingredients_needed: [],
    });
    setEditingDish(null);
    setShowForm(false);
  };

  const addIngredientToRecipe = () => {
    setFormData({
      ...formData,
      ingredients_needed: [
        ...formData.ingredients_needed,
        { ingredient_id: '', name: '', quantity: 0, unit: '' }
      ]
    });
  };

  const updateIngredientInRecipe = (index: number, field: string, value: any) => {
    const updated = [...formData.ingredients_needed];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === 'ingredient_id') {
      const ingredient = ingredients.find(ing => ing.id === value);
      if (ingredient) {
        updated[index].name = ingredient.name;
        updated[index].unit = ingredient.unit;
      }
    }
    
    setFormData({ ...formData, ingredients_needed: updated });
  };

  const removeIngredientFromRecipe = (index: number) => {
    setFormData({
      ...formData,
      ingredients_needed: formData.ingredients_needed.filter((_, i) => i !== index)
    });
  };

  if (dishesLoading) {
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
          <ChefHat className="w-8 h-8 text-orange-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dish Management</h1>
            <p className="text-gray-600">Manage your restaurant's menu items</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Dish
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search dishes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDishes.map((dish) => (
          <div key={dish.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-1">{dish.name}</h3>
                <p className="text-lg font-bold text-green-600">
                  {CurrencyService.formatPrice(dish.price)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(dish)}
                  className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(dish.id)}
                  className="p-1 text-red-600 hover:bg-red-100 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {dish.instructions && (
              <p className="text-sm text-gray-600 mb-3">{dish.instructions}</p>
            )}

            {dish.ingredients_needed && dish.ingredients_needed.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Ingredients:</h4>
                <div className="space-y-1">
                  {dish.ingredients_needed.map((ingredient, index) => (
                    <div key={index} className="text-xs text-gray-600">
                      {ingredient.name}: {ingredient.quantity}{ingredient.unit}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingDish ? 'Edit Dish' : 'Add New Dish'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dish Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instructions (Optional)
                </label>
                <textarea
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  rows={3}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Recipe Ingredients
                  </label>
                  <button
                    type="button"
                    onClick={addIngredientToRecipe}
                    className="text-sm text-orange-600 hover:text-orange-700"
                  >
                    + Add Ingredient
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.ingredients_needed.map((ingredient, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <select
                        value={ingredient.ingredient_id}
                        onChange={(e) => updateIngredientInRecipe(index, 'ingredient_id', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      >
                        <option value="">Select ingredient...</option>
                        {ingredients.map(ing => (
                          <option key={ing.id} value={ing.id}>{ing.name}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Qty"
                        value={ingredient.quantity}
                        onChange={(e) => updateIngredientInRecipe(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      <span className="text-sm text-gray-600 w-8">{ingredient.unit}</span>
                      <button
                        type="button"
                        onClick={() => removeIngredientFromRecipe(index)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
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
                  {editingDish ? 'Update' : 'Add'} Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};