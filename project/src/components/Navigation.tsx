import React from 'react';
import { ChefHat, Package, Link, BarChart3, ShoppingCart, Brain, Sparkles, Building2 } from 'lucide-react';

interface NavigationProps {
  activeTab: 'dashboard' | 'dishes' | 'ingredients' | 'mappings' | 'inventory' | 'sales' | 'forecasting' | 'ai-meal-planning' | 'multi-branch';
  onTabChange: (tab: 'dashboard' | 'dishes' | 'ingredients' | 'mappings' | 'inventory' | 'sales' | 'forecasting' | 'ai-meal-planning' | 'multi-branch') => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
    { id: 'dishes' as const, label: 'Dishes', icon: ChefHat },
    { id: 'ingredients' as const, label: 'Ingredients', icon: Package },
    { id: 'mappings' as const, label: 'Recipe Mapping', icon: Link },
    { id: 'inventory' as const, label: 'Inventory', icon: Package },
    { id: 'sales' as const, label: 'Sales', icon: ShoppingCart },
    { id: 'forecasting' as const, label: 'AI Forecasting', icon: Brain },
    { id: 'ai-meal-planning' as const, label: 'AI Meal Planning', icon: Sparkles },
    { id: 'multi-branch' as const, label: 'Multi-Branch', icon: Building2 },
  ];

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};