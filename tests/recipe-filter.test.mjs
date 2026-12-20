// Use Node's test runner and strict comparisons to check the filter helper.
import assert from 'node:assert/strict';
import test from 'node:test';
import { filterAndSortRecipes } from '../src/app/models/recipe-filter.ts';

// Use three recipes with different times, ingredients, ratings and likes.
const sampleRecipes = [
  {
    id: 'bowl',
    title: 'Mediterranean chickpea bowl',
    description: 'Fresh lunch bowl',
    cuisine: 'Mediterranean',
    cookingTime: 20,
    averageRating: 4.8,
    ratings: [{ userId: 'u1', score: 5 }, { userId: 'u2', score: 5 }],
    likes: ['u1'],
    ingredients: [
      { name: 'Chickpeas', quantity: 250, unit: 'g', category: 'Pantry' },
      { name: 'Cucumber', quantity: 1, unit: 'pieces', category: 'Produce' },
      { name: 'Feta', quantity: 30, unit: 'g', category: 'Dairy' },
    ],
  },
  {
    id: 'pasta',
    title: 'Tomato basil pasta',
    description: 'Weeknight pasta dinner',
    cuisine: 'Italian',
    cookingTime: 30,
    averageRating: 4.2,
    ratings: [{ userId: 'u1', score: 4 }],
    likes: ['u1', 'u2', 'u3'],
    ingredients: [
      { name: 'Pasta', quantity: 180, unit: 'g', category: 'Pantry' },
      { name: 'Tomatoes', quantity: 4, unit: 'pieces', category: 'Produce' },
      { name: 'Fresh basil', quantity: 5, unit: 'g', category: 'Produce' },
    ],
  },
  {
    id: 'curry',
    title: 'Slow simmered curry',
    description: 'Rich spiced stew',
    cuisine: 'Indian',
    cookingTime: 75,
    averageRating: 5.0,
    ratings: [{ userId: 'u1', score: 5 }],
    likes: ['u1', 'u2'],
    ingredients: [
      { name: 'Chickpeas', quantity: 400, unit: 'g', category: 'Pantry' },
      { name: 'Garam masala', quantity: 2, unit: 'tsp', category: 'Spices' },
    ],
  },
];

// Only the bowl contains both chickpeas and feta.
test('multi-ingredient search matches recipes containing all listed terms', () => {
  const results = filterAndSortRecipes(sampleRecipes, 'chickpeas, feta');
  assert.deepEqual(results.map((r) => r.id), ['bowl']);
});

// Check that a 30-minute Italian recipe falls in the middle bracket.
test('filters by cuisine and cooking time brackets', () => {
  assert.deepEqual(
    filterAndSortRecipes(sampleRecipes, '', 'Italian', '30-60min').map((r) => r.id),
    ['pasta'],
  );
  // Only the curry matches both the search and the long cooking time.
  assert.deepEqual(
    filterAndSortRecipes(sampleRecipes, 'chickpeas', 'All', 'Over 60min').map((r) => r.id),
    ['curry'],
  );
});

// The curry has the highest score, so it should come first.
test('sorts recipes by highest rating or popularity (likes)', () => {
  assert.deepEqual(
    filterAndSortRecipes(sampleRecipes, '', 'All', 'All', 'rating').map((r) => r.id),
    ['curry', 'bowl', 'pasta'],
  );
  // The pasta has the most likes, so popularity changes the order.
  assert.deepEqual(
    filterAndSortRecipes(sampleRecipes, '', 'All', 'All', 'popular').map((r) => r.id),
    ['pasta', 'curry', 'bowl'],
  );
});
