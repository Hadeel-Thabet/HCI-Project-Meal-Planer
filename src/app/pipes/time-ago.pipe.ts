// Support both stored timestamps and standard JavaScript date values.
import { Timestamp } from 'firebase/firestore';
import { Pipe, PipeTransform } from '@angular/core';

// Register timeAgo for use in templates such as {{ recipe.createdAt | timeAgo }}.
@Pipe({
  name: 'timeAgo',
  standalone: true,
})
export class TimeAgoPipe implements PipeTransform {
  // Return a relative time label or an empty string for a missing value.
  transform(value: Date | string | number | Timestamp): string {
    if (!value) return '';

    // Convert the input to a Date and calculate elapsed whole seconds.
    const date = value instanceof Timestamp ? value.toDate() : new Date(value);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // Group times under one minute as just now.
    if (seconds < 60) {
      return 'just now';
    }

    // Show whole minutes with the correct singular or plural label.
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
    }

    // Switch to whole hours until a full day has passed.
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }

    // Show days for dates less than 30 days ago.
    const days = Math.floor(hours / 24);
    if (days < 30) {
      return days === 1 ? '1 day ago' : `${days} days ago`;
    }

    // Approximate each month as 30 days.
    const months = Math.floor(days / 30);
    if (months < 12) {
      return months === 1 ? '1 month ago' : `${months} months ago`;
    }

    // Convert groups of 12 approximate months into years.
    const years = Math.floor(months / 12);
    return years === 1 ? '1 year ago' : `${years} years ago`;
  }
}
