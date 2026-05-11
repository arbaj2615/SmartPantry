import React, { useState } from 'react';
import { Edit2, Trash2, Search, Package, Scale } from 'lucide-react';
import { Ingredient } from '../types/ingredient';

interface IngredientTableProps {
  ingredients: Ingredient[];
  onEdit: (ingredient: Ingredient) => void;
  onDelete: (ingredientId: number) => void;
}

export const IngredientTable: React.FC<IngredientTableProps> = ({ 
  ingredients, 
  onEdit, 
  onDelete 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<keyof Ingredient>('ingredientId');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterUnit, setFilterUnit] = useState<string>('all');

  const filteredIngredients = ingredients.filter(ingredient => {
    const matchesSearch = ingredient.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUnit = filterUnit === 'all' || ingredient.unit === filterUnit;
    return matchesSearch && matchesUnit;
  });

  const sortedIngredients = [...filteredIngredients].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return sortOrder === 'asc' 
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  const handleSort = (column: keyof Ingredient) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (column: keyof Ingredient) => {
    if (sortBy !== column) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  const uniqueUnits = Array.from(new Set(ingredients.map(i => i.unit)));
  const totalValue = sortedIngredients.reduce((sum, ingredient) => sum + ingredient.pricePerUnit, 0);

  const formatPrice = (price: number, unit: string) => {
    if (price < 0.01) {
      return `$${(price * 1000).toFixed(2)}/1000${unit}`;
    }
    return `$${price.toFixed(2)}/${unit}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Ingredient Inventory</h2>
            <p className="text-sm text-gray-600">
              {sortedIngredients.length} ingredient{sortedIngredients.length !== 1 ? 's' : ''} total
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search ingredients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all w-full sm:w-64"
              />
            </div>
            
            <select
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Units</option>
              {uniqueUnits.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {sortedIngredients.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            {searchTerm || filterUnit !== 'all' ? 'No ingredients found' : 'No ingredients yet'}
          </h3>
          <p className="text-gray-600">
            {searchTerm || filterUnit !== 'all'
              ? 'Try adjusting your search or filter'
              : 'Add your first ingredient to get started'
            }
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    onClick={() => handleSort('ingredientId')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      ID {getSortIcon('ingredientId')}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('name')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Ingredient Name {getSortIcon('name')}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('unit')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Unit {getSortIcon('unit')}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('pricePerUnit')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Price per Unit {getSortIcon('pricePerUnit')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedIngredients.map((ingredient, index) => (
                  <tr 
                    key={ingredient.ingredientId} 
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      #{ingredient.ingredientId}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        {ingredient.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {ingredient.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-green-600">
                      {formatPrice(ingredient.pricePerUnit, ingredient.unit)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(ingredient)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Edit ingredient"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(ingredient.ingredientId)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete ingredient"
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
          
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">
                Showing {sortedIngredients.length} of {ingredients.length} ingredients
              </span>
              <span className="font-semibold text-gray-800">
                Average Price: <span className="text-green-600">${(totalValue / sortedIngredients.length || 0).toFixed(2)}</span>
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};