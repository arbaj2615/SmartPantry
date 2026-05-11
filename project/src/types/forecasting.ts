export interface ForecastData {
  ingredientId: number;
  ingredientName: string;
  unit: string;
  currentStock: number;
  predictions: DailyPrediction[];
  totalPredicted: number;
  recommendedOrder: number;
  confidence: number;
}

export interface DailyPrediction {
  date: string;
  predictedUsage: number;
  confidence: number;
}

export interface HistoricalSalesData {
  date: string;
  dishId: number;
  dishName: string;
  quantitySold: number;
  ingredientUsage: IngredientUsage[];
}

export interface IngredientUsage {
  ingredientId: number;
  ingredientName: string;
  quantityUsed: number;
  unit: string;
}

export interface ForecastingStats {
  totalIngredients: number;
  ingredientsNeedingReorder: number;
  averageConfidence: number;
  forecastPeriod: number;
}