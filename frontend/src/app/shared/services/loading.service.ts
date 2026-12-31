import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private loadingMessageSubject = new BehaviorSubject<string>('');
  public loadingMessage$ = this.loadingMessageSubject.asObservable();

  show(message: string = ''): void {
    this.loadingSubject.next(true);
    this.loadingMessageSubject.next(message);
  }

  hide(): void {
    this.loadingSubject.next(false);
    this.loadingMessageSubject.next('');
  }

  setMessage(message: string): void {
    this.loadingMessageSubject.next(message);
  }
}