import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';

// Register the login form and Material controls.
@Component({
  selector: 'app-login',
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
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  // Track password visibility and sign-in progress.
  loginForm: FormGroup;
  hidePassword = true;
  isLoading = false;

  // Inject account, routing and feedback services.
  constructor(
    private changes: ChangeDetectorRef,
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {
    // Require a valid email and at least six password characters.
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
  }

  // Submit only valid credentials.
  async onSubmit() {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    try {
      await this.authService.login(this.loginForm.value.email, this.loginForm.value.password);
      // Return to the requested internal path or Home.
      const next = this.route.snapshot.queryParamMap.get('next');
      await this.router.navigateByUrl(
        next?.startsWith('/') && !next.startsWith('//') ? next : '/home',
      );
    } catch (error: any) {
      // Show a readable login error.
      this.snackBar.open(this.authService.errorMessage(error), 'Close', { duration: 4000 });
    } finally {
      // Refresh the button after the request finishes.
      this.isLoading = false;
      this.changes.markForCheck();
    }
  }
}
