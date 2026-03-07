import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-card card">
      <div class="auth-header">
        <h2>Join Gurkha Cleaners</h2>
        <p>Register as a service provider</p>
      </div>
      
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" formControlName="name" class="input-field" placeholder="John Doe">
        </div>

        <div class="form-group">
          <label>Phone Number</label>
          <input type="tel" formControlName="phone" class="input-field" placeholder="+1 (555) 000-0000">
        </div>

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
          Create Account
        </button>
      </form>

      <div class="auth-footer">
        Already have an account? <a routerLink="/login">Log in</a>
      </div>
    </div>
  `,
  styles: [`
    .auth-card { width: 100%; max-width: 400px; padding: 2rem; }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-header h2 { margin-bottom: 0.5rem; font-size: 1.5rem; }
    .auth-header p { color: var(--text-muted); font-size: 0.875rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { font-size: 0.875rem; font-weight: 500; }
    .w-full { width: 100%; margin-top: 1rem; }
    .auth-footer { margin-top: 1.5rem; text-align: center; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
    .error-msg { color: var(--danger); font-size: 0.875rem; margin-bottom: 1rem; }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm: FormGroup;
  error = signal<string>('');

  constructor() {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  onSubmit() {
    console.log('Registration Submitted:', this.registerForm.value);
    if (this.registerForm.valid) {
      const user = {
        ...this.registerForm.value,
        id: Math.random().toString(36).substr(2, 9)
      };
      if (this.authService.register(user)) {
        console.log('Registration Successful');
        this.router.navigate(['/login']);
      } else {
        console.warn('Registration Failed: Email already exists');
        this.error.set('Email already registered');
      }
    } else {
      console.warn('Registration Failed: Form invalid', this.registerForm.errors);
    }
  }
}
