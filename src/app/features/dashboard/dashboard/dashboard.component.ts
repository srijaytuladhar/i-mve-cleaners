import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobService } from '../../../core/services/job.service';
import { CompanyService } from '../../../core/services/company.service';
import { RouterLink } from '@angular/router';
import { LocalStorageService } from '../../../core/services/local-storage.service';
import { Task } from '../../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-container">
      <div class="stats-grid">
        <div class="card stat-card">
          <div class="stat-icon jobs">📋</div>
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
            <p class="stat-value">{{ company().currencySymbol }}{{ stats().totalEarnings }}</p>
          </div>
        </div>
      </div>

      <div class="dashboard-sections">
        <!-- Today's Schedule -->
        <div class="card section-card mb-6">
          <div class="section-header">
            <h2>Today's Schedule</h2>
            <a routerLink="/jobs" class="view-all">View All Jobs</a>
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

        <!-- Weekly Overview -->
        <div class="card section-card">
          <div class="section-header">
            <h2>Weekly Overview</h2>
            <a routerLink="/calendar" class="view-all">Full Calendar</a>
          </div>

          <div class="weekly-grid">
            <div *ngFor="let day of weeklySchedule()" class="weekly-day" [class.is-today]="isToday(day.date)">
              <div class="day-label">
                <span class="day-name">{{ day.date | date:'EEE' }}</span>
                <span class="day-num">{{ day.date | date:'dd' }}</span>
              </div>
              
              <div class="day-content">
                <!-- Jobs -->
                <div *ngFor="let job of day.jobs" class="item-pill job-pill" [title]="job.customerName">
                  <span class="dot jobs-dot"></span>
                  <span class="pill-text">{{ job.cleaningType }}</span>
                </div>
                
                <!-- Tasks -->
                <div *ngFor="let task of day.tasks" class="item-pill task-pill" [title]="task.title">
                  <span class="dot tasks-dot"></span>
                  <span class="pill-text">{{ task.title }}</span>
                </div>

                <div *ngIf="day.jobs.length === 0 && day.tasks.length === 0" class="day-empty">Free</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 0.5rem; }
    .stat-card { display: flex; align-items: center; gap: 1.25rem; }
    .stat-info h3 { margin: 0; font-size: 0.875rem; color: var(--text-muted); font-weight: 500; }
    .stat-value { margin: 0.25rem 0 0; font-size: 1.5rem; font-weight: 700; color: var(--text-main); }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    .stat-icon.jobs { background: #eff6ff; color: #2563eb; }
    .stat-icon.progress { background: #fff7ed; color: #ea580c; }
    .stat-icon.completed { background: #f0fdf4; color: #16a34a; }
    .stat-icon.earnings { background: #f0fdfa; color: #0d9488; }
    
    .mb-6 { margin-bottom: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding: 0 0.5rem; }
    .section-header h2 { font-size: 1.125rem; margin: 0; font-weight: 700; }
    .view-all { font-size: 0.875rem; color: var(--primary); text-decoration: none; font-weight: 600; }
    
    .job-list-dashboard { display: flex; flex-direction: column; gap: 0.5rem; }
    .job-item-mini { display: flex; align-items: center; gap: 1rem; padding: 1rem; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
    .job-item-mini:hover { background: #f8fafc; border-color: var(--border); transform: translateX(4px); }
    .job-time { font-size: 0.875rem; font-weight: 700; color: var(--primary); min-width: 65px; }
    .job-main { flex: 1; display: flex; flex-direction: column; }
    .job-customer { font-weight: 600; font-size: 0.9375rem; color: var(--text-main); }
    .job-address { font-size: 0.8125rem; color: var(--text-muted); }
    
    /* Weekly Grid Styling */
    .weekly-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.75rem; }
    .weekly-day { 
      padding: 0.75rem 0.5rem; 
      background: #f8fafc; 
      border-radius: 12px; 
      display: flex; 
      flex-direction: column; 
      gap: 0.5rem;
      border: 1px solid transparent;
      transition: all 0.2s;
      min-height: 100px;
    }
    .weekly-day.is-today { background: #eff6ff; border-color: #bfdbfe; }
    .day-label { display: flex; flex-direction: column; align-items: center; margin-bottom: 0.25rem; }
    .day-name { font-size: 0.625rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .day-num { font-size: 1rem; font-weight: 800; color: var(--text-main); }
    .is-today .day-num { color: var(--primary); }
    
    .day-content { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; overflow: hidden; }
    .item-pill { 
      font-size: 0.65rem; 
      font-weight: 600; 
      display: flex; 
      align-items: center; 
      gap: 0.25rem; 
      padding: 0.2rem 0.4rem; 
      border-radius: 4px; 
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .job-pill { background: #dbeafe; color: #1e40af; }
    .task-pill { background: #f1f5f9; color: #475569; }
    .pill-text { overflow: hidden; text-overflow: ellipsis; }
    .dot { width: 4px; height: 4px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
    .day-empty { font-size: 0.7rem; color: #cbd5e1; font-weight: 500; text-align: center; margin-top: 0.5rem; }

    .empty-state { padding: 3rem; text-align: center; color: var(--text-muted); font-size: 0.875rem; }

    @media (max-width: 1024px) {
      .weekly-grid { grid-template-columns: repeat(4, 1fr); }
    }
    @media (max-width: 640px) {
      .weekly-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class DashboardComponent {
  private jobService = inject(JobService);
  private storage = inject(LocalStorageService);
  private companyService = inject(CompanyService);

  company = this.companyService.getCompanyDetails();
  stats = this.jobService.getStats();

  todayJobs = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return this.jobService.getJobs()().filter(j => j.schedule.startsWith(today));
  });

  weeklySchedule = computed(() => {
    const startOfWeek = new Date();
    const days = [];
    const allJobs = this.jobService.getJobs()();
    const allTasks = this.storage.getItem<Task[]>('app_tasks') || [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dayStr = date.toISOString().split('T')[0];

      const dayJobs = allJobs.filter(j => j.schedule.startsWith(dayStr));
      const dayTasks = allTasks.filter(t => {
        if (!t.deadline) return false;
        return new Date(t.deadline).toISOString().split('T')[0] === dayStr;
      });

      days.push({
        date: date,
        jobs: dayJobs,
        tasks: dayTasks
      });
    }
    return days;
  });

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }
}
