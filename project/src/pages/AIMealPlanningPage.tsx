import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, ChefHat, Clock, Users, RefreshCw, Settings, TrendingUp, DollarSign } from 'lucide-react';
import { IngredientService } from '../services/ingredientService';
import { DishService } from '../services/dishService';
import { MappingService } from '../services/mappingService';
import { InventoryService } from '../services/inventoryService';
import { CurrencyService } from '../services/currencyService';

interface MealPlan {
  id: string;
  name: string;
  description: string;
  dishes: PlanDish[];
  estimatedCost: number;
  prepTime: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  profitMargin: number;
  expiryScore: number;
  budgetFit: 'Under' | 'Within' | 'Over';
}

interface PlanDish {
  id: number;
  name: string;
  price: number;
  available: boolean;
  missingIngredients: string[];
  expiryPriority: number;
  profitMargin: number;
}

interface GenerationSettings {
  targetServings: number;
  budgetMin: number;
  budgetMax: number;
  cuisineType: string;
  maxPrepTime: number;
  prioritizeExpiry: boolean;
  minProfitMargin: number;
  autoRegenerate: boolean;
}

export const AIMealPlanningPage: React.FC = () => {
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastInventoryUpdate, setLastInventoryUpdate] = useState<number>(0);
  const [settings, setSettings] = useState<GenerationSettings>({
    targetServings: 20,
    budgetMin: 30,
    budgetMax: 80,
    cuisineType: 'Mixed',
    maxPrepTime: 120,
    prioritizeExpiry: true,
    minProfitMargin: 60,
    autoRegenerate: true
  });

  // Check for inventory changes
  useEffect(() => {
    const checkInventoryChanges = () => {
      const currentTime = Date.now();
      const storedTime = localStorage.getItem('smartpantry_last_inventory_update');
      const lastUpdate = storedTime ? parseInt(storedTime) : 0;
      
      if (lastUpdate > lastInventoryUpdate && settings.autoRegenerate && mealPlans.length > 0) {
        setLastInventoryUpdate(lastUpdate);
        generateMealPlans();
      }
    };

    const interval = setInterval(checkInventoryChanges, 2000);
    return () => clearInterval(interval);
  }, [lastInventoryUpdate, settings.autoRegenerate, mealPlans.length]);

  // Generate meal plans based on current inventory and settings
  const generateMealPlans = async () => {
    setIsGenerating(true);
    
    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const dishes = DishService.getAllDishes();
      const ingredients = IngredientService.getAllIngredients();
      const inventory = InventoryService.getInventoryWithDetails();
      const mappings = MappingService.getMappingsWithDetails();
      
      // Analyze dish availability and create plan dishes
      const planDishes: PlanDish[] = dishes.map(dish => {
        const dishMappings = mappings.filter(m => m.dishId === dish.dishId);
        const missingIngredients: string[] = [];
        let expiryPriority = 0;
        let totalCost = 0;
        
        // Check ingredient availability and calculate costs
        dishMappings.forEach(mapping => {
          const inventoryItem = inventory.find(inv => inv.ingredientId === mapping.ingredientId);
          const ingredient = ingredients.find(ing => ing.ingredientId === mapping.ingredientId);
          
          if (!inventoryItem || inventoryItem.quantityAvailable < mapping.requiredQuantity) {
            missingIngredients.push(mapping.ingredientName || 'Unknown');
          }
          
          if (ingredient) {
            totalCost += ingredient.pricePerUnit * mapping.requiredQuantity;
            
            // Calculate expiry priority (higher = expires sooner)
            if (inventoryItem) {
              const stockRatio = inventoryItem.quantityAvailable / inventoryItem.initialStock;
              expiryPriority += stockRatio < 0.3 ? 3 : stockRatio < 0.6 ? 2 : 1;
            }
          }
        });
        
        const profitMargin = ((dish.price - totalCost) / dish.price) * 100;
        
        return {
          id: dish.dishId,
          name: dish.dishName,
          price: dish.price,
          available: missingIngredients.length === 0,
          missingIngredients,
          expiryPriority,
          profitMargin
        };
      });
      
      // Filter available dishes based on settings
      const availableDishes = planDishes.filter(dish => 
        dish.available && 
        dish.profitMargin >= settings.minProfitMargin
      );
      
      if (availableDishes.length === 0) {
        setMealPlans([]);
        return;
      }
      
      // Generate different meal plan strategies
      const plans: MealPlan[] = [];
      
      // Plan 1: Expiry Priority
      if (settings.prioritizeExpiry) {
        const expiryDishes = [...availableDishes]
          .sort((a, b) => b.expiryPriority - a.expiryPriority)
          .slice(0, 3);
        
        plans.push(createMealPlan(
          'expiry-priority',
          'Expiry Priority Menu',
          'Use ingredients that expire soon to minimize waste',
          expiryDishes,
          settings
        ));
      }
      
      // Plan 2: High Profit Margin
      const profitDishes = [...availableDishes]
        .sort((a, b) => b.profitMargin - a.profitMargin)
        .slice(0, 3);
      
      plans.push(createMealPlan(
        'high-profit',
        'Maximum Profit Menu',
        'Focus on dishes with highest profit margins',
        profitDishes,
        settings
      ));
      
      // Plan 3: Balanced Approach
      const balancedDishes = availableDishes
        .map(dish => ({
          ...dish,
          score: (dish.profitMargin * 0.4) + (dish.expiryPriority * 0.3) + (Math.random() * 0.3 * 100)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      
      plans.push(createMealPlan(
        'balanced',
        'Balanced Strategy Menu',
        'Optimal mix of profit, expiry management, and variety',
        balancedDishes,
        settings
      ));
      
      // Plan 4: Quick Service (if prep time is a factor)
      if (settings.maxPrepTime <= 60) {
        const quickDishes = availableDishes
          .filter(dish => dish.available)
          .slice(0, 3);
        
        plans.push(createMealPlan(
          'quick-service',
          'Quick Service Menu',
          'Fast preparation for busy service periods',
          quickDishes,
          { ...settings, maxPrepTime: 45 }
        ));
      }
      
      setMealPlans(plans.filter(plan => plan.dishes.length > 0));
      
    } catch (error) {
      console.error('Error generating meal plans:', error);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const createMealPlan = (
    id: string,
    name: string,
    description: string,
    dishes: PlanDish[],
    settings: GenerationSettings
  ): MealPlan => {
    const totalCost = dishes.reduce((sum, dish) => {
      const mappings = MappingService.getMappingsByDish(dish.id);
      const ingredients = IngredientService.getAllIngredients();
      
      return sum + mappings.reduce((dishCost, mapping) => {
        const ingredient = ingredients.find(ing => ing.ingredientId === mapping.ingredientId);
        return dishCost + (ingredient ? ingredient.pricePerUnit * mapping.requiredQuantity : 0);
      }, 0);
    }, 0);
    
    const estimatedRevenue = dishes.reduce((sum, dish) => sum + dish.price, 0);
    const profitMargin = ((estimatedRevenue - totalCost) / estimatedRevenue) * 100;
    const avgExpiryScore = dishes.reduce((sum, dish) => sum + dish.expiryPriority, 0) / dishes.length;
    
    // Estimate prep time based on dish complexity
    const basePrepTime = dishes.length * 30; // 30 min per dish base
    const complexityMultiplier = dishes.some(d => d.profitMargin > 70) ? 1.5 : 1.2;
    const prepTime = Math.min(basePrepTime * complexityMultiplier, settings.maxPrepTime);
    
    const budgetFit: 'Under' | 'Within' | 'Over' = 
      totalCost < settings.budgetMin ? 'Under' :
      totalCost <= settings.budgetMax ? 'Within' : 'Over';
    
    return {
      id,
      name,
      description,
      dishes,
      estimatedCost: totalCost,
      prepTime: Math.round(prepTime),
      servings: settings.targetServings,
      difficulty: profitMargin > 70 ? 'Hard' : profitMargin > 50 ? 'Medium' : 'Easy',
      profitMargin,
      expiryScore: avgExpiryScore,
      budgetFit
    };
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getBudgetFitColor = (budgetFit: string) => {
    switch (budgetFit) {
      case 'Under': return 'text-blue-600 bg-blue-100';
      case 'Within': return 'text-green-600 bg-green-100';
      case 'Over': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleSettingsChange = (key: keyof GenerationSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">AI Meal Planning</h1>
            <p className="text-sm sm:text-base text-gray-600">Smart menu suggestions based on your inventory and sales data</p>
          </div>
        </div>
        
        <div className="flex gap-2 sm:ml-auto">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>
          
          <button
            onClick={generateMealPlans}
            disabled={isGenerating}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isGenerating ? 'Generating...' : 'Regenerate'}</span>
            <span className="sm:hidden">{isGenerating ? '...' : 'AI'}</span>
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Generation Settings</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Servings
              </label>
              <input
                type="number"
                min="5"
                max="100"
                value={settings.targetServings}
                onChange={(e) => handleSettingsChange('targetServings', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Budget Range ({CurrencyService.getCurrencyConfig().symbol})
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={settings.budgetMin}
                  onChange={(e) => handleSettingsChange('budgetMin', parseFloat(e.target.value))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Min"
                />
                <input
                  type="number"
                  min="0"
                  value={settings.budgetMax}
                  onChange={(e) => handleSettingsChange('budgetMax', parseFloat(e.target.value))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Max"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Prep Time (min)
              </label>
              <input
                type="number"
                min="15"
                max="300"
                value={settings.maxPrepTime}
                onChange={(e) => handleSettingsChange('maxPrepTime', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Profit Margin (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.minProfitMargin}
                onChange={(e) => handleSettingsChange('minProfitMargin', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cuisine Type
              </label>
              <select
                value={settings.cuisineType}
                onChange={(e) => handleSettingsChange('cuisineType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option>Mixed</option>
                <option>Italian</option>
                <option>Indian</option>
                <option>American</option>
                <option>Asian</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.prioritizeExpiry}
                  onChange={(e) => handleSettingsChange('prioritizeExpiry', e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-700">Prioritize Expiry</span>
              </label>
              
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.autoRegenerate}
                  onChange={(e) => handleSettingsChange('autoRegenerate', e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-700">Auto Regenerate</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
          <h2 className="text-base sm:text-lg font-semibold text-gray-800">AI Recommendations</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-gray-800 mb-2 text-sm sm:text-base">Inventory Optimization</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Your paneer stock is high. Consider featuring paneer dishes this week.
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-gray-800 mb-2 text-sm sm:text-base">Seasonal Trends</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Comfort foods are trending. Italian dishes show 23% higher demand.
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 sm:col-span-2 lg:col-span-1">
            <h3 className="font-medium text-gray-800 mb-2 text-sm sm:text-base">Cost Efficiency</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Focus on dishes with 65%+ profit margins for better revenue.
            </p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isGenerating && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 animate-pulse" />
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-2">Analyzing Inventory & Generating Plans</h3>
          <p className="text-sm sm:text-base text-gray-600">AI is processing your current stock levels and creating optimized meal plans...</p>
          <div className="mt-4 w-48 sm:w-64 mx-auto bg-gray-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
          </div>
        </div>
      )}

      {/* Meal Plans Grid */}
      {!isGenerating && mealPlans.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-800">Generated Meal Plans</h3>
          
          {/* Mobile: Horizontal scroll, Tablet+: Grid */}
          <div className="sm:hidden">
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4">
              {mealPlans.map((plan) => (
                <div key={plan.id} className="flex-shrink-0 w-80">
                  <MealPlanCard plan={plan} />
                </div>
              ))}
            </div>
          </div>
          
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {mealPlans.map((plan) => (
              <MealPlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && mealPlans.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ChefHat className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-2">No Meal Plans Available</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-6">
            Generate AI-powered meal plans based on your current inventory and preferences
          </p>
          <button
            onClick={generateMealPlans}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Generate AI Meal Plans
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

// Meal Plan Card Component
const MealPlanCard: React.FC<{ plan: MealPlan }> = ({ plan }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getBudgetFitColor = (budgetFit: string) => {
    switch (budgetFit) {
      case 'Under': return 'text-blue-600 bg-blue-100';
      case 'Within': return 'text-green-600 bg-green-100';
      case 'Over': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base truncate">{plan.name}</h3>
          <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">{plan.description}</p>
        </div>
        <div className="flex flex-col gap-1 ml-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(plan.difficulty)}`}>
            {plan.difficulty}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBudgetFitColor(plan.budgetFit)}`}>
            {plan.budgetFit}
          </span>
        </div>
      </div>

      <div className="space-y-2 sm:space-y-3 mb-4 flex-1">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
          <ChefHat className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>{plan.dishes.length} dishes</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
          <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>{plan.prepTime} min prep time</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
          <Users className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>{plan.servings} servings</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
          <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>{plan.profitMargin.toFixed(1)}% profit</span>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs sm:text-sm font-medium text-gray-700">Estimated Cost:</span>
          <span className="font-semibold text-green-600 text-sm sm:text-base">
            {CurrencyService.formatPrice(plan.estimatedCost)}
          </span>
        </div>
        
        <div className="space-y-1 mb-4">
          <p className="text-xs font-medium text-gray-700">Featured Dishes:</p>
          {plan.dishes.slice(0, 3).map((dish, index) => (
            <div key={index} className="flex items-center justify-between text-xs text-gray-600">
              <span className="truncate flex-1">• {dish.name}</span>
              <span className="ml-2 text-green-600 font-medium">
                {CurrencyService.formatPrice(dish.price)}
              </span>
            </div>
          ))}
          {plan.dishes.length > 3 && (
            <p className="text-xs text-gray-500">+{plan.dishes.length - 3} more dishes</p>
          )}
        </div>

        <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all text-sm">
          Use This Plan
        </button>
      </div>
    </div>
  );
};