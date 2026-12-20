import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UserProfile } from '../../models/recipe.model';

// Define the profile dialog with an inline template and styles.
@Component({
  selector: 'app-edit-profile-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>Edit Profile</h2>
    <mat-dialog-content>
      <!-- Bind the editor to the profile form. -->
      <form [formGroup]="form" class="edit-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Display Name</mat-label>
          <input matInput formControlName="displayName" placeholder="Your name" />
          <!-- Explain why the display name failed validation. -->
          @if (form.get('displayName')?.hasError('required') && form.get('displayName')?.touched) {
            <mat-error>Display name is required</mat-error>
          } @else if (form.get('displayName')?.hasError('minlength')) {
            <mat-error>Name must be at least 3 characters</mat-error>
          } @else if (form.get('displayName')?.hasError('pattern')) {
            <mat-error>Display name cannot be blank</mat-error>
          }
        </mat-form-field>
        <!-- Limit the optional bio to 300 characters. -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Bio</mat-label>
          <textarea
            matInput
            maxlength="300"
            formControlName="bio"
            rows="3"
            placeholder="Tell us about yourself"
          ></textarea>
        </mat-form-field>
        <!-- Accept a profile photo link. -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Photo URL</mat-label>
          <input matInput formControlName="photoURL" placeholder="https://..." />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <!-- Disable saving until the form is valid. -->
    <mat-dialog-actions align="end">
      <button mat-button (click)="cancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="save()">
        Save
      </button>
    </mat-dialog-actions>
  `,
  // Stack the fields vertically at full width.
  styles: [
    `
      .edit-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding-top: 8px;
      }
      .full-width {
        width: 100%;
      }
    `,
  ],
})
export class EditProfileDialogComponent implements OnInit {
  form!: FormGroup;

  // Inject the form builder, dialog reference and profile.
  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditProfileDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { profile: UserProfile },
  ) {}

  // Fill the form with existing values and validate the name and bio.
  ngOnInit() {
    this.form = this.fb.group({
      displayName: [
        this.data.profile?.displayName || '',
        [Validators.required, Validators.minLength(3), Validators.pattern(/.*\S.*/)],
      ],
      bio: [this.data.profile?.bio || '', [Validators.maxLength(300)]],
      photoURL: [this.data.profile?.photoURL || ''],
    });
  }

  // Return the edited values to the profile page.
  save() {
    this.dialogRef.close(this.form.value);
  }

  // Return null to cancel the update.
  cancel() {
    this.dialogRef.close(null);
  }
}
