// Import reactive controls, signals, profile links and shared recipe services.
import { Component, Input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Recipe } from '../../models/recipe.model';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { AuthService } from '../../services/auth.service';
import { RecipeService } from '../../services/recipe.service';

// Connect the standalone comment section to its template and date pipe.
@Component({
  selector: 'app-comment-section',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    TimeAgoPipe,
  ],
  templateUrl: './comment-section.html',
  styleUrl: './comment-section.scss',
})
export class CommentSectionComponent {
  // Receive the current recipe from the detail page.
  @Input() recipe!: Recipe;
  // Reject empty, whitespace-only or overly long comments.
  text = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(2000)],
  });
  // Signals let the template react to posting progress and failures.
  posting = signal(false);
  error = signal('');
  // Inject the current user's details and the service that saves comments.
  constructor(
    private auth: AuthService,
    private recipes: RecipeService,
  ) {}
  // Check the user and comment before starting a single submission.
  async post() {
    const user = this.auth.currentUser;
    if (!user || this.text.invalid || this.posting()) return;
    // Disable repeat submissions and clear any previous error.
    this.posting.set(true);
    this.error.set('');
    // Give the trimmed comment a unique ID, author and posting date.
    const comment = {
      id: crypto.randomUUID(),
      userId: user.uid,
      userName: user.displayName || 'Cook',
      text: this.text.value.trim(),
      createdAt: new Date(),
    };
    try {
      // Save first, then update the displayed list and clear the input.
      await this.recipes.addComment(this.recipe.id, comment);
      this.recipe.comments = [...this.recipe.comments, comment];
      this.text.reset();
    } catch {
      // Keep the draft available if posting fails.
      this.error.set('Could not post this comment. Please try again.');
    } finally {
      // Allow another submission after either outcome.
      this.posting.set(false);
    }
  }
}
