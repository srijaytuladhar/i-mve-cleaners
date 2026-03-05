import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-header',
    standalone: true,
    template: `
    <header class="top-header">
      <div class="header-content">
        <h1 class="page-title">Welcome, {{ authService.currentUser()?.name }}</h1>
        <div class="user-profile">
          <div class="user-info">
            <p class="user-role">Cleaner</p>
          </div>
          <div class="avatar">
            {{ (authService.currentUser()?.name || 'U').charAt(0) }}
          </div>
        </div>
      </div>
    </header>
  `,
    styles: [`
    .top-header {
      height: 70px;
      background: white;
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 50;
      padding: 0 2rem;
    }
    .header-content {
      height: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .page-title {
      font-size: 1.125rem;
      font-weight: 600;
      margin: 0;
    }
    .user-profile {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .user-role {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin: 0;
      text-align: right;
    }
    .avatar {
      width: 40px;
      height: 40px;
      background: #eff6ff;
      color: var(--primary);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
    }
    
    @media (max-width: 768px) {
      .top-header {
        padding: 0 1rem;
      }
    }
  `]
})
export class HeaderComponent {
    constructor(public authService: AuthService) { }
}
