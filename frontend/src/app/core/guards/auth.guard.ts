import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { selectAuthState } from '../../store/auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private store: Store,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ) {
    return this.store.select(selectAuthState).pipe(
      filter(auth => auth.initialized),
      take(1),
      map(auth => {
        if (!auth.isAuthenticated) return this.router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
        const { roles, permission } = route.data;
        if ((roles && !roles.includes(auth.user?.role)) || (permission && !auth.permissions.includes(permission))) {
          return this.router.parseUrl('/unauthorized');
        }
        return true;
      })
    );
  }
}
