import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AuthService } from '../../services/auth.service';
import { MealPlanService } from '../../services/meal-plan.service';
import { ShoppingListService } from '../../services/shopping-list.service';
import { ShoppingItem } from '../../models/recipe.model';
import { countPlannedRecipes } from '../../models/shopping-list';

interface CategoryGroup {
  category: string;
  items: ShoppingItem[];
}

@Component({
  selector: 'app-shopping-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  templateUrl: './shopping-list.html',
  styleUrl: './shopping-list.scss',
})
export class ShoppingListComponent implements OnInit {
  loading = true;
  hasNoMealPlan = false;
  error = '';
  categoryGroups: CategoryGroup[] = [];
  weekStart: Date = new Date();
  weekLabel = '';
  currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private mealPlanService: MealPlanService,
    private shopping: ShoppingListService,
    private changes: ChangeDetectorRef,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.route.queryParams.subscribe((params) => {
      if (params['week']) {
        const raw = params['week'];
        const date = new Date(raw.length === 10 ? raw + 'T00:00:00' : raw);
        this.weekStart = this.getMonday(Number.isNaN(date.getTime()) ? new Date() : date);
      } else {
        this.weekStart = this.getMonday(new Date());
      }
      this.updateWeekLabel();
      this.loadShoppingList();
    });
  }

  getMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  updateWeekLabel() {
    const start = this.weekStart;
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    this.weekLabel = `${start.toLocaleDateString('en-US', opts)} - ${end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`;
  }

  changeWeek(offset: number) {
    const next = new Date(this.weekStart);
    next.setDate(next.getDate() + offset);
    this.router.navigate(['/shopping-list'], {
      queryParams: { week: next.toISOString() },
    });
  }

  async loadShoppingList() {
    if (!this.currentUser) return;
    this.loading = true;
    this.hasNoMealPlan = false;
    this.error = '';
    this.categoryGroups = [];
    try {
      const mealPlan = await this.mealPlanService.getMealPlan(this.currentUser.uid, this.weekStart);
      if (!mealPlan || countPlannedRecipes(mealPlan.meals).size === 0) {
        this.hasNoMealPlan = true;
        return;
      }
      const items = await this.shopping.generate(mealPlan);
      if (items.length === 0) {
        this.hasNoMealPlan = true;
        return;
      }
      this.groupByCategory(items);
    } catch (err) {
      this.error = 'Could not load your shopping list. Please refresh.';
    } finally {
      this.loading = false;
      this.changes.markForCheck();
    }
  }

  groupByCategory(items: ShoppingItem[]) {
    const map = new Map<string, ShoppingItem[]>();
    for (const item of items) {
      const cat = item.category || 'Other';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(item);
    }
    this.categoryGroups = Array.from(map.entries())
      .map(([category, items]) => ({ category, items }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }

  toggleItem(item: ShoppingItem) {
    item.checked = !item.checked;
  }

  clearChecked() {
    for (const group of this.categoryGroups) {
      group.items = group.items.filter((item) => !item.checked);
    }
    this.categoryGroups = this.categoryGroups.filter((g) => g.items.length > 0);
    this.snackBar.open('Checked items removed', 'Close', { duration: 2000 });
  }

  get checkedCount(): number {
    return this.categoryGroups.reduce((sum, g) => sum + g.items.filter((i) => i.checked).length, 0);
  }

  get totalItems(): number {
    return this.categoryGroups.reduce((sum, g) => sum + g.items.length, 0);
  }

  printList() {
    window.print();
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      Produce: 'eco',
      Dairy: 'egg',
      Meat: 'set_meal',
      Pantry: 'inventory_2',
      Spices: 'spa',
      Seafood: 'water',
      Bakery: 'bakery_dining',
      Beverages: 'local_cafe',
      Frozen: 'ac_unit',
      Other: 'category',
    };
    return icons[category] || 'category';
  }
}
