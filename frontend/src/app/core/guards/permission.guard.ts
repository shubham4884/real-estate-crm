import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map, take, switchMap } from 'rxjs/operators';
import { selectIsAuthenticated, selectHasPermission } from '../../store/auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  constructor(
    private store: Store,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    const requiredPermission = route.data['permission'] as { module: string; action: string };

    if (!requiredPermission) {
      return true;
    }

    return this.store.select(selectIsAuthenticated).pipe(
      take(1),
      switchMap(isAuthenticated => {
        if (!isAuthenticated) {
          this.router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
          return this.store.select(selectHasPermission(requiredPermission.module, requiredPermission.action)).pipe(
            take(1),
            map(() => false)
          );
        }

        return this.store.select(selectHasPermission(requiredPermission.module, requiredPermission.action)).pipe(
          take(1),
          map(hasPermission => {
            if (!hasPermission) {
              this.router.navigate(['/unauthorized']);
            }
            return hasPermission;
          })
        );
      })
    );
  }
}