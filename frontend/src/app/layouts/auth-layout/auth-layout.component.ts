import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-auth-layout',
  standalone: false,
templateUrl: './auth-layout.component.html',
styleUrls: ['./auth-layout.component.scss'],})
export class AuthLayoutComponent {
  currentYear = new Date().getFullYear();
}