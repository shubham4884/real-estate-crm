import { Directive, Input, TemplateRef, ViewContainerRef, OnChanges, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { selectAuthState } from '../../store/auth/auth.selectors';

@Directive({
  selector: '[appPermission]',
  standalone: false
})
export class PermissionDirective implements OnChanges, OnDestroy {
  @Input('appPermission') permission!: { module: string; action: string } | string;
  @Input('appPermissionElse') elseTemplate!: TemplateRef<any>;

  private subscription?: Subscription;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private store: Store
  ) {}

  ngOnChanges(): void {
    this.subscription?.unsubscribe();
    const key = typeof this.permission === 'string' ? this.permission :
      this.permission?.module + ':' + this.permission?.action;
    this.subscription = this.store.select(selectAuthState).subscribe(auth => {
      this.viewContainer.clear();
      const template = auth.isAuthenticated && auth.permissions.includes(key) ? this.templateRef : this.elseTemplate;
      if (template) this.viewContainer.createEmbeddedView(template);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
