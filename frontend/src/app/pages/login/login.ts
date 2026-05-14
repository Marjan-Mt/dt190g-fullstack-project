import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ApiService } from '../../services/api-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private router: Router
  ) {
    // Build reactive login form (required fields)
    this.loginForm = this.fb.group({
      userId: ['', Validators.required],
      password: ['', Validators.required],
    });

    // If the user already has a valid session, redirect to admin page
    this.api.me().subscribe({
      next: () => {
        this.router.navigate(['/admin/patients']);
      },
      error: () => {
        // Not logged in -> stay on login page
      },
    });
  }

  onSubmit(): void {
    // Do not submit if the form is invalid
    if (this.loginForm.invalid) return;

    // Reset any previous error message
    this.errorMessage = '';

    // Attempt login (session cookie is set by backend)
    this.api.login(this.loginForm.value).subscribe({
      next: () => {
        // Navigate to protected admin page (App component will re-check auth)
        this.router.navigate(['/admin/patients']);
      },
      error: () => {
        // Show message if credentials are wrong
        this.errorMessage = 'Invalid userId or password';
      },
    });
  }
}
