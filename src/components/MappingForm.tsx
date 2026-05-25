import React, { useState, useEffect } from 'react';
import { Plus, Save, X, Link } from 'lucide-react';
import { DishIngredientMapping, MappingFormData } from '../types/mapping';
import { DishService } from '../services/dishService';
import { IngredientService } from '../services/ingredientService';

interface MappingFormProps {
  onSubmit: (dishId: number, ingredientId: number, requiredQuantity: number) => void;
  onCancel?: () => void;
  editingMapping?: DishIngredientMapping;
  isEditing?: boolean;
}

export const MappingForm: React.FC<MappingFormProps> = ({
  onSubmit,
  onCancel,
  editingMapping,
  isEditing = false
}) => {
  const [formData, setFormData] = useState<MappingFormData>({
    dishId: '',
    ingredientId: '',
    requiredQuantity: ''
  });
  const [errors, setErrors] = useState<Partial<MappingFormData>>({});
  const [dishes] = useState(() => DishService.getAllDishes());
  const [ingredients] = useState(() => IngredientService.getAllIngredients());

  useEffect(() => {
    if (editingMapping) {
      setFormData({
        dishId: editingMapping.dishId.toString(),
        ingredientId: editingMapping.ingredientId.toString(),
        requiredQuantity: editingMapping.requiredQuantity.toString()
      });
    }
  }, [editingMapping]);

  const validateForm = (): boolean => {
    const newErrors: Partial<MappingFormData> = {};
    
    if (!formData.dishId) {
      newErrors.dishId = 'Please select a dish';
    }
    
    if (!formData.ingredientId) {
      newErrors.ingredientId = 'Please select an ingredient';
    }
    
    if (!formData.requiredQuantity.trim()) {
      newErrors.requiredQuantity = 'Required quantity is required';
    } else {
      const quantity = parseFloat(formData.requiredQuantity);
      if (isNaN(quantity) || quantity <= 0) {
        newErrors.requiredQuantity = 'Quantity must be a positive number';
      } else if (quantity > 10000) {
        newErrors.requiredQuantity = 'Quantity must be less than 10,000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(
        parseInt(formData.dishId),
        parseInt(formData.ingredientId),
        parseFloat(formData.requiredQuantity)
      );
      setFormData({ dishId: '', ingredientId: '', requiredQuantity: '' });
      setErrors({});
    }
  };

  const handleCancel = () => {
    setFormData({ dishId: '', ingredientId: '', requiredQuantity: '' });
    setErrors({});
    onCancel?.();
  };

  const selectedIngredient = ingredients.find(i => i.ingredientId === parseInt(formData.ingredientId));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        {isEditing ? (
          <Save className="w-6 h-6 text-blue-600" />
        ) : (
          <Plus className="w-6 h-6 text-green-600" />
        )}
        <h2 className="text-xl font-semibold text-gray-800">
          {isEditing ? 'Edit Recipe Mapping' : 'Add Recipe Mapping'}
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="dishId" className="block text-sm font-medium text-gray-700 mb-2">
            Select Dish
          </label>
          <select
            id="dishId"
            value={formData.dishId}
            onChange={(e) => setFormData({ ...formData, dishId: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.dishId ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            disabled={isEditing}
          >
            <option value="">Choose a dish...</option>
            {dishes.map(dish => (
              <option key={dish.dishId} value={dish.dishId}>
                {dish.dishName} - ${dish.price.toFixed(2)}
              </option>
            ))}
          </select>
          {errors.dishId && (
            <p className="mt-1 text-sm text-red-600">{errors.dishId}</p>
          )}
        </div>

        <div>
          <label htmlFor="ingredientId" className="block text-sm font-medium text-gray-700 mb-2">
            Select Ingredient
          </label>
          <select
            id="ingredientId"
            value={formData.ingredientId}
            onChange={(e) => setFormData({ ...formData, ingredientId: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.ingredientId ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            disabled={isEditing}
          >
            <option value="">Choose an ingredient...</option>
            {ingredients.map(ingredient => (
              <option key={ingredient.ingredientId} value={ingredient.ingredientId}>
                {ingredient.name} (${ingredient.pricePerUnit.toFixed(2)}/{ingredient.unit})
              </option>
            ))}
          </select>
          {errors.ingredientId && (
            <p className="mt-1 text-sm text-red-600">{errors.ingredientId}</p>
          )}
        </div>

        <div>
          <label htmlFor="requiredQuantity" className="block text-sm font-medium text-gray-700 mb-2">
            Required Quantity {selectedIngredient && `(${selectedIngredient.unit})`}
          </label>
          <input
            type="number"
            id="requiredQuantity"
            step="0.01"
            min="0"
            max="10000"
            value={formData.requiredQuantity}
            onChange={(e) => setFormData({ ...formData, requiredQuantity: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.requiredQuantity ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder={selectedIngredient ? `Enter quantity in ${selectedIngredient.unit}` : 'Select ingredient first'}
          />
          {errors.requiredQuantity && (
            <p className="mt-1 text-sm text-red-600">{errors.requiredQuantity}</p>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white font-medium transition-all ${
              isEditing 
                ? 'bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200' 
                : 'bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-200'
            }`}
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Link className="w-4 h-4" />}
            {isEditing ? 'Update Mapping' : 'Add Mapping'}
          </button>
          
          {isEditing && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:ring-4 focus:ring-gray-200 transition-all flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};