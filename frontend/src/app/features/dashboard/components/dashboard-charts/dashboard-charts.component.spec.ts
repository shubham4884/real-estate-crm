import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from '../../../../shared/shared.module';
import { DashboardChartsComponent } from './dashboard-charts.component';

describe('DashboardChartsComponent', () => {
  let component: DashboardChartsComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DashboardChartsComponent,
        CommonModule,
        MatCardModule,
        MatIconModule,
        RouterTestingModule,
        NoopAnimationsModule,
        SharedModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardChartsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard charts component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize leadSources as empty array', () => {
    expect(component.leadSources).toEqual([]);
  });

  it('should initialize inventory as empty array', () => {
    expect(component.inventory).toEqual([]);
  });
});
