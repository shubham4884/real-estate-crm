import { Directive, ElementRef, AfterViewInit, Input, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appFocus]',
  standalone: false
})
export class FocusDirective implements AfterViewInit, OnChanges {
  @Input('appFocus') appFocus: boolean | string = true;
  @Input() focusDelay = 0;

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    this.setFocus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appFocus'] && !changes['appFocus'].firstChange) {
      this.setFocus();
    }
  }

  private setFocus(): void {
    const shouldFocus = this.appFocus === true || this.appFocus === 'true';
    if (shouldFocus) {
      setTimeout(() => {
        this.el.nativeElement.focus();
      }, this.focusDelay);
    }
  }
}