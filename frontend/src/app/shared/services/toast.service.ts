import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private defaultConfig: MatSnackBarConfig = {
    duration: 5000,
    horizontalPosition: 'right',
    verticalPosition: 'top',
    panelClass: []
  };

  constructor(private snackBar: MatSnackBar) {}

  show(message: string, type: ToastType = 'info', config?: Partial<MatSnackBarConfig>): void {
    const panelClass = [`toast-${type}`];
    const finalConfig = { ...this.defaultConfig, ...config, panelClass };
    this.snackBar.open(message, 'Close', finalConfig);
  }

  success(message: string, config?: Partial<MatSnackBarConfig>): void {
    this.show(message, 'success', config);
  }

  error(message: string, config?: Partial<MatSnackBarConfig>): void {
    this.show(message, 'error', { ...config, duration: 8000 });
  }

  warning(message: string, config?: Partial<MatSnackBarConfig>): void {
    this.show(message, 'warning', config);
  }

  info(message: string, config?: Partial<MatSnackBarConfig>): void {
    this.show(message, 'info', config);
  }
}