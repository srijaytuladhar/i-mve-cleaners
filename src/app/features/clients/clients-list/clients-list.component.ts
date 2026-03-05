import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClientService } from '../../../core/services/client.service';
import { Client } from '../../../shared/models/models';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Client Management</h2>
        <button class="btn btn-primary" (click)="toggleForm()">
          {{ showForm() ? 'Close' : '+ Add Client' }}
        </button>
      </div>

      <!-- Add/Edit Client Form -->
      <div class="card form-card" *ngIf="showForm()">
        <h3>{{ editingClient() ? 'Edit Client' : 'Add New Client' }}</h3>
        <form [formGroup]="clientForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" formControlName="name" class="input-field" placeholder="John Smith">
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email" class="input-field" placeholder="john@example.com">
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" formControlName="phone" class="input-field" placeholder="+1 (555) 000-0000">
            </div>
            <div class="form-group">
              <label>Company</label>
              <input type="text" formControlName="company" class="input-field" placeholder="Acme Inc.">
            </div>
            <div class="form-group full-width">
              <label>Location / Address</label>
              <input type="text" formControlName="location" class="input-field" placeholder="123 Luxury Ave, Suite 100">
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="clientForm.invalid">
              {{ editingClient() ? 'Update' : 'Save' }} Client
            </button>
            <button type="button" class="btn btn-outline" (click)="toggleForm()">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Clients List -->
      <div class="card list-card">
        <div class="card-header">
          <h3>All Clients ({{ clients().length }})</h3>
        </div>
        
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Contact</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let client of clients()">
              <td>
                <div class="client-name">
                  <strong>{{ client.name }}</strong>
                </div>
              </td>
              <td>{{ client.company || '—' }}</td>
              <td>
                <div class="contact-info">
                  <span>📧 {{ client.email }}</span>
                  <span>📞 {{ client.phone }}</span>
                </div>
              </td>
              <td>{{ client.location }}</td>
              <td>
                <div class="action-buttons">
                  <button class="btn-icon edit" (click)="editClient(client)" title="Edit">✏️</button>
                  <button class="btn-icon danger" (click)="deleteClient(client.id)" title="Delete">🗑️</button>
                </div>
              </td>
            </tr>
            <tr *ngIf="clients().length === 0">
              <td colspan="5" class="empty-row">No clients found. Add your first client above.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .form-card { margin-bottom: 2rem; border-left: 4px solid var(--primary); }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-bottom: 1.5rem; }
    .full-width { grid-column: span 2; }
    .form-actions { display: flex; gap: 1rem; border-top: 1px solid var(--border); padding-top: 1.5rem; }
    
    .list-card { padding: 0; overflow: hidden; }
    .card-header { padding: 1.5rem; border-bottom: 1px solid var(--border); }
    .card-header h3 { margin: 0; }

    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { text-align: left; padding: 1rem 1.5rem; background: #f8fafc; border-bottom: 1px solid var(--border); font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); }
    .data-table td { padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border); font-size: 0.875rem; }
    
    .contact-info { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.75rem; }
    .empty-row { text-align: center; padding: 4rem !important; color: var(--text-muted); }
    
    .action-buttons { display: flex; gap: 0.5rem; }
    .btn-icon { background: none; border: none; cursor: pointer; opacity: 0.6; transition: opacity 0.2s; font-size: 1.1rem; }
    .btn-icon:hover { opacity: 1; }
    .btn-icon.edit:hover { color: var(--primary); }
    .btn-icon.danger:hover { color: var(--danger); }

    @media (max-width: 768px) {
      .form-grid { grid-template-columns: 1fr; }
      .full-width { grid-column: span 1; }
      .data-table thead { display: none; }
      .data-table tr { display: block; padding: 1rem; border-bottom: 2px solid var(--border); }
      .data-table td { display: block; padding: 0.5rem 0; border: none; }
    }
  `]
})
export class ClientsListComponent {
  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);

  clients = this.clientService.getClients();
  showForm = signal(false);
  editingClient = signal<Client | null>(null);
  clientForm: FormGroup;

  constructor() {
    this.clientForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      company: [''],
      location: ['', Validators.required]
    });
  }

  toggleForm() {
    if (this.showForm()) {
      this.closeForm();
    } else {
      this.showForm.set(true);
    }
  }

  closeForm() {
    this.showForm.set(false);
    this.editingClient.set(null);
    this.clientForm.reset();
  }

  editClient(client: Client) {
    this.editingClient.set(client);
    this.clientForm.patchValue(client);
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onSubmit() {
    if (this.clientForm.valid) {
      if (this.editingClient()) {
        const updatedClient: Client = {
          ...this.editingClient()!,
          ...this.clientForm.value
        };
        this.clientService.updateClient(updatedClient);
      } else {
        const newClient: Client = {
          ...this.clientForm.value,
          id: 'CL-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
          createdAt: new Date().toISOString()
        };
        this.clientService.addClient(newClient);
      }
      this.closeForm();
    }
  }

  deleteClient(id: string) {
    if (confirm('Are you sure you want to delete this client?')) {
      this.clientService.deleteClient(id);
    }
  }
}
