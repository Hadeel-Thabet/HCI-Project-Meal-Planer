import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

// Load page components on demand when their URLs match.
export const routes: Routes = [
  // Redirect the root URL to the home feed.
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
  // Allow sign-in and registration before authentication.
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then((m) => m.RegisterComponent),
  },
  // Check the session before opening the feed or search page.
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
    canActivate: [authGuard],
  },
  {
    path: 'explore',
    loadComponent: () => import('./pages/explore/explore').then((m) => m.ExploreComponent),
    canActivate: [authGuard],
  },
  // Use the URL parameter to select the recipe to display.
  {
    path: 'recipe/:id',
    loadComponent: () =>
      import('./pages/recipe-detail/recipe-detail').then((m) => m.RecipeDetailComponent),
    canActivate: [authGuard],
  },
  // Reuse the editor with an ID for edits and without one for new posts.
  {
    path: 'recipe/:id/edit',
    loadComponent: () =>
      import('./pages/create-recipe/create-recipe').then((m) => m.CreateRecipeComponent),
    canActivate: [authGuard],
  },
  {
    path: 'create-recipe',
    loadComponent: () =>
      import('./pages/create-recipe/create-recipe').then((m) => m.CreateRecipeComponent),
    canActivate: [authGuard],
  },
  // Load the profile identified by the URL.
  {
    path: 'profile/:id',
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfileComponent),
    canActivate: [authGuard],
  },
  // Protect the weekly planner and shopping list with the same guard.
  {
    path: 'meal-planner',
    loadComponent: () =>
      import('./pages/meal-planner/meal-planner').then((m) => m.MealPlannerComponent),
    canActivate: [authGuard],
  },
  {
    path: 'shopping-list',
    loadComponent: () =>
      import('./pages/shopping-list/shopping-list').then((m) => m.ShoppingListComponent),
    canActivate: [authGuard],
  },
  // Catch unknown URLs after checking all named routes.
  {
    path: '**',
    redirectTo: '/home',
  },
];
