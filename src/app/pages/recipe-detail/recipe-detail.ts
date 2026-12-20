// Import routing, both forms modules and the Material UI controls.
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Bring in the shared components, data types, services and date pipe.
import { CommentSectionComponent } from '../../components/comment-section/comment-section';
import { Recipe, Rating } from '../../models/recipe.model';
import { RecipeService } from '../../services/recipe.service';
import { AuthService } from '../../services/auth.service';
import { StarRatingComponent } from '../../components/star-rating/star-rating';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';

// Register the dependencies used by the standalone detail template.
@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCheckboxModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    StarRatingComponent,
    CommentSectionComponent,
    TimeAgoPipe,
  ],
  templateUrl: './recipe-detail.html',
  styleUrl: './recipe-detail.scss',
})
export class RecipeDetailComponent implements OnInit {
  // Track the current recipe, loading errors and like button state.
  recipe: Recipe | null = null;
  loading = true;
  isLiked = false;
  liking = false;
  loadError = '';
  // Check whether this recipe appears in the user's saved IDs.
  get isSaved() {
    return this.authService.savedIds().includes(this.recipe?.id || '');
  }
  // Track pending actions and the local ingredient checklist.
  deleting = false;
  submittingRating = false;
  checkedIngredients: boolean[] = [];

  // Require a score from 1 to 5 and allow an optional review up to 2,000 characters.
  ratingForm = new FormGroup({
    score: new FormControl<number>(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(5)],
    }),
    review: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(2000)],
    }),
  });

  // Angular injects the services for navigation, data access and feedback.
  constructor(
    private changes: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
  ) {}

  // Listen for route ID changes so the same page can display another recipe.
  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadRecipe(id);
      }
    });
  }

  // Fetch the selected recipe and prepare its interactive controls.
  async loadRecipe(id: string) {
    this.loading = true;
    try {
      this.recipe = await this.recipeService.getRecipeById(id);
      if (this.recipe) {
        // Start every ingredient unchecked when a recipe loads.
        this.checkedIngredients = new Array(this.recipe.ingredients.length).fill(false);
        const userId = this.authService.currentUser?.uid;
        // Use the current user's ID to check their like and rating.
        if (userId) {
          this.isLiked = this.recipe.likes?.includes(userId) || false;
          // Restore a previous review or reset the form for a new rating.
          const existing = this.recipe.ratings?.find((r) => r.userId === userId);
          if (existing) {
            this.ratingForm.patchValue({ score: existing.score, review: existing.review });
          } else {
            this.ratingForm.reset({ score: 0, review: '' });
          }
        }
      }
    } catch (error) {
      this.loadError = 'Could not load this recipe. Check your connection and refresh.';
    }
    // Hide the spinner and request a view update after loading.
    this.loading = false;
    this.changes.markForCheck();
  }

  // Use an empty ID when there is no signed-in user.
  get currentUserId(): string {
    return this.authService.currentUser?.uid || '';
  }

  // Provide a fallback name for reviews when the display name is missing.
  get currentUserName(): string {
    return this.authService.currentUser?.displayName || 'Anonymous';
  }

  // Ignore repeated clicks while the like change is being saved.
  async toggleLike() {
    if (!this.recipe || !this.currentUserId || this.liking) return;
    this.liking = true;
    try {
      const liked = !this.isLiked;
      await this.recipeService.setLiked(this.recipe.id, this.currentUserId, liked);
      this.isLiked = liked;
      this.changes.markForCheck();
      // Update the local list of likes after the service succeeds.
      if (this.isLiked) {
        this.recipe.likes = [...(this.recipe.likes || []), this.currentUserId];
      } else {
        this.recipe.likes = (this.recipe.likes || []).filter((id) => id !== this.currentUserId);
      }
    } catch (error) {
      this.changes.markForCheck();
      this.snackBar.open('Error liking recipe', 'Close', { duration: 3000 });
    } finally {
      this.liking = false;
      this.changes.markForCheck();
    }
  }

  // Reverse the saved state and confirm the result with a snack bar.
  async toggleSave() {
    if (!this.recipe || !this.currentUserId) return;
    try {
      const saved = !this.isSaved;
      await this.recipeService.setSaved(this.recipe.id, this.currentUserId, saved);
      this.changes.markForCheck();
      this.snackBar.open(saved ? 'Recipe saved!' : 'Recipe unsaved', 'Close', { duration: 2000 });
    } catch (error) {
      this.changes.markForCheck();
      this.snackBar.open('Error saving recipe', 'Close', { duration: 3000 });
    }
  }

  // Copy the current URL or explain how to copy it manually.
  async shareRecipe() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      this.snackBar.open('Link copied to clipboard!', 'Close', { duration: 2000 });
    } catch {
      this.snackBar.open('Copy the link from the address bar.', 'Close', { duration: 3000 });
    }
  }

  // Transfer the star component's event value into the reactive form.
  onRatingChange(score: number) {
    this.ratingForm.controls.score.setValue(score);
    this.ratingForm.controls.score.markAsTouched();
  }

  // Require the author to confirm deletion and prevent repeated requests.
  async deleteRecipe() {
    if (
      !this.recipe ||
      this.currentUserId !== this.recipe.authorId ||
      this.deleting ||
      !window.confirm(`Delete "${this.recipe.title}"? This cannot be undone.`)
    ) {
      return;
    }
    this.deleting = true;
    try {
      // Delete the recipe and return to the author's profile.
      await this.recipeService.deleteRecipe(this.recipe.id);
      this.snackBar.open('Recipe deleted.', 'Close', { duration: 2500 });
      await this.router.navigate(['/profile', this.currentUserId]);
    } catch {
      this.deleting = false;
      this.changes.markForCheck();
      this.snackBar.open('Could not delete this recipe.', 'Close', { duration: 3000 });
    }
  }

  // Only submit a valid rating once for a signed-in user.
  async submitRating() {
    if (this.ratingForm.invalid || !this.recipe || !this.currentUserId || this.submittingRating) {
      return;
    }
    this.submittingRating = true;
    const { score, review } = this.ratingForm.getRawValue();

    // Combine the validated score and trimmed review with the author's details.
    const rating: Rating = {
      userId: this.currentUserId,
      userName: this.currentUserName,
      score: score as 1 | 2 | 3 | 4 | 5,
      review: review.trim(),
      createdAt: new Date(),
    };

    try {
      await this.recipeService.addRating(this.recipe.id, rating);
      // Replace this user's previous rating or append their first one.
      const existingIdx = (this.recipe.ratings || []).findIndex(
        (r) => r.userId === this.currentUserId,
      );
      if (existingIdx >= 0) {
        this.recipe.ratings[existingIdx] = rating;
      } else {
        this.recipe.ratings = [...(this.recipe.ratings || []), rating];
      }
      // Average all scores and round to one decimal place for display.
      const total = this.recipe.ratings.reduce((sum, r) => sum + r.score, 0);
      this.recipe.averageRating = Math.round((total / this.recipe.ratings.length) * 10) / 10;
      this.changes.markForCheck();
      this.snackBar.open('Rating submitted!', 'Close', { duration: 2000 });
    } catch (error) {
      this.changes.markForCheck();
      this.snackBar.open('Error submitting rating', 'Close', { duration: 3000 });
    } finally {
      this.submittingRating = false;
      this.changes.markForCheck();
    }
  }
}
