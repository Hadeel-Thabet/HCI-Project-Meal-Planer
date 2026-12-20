// Test the shopping calculations directly with Node's built-in assertions.
import assert from 'node:assert/strict';
import test from 'node:test';
import { countPlannedRecipes, totalIngredients } from '../src/app/models/shopping-list.ts';

// Count salad twice and ignore the empty snack slot.
test('each occupied slot counts, including repeats on the same day', () => {
  const meals = {
    Monday: { lunch: { recipeId: 'salad' }, dinner: { recipeId: 'salad' } },
    Tuesday: { lunch: { recipeId: 'soup' }, snack: {recipeId: ''} },
  };
  assert.deepEqual([...countPlannedRecipes(meals)], [['salad', 2], ['soup', 1]]);
});

// Use lentils in two recipes to check how quantities are combined.
test('shopping combines quantities across recipes and keeps different units separate', () => {
  const recipes = [
    { id: 'salad', ingredients: [{ name:'Lentils', unit:'g', quantity:100, category:'Pantry' }] },
    { id: 'soup', ingredients: [
      { name:'Lentils', unit:'g', quantity:50, category:'Pantry' },
      { name:'Lentils', unit:'cups', quantity:0.5, category:'Pantry' },
    ] },
  ];
  // Two salads and one soup total 250 grams, with cups listed separately.
  assert.deepEqual(totalIngredients(recipes,new Map([['salad',2],['soup',1]])), [
    {ingredient:'250 g Lentils', category:'Pantry',checked:false},
    {ingredient:'0.5 cups Lentils', category:'Pantry',checked:false},
  ]);
});

// Days with no occupied slots should leave the counts map empty.
test('empty meal plan after clearing slots produces zero planned recipes', () => {
  const meals = { Monday: {}, Tuesday: {} };
  assert.equal(countPlannedRecipes(meals).size, 0);
});
