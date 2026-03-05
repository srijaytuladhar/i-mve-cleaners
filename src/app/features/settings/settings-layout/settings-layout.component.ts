import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-settings-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Settings</h2>
      </div>
      
      <ul class="settings-nav">
          <li><a routerLink="company" routerLinkActive="active">🏢 Company Profile</a></li>
          <li><a routerLink="email-templates" routerLinkActive="active">📧 Email Templates</a></li>
          <li><a routerLink="email-canvas" routerLinkActive="active">🎨 Canvas Builder</a></li>
        </ul>

      <div class="settings-content">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: [`
    .settings-nav { display: flex; gap: 0.5rem; padding: 0.25rem; background: #e2e8f0; border-radius: 8px; list-style: none; margin-bottom: 2rem; width: fit-content; }
    .settings-nav a { display: block; padding: 0.5rem 1.25rem; border-radius: 6px; text-decoration: none; color: var(--text-muted); font-weight: 500; font-size: 0.875rem; transition: all 0.2s; }
    .settings-nav a.active { background: #fff; color: var(--primary); box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
  `]
})
export class SettingsLayoutComponent { }
