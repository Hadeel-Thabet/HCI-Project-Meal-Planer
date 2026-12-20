import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { FirebaseService } from '../services/firebase.service';

// Check the session before Angular opens a protected page.
export const authGuard: CanActivateFn = async (_route, state) => {
  const { auth } = inject(FirebaseService);
  const router = inject(Router);
  // Wait for the saved login state to load.
  await auth.authStateReady();
  // Preserve the requested URL so login can return the user there.
  return auth.currentUser
    ? true
    : router.createUrlTree(['/login'], { queryParams: { next: state.url } });
};
