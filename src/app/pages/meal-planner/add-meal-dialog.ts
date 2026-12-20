import { Component, Inject, OnInit, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';
// Register the recipe picker dialog.
@Component({
  selector: 'app-add-meal-dialog',
  standalone: true,
  imports: [
    TitleCasePipe,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './add-meal-dialog.html',
  styleUrl: './add-meal-dialog.scss',
})
export class AddMealDialogComponent implements OnInit {
  // Track search text, recipes and request status.
  searchControl = new FormControl('', { nonNullable: true });
  recipes = signal<Recipe[]>([]);
  searching = signal(true);
  error = signal('');
  // Receive the day and meal type from the planner.
  constructor(
    private dialog: MatDialogRef<AddMealDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { day: string; mealType: string },
    private service: RecipeService,
  ) {}
  // Load recipes when the dialog opens.
  async ngOnInit() {
    try {
      this.recipes.set(await this.service.getRecipes());
    } catch {
      this.error.set('Could not load recipes. Close the dialog and try again.');
    } finally {
      this.searching.set(false);
    }
  }
  // Filter the list using the search field.
  get searchResults() {
    return this.service.filterRecipes(this.recipes(), this.searchControl.value);
  }
  // Return the selected recipe ID and title.
  selectRecipe(recipe: Recipe) {
    this.dialog.close({ recipeId: recipe.id, recipeTitle: recipe.title });
  }
  // Close without selecting a recipe.
  cancel() {
    this.dialog.close();
  }
}
