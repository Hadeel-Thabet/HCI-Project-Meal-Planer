import { Injectable } from '@angular/core';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { UserProfile } from '../models/recipe.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private firebase: FirebaseService) {}
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const entry = await getDoc(doc(this.firebase.db, 'users', uid));
    return entry.exists() ? (entry.data() as UserProfile) : null;
  }
  updateUserProfile(uid: string, data: Pick<UserProfile, 'displayName' | 'photoURL' | 'bio'>) {
    return updateDoc(doc(this.firebase.db, 'users', uid), { ...data });
  }
  setFollowing(uid: string, target: string, follow: boolean) {
    const batch = writeBatch(this.firebase.db);
    const change = follow ? arrayUnion : arrayRemove;
    batch.update(doc(this.firebase.db, 'users', uid), { following: change(target) });
    batch.update(doc(this.firebase.db, 'users', target), { followers: change(uid) });
    return batch.commit();
  }
  private async profiles(ids: string[]) {
    return (await Promise.all(ids.map((id) => this.getUserProfile(id)))).filter(
      (p): p is UserProfile => !!p,
    );
  }
  async getFollowers(uid: string) {
    return this.profiles((await this.getUserProfile(uid))?.followers || []);
  }
  async getFollowing(uid: string) {
    return this.profiles((await this.getUserProfile(uid))?.following || []);
  }
}
