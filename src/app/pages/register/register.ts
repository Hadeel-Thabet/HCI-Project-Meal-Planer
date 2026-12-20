import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';

// Register the account form and Material controls.
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {
  // Track registration progress and password visibility.
  registerForm: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  isLoading = false;
  // Show password mismatch errors on the touched confirmation field.
  confirmPasswordMatcher: ErrorStateMatcher = {
    isErrorState: (control) =>
      !!(
        control &&
        control.touched &&
        (control.invalid || this.registerForm?.hasError('passwordMismatch'))
      ),
  };

  // Inject account, routing and feedback services.
  constructor(
    private changes: ChangeDetectorRef,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {
    // Validate each field and compare passwords across the form.
    this.registerForm = new FormGroup(
      {
        displayName: new FormControl('', [Validators.required, Validators.minLength(3), Validators.pattern(/\S/)]),
        email: new FormControl('', [Validators.required, Validators.email]),
        password: new FormControl('', [Validators.required, Validators.minLength(6)]),
        confirmPassword: new FormControl('', [Validators.required]),
      },
      { validators: this.passwordMatchValidator },
    );
  }

  // Custom validator to check if passwords match
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    // Return a named error for different passwords or null for a match.
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  // Submit only valid account details.
  async onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    try {
      // Register the user and open Home.
      await this.authService.register(
        this.registerForm.value.email,
        this.registerForm.value.password,
        this.registerForm.value.displayName,
      );
      this.router.navigate(['/home']);
    } catch (error: any) {
      // Explain a failed registration.
      this.snackBar.open(this.authService.errorMessage(error), 'Close', { duration: 4000 });
    } finally {
      // Restore the submit button after the request.
      this.isLoading = false;
      this.changes.markForCheck();
    }
  }
}
