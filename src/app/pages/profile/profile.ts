import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { RecipeService } from '../../services/recipe.service';
import { UserProfile, Recipe } from '../../models/recipe.model';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';
import { HighlightDirective } from '../../directives/highlight.directive';
import { EditProfileDialogComponent } from './edit-profile-dialog';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    RecipeCardComponent,
    HighlightDirective,
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfileComponent implements OnInit {
  profileUser: UserProfile | null = null;
  userRecipes: Recipe[] = [];
  savedRecipes: Recipe[] = [];
  followers: UserProfile[] = [];
  following: UserProfile[] = [];
  loading = true;
  followBusy = false;
  error = '';
  profileUid = '';
  constructor(
    private route: ActivatedRoute,
    private auth: AuthService,
    private users: UserService,
    private recipes: RecipeService,
    private dialog: MatDialog,
    private snack: MatSnackBar,
    private changes: ChangeDetectorRef,
  ) {}
  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.profileUid = params.get('id')!;
      this.loadProfile();
    });
  }
  get isOwnProfile() {
    return this.auth.currentUser?.uid === this.profileUid;
  }
  get isFollowing() {
    return this.auth.followingIds().includes(this.profileUid);
  }
  isFollowingUser(uid: string) {
    return this.auth.followingIds().includes(uid);
  }
  isCurrentUser(uid: string) {
    return this.auth.currentUser?.uid === uid;
  }
  async loadProfile(showSpinner = true) {
    const uid = this.profileUid;
    this.loading = showSpinner;
    this.error = '';
    try {
      const profile = await this.users.getUserProfile(uid);
      const [recipes, saved, followers, following] = await Promise.all([
        this.recipes.getRecipesByUser(uid),
        this.recipes.getRecipesByIds(this.isOwnProfile ? profile?.savedRecipes || [] : []),
        this.users.getFollowers(uid),
        this.users.getFollowing(uid),
      ]);
      if (uid !== this.profileUid) return;
      this.profileUser = profile;
      this.userRecipes = recipes;
      this.savedRecipes = saved;
      this.followers = followers;
      this.following = following;
    } catch {
      this.error = 'Could not load this profile. Please refresh.';
    } finally {
      if (uid === this.profileUid) this.loading = false;
      this.changes.markForCheck();
    }
  }
  async refreshSaved() {
    if (this.isOwnProfile) {
      this.savedRecipes = await this.recipes.getRecipesByIds(this.auth.savedIds());
      this.changes.markForCheck();
    }
  }
  onRecipeDeleted(deletedId: string) {
    this.userRecipes = this.userRecipes.filter((r) => r.id !== deletedId);
    this.savedRecipes = this.savedRecipes.filter((r) => r.id !== deletedId);
    this.changes.markForCheck();
  }
  async toggleFollow() {
    if (this.followBusy) return;
    this.followBusy = true;
    try {
      await this.users.setFollowing(this.auth.currentUser!.uid, this.profileUid, !this.isFollowing);
      await this.loadProfile(false);
    } catch {
      this.snack.open('Could not update your following list.', 'Close', { duration: 3000 });
    } finally {
      this.followBusy = false;
      this.changes.markForCheck();
    }
  }
  async toggleFollowUser(targetUid: string) {
    if (this.followBusy || this.isCurrentUser(targetUid)) return;
    this.followBusy = true;
    try {
      await this.users.setFollowing(
        this.auth.currentUser!.uid,
        targetUid,
        !this.isFollowingUser(targetUid),
      );
      await this.loadProfile(false);
    } catch {
      this.snack.open('Could not update your following list.', 'Close', { duration: 3000 });
    } finally {
      this.followBusy = false;
      this.changes.markForCheck();
    }
  }
  openEditProfile() {
    this.dialog
      .open(EditProfileDialogComponent, { width: '450px', data: { profile: this.profileUser } })
      .afterClosed()
      .subscribe(async (result) => {
        if (!result) return;
        try {
          await this.users.updateUserProfile(this.profileUid, result);
          await this.auth.updateDisplayName(result.displayName);
          await this.loadProfile(false);
        } catch {
          this.snack.open('Could not save your profile. Please try again.', 'Close', {
            duration: 3000,
          });
        }
      });
  }
}
