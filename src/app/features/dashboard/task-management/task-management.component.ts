import { Component, signal, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../../shared/models/models';
import { LocalStorageService } from '../../../core/services/local-storage.service';

@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="task-container">
      <div class="header-flex">
        <div class="title-group">
          <h3>Task Management</h3>
          <p class="subtitle">Track and manage your team's progress</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <span class="plus-icon">+</span> Add Task
        </button>
      </div>

      <div class="task-board">
        <div class="column" 
             *ngFor="let status of ['To Do', 'Doing', 'Done']"
             (dragover)="onDragOver($event, status)"
             (drop)="onDrop($event, status)"
             [class.drag-over]="draggedOverStatus() === status">
          <div class="column-header">
            <h4>{{ status }}</h4>
            <span class="count">{{ getTaskCount(status) }}</span>
          </div>
          
          <div class="task-list">
            <div class="task-card card" 
                 *ngFor="let task of getTasksByStatus(status)"
                 draggable="true"
                 (dragstart)="onDragStart($event, task)">
              <div class="task-badge" [ngClass]="'badge-' + task.status.toLowerCase().replace(' ', '')">
                {{ task.status }}
              </div>
              <h5>{{ task.title }}</h5>
              <p>{{ task.description }}</p>
              <div class="task-footer">
                <span class="deadline" *ngIf="task.deadline">
                  📅 {{ task.deadline | date:'shortDate' }}
                </span>
                <small>{{ task.createdAt | date:'shortDate' }}</small>
              </div>
            </div>
            
            <div class="empty-state" *ngIf="getTaskCount(status) === 0">
              No tasks in {{ status }}
            </div>
          </div>
        </div>
      </div>

      <!-- Add Task Modal -->
      <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
        <div class="modal-content card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h4>Create New Task</h4>
            <button class="close-btn" (click)="closeModal()">×</button>
          </div>
          
          <form [formGroup]="taskForm" (ngSubmit)="addTask()">
            <div class="form-group mb-4">
              <label>Ticket Title</label>
              <input type="text" formControlName="title" class="input-field" placeholder="Enter task title">
              <small class="error" *ngIf="taskForm.get('title')?.touched && taskForm.get('title')?.errors?.['required']">
                Title is required
              </small>
            </div>
            
            <div class="form-group mb-4">
              <label>Description</label>
              <textarea formControlName="description" class="input-field" rows="3" placeholder="Describe the task details..."></textarea>
            </div>

            <div class="form-group mb-4">
              <label>Deadline</label>
              <input type="date" formControlName="deadline" class="input-field">
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="taskForm.invalid">Create Task</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-container { padding: 0.5rem; }
    .header-flex { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .title-group h3 { margin: 0; font-size: 1.5rem; font-weight: 700; color: var(--text-main); }
    .subtitle { margin: 0.25rem 0 0; font-size: 0.875rem; color: var(--text-muted); }
    
    .plus-icon { font-size: 1.25rem; margin-right: 0.5rem; line-height: 1; }
    
    .task-board { display: flex; gap: 1.5rem; }
    .column { flex: 1; min-width: 300px; background: #f1f5f9; padding: 1rem; border-radius: 16px; min-height: 70vh; transition: background-color 0.2s, transform 0.2s; border: 2px solid transparent; }
    .column.drag-over { background-color: #e2e8f0; border-color: var(--primary); transform: scale(1.02); }
    
    .column-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; padding: 0 0.5rem; }
    .column-header h4 { margin: 0; font-size: 0.8125rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; }
    .count { background: #e2e8f0; color: #475569; padding: 0.125rem 0.625rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    
    .task-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .task-card { padding: 1.25rem; border: 1px solid transparent; transition: all 0.2s; cursor: pointer; }
    .task-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); border-color: var(--primary); }
    .task-card h5 { margin: 0.75rem 0 0.5rem; font-size: 1rem; font-weight: 600; color: var(--text-main); }
    .task-card p { margin: 0; font-size: 0.875rem; color: var(--text-muted); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    
    .task-badge { font-size: 0.6875rem; padding: 0.125rem 0.5rem; display: inline-block; }
    .badge-todo { background: #e0f2fe; color: #0369a1; border-radius: 4px; }
    .badge-doing { background: #fef3c7; color: #92400e; border-radius: 4px; }
    .badge-done { background: #dcfce7; color: #15803d; border-radius: 4px; }
    
    .task-footer { margin-top: 1rem; padding-top: 0.75rem; border-top: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
    .deadline { font-size: 0.75rem; color: var(--primary); font-weight: 600; display: flex; align-items: center; gap: 0.25rem; }
    .task-footer small { color: var(--text-muted); font-size: 0.75rem; }
    
    .empty-state { text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.875rem; border: 2px dashed #e2e8f0; border-radius: 12px; }

    /* Modal Styles */
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { width: 100%; max-width: 500px; padding: 2rem; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .modal-header h4 { margin: 0; font-size: 1.25rem; }
    .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
    .mb-4 { margin-bottom: 1.5rem; }
    .error { color: var(--danger); font-size: 0.75rem; margin-top: 0.25rem; display: block; }
    
    @media (max-width: 1024px) {
      .task-board { flex-direction: column; }
      .column { min-height: auto; }
    }
  `]
})
export class TaskManagementComponent {
  private fb = inject(FormBuilder);
  private storage = inject(LocalStorageService);
  private readonly STORAGE_KEY = 'app_tasks';

  tasks = signal<Task[]>(this.getInitialTasks());
  showModal = signal(false);
  taskForm: FormGroup;
  draggedTask = signal<Task | null>(null);
  draggedOverStatus = signal<string | null>(null);

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      deadline: ['']
    });

    // Automatically save tasks to localStorage whenever they change
    effect(() => {
      this.storage.setItem(this.STORAGE_KEY, this.tasks());
    });
  }

  private getInitialTasks(): Task[] {
    const saved = this.storage.getItem<Task[]>(this.STORAGE_KEY);
    if (saved) return saved;

    return [
      {
        id: '1',
        title: 'Initial Cleanup',
        description: 'Prepare materials for the main cleaning job at Downtown offices.',
        status: 'To Do',
        createdAt: new Date()
      },
      {
        id: '2',
        title: 'Staff Meeting',
        description: 'Weekly sync with the cleaning crew regarding safety protocols.',
        status: 'Doing',
        createdAt: new Date()
      }
    ];
  }

  getTasksByStatus(status: string) {
    return this.tasks().filter(t => t.status === status);
  }

  getTaskCount(status: string) {
    return this.getTasksByStatus(status).length;
  }

  openModal() {
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.taskForm.reset();
  }

  addTask() {
    if (this.taskForm.valid) {
      const newTask: Task = {
        id: Math.random().toString(36).substring(2, 9),
        title: this.taskForm.value.title,
        description: this.taskForm.value.description,
        deadline: this.taskForm.value.deadline,
        status: 'To Do',
        createdAt: new Date()
      };

      this.tasks.update(prev => [...prev, newTask]);
      this.closeModal();
    }
  }

  onDragStart(event: DragEvent, task: Task) {
    this.draggedTask.set(task);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', task.id);
    }
  }

  onDragOver(event: DragEvent, status: string) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.draggedOverStatus.set(status);
  }

  onDrop(event: DragEvent, status: any) {
    event.preventDefault();
    const task = this.draggedTask();
    if (task && task.status !== status) {
      this.tasks.update(prev =>
        prev.map(t => t.id === task.id ? { ...t, status: status } : t)
      );
    }
    this.draggedTask.set(null);
    this.draggedOverStatus.set(null);
  }
}
