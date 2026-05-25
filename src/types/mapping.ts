export interface DishIngredientMapping {
  mappingId: number;
  dishId: number;
  ingredientId: number;
  requiredQuantity: number;
  dishName?: string;
  ingredientName?: string;
  ingredientUnit?: string;
}

export interface MappingFormData {
  dishId: string;
  ingredientId: string;
  requiredQuantity: string;
}

export interface InventoryItem {
  inventoryId: number;
  ingredientId: number;
  quantityAvailable: number;
  initialStock: number;
  lastUpdated: Date;
  ingredientName?: string;
  ingredientUnit?: string;
  pricePerUnit?: number;
}

export interface SalesEntry {
  salesId: number;
  date: string;
  dishId: number;
  quantitySold: number;
  dishName?: string;
  dishPrice?: number;
}

export interface SalesFormData {
  date: string;
  dishId: string;
  quantitySold: string;
}

export interface DashboardStats {
  totalIngredients: number;
  lowStockCount: number;
  totalSalesToday: number;
  totalRevenueToday: number;
  totalIngredientsConsumedToday: number;
  topDishes: Array<{
    dish_name: string;
    total_sold: number;
    total_revenue: number;
  }>;
  lowStockIngredients: Array<{
    name: string;
    quantity: number;
    unit: string;
    expiry_date?: string;
  }>;
}