import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobService } from '../../../core/services/job.service';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="dashboard-container">
      <div class="stats-grid">
        <div class="card stat-card">
          <div class="stat-icon tasks">📋</div>
          <div class="stat-info">
            <h3>Assigned Jobs</h3>
            <p class="stat-value">{{ stats().totalAssigned }}</p>
          </div>
        </div>
        
        <div class="card stat-card">
          <div class="stat-icon progress">🔄</div>
          <div class="stat-info">
            <h3>In Progress</h3>
            <p class="stat-value">{{ stats().inProgress }}</p>
          </div>
        </div>

        <div class="card stat-card">
          <div class="stat-icon completed">✅</div>
          <div class="stat-info">
            <h3>Completed</h3>
            <p class="stat-value">{{ stats().completedCount }}</p>
          </div>
        </div>

        <div class="card stat-card">
          <div class="stat-icon earnings">💰</div>
          <div class="stat-info">
            <h3>Total Earnings</h3>
            <p class="stat-value">\${{ stats().totalEarnings }}</p>
          </div>
        </div>
      </div>

      <div class="dashboard-sections">
        <div class="card section-card">
          <div class="section-header">
            <h2>Today's Schedule</h2>
            <a routerLink="/jobs" class="view-all">View All</a>
          </div>
          
          <div class="job-list-dashboard">
            <div *ngFor="let job of todayJobs()" class="job-item-mini" [routerLink]="['/jobs', job.id]">
              <div class="job-time">{{ job.schedule.split('T')[1] || 'TBD' }}</div>
              <div class="job-main">
                <span class="job-customer">{{ job.customerName }}</span>
                <span class="job-address">{{ job.address }}</span>
              </div>
              <span class="badge" [ngClass]="'badge-' + job.status.toLowerCase().replace(' ', '')">
                {{ job.status }}
              </span>
            </div>
            
            <div *ngIf="todayJobs().length === 0" class="empty-state">
              No jobs scheduled for today.
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .stat-card { display: flex; align-items: center; gap: 1.25rem; }
    .stat-info h3 { margin: 0; font-size: 0.875rem; color: var(--text-muted); font-weight: 500; }
    .stat-value { margin: 0.25rem 0 0; font-size: 1.5rem; font-weight: 700; color: var(--text-main); }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    .stat-icon.tasks { background: #eff6ff; }
    .stat-icon.progress { background: #fffbeb; }
    .stat-icon.completed { background: #ecfdf5; }
    .stat-icon.earnings { background: #f0fdf4; }
    
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-header h2 { font-size: 1.125rem; margin: 0; }
    .view-all { font-size: 0.875rem; color: var(--primary); text-decoration: none; font-weight: 600; }
    
    .job-item-mini { display: flex; align-items: center; gap: 1rem; padding: 1rem; border-radius: 8px; cursor: pointer; transition: background 0.2s; }
    .job-item-mini:hover { background: #f8fafc; }
    .job-time { font-size: 0.875rem; font-weight: 600; color: var(--primary); min-width: 60px; }
    .job-main { flex: 1; display: flex; flex-direction: column; }
    .job-customer { font-weight: 600; font-size: 0.9375rem; }
    .job-address { font-size: 0.8125rem; color: var(--text-muted); }
    .empty-state { padding: 2rem; text-align: center; color: var(--text-muted); font-size: 0.875rem; }
  `]
})
export class DashboardComponent {
    private jobService = inject(JobService);
    stats = this.jobService.getStats();
    todayJobs = computed(() => {
        const today = new Date().toISOString().split('T')[0];
        return this.jobService.getJobs()().filter(j => j.schedule.startsWith(today));
    });
}
