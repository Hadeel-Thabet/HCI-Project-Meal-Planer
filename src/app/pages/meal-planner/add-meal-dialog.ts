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
  searchControl = new FormControl('', { nonNullable: true });
  recipes = signal<Recipe[]>([]);
  searching = signal(true);
  error = signal('');
  constructor(
    private dialog: MatDialogRef<AddMealDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { day: string; mealType: string },
    private service: RecipeService,
  ) {}
  async ngOnInit() {
    try {
      this.recipes.set(await this.service.getRecipes());
    } catch {
      this.error.set('Could not load recipes. Close the dialog and try again.');
    } finally {
      this.searching.set(false);
    }
  }
  get searchResults() {
    return this.service.filterRecipes(this.recipes(), this.searchControl.value);
  }
  selectRecipe(recipe: Recipe) {
    this.dialog.close({ recipeId: recipe.id, recipeTitle: recipe.title });
  }
  cancel() {
    this.dialog.close();
  }
}
