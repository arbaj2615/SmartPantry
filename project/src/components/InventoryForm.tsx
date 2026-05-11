import React, { useState, useEffect } from 'react';
import { Package, Save, RefreshCw } from 'lucide-react';
import { IngredientService } from '../services/ingredientService';
import { InventoryService } from '../services/inventoryService';

interface InventoryFormData {
  ingredientId: string;
  quantityAvailable: string;
  initialStock: string;
}

interface InventoryFormProps {
  onSubmit: (ingredientId: number, quantityAvailable: number, initialStock: number) => void;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<InventoryFormData>({
    ingredientId: '',
    quantityAvailable: '',
    initialStock: ''
  });
  const [errors, setErrors] = useState<Partial<InventoryFormData>>({});
  const [ingredients] = useState(() => IngredientService.getAllIngredients());
  const [inventory] = useState(() => InventoryService.getInventoryWithDetails());

  const validateForm = (): boolean => {
    const newErrors: Partial<InventoryFormData> = {};
    
    if (!formData.ingredientId) {
      newErrors.ingredientId = 'Please select an ingredient';
    }
    
    if (!formData.quantityAvailable.trim()) {
      newErrors.quantityAvailable = 'Current stock is required';
    } else {
      const quantity = parseFloat(formData.quantityAvailable);
      if (isNaN(quantity) || quantity < 0) {
        newErrors.quantityAvailable = 'Stock must be a non-negative number';
      }
    }
    
    if (!formData.initialStock.trim()) {
      newErrors.initialStock = 'Initial stock is required';
    } else {
      const initialStock = parseFloat(formData.initialStock);
      if (isNaN(initialStock) || initialStock <= 0) {
        newErrors.initialStock = 'Initial stock must be a positive number';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(
        parseInt(formData.ingredientId),
        parseFloat(formData.quantityAvailable),
        parseFloat(formData.initialStock)
      );
      setFormData({ ingredientId: '', quantityAvailable: '', initialStock: '' });
      setErrors({});
    }
  };

  const handleIngredientChange = (ingredientId: string) => {
    setFormData({ ...formData, ingredientId });
    
    // Auto-fill current stock if ingredient exists in inventory
    const existingInventory = inventory.find(i => i.ingredientId === parseInt(ingredientId));
    if (existingInventory) {
      setFormData(prev => ({
        ...prev,
        ingredientId,
        quantityAvailable: existingInventory.quantityAvailable.toString(),
        initialStock: existingInventory.initialStock.toString()
      }));
    }
  };

  const selectedIngredient = ingredients.find(i => i.ingredientId === parseInt(formData.ingredientId));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <RefreshCw className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Update Inventory Stock</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ingredientId" className="block text-sm font-medium text-gray-700 mb-2">
            Select Ingredient
          </label>
          <select
            id="ingredientId"
            value={formData.ingredientId}
            onChange={(e) => handleIngredientChange(e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.ingredientId ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
          >
            <option value="">Choose an ingredient...</option>
            {ingredients.map(ingredient => (
              <option key={ingredient.ingredientId} value={ingredient.ingredientId}>
                {ingredient.name} ({ingredient.unit})
              </option>
            ))}
          </select>
          {errors.ingredientId && (
            <p className="mt-1 text-sm text-red-600">{errors.ingredientId}</p>
          )}
        </div>

        <div>
          <label htmlFor="quantityAvailable" className="block text-sm font-medium text-gray-700 mb-2">
            Current Stock {selectedIngredient && `(${selectedIngredient.unit})`}
          </label>
          <input
            type="number"
            id="quantityAvailable"
            step="0.01"
            min="0"
            value={formData.quantityAvailable}
            onChange={(e) => setFormData({ ...formData, quantityAvailable: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.quantityAvailable ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder={selectedIngredient ? `Enter current stock in ${selectedIngredient.unit}` : 'Select ingredient first'}
          />
          {errors.quantityAvailable && (
            <p className="mt-1 text-sm text-red-600">{errors.quantityAvailable}</p>
          )}
        </div>

        <div>
          <label htmlFor="initialStock" className="block text-sm font-medium text-gray-700 mb-2">
            Initial Stock {selectedIngredient && `(${selectedIngredient.unit})`}
          </label>
          <input
            type="number"
            id="initialStock"
            step="0.01"
            min="0.01"
            value={formData.initialStock}
            onChange={(e) => setFormData({ ...formData, initialStock: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.initialStock ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder={selectedIngredient ? `Enter initial stock in ${selectedIngredient.unit}` : 'Select ingredient first'}
          />
          {errors.initialStock && (
            <p className="mt-1 text-sm text-red-600">{errors.initialStock}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            This is used to calculate low stock alerts (below 20%)
          </p>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all"
        >
          <Save className="w-4 h-4" />
          Update Stock
        </button>
      </form>
    </div>
  );
};