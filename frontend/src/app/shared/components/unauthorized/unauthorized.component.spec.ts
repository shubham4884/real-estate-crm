import { TestBed } from '@angular/core/testing';
import { UnauthorizedComponent } from './unauthorized.component';

it('displays the unauthorized heading', () => {
  const fixture = TestBed.createComponent(UnauthorizedComponent);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('h1').textContent).toBe('403 - Forbidden');
});
