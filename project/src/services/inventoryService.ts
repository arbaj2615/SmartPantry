import { InventoryItem, SalesEntry, DashboardStats } from '../types/mapping';
import { IngredientService } from './ingredientService';
import { DishService } from './dishService';
import { MappingService } from './mappingService';

const INVENTORY_STORAGE_KEY = 'smartpantry_inventory';
const SALES_STORAGE_KEY = 'smartpantry_sales';
const LAST_UPDATE_KEY = 'smartpantry_last_inventory_update';

export class InventoryService {
  private static getNextInventoryId(): number {
    const inventory = this.getAllInventory();
    return inventory.length > 0 ? Math.max(...inventory.map(i => i.inventoryId)) + 1 : 1;
  }

  private static getNextSalesId(): number {
    const sales = this.getAllSales();
    return sales.length > 0 ? Math.max(...sales.map(s => s.salesId)) + 1 : 1;
  }

  private static updateLastModified(): void {
    localStorage.setItem(LAST_UPDATE_KEY, Date.now().toString());
  }

  static getAllInventory(): InventoryItem[] {
    const stored = localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!stored) {
      // Initialize with sample inventory data
      const sampleInventory: InventoryItem[] = [
        { inventoryId: 1, ingredientId: 1, quantityAvailable: 2500, initialStock: 5000, lastUpdated: new Date() },
        { inventoryId: 2, ingredientId: 2, quantityAvailable: 8000, initialStock: 10000, lastUpdated: new Date() },
        { inventoryId: 3, ingredientId: 3, quantityAvailable: 1200, initialStock: 2000, lastUpdated: new Date() },
        { inventoryId: 4, ingredientId: 4, quantityAvailable: 800, initialStock: 3000, lastUpdated: new Date() },
        { inventoryId: 5, ingredientId: 5, quantityAvailable: 500, initialStock: 2000, lastUpdated: new Date() },
        { inventoryId: 6, ingredientId: 6, quantityAvailable: 50, initialStock: 500, lastUpdated: new Date() },
        { inventoryId: 7, ingredientId: 7, quantityAvailable: 1500, initialStock: 5000, lastUpdated: new Date() },
        { inventoryId: 8, ingredientId: 8, quantityAvailable: 800, initialStock: 2000, lastUpdated: new Date() },
      ];
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(sampleInventory));
      this.updateLastModified();
      return sampleInventory;
    }
    return JSON.parse(stored).map((item: any) => ({
      ...item,
      lastUpdated: new Date(item.lastUpdated)
    }));
  }

  static getInventoryWithDetails(): InventoryItem[] {
    const inventory = this.getAllInventory();
    const ingredients = IngredientService.getAllIngredients();

    return inventory.map(item => {
      const ingredient = ingredients.find(i => i.ingredientId === item.ingredientId);
      return {
        ...item,
        ingredientName: ingredient?.name || 'Unknown Ingredient',
        ingredientUnit: ingredient?.unit || '',
        pricePerUnit: ingredient?.pricePerUnit || 0
      };
    });
  }

  static updateInventoryStock(ingredientId: number, quantityAvailable: number, initialStock?: number): boolean {
    const inventory = this.getAllInventory();
    const index = inventory.findIndex(i => i.ingredientId === ingredientId);
    
    if (index === -1) {
      // Create new inventory item
      const newItem: InventoryItem = {
        inventoryId: this.getNextInventoryId(),
        ingredientId,
        quantityAvailable,
        initialStock: initialStock || quantityAvailable,
        lastUpdated: new Date()
      };
      inventory.push(newItem);
    } else {
      // Update existing item
      inventory[index].quantityAvailable = quantityAvailable;
      if (initialStock !== undefined) {
        inventory[index].initialStock = initialStock;
      }
      inventory[index].lastUpdated = new Date();
    }
    
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
    this.updateLastModified();
    return true;
  }

  static getAllSales(): SalesEntry[] {
    const stored = localStorage.getItem(SALES_STORAGE_KEY);
    if (!stored) {
      // Initialize with sample sales data
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      const sampleSales: SalesEntry[] = [
        { salesId: 1, date: today, dishId: 1, quantitySold: 15 },
        { salesId: 2, date: today, dishId: 3, quantitySold: 8 },
        { salesId: 3, date: today, dishId: 4, quantitySold: 12 },
        { salesId: 4, date: yesterday, dishId: 1, quantitySold: 20 },
        { salesId: 5, date: yesterday, dishId: 2, quantitySold: 10 },
      ];
      localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sampleSales));
      return sampleSales;
    }
    return JSON.parse(stored);
  }

  static getSalesWithDetails(): SalesEntry[] {
    const sales = this.getAllSales();
    const dishes = DishService.getAllDishes();

    return sales.map(sale => {
      const dish = dishes.find(d => d.dishId === sale.dishId);
      return {
        ...sale,
        dishName: dish?.dishName || 'Unknown Dish',
        dishPrice: dish?.price || 0
      };
    });
  }

  static addSale(date: string, dishId: number, quantitySold: number): SalesEntry {
    const sales = this.getAllSales();
    const newSale: SalesEntry = {
      salesId: this.getNextSalesId(),
      date,
      dishId,
      quantitySold
    };
    
    sales.push(newSale);
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
    
    // Auto-deduct ingredients from inventory
    this.processIngredientDeduction(dishId, quantitySold);
    
    return newSale;
  }

  private static processIngredientDeduction(dishId: number, quantitySold: number): void {
    const mappings = MappingService.getMappingsByDish(dishId);
    const inventory = this.getAllInventory();
    
    mappings.forEach(mapping => {
      const totalRequired = mapping.requiredQuantity * quantitySold;
      const inventoryIndex = inventory.findIndex(i => i.ingredientId === mapping.ingredientId);
      
      if (inventoryIndex !== -1) {
        inventory[inventoryIndex].quantityAvailable = Math.max(0, 
          inventory[inventoryIndex].quantityAvailable - totalRequired
        );
        inventory[inventoryIndex].lastUpdated = new Date();
      }
    });
    
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
    this.updateLastModified();
  }

  static getDashboardStats(): DashboardStats {
    const inventory = this.getInventoryWithDetails();
    const sales = this.getSalesWithDetails();
    const ingredients = IngredientService.getAllIngredients();
    const today = new Date().toISOString().split('T')[0];
    
    // Calculate total ingredients
    const totalIngredients = ingredients.length;
    
    // Calculate today's sales
    const todaySales = sales.filter(sale => sale.date === today);
    const totalSalesToday = todaySales.reduce((total, sale) => total + sale.quantitySold, 0);
    const totalRevenueToday = todaySales.reduce((total, sale) => total + (sale.quantitySold * (sale.dishPrice || 0)), 0);
    
    // Calculate low stock ingredients (below 20%)
    const lowStockIngredients = inventory
      .filter(item => (item.quantityAvailable / item.initialStock) < 0.2)
      .map(item => ({
        name: item.ingredientName || '',
        quantity: item.quantityAvailable,
        unit: item.ingredientUnit || ''
      }));

    // Calculate most sold dishes
    const dishSales = sales.reduce((acc, sale) => {
      if (!acc[sale.dishId]) {
        acc[sale.dishId] = {
          dish_name: sale.dishName || '',
          total_sold: 0,
          total_revenue: 0
        };
      }
      acc[sale.dishId].total_sold += sale.quantitySold;
      acc[sale.dishId].total_revenue += sale.quantitySold * (sale.dishPrice || 0);
      return acc;
    }, {} as Record<number, any>);

    const topDishes = Object.values(dishSales)
      .sort((a: any, b: any) => b.total_sold - a.total_sold)
      .slice(0, 5);

    // Calculate total ingredients consumed today
    const totalIngredientsConsumedToday = todaySales.reduce((total, sale) => {
      const mappings = MappingService.getMappingsByDish(sale.dishId);
      const dishIngredientTotal = mappings.reduce((dishTotal, mapping) => {
        return dishTotal + (mapping.requiredQuantity * sale.quantitySold);
      }, 0);
      return total + dishIngredientTotal;
    }, 0);

    return {
      totalIngredients,
      lowStockCount: lowStockIngredients.length,
      totalSalesToday,
      totalRevenueToday,
      totalIngredientsConsumedToday,
      topDishes,
      lowStockIngredients
    };
  }
}