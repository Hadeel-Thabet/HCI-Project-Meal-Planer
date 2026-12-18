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

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category: string;
}

export interface NutritionalFacts {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: Date;
}

export interface Rating {
  userId: string;
  userName?: string;
  score: 1 | 2 | 3 | 4 | 5;
  review: string;
  createdAt: Date;
}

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

export interface MealSlot {
  recipeId: string;
  recipeTitle: string;
}

export interface DayMeals {
  breakfast?: MealSlot;
  lunch?: MealSlot;
  dinner?: MealSlot;
  snack?: MealSlot;
}

export interface MealPlan {
  id: string;
  userId: string;
  weekStartDate: Date;
  meals: { [day: string]: DayMeals };
}

export interface ShoppingItem {
  ingredient: string;
  category: string;
  checked: boolean;
}
