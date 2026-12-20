// Import Angular forms, routing and Material controls for the recipe editor.
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';

// Use shared services for recipe data and the signed-in author.
import { RecipeService } from '../../services/recipe.service';
import { AuthService } from '../../services/auth.service';
import { Recipe } from '../../models/recipe.model';

// Connect this standalone component to its template, styles and UI dependencies.
@Component({
  selector: 'app-create-recipe',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatDividerModule,
  ],
  templateUrl: './create-recipe.html',
  styleUrl: './create-recipe.scss',
})
export class CreateRecipeComponent implements OnInit {
  // A missing ID means the user is creating a new recipe.
  editId: string | null = null;
  loading = false;
  photoError = '';
  // Supply the choices for the three dropdown lists.
  cuisineOptions = ['Italian', 'Mexican', 'Asian', 'Indian', 'American', 'Mediterranean', 'Other'];
  unitOptions = ['cups', 'tbsp', 'tsp', 'oz', 'lb', 'g', 'kg', 'ml', 'L', 'pieces'];
  categoryOptions = ['Produce', 'Dairy', 'Meat', 'Pantry', 'Spices', 'Frozen', 'Other'];

  // Define the reactive form and validate each field before saving.
  recipeForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.minLength(3), Validators.pattern(/\S/)]),
    description: new FormControl('', [Validators.required, Validators.minLength(10), Validators.pattern(/\S/)]),
    imageUrl: new FormControl(''),
    cookingTime: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    servings: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    cuisine: new FormControl('', [Validators.required]),
    // Use dynamic rows because each recipe can have different ingredients and steps.
    ingredients: new FormArray<FormGroup>([]),
    steps: new FormArray<FormGroup>([]),
    // Nutrition fields are optional, but entered values must be nonnegative.
    calories: new FormControl<number | null>(null, Validators.min(0)),
    protein: new FormControl<number | null>(null, Validators.min(0)),
    carbs: new FormControl<number | null>(null, Validators.min(0)),
    fat: new FormControl<number | null>(null, Validators.min(0)),
  });

  // Block duplicate submissions while a save is in progress.
  submitting = false;

  // Angular injects the services used to load, save and navigate.
  constructor(
    private route: ActivatedRoute,
    private changes: ChangeDetectorRef,
    private recipeService: RecipeService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {
    // Start with one ingredient and one step
    this.addIngredient();
    this.addStep();
  }

  // Read the route ID once and load an existing recipe in edit mode.
  async ngOnInit() {
    this.editId = this.route.snapshot.paramMap.get('id');
    if (!this.editId) return;
    this.loading = true;
    try {
      const recipe = await this.recipeService.getRecipeById(this.editId);
      // Return home if the recipe is missing or belongs to another user.
      if (!recipe || recipe.authorId !== this.authService.currentUser?.uid) {
        await this.router.navigate(['/home']);
        return;
      }
      // Separate the nested data and clear the starter rows before rebuilding them.
      const { ingredients, steps, nutritionalFacts, ...fields } = recipe;
      this.ingredients.clear();
      this.steps.clear();
      // Create a form group for each ingredient before filling its controls.
      for (const ingredient of ingredients) {
        this.addIngredient();
        this.ingredients.at(-1).patchValue(ingredient);
      }
      // Wrap each saved step string in the text field used by the editor.
      for (const step of steps) {
        this.addStep();
        this.steps.at(-1).patchValue({ text: step });
      }
      // Fill matching form controls, including the individual nutrition fields.
      this.recipeForm.patchValue({ ...fields, ...nutritionalFacts });
    } catch {
      this.snackBar.open('Could not open this recipe for editing.', 'Close', { duration: 3000 });
      await this.router.navigate(['/home']);
    } finally {
      // Refresh the loading state after the asynchronous request finishes.
      this.loading = false;
      this.changes.markForCheck();
    }
  }

  // A data URL identifies a local photo read by FileReader.
  get isUploadedPhoto(): boolean {
    return (this.recipeForm.controls.imageUrl.value || '').startsWith('data:');
  }

  // Clear the preview and reset the file picker so the same file can be selected again.
  removePhoto(fileInput?: HTMLInputElement) {
    this.recipeForm.controls.imageUrl.setValue('');
    this.photoError = '';
    if (fileInput) {
      fileInput.value = '';
    }
  }

  // Read the first file selected in the browser.
  selectPhoto(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.photoError = '';
    if (!file) return;
    // Reject unsupported image types and files over 300 KB.
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 300 * 1024) {
      this.photoError = 'Choose a JPG, PNG or WebP photo under 300 KB.';
      input.value = '';
      return;
    }
    // Convert the image to a data URL for preview and saving.
    const reader = new FileReader();
    this.loading = true;
    reader.onload = () => this.recipeForm.controls.imageUrl.setValue(String(reader.result));
    reader.onerror = () => (this.photoError = 'Could not read that photo.');
    reader.onloadend = () => {
      this.loading = false;
      this.changes.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  // Expose the ingredient FormArray to the template and row methods.
  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  // Add a row with a required name, positive quantity and unit.
  addIngredient() {
    const group = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
      quantity: new FormControl<number | null>(null, [Validators.required, Validators.min(0.001)]),
      unit: new FormControl('', [Validators.required]),
      category: new FormControl('Other'),
    });
    this.ingredients.push(group);
  }

  // Remove the ingredient at the selected row index.
  removeIngredient(index: number) {
    this.ingredients.removeAt(index);
  }

  // Expose the ordered step controls to the template.
  get steps(): FormArray {
    return this.recipeForm.get('steps') as FormArray;
  }

  // Add a step that requires at least one non-space character.
  addStep() {
    const group = new FormGroup({
      text: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    });
    this.steps.push(group);
  }

  // Remove the selected cooking step.
  removeStep(index: number) {
    this.steps.removeAt(index);
  }

  // Move the same control up one position unless it is already first.
  moveStepUp(index: number) {
    if (index <= 0) return;
    const current = this.steps.at(index);
    this.steps.removeAt(index);
    this.steps.insert(index - 1, current);
  }

  // Move the same control down one position unless it is already last.
  moveStepDown(index: number) {
    if (index >= this.steps.length - 1) return;
    const current = this.steps.at(index);
    this.steps.removeAt(index);
    this.steps.insert(index + 1, current);
  }

  // Skip invalid or repeated submissions and wait for loading to finish.
  async onSubmit() {
    if (this.recipeForm.invalid || this.submitting || this.loading) return;

    this.submitting = true;
    const form = this.recipeForm.value;

    // Trim text and map form values to the editable fields of a Recipe.
    const recipe: Partial<Recipe> = {
      title: (form.title || '').trim(),
      description: (form.description || '').trim(),
      imageUrl: (form.imageUrl || '').trim(),
      cookingTime: form.cookingTime || 0,
      servings: form.servings || 1,
      cuisine: form.cuisine || '',
      ingredients: (form.ingredients || []).map((ing: any) => ({
        name: (ing.name || '').trim(),
        quantity: ing.quantity || 0,
        unit: ing.unit || '',
        category: ing.category || 'Other',
      })),
      // Save steps as strings in their displayed order.
      steps: (form.steps || []).map((s: any) => (s.text || '').trim()),
      // Group nutrition values together and default empty fields to zero.
      nutritionalFacts: {
        calories: form.calories || 0,
        protein: form.protein || 0,
        carbs: form.carbs || 0,
        fat: form.fat || 0,
      },
    };

    try {
      // Update the existing ID or create a recipe with the current author.
      let id = this.editId;
      if (id) {
        await this.recipeService.updateRecipe(id, recipe);
      } else {
        const user = this.authService.currentUser!;
        id = await this.recipeService.createRecipe({
          ...recipe,
          authorId: user.uid,
          authorName: user.displayName || 'Cook',
        });
      }
      // Open the saved recipe using its ID.
      this.snackBar.open('Recipe saved.', 'Close', { duration: 2000 });
      await this.router.navigate(['/recipe', id]);
    } catch (error) {
      console.error('Error creating recipe:', error);
      this.snackBar.open('Error creating recipe. Please try again.', 'Close', { duration: 3000 });
    }
    this.submitting = false;
    this.changes.markForCheck();
  }
}
