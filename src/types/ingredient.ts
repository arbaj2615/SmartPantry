export interface Ingredient {
  ingredientId: number;
  name: string;
  unit: 'g' | 'ml' | 'pcs' | 'kg' | 'l';
  pricePerUnit: number;
}

export interface IngredientFormData {
  name: string;
  unit: string;
  pricePerUnit: string;
}

export const UNIT_OPTIONS = [
  { value: 'g', label: 'Grams (g)' },
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'ml', label: 'Milliliters (ml)' },
  { value: 'l', label: 'Liters (l)' },
  { value: 'pcs', label: 'Pieces (pcs)' }
] as const;