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

// Share authentication state across the application.
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signals keep the current account, bookmarks and followed users available to the UI.
  private user = signal<User | null>(null);
  savedIds = signal<string[]>([]);
  followingIds = signal<string[]>([]);
  // Inject the database connection and router.
  constructor(
    private firebase: FirebaseService,
    private router: Router,
  ) {
    let stop: Unsubscribe | undefined;
    // Stop listening to the previous profile and clear its lists on account changes.
    onAuthStateChanged(firebase.auth, (user) => {
      stop?.();
      this.user.set(user);
      this.savedIds.set([]);
      this.followingIds.set([]);
      // Listen for live bookmark and following changes while signed in.
      if (user)
        stop = onSnapshot(doc(firebase.db, 'users', user.uid), (snapshot) => {
          this.savedIds.set(snapshot.data()?.['savedRecipes'] || []);
          this.followingIds.set(snapshot.data()?.['following'] || []);
        });
    });
  }

  // Fall back to the authentication provider while the signal initializes.
  get currentUser() {
    return this.user() ?? this.firebase.auth.currentUser;
  }
  // Expose the current user to callers that use a method.
  getCurrentUser() {
    return this.currentUser;
  }
  // Return a boolean for visibility checks in templates.
  isLoggedIn() {
    return !!this.currentUser;
  }

  // Create a starter profile only if this account has none.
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

  // Register the account, set its display name and create the profile.
  async register(email: string, password: string, displayName: string) {
    const { user } = await createUserWithEmailAndPassword(
      this.firebase.auth,
      email.trim(),
      password,
    );
    await updateProfile(user, { displayName: displayName.trim() });
    await this.ensureProfile(user, displayName.trim());
  }

  // Sign in and restore a missing profile if necessary.
  async login(email: string, password: string) {
    const { user } = await signInWithEmailAndPassword(this.firebase.auth, email.trim(), password);
    await this.ensureProfile(user, user.displayName || email.split('@')[0]);
  }

  // Keep the account name in sync with profile edits.
  async updateDisplayName(displayName: string) {
    if (this.currentUser) {
      await updateProfile(this.currentUser, { displayName: displayName.trim() });
    }
  }

  // Translate authentication error codes into messages for the user.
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

  // Clear the session and return to login.
  async logout() {
    await signOut(this.firebase.auth);
    this.user.set(null);
    await this.router.navigate(['/login']);
  }
}
