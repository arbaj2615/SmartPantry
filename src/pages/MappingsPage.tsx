import React, { useState, useEffect } from 'react';
import { Link, TrendingUp, Package } from 'lucide-react';
import { MappingForm } from '../components/MappingForm';
import { MappingTable } from '../components/MappingTable';
import { MappingService } from '../services/mappingService';
import { DishIngredientMapping } from '../types/mapping';

export const MappingsPage: React.FC = () => {
  const [mappings, setMappings] = useState<DishIngredientMapping[]>([]);
  const [editingMapping, setEditingMapping] = useState<DishIngredientMapping | undefined>();
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    setMappings(MappingService.getMappingsWithDetails());
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddMapping = (dishId: number, ingredientId: number, requiredQuantity: number) => {
    try {
      MappingService.addMapping(dishId, ingredientId, requiredQuantity);
      setMappings(MappingService.getMappingsWithDetails());
      showNotification('Recipe mapping added successfully!', 'success');
    } catch (error) {
      showNotification(error instanceof Error ? error.message : 'Failed to add mapping', 'error');
    }
  };

  const handleUpdateMapping = (dishId: number, ingredientId: number, requiredQuantity: number) => {
    if (!editingMapping) return;
    
    try {
      const success = MappingService.updateMapping(editingMapping.mappingId, requiredQuantity);
      if (success) {
        setMappings(MappingService.getMappingsWithDetails());
        setEditingMapping(undefined);
        showNotification('Recipe mapping updated successfully!', 'success');
      } else {
        showNotification('Failed to update mapping', 'error');
      }
    } catch (error) {
      showNotification('Failed to update mapping', 'error');
    }
  };

  const handleDeleteMapping = (mappingId: number) => {
    try {
      const success = MappingService.deleteMapping(mappingId);
      if (success) {
        setMappings(MappingService.getMappingsWithDetails());
        showNotification('Recipe mapping deleted successfully!', 'success');
      } else {
        showNotification('Failed to delete mapping', 'error');
      }
    } catch (error) {
      showNotification('Failed to delete mapping', 'error');
    }
  };

  const handleEdit = (mapping: DishIngredientMapping) => {
    setEditingMapping(mapping);
  };

  const handleCancelEdit = () => {
    setEditingMapping(undefined);
  };

  const uniqueDishes = new Set(mappings.map(m => m.dishId)).size;
  const uniqueIngredients = new Set(mappings.map(m => m.ingredientId)).size;
  const totalMappings = mappings.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Mappings</p>
                <p className="text-2xl font-bold text-gray-800">{totalMappings}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Link className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Mapped Dishes</p>
                <p className="text-2xl font-bold text-gray-800">{uniqueDishes}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Used Ingredients</p>
                <p className="text-2xl font-bold text-gray-800">{uniqueIngredients}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <MappingForm
              onSubmit={editingMapping ? handleUpdateMapping : handleAddMapping}
              onCancel={editingMapping ? handleCancelEdit : undefined}
              editingMapping={editingMapping}
              isEditing={!!editingMapping}
            />
          </div>
          
          <div className="xl:col-span-2">
            <MappingTable
              mappings={mappings}
              onEdit={handleEdit}
              onDelete={handleDeleteMapping}
            />
          </div>
        </div>
      </div>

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