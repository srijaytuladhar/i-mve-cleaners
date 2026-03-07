import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JobService } from '../../../core/services/job.service';
import { Job, Task } from '../../../shared/models/models';
import { LocalStorageService } from '../../../core/services/local-storage.service';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  jobs: Job[];
  tasks: Task[];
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
          <button (click)="goToToday()" class="btn btn-outline btn-xs">Today</button>
          <h3 class="current-month">{{ monthName() }} {{ currentYear() }}</h3>
          <button (click)="nextMonth()" class="btn-icon">›</button>
        </div>
      </div>

      <div class="calendar-legend card mb-4">
        <div class="legend-group">
          <strong>Jobs:</strong>
          <div class="legend-item"><span class="dot pending"></span> Pending</div>
          <div class="legend-item"><span class="dot progress"></span> In Progress</div>
          <div class="legend-item"><span class="dot completed"></span> Completed</div>
        </div>
        <div class="divider"></div>
        <div class="legend-group">
          <strong>Tasks:</strong>
          <div class="legend-item"><span class="dot task-todo"></span> To Do</div>
          <div class="legend-item"><span class="dot task-doing"></span> Doing</div>
          <div class="legend-item"><span class="dot task-done"></span> Done</div>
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
            
            <div class="calendar-items">
              <!-- Jobs -->
              <a *ngFor="let job of day.jobs" 
                 [routerLink]="['/jobs', job.id]"
                 class="calendar-item job" 
                 [class.job-pending]="job.status === 'Pending'"
                 [class.job-progress]="job.status === 'In Progress'"
                 [class.job-completed]="job.status === 'Completed'"
                 [title]="'Job: ' + job.customerName + ' - ' + job.cleaningType">
                <span class="status-dot"></span>
                <span class="item-text">{{ job.cleaningType }}</span>
              </a>

              <!-- Tasks -->
              <div *ngFor="let task of day.tasks" 
                   class="calendar-item task"
                   [class.task-todo]="task.status === 'To Do'"
                   [class.task-doing]="task.status === 'Doing'"
                   [class.task-done]="task.status === 'Done'"
                   [title]="'Task: ' + task.title">
                <span class="status-dot"></span>
                <span class="item-text">{{ task.title }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 0 auto; }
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
    }
    
    .day-cell { 
      background: #fff; 
      min-height: 120px; 
      padding: 0.5rem; 
      display: flex; 
      flex-direction: column;
    }
    .day-cell.other-month { background: #fefefe; opacity: 0.5; }
    .day-cell.today { background: #f0f9ff; }
    .day-cell.today .day-num { 
        background: var(--primary); 
        color: #fff; 
        width: 24px; height: 24px; 
        display: flex; align-items: center; justify-content: center; 
        border-radius: 50%;
    }

    .day-num { font-size: 0.8125rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.5rem; }
    
    .calendar-items { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
    
    .calendar-item {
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
    }

    .status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
    .item-text { color: var(--text-main); overflow: hidden; text-overflow: ellipsis; }

    .job-pending { background: #fef9c3; color: #a16207; }
    .job-progress { background: #dbeafe; color: #1e40af; }
    .job-completed { background: #dcfce7; color: #15803d; text-decoration: line-through; opacity: 0.8; }

    .task { border-left: 3px solid var(--primary); }
    .task-todo { background: #f1f5f9; color: #475569; border-color: #94a3b8; }
    .task-doing { background: #fff7ed; color: #c2410c; border-color: #fb923c; }
    .task-done { background: #f0fdf4; color: #15803d; border-color: #4ade80; text-decoration: line-through; opacity: 0.8; }

    .calendar-legend { margin-bottom: 1.5rem; display: flex; gap: 2rem; padding: 1rem 1.5rem; width: fit-content; align-items: center; }
    .legend-group { display: flex; align-items: center; gap: 1rem; }
    .legend-group strong { font-size: 0.8125rem; color: var(--text-main); }
    .legend-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; font-weight: 500; }
    .divider { width: 1px; height: 20px; background: var(--border); }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .dot.pending { background: #fbbf24; }
    .dot.progress { background: #3b82f6; }
    .dot.completed { background: #22c55e; }
    .dot.task-todo { background: #94a3b8; }
    .dot.task-doing { background: #fb923c; }
    .dot.task-done { background: #4ade80; }
  `]
})
export class CalendarViewComponent {
  private jobService = inject(JobService);
  private storage = inject(LocalStorageService);
  private jobs = this.jobService.getJobs();
  private tasks = signal<Task[]>(this.storage.getItem<Task[]>('app_tasks') || []);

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

    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const endDate = new Date(lastDayOfMonth);
    if (endDate.getDay() < 6) {
      endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
    }

    const days: CalendarDay[] = [];
    const curr = new Date(startDate);
    const allJobs = this.jobs();
    const allTasks = this.tasks();

    while (curr <= endDate) {
      const dayDate = new Date(curr);

      const dayJobs = allJobs.filter(job => {
        const d = new Date(job.schedule);
        return d.getDate() === dayDate.getDate() &&
          d.getMonth() === dayDate.getMonth() &&
          d.getFullYear() === dayDate.getFullYear();
      });

      const dayTasks = allTasks.filter(task => {
        if (!task.deadline) return false;
        const d = new Date(task.deadline);
        return d.getDate() === dayDate.getDate() &&
          d.getMonth() === dayDate.getMonth() &&
          d.getFullYear() === dayDate.getFullYear();
      });

      days.push({
        date: dayDate,
        isCurrentMonth: dayDate.getMonth() === month,
        jobs: dayJobs,
        tasks: dayTasks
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

  goToToday() {
    this.currentDate.set(new Date());
  }

  isToday(date: Date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }
}
