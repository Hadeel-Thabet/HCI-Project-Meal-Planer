import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then((m) => m.RegisterComponent),
  },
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
  {
    path: 'recipe/:id',
    loadComponent: () =>
      import('./pages/recipe-detail/recipe-detail').then((m) => m.RecipeDetailComponent),
    canActivate: [authGuard],
  },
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
  {
    path: 'profile/:id',
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfileComponent),
    canActivate: [authGuard],
  },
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
  {
    path: '**',
    redirectTo: '/home',
  },
];
