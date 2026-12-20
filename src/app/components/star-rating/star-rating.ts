// Use Angular inputs and events to communicate with the parent.
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

// Register a reusable star display using Material icons.
@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './star-rating.html',
  styleUrl: './star-rating.scss'
})
export class StarRatingComponent {
  // The parent supplies the score and decides whether users can change it.
  @Input() rating: number = 0;
  @Input() readonly: boolean = true;
  // Send the selected number back to the parent.
  @Output() ratingChange = new EventEmitter<number>();

  // Render one position for each possible score.
  stars = [1, 2, 3, 4, 5];

  // Compare each position with the score to choose a full, half or empty star.
  getStarIcon(star: number): string {
    if (this.rating >= star) {
      return 'star';
    } else if (this.rating >= star - 0.5) {
      return 'star_half';
    }
    return 'star_border';
  }

  // Only interactive stars update the selection and emit a change.
  rate(star: number) {
    if (!this.readonly) {
      this.rating = star;
      this.ratingChange.emit(star);
    }
  }
}
