import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="icon">✨</span>
        <span class="brand-text">CleanPro</span>
      </div>
      
      <nav class="sidebar-nav">
        <!-- Dashboard Section -->
        <div class="nav-group">
          <div class="nav-item-parent" (click)="toggleGroup('dashboard')" [class.active]="isGroupActive('dashboard')">
            <span class="nav-icon">📊</span> Dashboard
            <span class="arrow" [class.expanded]="expandedGroups()['dashboard']">▾</span>
          </div>
          <div class="sub-nav" [class.show]="expandedGroups()['dashboard']">
            <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="sub-nav-item">
              <span class="dot"></span> Overview
            </a>
            <a routerLink="/dashboard/tasks" routerLinkActive="active" class="sub-nav-item">
              <span class="dot"></span> Task Management
            </a>
            <a routerLink="/dashboard/quotes" routerLinkActive="active" class="sub-nav-item">
              <span class="dot"></span> Quote Details
            </a>
          </div>
        </div>

        <a routerLink="/clients" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">👥</span> Clients
        </a>

        <a routerLink="/jobs" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">🧹</span> Jobs
        </a>

        <a routerLink="/calendar" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">📅</span> Calendar
        </a>

        <a routerLink="/payments" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">💳</span> Payments
        </a>

        <!-- Settings Section -->
        <div class="nav-group">
          <div class="nav-item-parent" (click)="toggleGroup('settings')" [class.active]="isGroupActive('settings')">
            <span class="nav-icon">⚙️</span> Settings
            <span class="arrow" [class.expanded]="expandedGroups()['settings']">▾</span>
          </div>
          <div class="sub-nav" [class.show]="expandedGroups()['settings']">
            <a routerLink="/settings/company" routerLinkActive="active" class="sub-nav-item">
              <span class="dot"></span> Company Profile
            </a>
            <a routerLink="/settings/email-templates" routerLinkActive="active" class="sub-nav-item">
              <span class="dot"></span> Email Templates
            </a>
            <a routerLink="/settings/email-canvas" routerLinkActive="active" class="sub-nav-item">
              <span class="dot"></span> Canvas Builder
            </a>
          </div>
        </div>

        <a routerLink="/messages" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">💬</span> Messages
        </a>

        <div class="nav-divider"></div>

        <a routerLink="/admin" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">🛠️</span> Admin Panel
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-brief" *ngIf="user() as u">
          <div class="u-avatar">{{ u.name.charAt(0) }}</div>
          <div class="u-info">
            <span class="u-name">{{ u.name }}</span>
            <span class="u-role">Service Provider</span>
          </div>
        </div>
        <button (click)="logout()" class="btn-logout">
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: #ffffff;
      border-right: 1px solid var(--border);
      position: fixed;
      left: 0;
      top: 0;
      display: flex;
      flex-direction: column;
      z-index: 100;
    }
    .sidebar-brand {
      padding: 1.5rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary);
    }
    .sidebar-nav {
      flex: 1;
      padding: 0.75rem;
      overflow-y: auto;
    }
    .nav-item, .nav-item-parent {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      color: var(--text-muted);
      text-decoration: none;
      border-radius: 8px;
      margin-bottom: 0.125rem;
      transition: all 0.2s;
      font-size: 0.9375rem;
      cursor: pointer;
    }
    .nav-item:hover, .nav-item-parent:hover {
      background: #f8fafc;
      color: var(--text-main);
    }
    .nav-item.active, .nav-item-parent.active {
      background: #eff6ff;
      color: var(--primary);
      font-weight: 600;
    }
    .arrow {
      margin-left: auto;
      font-size: 0.75rem;
      transition: transform 0.2s;
    }
    .arrow.expanded {
      transform: rotate(180deg);
    }
    .sub-nav {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease-out;
      padding-left: 1.5rem;
    }
    .sub-nav.show {
      max-height: 200px;
      margin-bottom: 0.5rem;
    }
    .sub-nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.625rem 1rem;
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.875rem;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .sub-nav-item:hover {
      color: var(--primary);
    }
    .sub-nav-item.active {
      color: var(--primary);
      font-weight: 500;
    }
    .dot {
      width: 4px;
      height: 4px;
      background: currentColor;
      border-radius: 50%;
      opacity: 0.4;
    }
    .nav-divider {
      height: 1px;
      background: var(--border);
      margin: 1rem 0;
    }
    .sidebar-footer {
      padding: 1.25rem;
      border-top: 1px solid var(--border);
      background: #fafafa;
    }
    .user-brief {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .u-avatar {
      width: 32px;
      height: 32px;
      background: var(--primary);
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.875rem;
    }
    .u-info {
      display: flex;
      flex-direction: column;
    }
    .u-name {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .u-role {
       font-size: 0.6875rem;
       color: var(--text-muted);
    }
    .btn-logout {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem;
      border: 1px solid var(--border);
      background: #fff;
      border-radius: 6px;
      color: var(--danger);
      font-size: 0.8125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-logout:hover {
      background: #fff1f2;
      border-color: #fecaca;
    }
  `]
})
export class SidebarComponent {
  private authService = inject(AuthService);
  user = this.authService.currentUser;

  expandedGroups = signal<{ [key: string]: boolean }>({
    dashboard: true,
    settings: false
  });

  toggleGroup(group: string) {
    this.expandedGroups.update(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  }

  isGroupActive(group: string) {
    // Basic logic to highlight parent if any child is active
    // In a real app, logic would check router state
    return false;
  }

  logout() {
    this.authService.logout();
  }
}
