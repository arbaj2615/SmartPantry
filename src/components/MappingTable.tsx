import React, { useState } from 'react';
import { Edit2, Trash2, Search, Link, Package } from 'lucide-react';
import { DishIngredientMapping } from '../types/mapping';

interface MappingTableProps {
  mappings: DishIngredientMapping[];
  onEdit: (mapping: DishIngredientMapping) => void;
  onDelete: (mappingId: number) => void;
}

export const MappingTable: React.FC<MappingTableProps> = ({ mappings, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDish, setFilterDish] = useState<string>('all');

  const filteredMappings = mappings.filter(mapping => {
    const matchesSearch = 
      mapping.dishName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mapping.ingredientName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDish = filterDish === 'all' || mapping.dishId.toString() === filterDish;
    return matchesSearch && matchesDish;
  });

  const uniqueDishes = Array.from(new Set(mappings.map(m => ({ id: m.dishId, name: m.dishName }))))
    .filter(dish => dish.name);

  const formatQuantity = (quantity: number, unit?: string) => {
    if (unit && quantity < 1 && (unit === 'g' || unit === 'ml')) {
      return `${(quantity * 1000).toFixed(0)}m${unit}`;
    }
    return `${quantity}${unit || ''}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Recipe Mappings</h2>
            <p className="text-sm text-gray-600">
              {filteredMappings.length} mapping{filteredMappings.length !== 1 ? 's' : ''} total
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search dishes or ingredients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all w-full sm:w-64"
              />
            </div>
            
            <select
              value={filterDish}
              onChange={(e) => setFilterDish(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Dishes</option>
              {uniqueDishes.map(dish => (
                <option key={dish.id} value={dish.id}>{dish.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredMappings.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Link className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            {searchTerm || filterDish !== 'all' ? 'No mappings found' : 'No recipe mappings yet'}
          </h3>
          <p className="text-gray-600">
            {searchTerm || filterDish !== 'all'
              ? 'Try adjusting your search or filter'
              : 'Start by mapping ingredients to dishes'
            }
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Dish
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Ingredient
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Required Quantity
                </th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMappings.map((mapping, index) => (
                <tr 
                  key={mapping.mappingId} 
                  className={`hover:bg-gray-50 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                  }`}
                >
                  <td className="px-6 py-4 text-sm text-gray-800">
                    <div className="font-medium">{mapping.dishName}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      {mapping.ingredientName}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-blue-600">
                    {formatQuantity(mapping.requiredQuantity, mapping.ingredientUnit)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(mapping)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Edit mapping"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(mapping.mappingId)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete mapping"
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
      )}
    </div>
  );
};