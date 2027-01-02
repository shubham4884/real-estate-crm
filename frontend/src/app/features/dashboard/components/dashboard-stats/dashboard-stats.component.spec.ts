import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from '../../../../shared/shared.module';
import { DashboardStatsComponent } from './dashboard-stats.component';

describe('DashboardStatsComponent', () => {
  let component: DashboardStatsComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DashboardStatsComponent,
        CommonModule,
        MatCardModule,
        MatIconModule,
        RouterTestingModule,
        NoopAnimationsModule,
        SharedModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard stats component', () => {
    expect(component).toBeTruthy();
  });

  it('should default stats input to null', () => {
    expect(component.stats).toBeNull();
  });

  it('should accept stats input', () => {
    const stats = {
      totalLeads: 10,
      totalRevenue: 50000,
      conversionRate: 25,
      availableUnits: 5
    };
    component.stats = stats;
    expect(component.stats).toEqual(stats);
  });
});
