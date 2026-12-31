import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterTestingModule } from '@angular/router/testing';
import { DashboardActivityComponent } from './dashboard-activity.component';

describe('DashboardActivityComponent', () => {
  let component: DashboardActivityComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DashboardActivityComponent,
        CommonModule,
        MatCardModule,
        MatIconModule,
        MatListModule,
        RouterTestingModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard activity component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize recentActivities as empty array', () => {
    expect(component.recentActivities).toEqual([]);
  });
});
