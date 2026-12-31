import { Directive, ElementRef, EventEmitter, HostListener, Output, OnDestroy } from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Directive({
  selector: '[appClickOutside]',
  standalone: false
})
export class ClickOutsideDirective implements OnDestroy {
  @Output() appClickOutside = new EventEmitter<MouseEvent>();

  private subscription?: Subscription;

  constructor(private elementRef: ElementRef) {
    this.subscription = fromEvent<MouseEvent>(document, 'click').pipe(
      filter(event => this.isOutsideClick(event))
    ).subscribe(event => {
      this.appClickOutside.emit(event);
    });
  }

  private isOutsideClick(event: MouseEvent): boolean {
    return !this.elementRef.nativeElement.contains(event.target);
  }

  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.isOutsideClick(event)) {
      this.appClickOutside.emit(event);
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}