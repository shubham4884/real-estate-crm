import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { selectIsAuthenticated, selectHasPermission } from '../../store/auth/auth.selectors';

@Directive({
  selector: '[appPermission]',
  standalone: false
})
export class PermissionDirective implements OnInit, OnDestroy {
  @Input('appPermission') permission!: { module: string; action: string } | string;
  @Input('appPermissionElse') elseTemplate!: TemplateRef<any>;

  private subscription?: Subscription;
  private hasPermission = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.subscription = this.store.select(selectIsAuthenticated).subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.updateView();
      } else {
        this.viewContainer.clear();
        if (this.elseTemplate) {
          this.viewContainer.createEmbeddedView(this.elseTemplate);
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private updateView(): void {
    const hasPermission = this.checkPermission();

    if (hasPermission && !this.hasPermission) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasPermission = true;
    } else if (!hasPermission && this.hasPermission) {
      this.viewContainer.clear();
      if (this.elseTemplate) {
        this.viewContainer.createEmbeddedView(this.elseTemplate);
      }
      this.hasPermission = false;
    }
  }

  private checkPermission(): boolean {
    if (typeof this.permission === 'string') {
      const [module, action] = this.permission.split(':');
      return Boolean(module && action);
    }
    return Boolean(this.permission?.module && this.permission?.action);
  }
}