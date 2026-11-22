import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Recipe } from '../../models/recipe.model';
import { TruncatePipe } from '../../pipes/truncate.pipe';
import { AuthService } from '../../services/auth.service';
import { RecipeService } from '../../services/recipe.service';
import { HighlightDirective } from '../../directives/highlight.directive';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    TruncatePipe,
    HighlightDirective,
  ],
  templateUrl: './recipe-card.html',
  styleUrl: './recipe-card.scss',
})
export class RecipeCardComponent {
  @Input() recipe!: Recipe;
  @Output() savedChanged = new EventEmitter<void>();
  busy = signal(false);

  constructor(
    public auth: AuthService,
    private recipes: RecipeService,
    private snack: MatSnackBar,
  ) {}
  get liked() {
    return this.recipe.likes.includes(this.auth.currentUser!.uid);
  }
  get saved() {
    return this.auth.savedIds().includes(this.recipe.id);
  }

  async toggle(action: 'like' | 'save') {
    if (this.busy()) return;
    this.busy.set(true);
    const uid = this.auth.currentUser!.uid;
    try {
      if (action === 'like') {
        const liked = !this.liked;
        await this.recipes.setLiked(this.recipe.id, uid, liked);
        this.recipe.likes = liked
          ? [...this.recipe.likes, uid]
          : this.recipe.likes.filter((id) => id !== uid);
      } else {
        await this.recipes.setSaved(this.recipe.id, uid, !this.saved);
        this.savedChanged.emit();
      }
    } catch {
      this.snack.open('Could not update this recipe. Please try again.', 'Close', {
        duration: 3000,
      });
    } finally {
      this.busy.set(false);
    }
  }
}
