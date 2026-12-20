import { Directive, ElementRef, HostListener, Input } from '@angular/core';

// Apply this directive to elements with the appHighlight attribute.
@Directive({
  selector: '[appHighlight]',
  standalone: true
})
export class HighlightDirective {
  @Input() appHighlight: string = '#e8f5e9'; // Light green default

  private originalBackground: string = '';

  // Inject a reference to the element carrying the directive.
  constructor(private el: ElementRef) {}

  // Remember the original color before applying the hover highlight.
  @HostListener('mouseenter') onMouseEnter() {
    this.originalBackground = this.el.nativeElement.style.backgroundColor;
    this.el.nativeElement.style.backgroundColor = this.appHighlight;
    this.el.nativeElement.style.transition = 'background-color 0.3s ease';
  }

  // Restore the previous background when the pointer leaves.
  @HostListener('mouseleave') onMouseLeave() {
    this.el.nativeElement.style.backgroundColor = this.originalBackground;
  }
}
