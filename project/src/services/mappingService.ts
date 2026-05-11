import { DishIngredientMapping } from '../types/mapping';
import { DishService } from './dishService';
import { IngredientService } from './ingredientService';

const STORAGE_KEY = 'smartpantry_mappings';
const LAST_UPDATE_KEY = 'smartpantry_last_inventory_update';

export class MappingService {
  private static getNextId(): number {
    const mappings = this.getAllMappings();
    return mappings.length > 0 ? Math.max(...mappings.map(m => m.mappingId)) + 1 : 1;
  }

  private static updateLastModified(): void {
    localStorage.setItem(LAST_UPDATE_KEY, Date.now().toString());
  }

  static getAllMappings(): DishIngredientMapping[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Initialize with sample mappings
      const sampleMappings: DishIngredientMapping[] = [
        { mappingId: 1, dishId: 1, ingredientId: 5, requiredQuantity: 150 }, // Margherita Pizza - Mozzarella
        { mappingId: 2, dishId: 1, ingredientId: 4, requiredQuantity: 100 }, // Margherita Pizza - Tomatoes
        { mappingId: 3, dishId: 1, ingredientId: 6, requiredQuantity: 10 },  // Margherita Pizza - Basil
        { mappingId: 4, dishId: 3, ingredientId: 7, requiredQuantity: 200 }, // Grilled Salmon - Chicken (substitute)
        { mappingId: 5, dishId: 4, ingredientId: 8, requiredQuantity: 100 }, // Pasta Carbonara - Heavy Cream
        { mappingId: 6, dishId: 4, ingredientId: 5, requiredQuantity: 80 },  // Pasta Carbonara - Cheese
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleMappings));
      return sampleMappings;
    }
    return JSON.parse(stored);
  }

  static getMappingsWithDetails(): DishIngredientMapping[] {
    const mappings = this.getAllMappings();
    const dishes = DishService.getAllDishes();
    const ingredients = IngredientService.getAllIngredients();

    return mappings.map(mapping => {
      const dish = dishes.find(d => d.dishId === mapping.dishId);
      const ingredient = ingredients.find(i => i.ingredientId === mapping.ingredientId);
      
      return {
        ...mapping,
        dishName: dish?.dishName || 'Unknown Dish',
        ingredientName: ingredient?.name || 'Unknown Ingredient',
        ingredientUnit: ingredient?.unit || ''
      };
    });
  }

  static getMappingsByDish(dishId: number): DishIngredientMapping[] {
    const mappings = this.getMappingsWithDetails();
    return mappings.filter(m => m.dishId === dishId);
  }

  static addMapping(dishId: number, ingredientId: number, requiredQuantity: number): DishIngredientMapping {
    const mappings = this.getAllMappings();
    
    // Check if mapping already exists
    const existingMapping = mappings.find(m => m.dishId === dishId && m.ingredientId === ingredientId);
    if (existingMapping) {
      throw new Error('This ingredient is already mapped to this dish');
    }

    const newMapping: DishIngredientMapping = {
      mappingId: this.getNextId(),
      dishId,
      ingredientId,
      requiredQuantity
    };
    
    mappings.push(newMapping);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mappings));
    this.updateLastModified();
    return newMapping;
  }

  static updateMapping(mappingId: number, requiredQuantity: number): boolean {
    const mappings = this.getAllMappings();
    const index = mappings.findIndex(m => m.mappingId === mappingId);
    if (index === -1) return false;
    
    mappings[index].requiredQuantity = requiredQuantity;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mappings));
    this.updateLastModified();
    return true;
  }

  static deleteMapping(mappingId: number): boolean {
    const mappings = this.getAllMappings();
    const filteredMappings = mappings.filter(m => m.mappingId !== mappingId);
    if (filteredMappings.length === mappings.length) return false;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredMappings));
    this.updateLastModified();
    return true;
  }
}