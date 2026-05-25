import { ForecastData, HistoricalSalesData, IngredientUsage, DailyPrediction, ForecastingStats } from '../types/forecasting';
import { InventoryService } from './inventoryService';
import { MappingService } from './mappingService';
import { DishService } from './dishService';
import { IngredientService } from './ingredientService';

export class ForecastingService {
  // Simple linear regression implementation
  private static linearRegression(x: number[], y: number[]): { slope: number; intercept: number; r2: number } {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - (slope * x[i] + intercept), 2), 0);
    const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
    const r2 = 1 - (ssRes / ssTot);

    return { slope, intercept, r2: Math.max(0, Math.min(1, r2)) };
  }

  // Generate mock historical sales data for the past 30 days
  private static generateHistoricalData(): HistoricalSalesData[] {
    const dishes = DishService.getAllDishes();
    const mappings = MappingService.getMappingsWithDetails();
    const historicalData: HistoricalSalesData[] = [];

    // Generate data for the past 30 days
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];

      // Simulate varying sales patterns (weekends higher, some randomness)
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const baseMultiplier = isWeekend ? 1.5 : 1.0;
      const seasonalFactor = 1 + 0.3 * Math.sin((i / 30) * Math.PI * 2); // Seasonal variation
      
      dishes.forEach(dish => {
        // Random sales with realistic patterns
        const baseSales = Math.floor(Math.random() * 15) + 5; // 5-20 base sales
        const adjustedSales = Math.floor(baseSales * baseMultiplier * seasonalFactor);
        
        if (adjustedSales > 0) {
          const dishMappings = mappings.filter(m => m.dishId === dish.dishId);
          const ingredientUsage: IngredientUsage[] = dishMappings.map(mapping => ({
            ingredientId: mapping.ingredientId,
            ingredientName: mapping.ingredientName || '',
            quantityUsed: mapping.requiredQuantity * adjustedSales,
            unit: mapping.ingredientUnit || ''
          }));

          historicalData.push({
            date: dateString,
            dishId: dish.dishId,
            dishName: dish.dishName,
            quantitySold: adjustedSales,
            ingredientUsage
          });
        }
      });
    }

    return historicalData;
  }

  // Aggregate ingredient usage by date
  private static aggregateIngredientUsage(historicalData: HistoricalSalesData[]): Map<number, Map<string, number>> {
    const aggregated = new Map<number, Map<string, number>>();

    historicalData.forEach(record => {
      record.ingredientUsage.forEach(usage => {
        if (!aggregated.has(usage.ingredientId)) {
          aggregated.set(usage.ingredientId, new Map());
        }
        
        const ingredientMap = aggregated.get(usage.ingredientId)!;
        const currentUsage = ingredientMap.get(record.date) || 0;
        ingredientMap.set(record.date, currentUsage + usage.quantityUsed);
      });
    });

    return aggregated;
  }

  // Apply moving average smoothing
  private static applyMovingAverage(data: number[], windowSize: number = 3): number[] {
    const smoothed: number[] = [];
    
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2));
      const end = Math.min(data.length, i + Math.ceil(windowSize / 2));
      const window = data.slice(start, end);
      const average = window.reduce((sum, val) => sum + val, 0) / window.length;
      smoothed.push(average);
    }
    
    return smoothed;
  }

  // Generate forecasts for all ingredients
  static generateForecasts(): ForecastData[] {
    const ingredients = IngredientService.getAllIngredients();
    const inventory = InventoryService.getInventoryWithDetails();
    const historicalData = this.generateHistoricalData();
    const aggregatedUsage = this.aggregateIngredientUsage(historicalData);

    const forecasts: ForecastData[] = [];

    ingredients.forEach(ingredient => {
      const inventoryItem = inventory.find(inv => inv.ingredientId === ingredient.ingredientId);
      const usageData = aggregatedUsage.get(ingredient.ingredientId);

      if (!usageData || usageData.size < 7) {
        // Not enough data for prediction
        forecasts.push({
          ingredientId: ingredient.ingredientId,
          ingredientName: ingredient.name,
          unit: ingredient.unit,
          currentStock: inventoryItem?.quantityAvailable || 0,
          predictions: [],
          totalPredicted: 0,
          recommendedOrder: 0,
          confidence: 0
        });
        return;
      }

      // Prepare time series data
      const dates = Array.from(usageData.keys()).sort();
      const usageValues = dates.map(date => usageData.get(date) || 0);
      
      // Apply smoothing
      const smoothedValues = this.applyMovingAverage(usageValues);
      
      // Create x values (day indices)
      const xValues = dates.map((_, index) => index);
      
      // Perform linear regression
      const regression = this.linearRegression(xValues, smoothedValues);
      
      // Generate predictions for next 7 days
      const predictions: DailyPrediction[] = [];
      let totalPredicted = 0;
      
      for (let i = 1; i <= 7; i++) {
        const futureX = dates.length + i - 1;
        let predictedUsage = regression.slope * futureX + regression.intercept;
        
        // Add some randomness and ensure non-negative
        predictedUsage = Math.max(0, predictedUsage * (0.9 + Math.random() * 0.2));
        
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + i);
        
        predictions.push({
          date: futureDate.toISOString().split('T')[0],
          predictedUsage: Math.round(predictedUsage * 100) / 100,
          confidence: Math.max(0.6, regression.r2) // Minimum 60% confidence
        });
        
        totalPredicted += predictedUsage;
      }

      // Calculate recommended order quantity
      const currentStock = inventoryItem?.quantityAvailable || 0;
      const safetyStock = totalPredicted * 0.2; // 20% safety buffer
      const recommendedOrder = Math.max(0, totalPredicted + safetyStock - currentStock);

      forecasts.push({
        ingredientId: ingredient.ingredientId,
        ingredientName: ingredient.name,
        unit: ingredient.unit,
        currentStock,
        predictions,
        totalPredicted: Math.round(totalPredicted * 100) / 100,
        recommendedOrder: Math.round(recommendedOrder * 100) / 100,
        confidence: Math.round(regression.r2 * 100) / 100
      });
    });

    return forecasts.sort((a, b) => b.recommendedOrder - a.recommendedOrder);
  }

  // Get forecasting statistics
  static getForecastingStats(): ForecastingStats {
    const forecasts = this.generateForecasts();
    
    return {
      totalIngredients: forecasts.length,
      ingredientsNeedingReorder: forecasts.filter(f => f.recommendedOrder > 0).length,
      averageConfidence: forecasts.reduce((sum, f) => sum + f.confidence, 0) / forecasts.length,
      forecastPeriod: 7
    };
  }
}