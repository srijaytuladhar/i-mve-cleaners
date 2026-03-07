import { Component, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JobService } from '../../../core/services/job.service';
import { ClientService } from '../../../core/services/client.service';
import { CompanyService } from '../../../core/services/company.service';
import { AuthService } from '../../../core/services/auth.service';
import { Job, JobStatus } from '../../../shared/models/models';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="jobs-container">
      <div class="page-header">
        <div class="header-main">
          <h2>Cleaning Jobs</h2>
          <button class="btn btn-primary" (click)="toggleForm()">
            {{ showForm() ? 'Close' : '+ Add New Job' }}
          </button>
        </div>
        
        <div class="filters">
          <button (click)="setStatusFilter('All')" [class.active]="filter() === 'All'" class="filter-btn">All</button>
          <button (click)="setStatusFilter('Pending')" [class.active]="filter() === 'Pending'" class="filter-btn">Pending</button>
          <button (click)="setStatusFilter('In Progress')" [class.active]="filter() === 'In Progress'" class="filter-btn">In Progress</button>
          <button (click)="setStatusFilter('Completed')" [class.active]="filter() === 'Completed'" class="filter-btn">Completed</button>
        </div>
      </div>

      <!-- Relocated Job Creation Form -->
      <div class="card form-card mb-2" *ngIf="showForm()">
        <div class="card-header-flex">
          <h3>Create New Cleaning Job</h3>
          <span class="badge-outline">Assign to: {{ authService.currentUser()?.name }}</span>
        </div>
        
        <form [formGroup]="jobForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group full-width">
              <label>Link to Client</label>
              <select formControlName="clientId" class="input-field" (change)="onClientSelect($event)">
                <option value="">-- Select a Client --</option>
                <option *ngFor="let client of clients()" [value]="client.id">
                  {{ client.name }} ({{ client.company || 'Private' }})
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Customer Name</label>
              <input type="text" formControlName="customerName" class="input-field" placeholder="John Doe">
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" formControlName="phone" class="input-field" placeholder="555-0101">
            </div>
            <div class="form-group full-width">
              <label>Address</label>
              <input type="text" formControlName="address" class="input-field" placeholder="123 Maple St.">
            </div>

            <div class="form-group">
              <label>Cleaning Type</label>
              <select formControlName="cleaningType" class="input-field">
                <option value="Home">Home Cleaning</option>
                <option value="Office">Office Cleaning</option>
                <option value="Deep Cleaning">Deep Cleaning</option>
              </select>
            </div>
            <div class="form-group">
              <label>Schedule</label>
              <input type="datetime-local" formControlName="schedule" class="input-field">
            </div>
            <div class="form-group">
              <label>Price ($)</label>
              <input type="number" formControlName="price" class="input-field">
            </div>
            <div class="form-group">
              <label>Survey Info</label>
              <input type="text" formControlName="surveyDetails" class="input-field" placeholder="e.g. 2 Rooms">
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="jobForm.invalid">Create Job</button>
            <button type="button" class="btn btn-outline" (click)="toggleForm()">Cancel</button>
            <span *ngIf="successMsg()" class="success-msg text-success ml-2">{{ successMsg() }}</span>
          </div>
        </form>
      </div>

      <div class="card job-table-card">
        <table class="job-table">
          <thead>
            <tr>
              <th>Actions</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Schedule</th>
              <th>Status</th>
              <th>Price ({{ company().currencySymbol }})</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let job of filteredJobs()">
              <td>
                <a [routerLink]="['/jobs', job.id]" class="btn btn-outline btn-sm">Details</a>
              </td>
              <td>
                <div class="td-customer">
                  <span class="customer-name">{{ job.customerName }}</span>
                  <span class="customer-address">{{ job.address }}</span>
                </div>
              </td>
              <td>{{ job.cleaningType }}</td>
              <td>{{ job.schedule | date:'short' }}</td>
              <td>
                <div class="status-badge" [ngClass]="'status-' + job.status.toLowerCase().replace(' ', '')">
                  <span class="dot"></span>
                  {{ job.status }}
                </div>
              </td>
              <td class="price-cell">{{ company().currencySymbol }}{{ job.price }}</td>
            </tr>
            <tr *ngIf="filteredJobs().length === 0">
              <td colspan="6" class="empty-table">No jobs found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .jobs-container { max-width: 1000px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .header-main { display: flex; align-items: center; gap: 1.5rem; }
    .header-main h2 { margin: 0; }
    
    .filters { display: flex; gap: 0.5rem; background: #e2e8f0; padding: 0.25rem; border-radius: 8px; }
    .filter-btn { padding: 0.4rem 1rem; border-radius: 6px; border: none; background: transparent; cursor: pointer; font-size: 0.875rem; font-weight: 500; transition: all 0.2s; }
    .filter-btn.active { background: white; box-shadow: 0 1px 2px rgba(0,0,0,0.1); color: var(--primary); }
    
    .form-card { padding: 1.5rem; border-left: 4px solid var(--primary); }
    .card-header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .card-header-flex h3 { margin: 0; }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .full-width { grid-column: span 2; }
    .form-actions { display: flex; align-items: center; gap: 1rem; border-top: 1px solid var(--border); padding-top: 1rem; }
    .badge-outline { font-size: 0.75rem; padding: 0.25rem 0.5rem; border: 1px solid var(--border); border-radius: 4px; color: var(--text-muted); }

    .job-table { width: 100%; border-collapse: collapse; }
    .job-table th { text-align: left; padding: 1rem; border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .job-table td { padding: 1.25rem 1rem; border-bottom: 1px solid var(--border); font-size: 0.875rem; }
    .td-customer { display: flex; flex-direction: column; }
    .customer-name { font-weight: 600; }
    .customer-address { font-size: 0.75rem; color: var(--text-muted); }
    .price-cell { font-weight: 600; color: var(--success); }
    .btn-sm { padding: 0.4rem 0.75rem; font-size: 0.75rem; }
    .empty-table { text-align: center; padding: 3rem; color: var(--text-muted); }
    .mb-2 { margin-bottom: 2rem; }
    .ml-2 { margin-left: 1rem; }
    .text-success { color: var(--success); font-weight: 600; }

    @media (max-width: 768px) {
      .page-header { flex-direction: column; gap: 1.5rem; }
      .form-grid { grid-template-columns: 1fr; }
      .full-width { grid-column: span 1; }
    }
  `]
})
export class JobListComponent {
  private fb = inject(FormBuilder);
  private jobService = inject(JobService);
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);
  public authService = inject(AuthService);

  company = this.companyService.getCompanyDetails();

  jobs = this.jobService.getJobs();
  clients = this.clientService.getClients();
  filter = signal<string>('All');
  showForm = signal(false);
  successMsg = signal('');
  jobForm: FormGroup;

  constructor() {
    this.jobForm = this.fb.group({
      clientId: [''],
      customerName: ['', Validators.required],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      cleaningType: ['Home', Validators.required],
      schedule: ['', Validators.required],
      price: [100, [Validators.required, Validators.min(1)]],
      surveyDetails: [''],
      otherDetails: ['']
    });
  }

  filteredJobs = computed(() => {
    const currentFilter = this.filter();
    if (currentFilter === 'All') return this.jobs();
    return this.jobs().filter((j: Job) => j.status === currentFilter);
  });

  setStatusFilter(status: string) {
    this.filter.set(status);
  }

  toggleForm() {
    this.showForm.update(v => !v);
  }

  onClientSelect(event: any) {
    const clientId = event.target.value;
    const client = this.clients().find(c => c.id === clientId);
    if (client) {
      this.jobForm.patchValue({
        customerName: client.name,
        phone: client.phone,
        address: client.location
      });
    }
  }

  onSubmit() {
    if (this.jobForm.valid) {
      const formVal = this.jobForm.value;
      const newJob: Job = {
        id: 'JOB-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
        clientId: formVal.clientId,
        customerName: formVal.customerName,
        phone: formVal.phone,
        address: formVal.address,
        cleaningType: formVal.cleaningType,
        schedule: formVal.schedule,
        price: formVal.price,
        status: 'Pending',
        assignedCleanerId: this.authService.currentUser()?.id || '',
        instructions: formVal.otherDetails,
        surveyDetails: formVal.surveyDetails,
        otherDetails: formVal.otherDetails,
        quoteInfo: {
          pricingTemplate: 'Standard',
          serviceTemplate: 'Basic',
          invoiceId: 'INV-' + Date.now().toString().slice(-6),
          isVatExempt: false
        }
      };

      this.jobService.addJob(newJob);
      this.successMsg.set('Job created successfully!');
      this.jobForm.reset({ cleaningType: 'Home', price: 100 });

      setTimeout(() => {
        this.successMsg.set('');
        this.showForm.set(false);
      }, 2000);
    }
  }
}
