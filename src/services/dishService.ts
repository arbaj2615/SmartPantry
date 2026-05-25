import { Dish } from '../types/dish';

const STORAGE_KEY = 'smartpantry_dishes';
const LAST_UPDATE_KEY = 'smartpantry_last_inventory_update';

export class DishService {
  private static getNextId(): number {
    const dishes = this.getAllDishes();
    return dishes.length > 0 ? Math.max(...dishes.map(d => d.dishId)) + 1 : 1;
  }

  private static updateLastModified(): void {
    localStorage.setItem(LAST_UPDATE_KEY, Date.now().toString());
  }

  static getAllDishes(): Dish[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Initialize with sample data
      const sampleDishes: Dish[] = [
        { dishId: 1, dishName: 'Margherita Pizza', price: 18.99 },
        { dishId: 2, dishName: 'Caesar Salad', price: 12.99 },
        { dishId: 3, dishName: 'Grilled Salmon', price: 26.99 },
        { dishId: 4, dishName: 'Pasta Carbonara', price: 16.99 },
        { dishId: 5, dishName: 'Chocolate Lava Cake', price: 8.99 }
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleDishes));
      return sampleDishes;
    }
    return JSON.parse(stored);
  }

  static addDish(dishName: string, price: number): Dish {
    const dishes = this.getAllDishes();
    const newDish: Dish = {
      dishId: this.getNextId(),
      dishName,
      price
    };
    dishes.push(newDish);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dishes));
    this.updateLastModified();
    return newDish;
  }

  static updateDish(dishId: number, dishName: string, price: number): boolean {
    const dishes = this.getAllDishes();
    const index = dishes.findIndex(d => d.dishId === dishId);
    if (index === -1) return false;
    
    dishes[index] = { dishId, dishName, price };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dishes));
    this.updateLastModified();
    return true;
  }

  static deleteDish(dishId: number): boolean {
    const dishes = this.getAllDishes();
    const filteredDishes = dishes.filter(d => d.dishId !== dishId);
    if (filteredDishes.length === dishes.length) return false;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredDishes));
    this.updateLastModified();
    return true;
  }

  static getDishById(dishId: number): Dish | undefined {
    const dishes = this.getAllDishes();
    return dishes.find(d => d.dishId === dishId);
  }
}