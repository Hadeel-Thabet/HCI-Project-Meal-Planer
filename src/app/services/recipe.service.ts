// Import dependency injection and the Firestore operations used by this service.
import { Injectable } from '@angular/core';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  QueryDocumentSnapshot,
  DocumentSnapshot,
} from 'firebase/firestore';
// Use the shared database connection, recipe types and filtering helper.
import { FirebaseService } from './firebase.service';
import { Recipe, Comment, Rating } from '../models/recipe.model';
import { filterAndSortRecipes, RecipeSort } from '../models/recipe-filter';

// Provide one shared recipe service through Angular's root injector.
@Injectable({ providedIn: 'root' })
export class RecipeService {
  // Inject the service that holds the database connection.
  constructor(private firebase: FirebaseService) {}

  // Convert a stored document into the Recipe shape used by the pages.
  private async readRecipe(snapshot: DocumentSnapshot): Promise<Recipe> {
    const recipe = { ...snapshot.data(), id: snapshot.id } as Recipe;
    // Default missing lists to empty arrays so templates can safely read them.
    recipe.likes ??= [];
    recipe.comments ??= [];
    // Convert the stored creation timestamp to a JavaScript Date.
    const storedDate = snapshot.get('createdAt');
    if (storedDate instanceof Timestamp) recipe.createdAt = storedDate.toDate();
    // Merge older embedded ratings with newer entries, keeping one per user.
    const ratings = new Map((recipe.ratings || []).map((r) => [r.userId, r]));
    for (const entry of (await getDocs(collection(snapshot.ref, 'ratings'))).docs) {
      ratings.set(entry.id, entry.data() as Rating);
    }
    recipe.ratings = [...ratings.values()];
    // Calculate the average to one decimal place, using zero for unrated recipes.
    const total = recipe.ratings.reduce((sum, rating) => sum + rating.score, 0);
    recipe.averageRating = recipe.ratings.length
      ? Math.round((total * 10) / recipe.ratings.length) / 10
      : 0;
    return recipe;
  }

  // Load each recipe and its ratings concurrently and preserve the list order.
  private readList(docs: QueryDocumentSnapshot[]) {
    return Promise.all(docs.map((snapshot) => this.readRecipe(snapshot)));
  }

  // Fetch the recipe feed with the newest entries first.
  async getRecipes() {
    const list = query(collection(this.firebase.db, 'recipes'), orderBy('createdAt', 'desc'));
    return this.readList((await getDocs(list)).docs);
  }

  // Return the requested recipe or null if its document is missing.
  async getRecipeById(id: string) {
    const snapshot = await getDoc(doc(this.firebase.db, 'recipes', id));
    return snapshot.exists() ? this.readRecipe(snapshot) : null;
  }

  // Create a recipe with empty activity lists and return its generated ID.
  async createRecipe(recipe: Partial<Recipe>) {
    const entry = await addDoc(collection(this.firebase.db, 'recipes'), {
      ...recipe,
      likes: [],
      ratings: [],
      comments: [],
      averageRating: 0,
      createdAt: Timestamp.now(),
    });
    return entry.id;
  }

  // Update only the supplied fields so other recipe data is preserved.
  updateRecipe(id: string, data: Partial<Recipe>) {
    return updateDoc(doc(this.firebase.db, 'recipes', id), { ...data });
  }

  // Delete the recipe document identified by the page.
  deleteRecipe(id: string) {
    return deleteDoc(doc(this.firebase.db, 'recipes', id));
  }

  // Add or remove the user's ID in the recipe's likes without duplicating it.
  setLiked(recipeId: string, userId: string, liked: boolean) {
    return updateDoc(doc(this.firebase.db, 'recipes', recipeId), {
      likes: liked ? arrayUnion(userId) : arrayRemove(userId),
    });
  }

  // Store bookmarks on the user's profile using recipe IDs.
  setSaved(recipeId: string, userId: string, saved: boolean) {
    return updateDoc(doc(this.firebase.db, 'users', userId), {
      savedRecipes: saved ? arrayUnion(recipeId) : arrayRemove(recipeId),
    });
  }

  // Append the new comment without replacing other comments.
  addComment(recipeId: string, comment: Comment) {
    return updateDoc(doc(this.firebase.db, 'recipes', recipeId), { comments: arrayUnion(comment) });
  }

  // Use the user ID as the rating key so later submissions replace that user's score.
  addRating(recipeId: string, rating: Rating) {
    return setDoc(doc(this.firebase.db, 'recipes', recipeId, 'ratings', rating.userId), rating);
  }

  // Delegate search, filters and ordering to the shared recipe helper.
  filterRecipes(
    recipes: Recipe[],
    search: string,
    cuisine = 'All',
    time = 'All',
    sort: RecipeSort = 'newest',
  ) {
    return filterAndSortRecipes(recipes, search, cuisine, time, sort);
  }

  // Find recipes by author and sort them from newest to oldest.
  async getRecipesByUser(userId: string) {
    const list = query(collection(this.firebase.db, 'recipes'), where('authorId', '==', userId));
    const recipes = await this.readList((await getDocs(list)).docs);
    return recipes.sort((a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)));
  }

  // Fetch the requested IDs together and skip recipes that no longer exist.
  async getRecipesByIds(ids: string[]) {
    return (await Promise.all(ids.map((id) => this.getRecipeById(id)))).filter(
      (r): r is Recipe => !!r,
    );
  }
}
