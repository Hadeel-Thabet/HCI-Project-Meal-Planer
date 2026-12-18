import type { Recipe } from './recipe.model';

export type RecipeSort = 'newest' | 'rating' | 'popular';

export function filterAndSortRecipes(
  recipes: Recipe[],
  search: string,
  cuisine = 'All',
  time = 'All',
  sort: RecipeSort = 'newest',
): Recipe[] {
  const terms = search
    .trim()
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);

  const filtered = recipes.filter((recipe) => {
    const searchable = [
      recipe.title,
      recipe.description,
      recipe.cuisine,
      ...recipe.ingredients.map((i) => i.name),
    ].map((v) => (v || '').toLowerCase());

    const matchesTime =
      time === 'All' ||
      (time === 'Under 30min' && recipe.cookingTime < 30) ||
      (time === '30-60min' && recipe.cookingTime >= 30 && recipe.cookingTime <= 60) ||
      (time === 'Over 60min' && recipe.cookingTime > 60);

    const matchesSearch =
      terms.length === 0 ||
      terms.every((term) => searchable.some((value) => value.includes(term)));

    return (cuisine === 'All' || recipe.cuisine === cuisine) && matchesTime && matchesSearch;
  });

  if (sort === 'rating') {
    return [...filtered].sort(
      (a, b) =>
        (b.averageRating || 0) - (a.averageRating || 0) ||
        (b.ratings?.length || 0) - (a.ratings?.length || 0),
    );
  }
  if (sort === 'popular') {
    return [...filtered].sort(
      (a, b) =>
        (b.likes?.length || 0) - (a.likes?.length || 0) ||
        (b.averageRating || 0) - (a.averageRating || 0),
    );
  }
  return filtered;
}
