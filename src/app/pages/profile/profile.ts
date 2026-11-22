import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { updateProfile } from 'firebase/auth';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { RecipeService } from '../../services/recipe.service';
import { UserProfile, Recipe } from '../../models/recipe.model';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';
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
  async toggleFollow() {
    try {
      await this.users.setFollowing(this.auth.currentUser!.uid, this.profileUid, !this.isFollowing);
      await this.loadProfile(false);
    } catch {
      this.snack.open('Could not update your following list.', 'Close', { duration: 3000 });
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
          await updateProfile(this.auth.currentUser!, { displayName: result.displayName });
          await this.loadProfile(false);
        } catch {
          this.snack.open('Could not save your profile. Please try again.', 'Close', {
            duration: 3000,
          });
        }
      });
  }
}
