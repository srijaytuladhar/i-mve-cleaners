import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-card card">
      <div class="auth-header">
        <h2>Welcome Back</h2>
        <p>Login to your cleaning dashboard</p>
      </div>
      
      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" formControlName="email" class="input-field" placeholder="name@company.com">
        </div>
        
        <div class="form-group">
          <label>Password</label>
          <input type="password" formControlName="password" class="input-field" placeholder="••••••••">
        </div>

        <div *ngIf="error()" class="error-msg">{{ error() }}</div>

        <button type="submit" class="btn btn-primary w-full">
          Sign In
        </button>
      </form>

      <div class="auth-footer">
        Don't have an account? <a routerLink="/register">Register here</a>
      </div>
    </div>
  `,
  styles: [`
    .auth-card { width: 100%; max-width: 400px; }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-header h2 { margin-bottom: 0.5rem; font-size: 1.5rem; }
    .auth-header p { color: var(--text-muted); font-size: 0.875rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-group label { font-size: 0.875rem; font-weight: 500; }
    .w-full { width: 100%; margin-top: 1rem; }
    .auth-footer { margin-top: 1.5rem; text-align: center; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
    .error-msg { color: var(--danger); font-size: 0.875rem; margin-bottom: 1rem; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup;
  error = signal<string>('');

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  onSubmit() {
    console.log('Login Submitted:', this.loginForm.value);
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;
      if (this.authService.login(email, password)) {
        console.log('Login Successful');
        this.router.navigate(['/dashboard']);
      } else {
        console.warn('Login Failed: Invalid credentials');
        this.error.set('Invalid email or password');
      }
    }
  }
}
