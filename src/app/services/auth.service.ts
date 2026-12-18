import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, Timestamp, Unsubscribe } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private user = signal<User | null>(null);
  savedIds = signal<string[]>([]);
  followingIds = signal<string[]>([]);
  constructor(
    private firebase: FirebaseService,
    private router: Router,
  ) {
    let stop: Unsubscribe | undefined;
    onAuthStateChanged(firebase.auth, (user) => {
      stop?.();
      this.user.set(user);
      this.savedIds.set([]);
      this.followingIds.set([]);
      if (user)
        stop = onSnapshot(doc(firebase.db, 'users', user.uid), (snapshot) => {
          this.savedIds.set(snapshot.data()?.['savedRecipes'] || []);
          this.followingIds.set(snapshot.data()?.['following'] || []);
        });
    });
  }

  get currentUser() {
    return this.user() ?? this.firebase.auth.currentUser;
  }
  getCurrentUser() {
    return this.currentUser;
  }
  isLoggedIn() {
    return !!this.currentUser;
  }

  private async ensureProfile(user: User, displayName: string) {
    const ref = doc(this.firebase.db, 'users', user.uid);
    if ((await getDoc(ref)).exists()) return;
    await setDoc(ref, {
      uid: user.uid,
      displayName,
      photoURL: '',
      bio: '',
      followers: [],
      following: [],
      savedRecipes: [],
      createdAt: Timestamp.now(),
    });
  }

  async register(email: string, password: string, displayName: string) {
    const { user } = await createUserWithEmailAndPassword(
      this.firebase.auth,
      email.trim(),
      password,
    );
    await updateProfile(user, { displayName: displayName.trim() });
    await this.ensureProfile(user, displayName.trim());
  }

  async login(email: string, password: string) {
    const { user } = await signInWithEmailAndPassword(this.firebase.auth, email.trim(), password);
    await this.ensureProfile(user, user.displayName || email.split('@')[0]);
  }

  async updateDisplayName(displayName: string) {
    if (this.currentUser) {
      await updateProfile(this.currentUser, { displayName: displayName.trim() });
    }
  }

  errorMessage(error: { code?: string }) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'This email already has an account. Sign in to continue.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Check your email and password and try again.';
      case 'auth/network-request-failed':
        return 'Could not reach Firebase. Check that the Firebase server is running.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.';
      default:
        return 'Could not complete sign-in. Check your details and Firebase connection.';
    }
  }

  async logout() {
    await signOut(this.firebase.auth);
    this.user.set(null);
    await this.router.navigate(['/login']);
  }
}
