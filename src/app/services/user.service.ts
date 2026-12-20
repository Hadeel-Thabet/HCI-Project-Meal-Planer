import { Injectable } from '@angular/core';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { UserProfile } from '../models/recipe.model';

// Share profile and follow operations across components.
@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private firebase: FirebaseService) {}
  // Return the requested profile or null if it is missing.
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const entry = await getDoc(doc(this.firebase.db, 'users', uid));
    return entry.exists() ? (entry.data() as UserProfile) : null;
  }
  // Limit profile edits to the public name, photo and bio.
  updateUserProfile(uid: string, data: Pick<UserProfile, 'displayName' | 'photoURL' | 'bio'>) {
    return updateDoc(doc(this.firebase.db, 'users', uid), { ...data });
  }
  // Update both users together so follower and following lists agree.
  setFollowing(uid: string, target: string, follow: boolean) {
    const batch = writeBatch(this.firebase.db);
    const change = follow ? arrayUnion : arrayRemove;
    batch.update(doc(this.firebase.db, 'users', uid), { following: change(target) });
    batch.update(doc(this.firebase.db, 'users', target), { followers: change(uid) });
    return batch.commit();
  }
  // Load profiles concurrently and skip missing accounts.
  private async profiles(ids: string[]) {
    return (await Promise.all(ids.map((id) => this.getUserProfile(id)))).filter(
      (p): p is UserProfile => !!p,
    );
  }
  // Resolve the IDs of people who follow this user.
  async getFollowers(uid: string) {
    return this.profiles((await this.getUserProfile(uid))?.followers || []);
  }
  // Resolve the IDs of people this user follows.
  async getFollowing(uid: string) {
    return this.profiles((await this.getUserProfile(uid))?.following || []);
  }
}
