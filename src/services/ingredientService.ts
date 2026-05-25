import { Ingredient } from '../types/ingredient';

const STORAGE_KEY = 'smartpantry_ingredients';
const LAST_UPDATE_KEY = 'smartpantry_last_inventory_update';

export class IngredientService {
  private static getNextId(): number {
    const ingredients = this.getAllIngredients();
    return ingredients.length > 0 ? Math.max(...ingredients.map(i => i.ingredientId)) + 1 : 1;
  }

  private static updateLastModified(): void {
    localStorage.setItem(LAST_UPDATE_KEY, Date.now().toString());
  }

  static getAllIngredients(): Ingredient[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Initialize with sample data
      const sampleIngredients: Ingredient[] = [
        { ingredientId: 1, name: 'Paneer', unit: 'kg', pricePerUnit: 8.50 },
        { ingredientId: 2, name: 'Basmati Rice', unit: 'kg', pricePerUnit: 3.20 },
        { ingredientId: 3, name: 'Olive Oil', unit: 'l', pricePerUnit: 12.99 },
        { ingredientId: 4, name: 'Fresh Tomatoes', unit: 'kg', pricePerUnit: 2.80 },
        { ingredientId: 5, name: 'Mozzarella Cheese', unit: 'kg', pricePerUnit: 15.75 },
        { ingredientId: 6, name: 'Fresh Basil', unit: 'g', pricePerUnit: 0.25 },
        { ingredientId: 7, name: 'Chicken Breast', unit: 'kg', pricePerUnit: 18.90 },
        { ingredientId: 8, name: 'Heavy Cream', unit: 'ml', pricePerUnit: 0.008 }
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleIngredients));
      return sampleIngredients;
    }
    return JSON.parse(stored);
  }

  static addIngredient(name: string, unit: string, pricePerUnit: number): Ingredient {
    const ingredients = this.getAllIngredients();
    const newIngredient: Ingredient = {
      ingredientId: this.getNextId(),
      name,
      unit: unit as Ingredient['unit'],
      pricePerUnit
    };
    ingredients.push(newIngredient);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
    this.updateLastModified();
    return newIngredient;
  }

  static updateIngredient(ingredientId: number, name: string, unit: string, pricePerUnit: number): boolean {
    const ingredients = this.getAllIngredients();
    const index = ingredients.findIndex(i => i.ingredientId === ingredientId);
    if (index === -1) return false;
    
    ingredients[index] = { 
      ingredientId, 
      name, 
      unit: unit as Ingredient['unit'], 
      pricePerUnit 
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
    this.updateLastModified();
    return true;
  }

  static deleteIngredient(ingredientId: number): boolean {
    const ingredients = this.getAllIngredients();
    const filteredIngredients = ingredients.filter(i => i.ingredientId !== ingredientId);
    if (filteredIngredients.length === ingredients.length) return false;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredIngredients));
    this.updateLastModified();
    return true;
  }

  static getIngredientById(ingredientId: number): Ingredient | undefined {
    const ingredients = this.getAllIngredients();
    return ingredients.find(i => i.ingredientId === ingredientId);
  }

  static searchIngredients(query: string): Ingredient[] {
    const ingredients = this.getAllIngredients();
    return ingredients.filter(ingredient =>
      ingredient.name.toLowerCase().includes(query.toLowerCase())
    );
  }
}