import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { AppComponent } from './app.component';
import { restoreSession } from './store/auth/auth.actions';

it('starts session restoration and renders the CRM router outlet', () => {
  const dispatch = jasmine.createSpy();
  TestBed.configureTestingModule({
    declarations: [AppComponent], imports: [RouterTestingModule],
    providers: [{ provide: Store, useValue: { dispatch } }]
  });
  const fixture = TestBed.createComponent(AppComponent);
  fixture.detectChanges();
  expect(fixture.componentInstance.title).toBe('Real Estate CRM');
  expect(dispatch).toHaveBeenCalledOnceWith(restoreSession());
  expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
});
