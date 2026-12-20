import type { Recipe } from './recipe.model';

// Restrict sort choices to the values understood by the search page.
export type RecipeSort = 'newest' | 'rating' | 'popular';

// Apply the selected filters to a list of recipes.
export function filterAndSortRecipes(
  recipes: Recipe[],
  search: string,
  cuisine = 'All',
  time = 'All',
  sort: RecipeSort = 'newest',
): Recipe[] {
  // Split the search into lowercase terms separated by spaces or commas.
  const terms = search
    .trim()
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);

  // Compare each recipe against the searchable fields and filters.
  const filtered = recipes.filter((recipe) => {
    const searchable = [
      recipe.title,
      recipe.description,
      recipe.cuisine,
      ...recipe.ingredients.map((i) => i.name),
    ].map((v) => (v || '').toLowerCase());

    // Include both 30 and 60 minutes in the middle range.
    const matchesTime =
      time === 'All' ||
      (time === 'Under 30min' && recipe.cookingTime < 30) ||
      (time === '30-60min' && recipe.cookingTime >= 30 && recipe.cookingTime <= 60) ||
      (time === 'Over 60min' && recipe.cookingTime > 60);

    // Every term must appear in at least one field.
    const matchesSearch =
      terms.length === 0 ||
      terms.every((term) => searchable.some((value) => value.includes(term)));

    return (cuisine === 'All' || recipe.cuisine === cuisine) && matchesTime && matchesSearch;
  });

  // Rank by average score, breaking ties by number of ratings.
  if (sort === 'rating') {
    return [...filtered].sort(
      (a, b) =>
        (b.averageRating || 0) - (a.averageRating || 0) ||
        (b.ratings?.length || 0) - (a.ratings?.length || 0),
    );
  }
  // Rank by likes, breaking ties by average score.
  if (sort === 'popular') {
    return [...filtered].sort(
      (a, b) =>
        (b.likes?.length || 0) - (a.likes?.length || 0) ||
        (b.averageRating || 0) - (a.averageRating || 0),
    );
  }
  // Keep the original feed order for the default sort.
  return filtered;
}
