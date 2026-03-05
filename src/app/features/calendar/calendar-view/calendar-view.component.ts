import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JobService } from '../../../core/services/job.service';
import { Job } from '../../../shared/models/models';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  jobs: Job[];
}

@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Schedule Calendar</h2>
        <div class="calendar-controls">
          <button (click)="previousMonth()" class="btn-icon">‹</button>
          <h3 class="current-month">{{ monthName() }} {{ currentYear() }}</h3>
          <button (click)="nextMonth()" class="btn-icon">›</button>
        </div>
      </div>

      <div class="card calendar-card">
        <div class="calendar-grid">
          <!-- Headers -->
          <div class="day-header" *ngFor="let day of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']">
            {{day}}
          </div>

          <!-- Days -->
          <div class="day-cell" 
               *ngFor="let day of calendarDays()" 
               [class.other-month]="!day.isCurrentMonth"
               [class.today]="isToday(day.date)">
            <span class="day-num">{{ day.date.getDate() }}</span>
            
            <div class="jobs-list">
              <a *ngFor="let job of day.jobs" 
                 [routerLink]="['/jobs', job.id]"
                 class="calendar-job" 
                 [class.job-pending]="job.status === 'Pending'"
                 [class.job-progress]="job.status === 'In Progress'"
                 [class.job-completed]="job.status === 'Completed'"
                 [title]="job.customerName + ' - ' + job.cleaningType">
                <span class="status-dot"></span>
                <span class="job-text">{{ job.cleaningType }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="calendar-legend card">
        <div class="legend-item"><span class="dot pending"></span> Pending</div>
        <div class="legend-item"><span class="dot progress"></span> In Progress</div>
        <div class="legend-item"><span class="dot completed"></span> Completed</div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .calendar-controls { display: flex; align-items: center; gap: 1.5rem; }
    .current-month { margin: 0; min-width: 150px; text-align: center; }
    
    .calendar-card { padding: 0.5rem; overflow: hidden; }
    .calendar-grid { 
      display: grid; 
      grid-template-columns: repeat(7, 1fr); 
      background: var(--border);
      gap: 1px;
      border: 1px solid var(--border);
    }
    
    .day-header { 
      background: #f8fafc; 
      padding: 0.75rem; 
      text-align: center; 
      font-weight: 700; 
      font-size: 0.75rem; 
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    
    .day-cell { 
      background: #fff; 
      min-height: 120px; 
      padding: 0.5rem; 
      display: flex; 
      flex-direction: column;
      transition: background 0.2s;
    }
    .day-cell:hover { background: #fafafa; }
    .day-cell.other-month { background: #fefefe; opacity: 0.5; }
    .day-cell.today { background: #f0f9ff; }
    .day-cell.today .day-num { 
        background: var(--primary); 
        color: #fff; 
        width: 24px; 
        height: 24px; 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        border-radius: 50%;
    }

    .day-num { font-size: 0.8125rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.5rem; }
    
    .jobs-list { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
    
    .calendar-job {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      text-decoration: none;
      font-size: 0.75rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: transform 0.1s;
    }
    .calendar-job:hover { transform: translateX(2px); }

    .status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .job-text { color: var(--text-main); }

    .job-pending { background: #fef9c3; color: #a16207; }
    .job-progress { background: #dbeafe; color: #1e40af; }
    .job-completed { background: #dcfce7; color: #15803d; }

    .calendar-legend { margin-top: 1.5rem; display: flex; gap: 2rem; padding: 1rem 1.5rem; width: fit-content; }
    .legend-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; font-weight: 500; }
    .dot { width: 10px; height: 10px; border-radius: 50%; }
    .dot.pending { background: #fbbf24; }
    .dot.progress { background: #3b82f6; }
    .dot.completed { background: #22c55e; }

    @media (max-width: 1024px) {
        .day-cell { min-height: 80px; }
        .job-text { display: none; }
        .calendar-job { padding: 4px; justify-content: center; }
    }
  `]
})
export class CalendarViewComponent {
  private jobService = inject(JobService);
  private jobs = this.jobService.getJobs();

  currentDate = signal(new Date());

  monthName = computed(() => {
    return this.currentDate().toLocaleString('default', { month: 'long' });
  });

  currentYear = computed(() => this.currentDate().getFullYear());

  calendarDays = computed(() => {
    const date = this.currentDate();
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Get start of calendar (include previous month padding)
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    // Get end of calendar (include next month padding to make it a full grid)
    const endDate = new Date(lastDayOfMonth);
    if (endDate.getDay() < 6) {
      endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
    }

    const days: CalendarDay[] = [];
    const curr = new Date(startDate);
    const allJobs = this.jobs();

    while (curr <= endDate) {
      const dayDate = new Date(curr);
      const dayJobs = allJobs.filter(job => {
        const jobDate = new Date(job.schedule);
        return jobDate.getDate() === dayDate.getDate() &&
          jobDate.getMonth() === dayDate.getMonth() &&
          jobDate.getFullYear() === dayDate.getFullYear();
      });

      days.push({
        date: dayDate,
        isCurrentMonth: dayDate.getMonth() === month,
        jobs: dayJobs
      });
      curr.setDate(curr.getDate() + 1);
    }

    return days;
  });

  previousMonth() {
    const d = new Date(this.currentDate());
    d.setMonth(d.getMonth() - 1);
    this.currentDate.set(d);
  }

  nextMonth() {
    const d = new Date(this.currentDate());
    d.setMonth(d.getMonth() + 1);
    this.currentDate.set(d);
  }

  isToday(date: Date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }
}
