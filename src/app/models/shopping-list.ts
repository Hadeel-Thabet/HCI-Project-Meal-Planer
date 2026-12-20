import type { DayMeals, Ingredient, Recipe, ShoppingItem } from './recipe.model';

// Count how many times each recipe appears in the plan.
export function countPlannedRecipes(meals: Record<string, DayMeals>): Map<string, number> {
  const counts = new Map<string, number>();
  // Visit every day and skip slots without a recipe ID.
  for (const day of Object.values(meals)) {
    for (const slot of Object.values(day)) {
      if (slot?.recipeId) counts.set(slot.recipeId, (counts.get(slot.recipeId) || 0) + 1);
    }
  }
  return counts;
}

// Combine ingredient amounts across the selected recipes.
export function totalIngredients(recipes: Recipe[], counts: Map<string, number>): ShoppingItem[] {
  const totals = new Map<string, Ingredient>();
  for (const recipe of recipes) {
    for (const item of recipe.ingredients) {
      // Match category, name and unit regardless of case or surrounding spaces.
      const category = item.category?.trim() || 'Other';
      const key = [category, item.name, item.unit].map(value => value.trim().toLowerCase()).join('|');
      // Multiply the quantity by the number of times the recipe is planned.
      const quantity = (totals.get(key)?.quantity || 0) + item.quantity * (counts.get(recipe.id) || 0);
      totals.set(key, { ...item, category, quantity });
    }
  }
  // Format totals to at most three decimals and start each item unchecked.
  return [...totals.values()].map(item => ({
    ingredient: [Number(item.quantity.toFixed(3)), item.unit, item.name.trim()].join(' '),
    category: item.category, checked: false
  }));
}
