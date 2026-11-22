import { Injectable } from '@angular/core';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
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
import { FirebaseService } from './firebase.service';
import { Recipe, Comment, Rating } from '../models/recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  constructor(private firebase: FirebaseService) {}

  private async readRecipe(snapshot: DocumentSnapshot): Promise<Recipe> {
    const recipe = { ...snapshot.data(), id: snapshot.id } as Recipe;
    recipe.likes ??= [];
    recipe.comments ??= [];
    const storedDate = snapshot.get('createdAt');
    if (storedDate instanceof Timestamp) recipe.createdAt = storedDate.toDate();
    // Keep earlier reviews when opening recipes created by the original app.
    const ratings = new Map((recipe.ratings || []).map((r) => [r.userId, r]));
    for (const entry of (await getDocs(collection(snapshot.ref, 'ratings'))).docs) {
      ratings.set(entry.id, entry.data() as Rating);
    }
    recipe.ratings = [...ratings.values()];
    const total = recipe.ratings.reduce((sum, rating) => sum + rating.score, 0);
    recipe.averageRating = recipe.ratings.length
      ? Math.round((total * 10) / recipe.ratings.length) / 10
      : 0;
    return recipe;
  }

  private readList(docs: QueryDocumentSnapshot[]) {
    return Promise.all(docs.map((snapshot) => this.readRecipe(snapshot)));
  }

  async getRecipes() {
    const list = query(collection(this.firebase.db, 'recipes'), orderBy('createdAt', 'desc'));
    return this.readList((await getDocs(list)).docs);
  }

  async getRecipeById(id: string) {
    const snapshot = await getDoc(doc(this.firebase.db, 'recipes', id));
    return snapshot.exists() ? this.readRecipe(snapshot) : null;
  }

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

  updateRecipe(id: string, data: Partial<Recipe>) {
    return updateDoc(doc(this.firebase.db, 'recipes', id), { ...data });
  }

  setLiked(recipeId: string, userId: string, liked: boolean) {
    return updateDoc(doc(this.firebase.db, 'recipes', recipeId), {
      likes: liked ? arrayUnion(userId) : arrayRemove(userId),
    });
  }

  setSaved(recipeId: string, userId: string, saved: boolean) {
    return updateDoc(doc(this.firebase.db, 'users', userId), {
      savedRecipes: saved ? arrayUnion(recipeId) : arrayRemove(recipeId),
    });
  }

  addComment(recipeId: string, comment: Comment) {
    return updateDoc(doc(this.firebase.db, 'recipes', recipeId), { comments: arrayUnion(comment) });
  }

  addRating(recipeId: string, rating: Rating) {
    return setDoc(doc(this.firebase.db, 'recipes', recipeId, 'ratings', rating.userId), rating);
  }

  filterRecipes(recipes: Recipe[], search: string, cuisine = 'All', time = 'All') {
    const term = search.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const searchable = [
        recipe.title,
        recipe.description,
        ...recipe.ingredients.map((i) => i.name),
      ];
      const matchesTime =
        time === 'All' ||
        (time === 'Under 30min' && recipe.cookingTime < 30) ||
        (time === '30-60min' && recipe.cookingTime >= 30 && recipe.cookingTime <= 60) ||
        (time === 'Over 60min' && recipe.cookingTime > 60);
      return (
        (cuisine === 'All' || recipe.cuisine === cuisine) &&
        matchesTime &&
        searchable.some((value) => value.toLowerCase().includes(term))
      );
    });
  }

  async getRecipesByUser(userId: string) {
    const list = query(collection(this.firebase.db, 'recipes'), where('authorId', '==', userId));
    const recipes = await this.readList((await getDocs(list)).docs);
    return recipes.sort((a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)));
  }

  async getRecipesByIds(ids: string[]) {
    return (await Promise.all(ids.map((id) => this.getRecipeById(id)))).filter(
      (r): r is Recipe => !!r,
    );
  }
}
