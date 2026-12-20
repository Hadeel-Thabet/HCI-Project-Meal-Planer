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

// Register the shared recipe preview and its template dependencies.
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
  // The parent supplies a recipe and decides whether to show management options.
  @Input() recipe!: Recipe;
  @Input() showManage = false;
  // Notify the parent when bookmarks or displayed recipes need refreshing.
  @Output() savedChanged = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<string>();
  // Prevent overlapping requests on the same card.
  busy = signal(false);

  // Inject the session, recipe service and notification bar.
  constructor(
    public auth: AuthService,
    private recipes: RecipeService,
    private snack: MatSnackBar,
  ) {}
  // Check whether this user has liked the recipe.
  get liked() {
    return this.recipe.likes.includes(this.auth.currentUser!.uid);
  }
  // Look up this recipe in the user's saved IDs.
  get saved() {
    return this.auth.savedIds().includes(this.recipe.id);
  }

  // Ask for confirmation before deleting the recipe.
  async deleteRecipe() {
    if (this.busy() || !window.confirm(`Delete "${this.recipe.title}"? This cannot be undone.`)) {
      return;
    }
    this.busy.set(true);
    try {
      await this.recipes.deleteRecipe(this.recipe.id);
      this.snack.open('Recipe deleted.', 'Close', { duration: 2500 });
      // Tell the parent which card to remove after deletion succeeds.
      this.deleted.emit(this.recipe.id);
    } catch {
      this.snack.open('Could not delete this recipe. Please try again.', 'Close', {
        duration: 3000,
      });
    } finally {
      this.busy.set(false);
    }
  }

  // Handle likes and bookmarks with a shared busy flag.
  async toggle(action: 'like' | 'save') {
    if (this.busy()) return;
    this.busy.set(true);
    const uid = this.auth.currentUser!.uid;
    try {
      // Update the local like count after the service succeeds.
      if (action === 'like') {
        const liked = !this.liked;
        await this.recipes.setLiked(this.recipe.id, uid, liked);
        this.recipe.likes = liked
          ? [...this.recipe.likes, uid]
          : this.recipe.likes.filter((id) => id !== uid);
      } else {
        // Save the bookmark change and notify the parent.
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
