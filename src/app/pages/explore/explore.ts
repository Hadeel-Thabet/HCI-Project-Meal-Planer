import { Component, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    RecipeCardComponent,
  ],
  templateUrl: './explore.html',
  styleUrl: './explore.scss',
})
export class ExploreComponent implements OnInit {
  searchControl = new FormControl('', { nonNullable: true });
  selectedCuisine = 'All';
  selectedTime = 'All';
  cuisines = ['All', 'Italian', 'Mexican', 'Asian', 'Indian', 'American', 'Mediterranean', 'Other'];
  cookingTimes = ['All', 'Under 30min', '30-60min', 'Over 60min'];
  all = signal<Recipe[]>([]);
  loading = signal(true);
  error = signal('');
  constructor(private service: RecipeService) {}
  async ngOnInit() {
    try {
      this.all.set(await this.service.getRecipes());
    } catch {
      this.error.set('Could not load recipes. Refresh to try again.');
    } finally {
      this.loading.set(false);
    }
  }
  get recipes() {
    return this.service.filterRecipes(
      this.all(),
      this.searchControl.value,
      this.selectedCuisine,
      this.selectedTime,
    );
  }
}
