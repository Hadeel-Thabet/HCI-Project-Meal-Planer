import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';
import { AuthService } from '../../services/auth.service';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';

// Register the feed and recipe cards.
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatProgressSpinnerModule, RecipeCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  // Track the feed and loading state.
  recipes = signal<Recipe[]>([]);
  loading = signal(true);
  error = signal('');
  followingOnly = false;
  // Inject the recipe source and account information.
  constructor(
    private service: RecipeService,
    public auth: AuthService,
  ) {}
  // Limit results to followed authors when Following is selected.
  get visibleRecipes() {
    return this.followingOnly
      ? this.recipes().filter((r) => this.auth.followingIds().includes(r.authorId))
      : this.recipes();
  }
  // Load recipes and stop the spinner even if the request fails.
  async ngOnInit() {
    try {
      this.recipes.set(await this.service.getRecipes());
    } catch {
      this.error.set('Could not load recipes. Check your Firebase connection and refresh.');
    } finally {
      this.loading.set(false);
    }
  }
}
