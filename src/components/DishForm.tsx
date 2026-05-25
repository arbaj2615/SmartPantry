import React, { useState, useEffect } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { Dish, DishFormData } from '../types/dish';

interface DishFormProps {
  onSubmit: (dishName: string, price: number) => void;
  onCancel?: () => void;
  editingDish?: Dish;
  isEditing?: boolean;
}

export const DishForm: React.FC<DishFormProps> = ({
  onSubmit,
  onCancel,
  editingDish,
  isEditing = false
}) => {
  const [formData, setFormData] = useState<DishFormData>({
    dishName: '',
    price: ''
  });
  const [errors, setErrors] = useState<Partial<DishFormData>>({});

  useEffect(() => {
    if (editingDish) {
      setFormData({
        dishName: editingDish.dishName,
        price: editingDish.price.toString()
      });
    }
  }, [editingDish]);

  const validateForm = (): boolean => {
    const newErrors: Partial<DishFormData> = {};
    
    if (!formData.dishName.trim()) {
      newErrors.dishName = 'Dish name is required';
    } else if (formData.dishName.length < 2) {
      newErrors.dishName = 'Dish name must be at least 2 characters';
    }
    
    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else {
      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.price = 'Price must be a positive number';
      } else if (priceNum > 999.99) {
        newErrors.price = 'Price must be less than $1000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData.dishName.trim(), parseFloat(formData.price));
      setFormData({ dishName: '', price: '' });
      setErrors({});
    }
  };

  const handleCancel = () => {
    setFormData({ dishName: '', price: '' });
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
          {isEditing ? 'Edit Dish' : 'Add New Dish'}
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="dishName" className="block text-sm font-medium text-gray-700 mb-2">
            Dish Name
          </label>
          <input
            type="text"
            id="dishName"
            value={formData.dishName}
            onChange={(e) => setFormData({ ...formData, dishName: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.dishName ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="Enter dish name"
          />
          {errors.dishName && (
            <p className="mt-1 text-sm text-red-600">{errors.dishName}</p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
            Price ($)
          </label>
          <input
            type="number"
            id="price"
            step="0.01"
            min="0"
            max="999.99"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.price ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price}</p>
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
            {isEditing ? 'Update Dish' : 'Add Dish'}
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