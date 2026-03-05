import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-task-management',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="card">
      <h3>Task Management</h3>
      <div class="task-board">
        <div class="column" *ngFor="let col of ['To Do', 'Doing', 'Done']">
          <h4>{{col}}</h4>
          <div class="task-card card">Sample Task</div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .task-board { display: flex; gap: 1.5rem; margin-top: 1.5rem; }
    .column { flex: 1; background: #f8fafc; padding: 1rem; border-radius: 12px; }
    .column h4 { margin: 0 0 1rem; font-size: 0.875rem; color: var(--text-muted); text-transform: uppercase; }
    .task-card { padding: 1rem; margin-bottom: 0.75rem; font-size: 0.875rem; }
  `]
})
export class TaskManagementComponent { }
