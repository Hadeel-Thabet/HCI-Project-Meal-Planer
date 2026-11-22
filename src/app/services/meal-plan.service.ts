import { Injectable } from '@angular/core';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  Timestamp,
  where,
  updateDoc,
  deleteField,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { MealPlan, MealSlot } from '../models/recipe.model';

@Injectable({ providedIn: 'root' })
export class MealPlanService {
  constructor(private firebase: FirebaseService) {}

  async getMealPlan(userId: string, week: Date): Promise<MealPlan | null> {
    // Query by owner and Monday so older, randomly named plans still open.
    const list = query(
      collection(this.firebase.db, 'mealPlans'),
      where('userId', '==', userId),
      where('weekStartDate', '==', Timestamp.fromDate(week)),
    );
    const snapshot = (await getDocs(list)).docs[0];
    return snapshot
      ? ({ ...snapshot.data(), id: snapshot.id, weekStartDate: week } as MealPlan)
      : null;
  }

  async setSlot(plan: MealPlan, day: string, type: string, slot: MealSlot) {
    const id = plan.id || plan.userId + '_' + plan.weekStartDate.getTime();
    await setDoc(
      doc(this.firebase.db, 'mealPlans', id),
      {
        userId: plan.userId,
        weekStartDate: plan.weekStartDate,
        meals: { [day]: { [type]: slot } },
      },
      { merge: true },
    );
    return id;
  }

  removeMealFromSlot(id: string, day: string, type: string) {
    return updateDoc(doc(this.firebase.db, 'mealPlans', id), {
      [`meals.${day}.${type}`]: deleteField(),
    });
  }
}
