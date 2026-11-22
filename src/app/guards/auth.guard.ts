import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { FirebaseService } from '../services/firebase.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const { auth } = inject(FirebaseService);
  const router = inject(Router);
  await auth.authStateReady();
  return auth.currentUser
    ? true
    : router.createUrlTree(['/login'], { queryParams: { next: state.url } });
};
