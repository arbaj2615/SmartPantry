import React from 'react';
import { AlertTriangle, X, Trash2, Package } from 'lucide-react';
import { Ingredient } from '../types/ingredient';

interface IngredientDeleteConfirmationProps {
  ingredient: Ingredient;
  onConfirm: () => void;
  onCancel: () => void;
}

export const IngredientDeleteConfirmation: React.FC<IngredientDeleteConfirmationProps> = ({
  ingredient,
  onConfirm,
  onCancel
}) => {
  const formatPrice = (price: number, unit: string) => {
    if (price < 0.01) {
      return `$${(price * 1000).toFixed(2)}/1000${unit}`;
    }
    return `$${price.toFixed(2)}/${unit}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Delete Ingredient</h3>
            <p className="text-sm text-gray-600">This action cannot be undone</p>
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600 mb-3">You are about to delete:</p>
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-800">{ingredient.name}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Unit: <span className="font-medium">{ingredient.unit}</span></span>
            <span className="font-semibold text-green-600">
              {formatPrice(ingredient.pricePerUnit, ingredient.unit)}
            </span>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:ring-4 focus:ring-gray-200 transition-all flex items-center justify-center gap-2"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 focus:ring-4 focus:ring-red-200 transition-all flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};