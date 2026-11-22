import type { DayMeals, Ingredient, Recipe, ShoppingItem } from './recipe.model';

export function countPlannedRecipes(meals: Record<string, DayMeals>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const day of Object.values(meals)) {
    for (const slot of Object.values(day)) {
      if (slot?.recipeId) counts.set(slot.recipeId, (counts.get(slot.recipeId) || 0) + 1);
    }
  }
  return counts;
}

export function totalIngredients(recipes: Recipe[], counts: Map<string, number>): ShoppingItem[] {
  const totals = new Map<string, Ingredient>();
  for (const recipe of recipes) {
    for (const item of recipe.ingredients) {
      const category = item.category?.trim() || 'Other';
      const key = [category, item.name, item.unit].map(value => value.trim().toLowerCase()).join('|');
      const quantity = (totals.get(key)?.quantity || 0) + item.quantity * (counts.get(recipe.id) || 0);
      totals.set(key, { ...item, category, quantity });
    }
  }
  return [...totals.values()].map(item => ({
    ingredient: [Number(item.quantity.toFixed(3)), item.unit, item.name.trim()].join(' '),
    category: item.category, checked: false
  }));
}