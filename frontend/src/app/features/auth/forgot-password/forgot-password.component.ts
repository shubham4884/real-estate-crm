import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: false,
templateUrl: './forgot-password.component.html',
styleUrls: ['./forgot-password.component.scss'],})
export class ForgotPasswordComponent {
  forgotForm!: FormGroup;
  isLoading = false;
  emailSent = false;
  submittedEmail = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.submittedEmail = this.forgotForm.value.email;

    this.authService.forgotPassword(this.submittedEmail).subscribe({
      next: () => {
        this.isLoading = false;
        this.emailSent = true;
        this.toastService.success('If an account exists, a reset link has been sent.');
      },
      error: (error) => {
        this.isLoading = false;
        // Don't reveal if email exists or not for security
        this.emailSent = true;
        this.toastService.success('If an account exists, a reset link has been sent.');
      }
    });
  }
}