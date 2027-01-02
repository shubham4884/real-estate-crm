import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  let component: PageHeaderComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatIconModule,
        MatButtonModule,
        MatToolbarModule,
        RouterTestingModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PageHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the page header component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.title).toBe('');
    expect(component.subtitle).toBe('');
    expect(component.showBreadcrumb).toBeTrue();
    expect(component.actions).toEqual([]);
  });

  it('should accept custom input values', () => {
    component.title = 'Dashboard';
    component.subtitle = 'Overview';
    component.showBreadcrumb = false;
    component.actions = [{ label: 'Add', icon: 'add', routerLink: '/add' }];
    expect(component.title).toBe('Dashboard');
    expect(component.subtitle).toBe('Overview');
    expect(component.showBreadcrumb).toBeFalse();
    expect(component.actions.length).toBe(1);
  });
});
