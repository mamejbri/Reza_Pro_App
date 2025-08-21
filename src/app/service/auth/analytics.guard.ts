import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

export const analyticsGuard: CanActivateFn = (_route, state): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  if (!auth.isPro()) {
    return router.createUrlTree(['/login'], { queryParams: { reason: 'forbidden' } });
  }

  // ✅ must have REZA PRO plan
  if (!auth.hasProPlan()) {
    return router.createUrlTree(['/dashboard'], { queryParams: { reason: 'plan_required' } });
  }

  return true;
};
