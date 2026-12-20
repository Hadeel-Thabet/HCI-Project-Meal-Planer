import { Injectable } from '@angular/core';
import { MealPlan } from '../models/recipe.model';
import { countPlannedRecipes, totalIngredients } from '../models/shopping-list';
import { RecipeService } from './recipe.service';

// Coordinate recipe lookup and shopping list calculations.
@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  constructor(private recipes: RecipeService) {}
  // Count repeated meals, fetch each distinct recipe once and total its ingredients.
  async generate(plan: MealPlan) {
    const counts = countPlannedRecipes(plan.meals);
    const recipes = await this.recipes.getRecipesByIds([...counts.keys()]);
    return totalIngredients(recipes, counts);
  }
}
