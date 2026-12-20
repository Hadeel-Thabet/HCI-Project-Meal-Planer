// Describe a cook's profile and links to other users and saved recipes.
export interface UserProfile {
  uid: string;
  email?: string;
  displayName: string;
  photoURL: string;
  bio: string;
  followers: string[];
  following: string[];
  savedRecipes: string[];
  createdAt: Date;
}

// Keep quantity, unit and category with each ingredient name.
export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category: string;
}

// Group the nutrition values shown on a recipe.
export interface NutritionalFacts {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Identify each comment and record who posted it and when.
export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: Date;
}

// Pair a score from one to five with the user's review.
export interface Rating {
  userId: string;
  userName?: string;
  score: 1 | 2 | 3 | 4 | 5;
  review: string;
  createdAt: Date;
}

// Combine cooking instructions, authorship and community activity.
export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: Ingredient[];
  steps: string[];
  cookingTime: number;
  servings: number;
  cuisine: string;
  imageUrl: string;
  authorId: string;
  authorName: string;
  likes: string[];
  ratings: Rating[];
  averageRating: number;
  comments: Comment[];
  createdAt: Date;
  nutritionalFacts: NutritionalFacts;
}

// Store the recipe reference and title for one planned meal.
export interface MealSlot {
  recipeId: string;
  recipeTitle: string;
}

// Each day can contain up to four optional meals.
export interface DayMeals {
  breakfast?: MealSlot;
  lunch?: MealSlot;
  dinner?: MealSlot;
  snack?: MealSlot;
}

// Organize one user's weekly plan by day.
export interface MealPlan {
  id: string;
  userId: string;
  weekStartDate: Date;
  meals: { [day: string]: DayMeals };
}

// Track the display text, category and checked state of a shopping entry.
export interface ShoppingItem {
  ingredient: string;
  category: string;
  checked: boolean;
}
