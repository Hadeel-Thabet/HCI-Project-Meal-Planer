import { Injectable } from '@angular/core';
import { MealPlan } from '../models/recipe.model';
import { countPlannedRecipes, totalIngredients } from '../models/shopping-list';
import { RecipeService } from './recipe.service';

@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  constructor(private recipes: RecipeService) {}
  async generate(plan: MealPlan) {
    const counts = countPlannedRecipes(plan.meals);
    const recipes = await this.recipes.getRecipesByIds([...counts.keys()]);
    return totalIngredients(recipes, counts);
  }
}