import { Pipe, PipeTransform } from '@angular/core';

// Register the truncate pipe for short text previews.
@Pipe({
  name: 'truncate',
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  // Keep short values intact and append the chosen suffix to shortened text.
  transform(value: string, limit: number = 100, trail: string = '...'): string {
    if (!value) return '';
    if (value.length <= limit) return value;
    return value.substring(0, limit) + trail;
  }
}
