import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { MealPlanService } from '../../services/meal-plan.service';
import { DayMeals, MealPlan, MealSlot } from '../../models/recipe.model';
import { AddMealDialogComponent } from './add-meal-dialog';

@Component({
  selector: 'app-meal-planner',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  templateUrl: './meal-planner.html',
  styleUrl: './meal-planner.scss',
})
export class MealPlannerComponent implements OnInit {
  currentWeekStart = new Date();
  mealPlan: MealPlan | null = null;
  loading = true;
  error = '';
  days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  mealTypes: (keyof DayMeals)[] = ['breakfast', 'lunch', 'dinner', 'snack'];
  constructor(
    private auth: AuthService,
    private plans: MealPlanService,
    private dialog: MatDialog,
    private router: Router,
    private snack: MatSnackBar,
    private changes: ChangeDetectorRef,
  ) {}
  ngOnInit() {
    const today = this.currentWeekStart;
    today.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    today.setHours(0, 0, 0, 0);
    this.loadMealPlan();
  }
  get weekLabel() {
    const end = new Date(this.currentWeekStart);
    end.setDate(end.getDate() + 6);
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return (
      this.currentWeekStart.toLocaleDateString('en-US', opts) +
      ' – ' +
      end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })
    );
  }
  async loadMealPlan() {
    const week = this.currentWeekStart;
    const userId = this.auth.currentUser!.uid;
    this.loading = true;
    this.error = '';
    try {
      const plan = await this.plans.getMealPlan(userId, week);
      if (week === this.currentWeekStart)
        this.mealPlan = plan || { id: '', userId, weekStartDate: week, meals: {} };
    } catch {
      this.error = 'Could not load your plan. Please refresh.';
    } finally {
      if (week === this.currentWeekStart) this.loading = false;
      this.changes.markForCheck();
    }
  }
  changeWeek(offset: number) {
    const date = new Date(this.currentWeekStart);
    date.setDate(date.getDate() + offset);
    this.currentWeekStart = date;
    this.loadMealPlan();
  }
  getMealSlot(day: string, type: keyof DayMeals) {
    const slot = this.mealPlan?.meals[day]?.[type];
    return slot?.recipeId ? slot : null;
  }
  openAddMeal(day: string, type: keyof DayMeals) {
    const plan = this.mealPlan!;
    this.dialog
      .open(AddMealDialogComponent, { width: '480px', data: { day, mealType: type } })
      .afterClosed()
      .subscribe(async (slot?: MealSlot) => {
        if (!slot) return;
        try {
          plan.id = await this.plans.setSlot(plan, day, type, slot);
          plan.meals[day] = { ...plan.meals[day], [type]: slot };
        } catch {
          this.snack.open('Could not save this meal.', 'Close', { duration: 3000 });
        }
        this.changes.markForCheck();
      });
  }
  async removeMeal(day: string, type: keyof DayMeals) {
    const plan = this.mealPlan!;
    try {
      await this.plans.removeMealFromSlot(plan.id, day, type);
      delete plan.meals[day][type];
    } catch {
      this.snack.open('Could not remove this meal.', 'Close', { duration: 3000 });
    }
    this.changes.markForCheck();
  }
  generateShoppingList() {
    this.router.navigate(['/shopping-list'], {
      queryParams: { week: this.currentWeekStart.toISOString() },
    });
  }
}
