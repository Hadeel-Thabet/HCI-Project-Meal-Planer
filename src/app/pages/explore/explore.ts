import { Component, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';
import { RecipeSort } from '../../models/recipe-filter';

// Register the search page and recipe cards.
@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    RecipeCardComponent,
  ],
  templateUrl: './explore.html',
  styleUrl: './explore.scss',
})
export class ExploreComponent implements OnInit {
  // Keep the filters and sort order in a reactive form.
  filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    cuisine: new FormControl('All', { nonNullable: true }),
    time: new FormControl('All', { nonNullable: true }),
    sort: new FormControl<RecipeSort>('newest', { nonNullable: true }),
  });
  // Supply labels and choices for each filter.
  cuisines = ['All', 'Italian', 'Mexican', 'Asian', 'Indian', 'American', 'Mediterranean', 'Other'];
  cookingTimes = ['All', 'Under 30min', '30-60min', 'Over 60min'];
  sortOptions: { value: RecipeSort; label: string }[] = [
    { value: 'newest', label: 'Newest' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'popular', label: 'Most Popular' },
  ];
  // Track the feed, progress and errors with signals.
  all = signal<Recipe[]>([]);
  loading = signal(true);
  error = signal('');
  constructor(private service: RecipeService) {}
  // Load the feed once for local filtering.
  async ngOnInit() {
    try {
      this.all.set(await this.service.getRecipes());
    } catch {
      this.error.set('Could not load recipes. Refresh to try again.');
    } finally {
      this.loading.set(false);
    }
  }
  // Detect changes from the initial filter settings.
  get hasActiveFilters() {
    const { search, cuisine, time, sort } = this.filterForm.getRawValue();
    return !!(search.trim() || cuisine !== 'All' || time !== 'All' || sort !== 'newest');
  }
  // Restore all four defaults.
  resetFilters() {
    this.filterForm.reset({
      search: '',
      cuisine: 'All',
      time: 'All',
      sort: 'newest',
    });
  }
  // Filter the feed using the current form values.
  get recipes() {
    const { search, cuisine, time, sort } = this.filterForm.getRawValue();
    return this.service.filterRecipes(this.all(), search, cuisine, time, sort);
  }
}
