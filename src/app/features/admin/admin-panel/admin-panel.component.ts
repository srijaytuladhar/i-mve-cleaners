import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-container">
      <div class="page-header">
        <h2>Admin Management</h2>
        <p>Advanced system configurations and data management.</p>
      </div>

      <div class="admin-grid">
        <div class="card admin-card">
          <div class="a-icon">🗄️</div>
          <h3>System Logs</h3>
          <p>Review internal application activity and error logs.</p>
          <button class="btn btn-outline btn-sm">View Logs</button>
        </div>

        <div class="card admin-card">
          <div class="a-icon">💾</div>
          <h3>Data Backup</h3>
          <p>Export or reset the LocalStorage database state.</p>
          <div class="btn-group">
            <button class="btn btn-outline btn-sm" (click)="exportData()">Export</button>
            <button class="btn btn-danger btn-sm" (click)="resetData()">Reset</button>
          </div>
        </div>

        <div class="card admin-card">
          <div class="a-icon">🔒</div>
          <h3>Security</h3>
          <p>Manage global access and permission sets.</p>
          <button class="btn btn-outline btn-sm">Configure</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-container { max-width: 900px; margin: 0 auto; }
    .admin-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 2rem; }
    .admin-card { text-align: center; padding: 2rem; }
    .a-icon { font-size: 2.5rem; margin-bottom: 1.5rem; }
    .admin-card h3 { margin: 0 0 1rem; font-size: 1.125rem; }
    .admin-card p { font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 1.5rem; line-height: 1.6; }
    .btn-group { display: flex; gap: 0.75rem; justify-content: center; }
    
    @media (max-width: 768px) {
      .admin-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminPanelComponent {
  exportData() {
    const data = localStorage.getItem('cleaning_jobs') || '[]';
    const blob = new Blob([data], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gurkhacleaners-backup.json';
    a.click();
  }

  resetData() {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  }
}
