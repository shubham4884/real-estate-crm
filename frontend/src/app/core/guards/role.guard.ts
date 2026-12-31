import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map, take, switchMap } from 'rxjs/operators';
import { selectIsAuthenticated, selectRoles } from '../../store/auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private store: Store,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    const allowedRoles = route.data['roles'] as string[];

    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    return this.store.select(selectIsAuthenticated).pipe(
      take(1),
      switchMap(isAuthenticated => {
        if (!isAuthenticated) {
          this.router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
          return this.store.select(selectRoles).pipe(
            take(1),
            map(() => false)
          );
        }

        return this.store.select(selectRoles).pipe(
          take(1),
          map(roles => {
            const hasRole = roles.some((r: string) => allowedRoles.includes(r));
            if (!hasRole) {
              this.router.navigate(['/unauthorized']);
            }
            return hasRole;
          })
        );
      })
    );
  }
}