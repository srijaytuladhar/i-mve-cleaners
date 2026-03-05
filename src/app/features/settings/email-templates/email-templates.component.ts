import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-email-templates',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="card">
      <h3>Email Templates</h3>
      <p>Manage your custom email notifications for clients.</p>
      <div class="template-list">
        <div class="template-item card" *ngFor="let t of ['Booking Confirmation', 'Job Completed', 'Review Request']">
          <span>{{t}}</span>
          <button class="btn btn-outline btn-sm">Edit</button>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .template-list { margin-top: 1.5rem; display: grid; gap: 1rem; }
    .template-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem; }
    h3 { margin-top: 0; }
  `]
})
export class EmailTemplatesComponent { }
