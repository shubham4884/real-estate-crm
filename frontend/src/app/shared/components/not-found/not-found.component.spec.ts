import { TestBed } from '@angular/core/testing';
import { NotFoundComponent } from './not-found.component';

it('displays the not-found heading', () => {
  const fixture = TestBed.createComponent(NotFoundComponent);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('h1').textContent).toBe('404 - Not Found');
});
