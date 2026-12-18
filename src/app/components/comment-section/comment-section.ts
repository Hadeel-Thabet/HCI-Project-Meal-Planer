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
  @Input() recipe!: Recipe;
  text = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(2000)],
  });
  posting = signal(false);
  error = signal('');
  constructor(
    private auth: AuthService,
    private recipes: RecipeService,
  ) {}
  async post() {
    const user = this.auth.currentUser;
    if (!user || this.text.invalid || this.posting()) return;
    this.posting.set(true);
    this.error.set('');
    const comment = {
      id: crypto.randomUUID(),
      userId: user.uid,
      userName: user.displayName || 'Cook',
      text: this.text.value.trim(),
      createdAt: new Date(),
    };
    try {
      await this.recipes.addComment(this.recipe.id, comment);
      this.recipe.comments = [...this.recipe.comments, comment];
      this.text.reset();
    } catch {
      this.error.set('Could not post this comment. Please try again.');
    } finally {
      this.posting.set(false);
    }
  }
}
