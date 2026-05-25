import React, { useState, useEffect } from 'react';
import { Plus, Save, X, Package } from 'lucide-react';
import { Ingredient, IngredientFormData, UNIT_OPTIONS } from '../types/ingredient';

interface IngredientFormProps {
  onSubmit: (name: string, unit: string, pricePerUnit: number) => void;
  onCancel?: () => void;
  editingIngredient?: Ingredient;
  isEditing?: boolean;
}

export const IngredientForm: React.FC<IngredientFormProps> = ({
  onSubmit,
  onCancel,
  editingIngredient,
  isEditing = false
}) => {
  const [formData, setFormData] = useState<IngredientFormData>({
    name: '',
    unit: 'g',
    pricePerUnit: ''
  });
  const [errors, setErrors] = useState<Partial<IngredientFormData>>({});

  useEffect(() => {
    if (editingIngredient) {
      setFormData({
        name: editingIngredient.name,
        unit: editingIngredient.unit,
        pricePerUnit: editingIngredient.pricePerUnit.toString()
      });
    }
  }, [editingIngredient]);

  const validateForm = (): boolean => {
    const newErrors: Partial<IngredientFormData> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Ingredient name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Ingredient name must be at least 2 characters';
    }
    
    if (!formData.unit) {
      newErrors.unit = 'Unit is required';
    }
    
    if (!formData.pricePerUnit.trim()) {
      newErrors.pricePerUnit = 'Price per unit is required';
    } else {
      const priceNum = parseFloat(formData.pricePerUnit);
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.pricePerUnit = 'Price must be a positive number';
      } else if (priceNum > 9999.99) {
        newErrors.pricePerUnit = 'Price must be less than $10,000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData.name.trim(), formData.unit, parseFloat(formData.pricePerUnit));
      setFormData({ name: '', unit: 'g', pricePerUnit: '' });
      setErrors({});
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', unit: 'g', pricePerUnit: '' });
    setErrors({});
    onCancel?.();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        {isEditing ? (
          <Save className="w-6 h-6 text-blue-600" />
        ) : (
          <Plus className="w-6 h-6 text-green-600" />
        )}
        <h2 className="text-xl font-semibold text-gray-800">
          {isEditing ? 'Edit Ingredient' : 'Add New Ingredient'}
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Ingredient Name
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="e.g., Paneer, Rice, Olive Oil"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-2">
            Unit of Measurement
          </label>
          <select
            id="unit"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.unit ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
          >
            {UNIT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.unit && (
            <p className="mt-1 text-sm text-red-600">{errors.unit}</p>
          )}
        </div>

        <div>
          <label htmlFor="pricePerUnit" className="block text-sm font-medium text-gray-700 mb-2">
            Price per Unit ($)
          </label>
          <input
            type="number"
            id="pricePerUnit"
            step="0.01"
            min="0"
            max="9999.99"
            value={formData.pricePerUnit}
            onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.pricePerUnit ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.pricePerUnit && (
            <p className="mt-1 text-sm text-red-600">{errors.pricePerUnit}</p>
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
            {isEditing ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isEditing ? 'Update Ingredient' : 'Add Ingredient'}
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