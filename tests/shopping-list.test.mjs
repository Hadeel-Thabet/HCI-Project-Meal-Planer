import assert from 'node:assert/strict';
import test from 'node:test';
import { countPlannedRecipes, totalIngredients } from '../src/app/models/shopping-list.ts';

test('each occupied slot counts, including repeats on the same day', () => {
  const meals = {
    Monday: { lunch: { recipeId: 'salad' }, dinner: { recipeId: 'salad' } },
    Tuesday: { lunch: { recipeId: 'soup' }, snack: {recipeId: ''} },
  };
  assert.deepEqual([...countPlannedRecipes(meals)], [['salad', 2], ['soup', 1]]);
});

test('shopping combines quantities across recipes and keeps different units separate', () => {
  const recipes = [
    { id: 'salad', ingredients: [{ name:'Lentils', unit:'g', quantity:100, category:'Pantry' }] },
    { id: 'soup', ingredients: [
      { name:'Lentils', unit:'g', quantity:50, category:'Pantry' },
      { name:'Lentils', unit:'cups', quantity:0.5, category:'Pantry' },
    ] },
  ];
  assert.deepEqual(totalIngredients(recipes,new Map([['salad',2],['soup',1]])), [
    {ingredient:'250 g Lentils', category:'Pantry',checked:false},
    {ingredient:'0.5 cups Lentils', category:'Pantry',checked:false},
  ]);
});

test('empty meal plan after clearing slots produces zero planned recipes', () => {
  const meals = { Monday: {}, Tuesday: {} };
  assert.equal(countPlannedRecipes(meals).size, 0);
});