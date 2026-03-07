import { Component, computed, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { JobService } from '../../../core/services/job.service';
import { CompanyService } from '../../../core/services/company.service';
import { Job } from '../../../shared/models/models';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="detail-container" *ngIf="job() as j">
      <div class="page-header">
        <div class="header-main">
          <a routerLink="/jobs" class="back-link">← Back to Jobs</a>
          <div class="title-with-status">
            <h2>Job #{{ j.id }}</h2>
            <div class="status-badge" [ngClass]="'status-' + j.status.toLowerCase().replace(' ', '')">
                <span class="dot"></span>
                {{ j.status }}
            </div>
          </div>
        </div>
        <div class="header-actions">
            <button *ngIf="!isEditing()" class="btn btn-outline btn-sm" (click)="toggleEdit()">
                ✏️ Edit Job
            </button>
        </div>
      </div>

      <!-- Main Detail View (Read Only) -->
      <div class="detail-grid" *ngIf="!showQuote() && !isEditing()">
        <!-- Section: Client Information -->
        <div class="card detail-card">
          <div class="card-title">
            <span class="t-icon">👥</span> Client Information
          </div>
          <div class="info-row">
            <span class="label">Name</span>
            <span class="value">{{ j.customerName }}</span>
          </div>
          <div class="info-row">
            <span class="label">Phone</span>
            <span class="value">{{ j.phone }}</span>
          </div>
          <div class="info-row">
            <span class="label">Address</span>
            <span class="value">{{ j.address }}</span>
          </div>
        </div>

        <!-- Section: Job Details -->
        <div class="card detail-card">
          <div class="card-title">
            <span class="t-icon">🧹</span> Job Details
          </div>
          <div class="info-row">
            <span class="label">Service Type</span>
            <span class="value">{{ j.cleaningType }}</span>
          </div>
          <div class="info-row">
            <span class="label">Price</span>
            <span class="value">{{ company().currencySymbol }}{{ j.price }}</span>
          </div>
          <div class="info-row">
            <span class="label">Scheduled</span>
            <span class="value">{{ j.schedule | date:'medium' }}</span>
          </div>
        </div>

        <!-- Section: Survey Details -->
        <div class="card detail-card">
          <div class="card-title">
            <span class="t-icon">🔍</span> Survey Details
          </div>
          <p class="section-text">{{ j.surveyDetails || 'No survey details provided.' }}</p>
        </div>

        <!-- Section: Other Details -->
        <div class="card detail-card">
          <div class="card-title">
            <span class="t-icon">📝</span> Other Details
          </div>
          <p class="section-text">{{ j.otherDetails || j.instructions || 'No other details.' }}</p>
        </div>

        <!-- Section: Quote Summary -->
        <div class="card detail-card full-width" *ngIf="j.quoteInfo">
          <div class="card-title quote-title-flex">
            <span><span class="t-icon">💰</span> Quotation Summary</span>
            <button class="btn btn-primary btn-xs" (click)="toggleQuoteView()">View Full Quotation</button>
          </div>
          <div class="quote-summary">
            <div class="q-item">
                <span class="q-label">Pricing</span>
                <span class="q-val badge-outline">{{ j.quoteInfo.pricingTemplate }}</span>
            </div>
            <div class="q-item">
                <span class="q-label">Service</span>
                <span class="q-val badge-outline">{{ j.quoteInfo.serviceTemplate }}</span>
            </div>
            <div class="q-item">
                <span class="q-label">Invoice</span>
                <span class="q-val">#{{ j.quoteInfo.invoiceId }}</span>
            </div>
            <div class="q-item">
                <span class="q-label">VAT</span>
                <span class="q-val" [class.text-success]="j.quoteInfo.isVatExempt">
                    {{ j.quoteInfo.isVatExempt ? 'Exempt ✅' : 'Standard' }}
                </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Edit Mode Form -->
      <div class="edit-container" *ngIf="isEditing()">
        <form [formGroup]="editForm" (ngSubmit)="saveEdit()">
          <div class="detail-grid">
            <div class="card detail-card">
              <div class="card-title">✏️ Service & Pricing</div>
              <div class="form-group mb-1">
                <label>Job Price ({{ company().currencySymbol }})</label>
                <input type="number" formControlName="price" class="input-field">
              </div>
              <div class="form-group">
                <label>Cleaning Type</label>
                <select formControlName="cleaningType" class="input-field">
                  <option value="Home">Home Cleaning</option>
                  <option value="Office">Office Cleaning</option>
                  <option value="Deep Cleaning">Deep Cleaning</option>
                </select>
              </div>
            </div>

            <div class="card detail-card" formGroupName="quoteInfo">
              <div class="card-title">📄 Quotation Settings</div>
              <div class="form-group mb-1">
                <label>Pricing Template</label>
                <select formControlName="pricingTemplate" class="input-field">
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div class="form-group mb-1">
                <label>Service Template</label>
                <select formControlName="serviceTemplate" class="input-field">
                  <option value="Basic">Basic</option>
                  <option value="Full">Full</option>
                  <option value="Subscription">Monthly</option>
                  <option value="Hourly">Hourly</option>
                </select>
              </div>
              <div class="form-group checkbox-group">
                <label class="toggle-label">
                  <input type="checkbox" formControlName="isVatExempt">
                  <span>VAT Exempt</span>
                </label>
              </div>
            </div>

            <div class="card detail-card">
               <div class="card-title">🔍 Survey & Notes</div>
               <div class="form-group mb-1">
                 <label>Survey Details</label>
                 <textarea formControlName="surveyDetails" class="input-field" rows="3"></textarea>
               </div>
               <div class="form-group">
                 <label>Other Details</label>
                 <textarea formControlName="otherDetails" class="input-field" rows="3"></textarea>
               </div>
            </div>

            <div class="card detail-card">
               <div class="card-title">👥 Customer Overrides</div>
               <div class="form-group mb-1">
                 <label>Name</label>
                 <input type="text" formControlName="customerName" class="input-field">
               </div>
               <div class="form-group">
                 <label>Address</label>
                 <input type="text" formControlName="address" class="input-field">
               </div>
            </div>
          </div>

          <div class="form-actions-card card">
            <button type="submit" class="btn btn-primary" [disabled]="editForm.invalid">Save Changes</button>
            <button type="button" class="btn btn-outline" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="quotation-print-view" *ngIf="showQuote() && !isEditing()">
        <div class="card quote-card">
            <div class="quote-header">
                <div class="brand">
                    <div class="brand-logo-container">
                        <img *ngIf="company().logo" [src]="company().logo" class="company-logo-img">
                        <span *ngIf="!company().logo" class="brand-logo-fallback">✨</span>
                    </div>
                    <div class="brand-info">
                        <strong>{{ company().name }}</strong>
                        <p>{{ company().details }}</p>
                        <small>{{ company().address }}</small>
                    </div>
                </div>
                <div class="quote-meta">
                    <button class="btn btn-outline btn-xs mb-1 edit-btn-inline" (click)="toggleEdit()">✏️ Edit</button>
                    <p><strong>Invoice ID:</strong> {{ j.quoteInfo?.invoiceId }}</p>
                    <p><strong>Date:</strong> {{ currentTimestamp | date:'mediumDate' }}</p>
                </div>
            </div>

            <div class="quote-body">
                <div class="billing-grid">
                    <div class="bill-to">
                        <small>Bill To:</small>
                        <h3>{{ j.customerName }}</h3>
                        <p>{{ j.address }}</p>
                        <p>{{ j.phone }}</p>
                    </div>
                </div>

                <table class="quote-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Template</th>
                            <th class="text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <strong>{{ j.cleaningType }} Cleaning</strong>
                                <p class="sub-text">{{ j.surveyDetails }}</p>
                            </td>
                            <td>{{ j.quoteInfo?.serviceTemplate }} / {{ j.quoteInfo?.pricingTemplate }}</td>
                            <td class="text-right">{{ company().currencySymbol }}{{ j.price | number:'1.2-2' }}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="totals-section">
                    <div class="total-row">
                        <span>Subtotal:</span>
                        <span>{{ company().currencySymbol }}{{ j.price | number:'1.2-2' }}</span>
                    </div>
                    <div class="total-row">
                        <span>VAT ({{ j.quoteInfo?.isVatExempt ? 'Exempt' : '15%' }}):</span>
                        <span>{{ company().currencySymbol }}{{ (j.quoteInfo?.isVatExempt ? 0 : j.price * 0.15) | number:'1.2-2' }}</span>
                    </div>
                    <div class="total-row grand-total">
                        <span>Grand Total:</span>
                        <span>{{ company().currencySymbol }}{{ (j.quoteInfo?.isVatExempt ? j.price : j.price * 1.15) | number:'1.2-2' }}</span>
                    </div>
                </div>
            </div>
            
            <div class="quote-footer">
                <p>Thank you for choosing Gurkha Cleaners! This quotation is valid for 30 days.</p>
            </div>
        </div>
      </div>

      <div class="action-footer card" *ngIf="!showQuote() && !isEditing()">
        <button *ngIf="j.status === 'Pending'" (click)="updateStatus('In Progress')" class="btn btn-primary">Start Job</button>
        <button *ngIf="j.status === 'In Progress'" (click)="updateStatus('Completed')" class="btn btn-primary">Mark as Completed</button>
        <span *ngIf="j.status === 'Completed'" class="completed-msg">✨ This job has been successfully completed.</span>
      </div>
    </div>
  `,
  styles: [`
    .detail-container { width: 100%; margin: 0; padding-bottom: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .back-link { display: block; color: var(--text-muted); text-decoration: none; font-size: 0.875rem; margin-bottom: 0.5rem; }
    .header-main h2 { margin: 0; }
    .title-with-status { display: flex; align-items: center; gap: 1rem; }
    .mr-2 { margin-right: 0.75rem; }
    
    .detail-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 2rem; }
    .detail-card { padding: 1.5rem; }
    .card-title { font-size: 0.9375rem; font-weight: 700; color: var(--text-main); margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem; }
    .quote-title-flex { justify-content: space-between; align-items: center; }
    .t-icon { font-size: 1.1rem; }
    .full-width { grid-column: span 2; }
    
    .info-row { display: flex; justify-content: space-between; padding: 0.625rem 0; border-bottom: 1px dotted var(--border); }
    .info-row:last-child { border-bottom: none; }
    .label { color: var(--text-muted); font-size: 0.8125rem; }
    .value { font-weight: 600; font-size: 0.875rem; }
    .section-text { color: var(--text-main); font-size: 0.875rem; line-height: 1.6; }
    
    .quote-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .q-item { display: flex; flex-direction: column; gap: 0.5rem; }
    .q-label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600; }
    .q-val { font-weight: 600; font-size: 0.875rem; }
    .badge-outline { border: 1px solid var(--primary); color: var(--primary); padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.75rem; display: inline-block; width: fit-content; }
    .text-success { color: var(--success); }

    .mb-1 { margin-bottom: 1rem; }
    .checkbox-group { margin-top: 1rem; }
    .toggle-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.875rem; font-weight: 600; }
    .form-actions-card { display: flex; justify-content: center; gap: 1.5rem; padding: 1.5rem; }

    /* Quote View Styles */
    .quote-card { background: #fff; padding: 3rem; border: 1px solid var(--border); border-top: 6px solid var(--primary); }
    .quote-header { display: flex; justify-content: space-between; margin-bottom: 3rem; }
    .brand { display: flex; gap: 1.25rem; align-items: center; }
    .brand-logo-container { width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; }
    .company-logo-img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .brand-logo-fallback { font-size: 3rem; }
    .brand-info strong { font-size: 1.25rem; display: block; margin-bottom: 0.25rem; }
    .brand-info p { margin: 0; color: var(--text-main); font-size: 0.875rem; font-weight: 500; }
    .brand-info small { color: var(--text-muted); font-size: 0.75rem; display: block; margin-top: 0.25rem; }
    .quote-meta { display: flex; flex-direction: column; align-items: flex-end; }
    .quote-meta p { margin: 0.25rem 0; font-size: 0.875rem; text-align: right; }
    .edit-btn-inline { font-size: 0.7rem; padding: 0.2rem 0.5rem; }
    .btn-xs { padding: 0.25rem 0.5rem; font-size: 0.75rem; }
    
    .billing-grid { margin-bottom: 3rem; }
    .bill-to small { color: var(--text-muted); text-transform: uppercase; font-weight: 700; font-size: 0.6875rem; letter-spacing: 1px; }
    .bill-to h3 { margin: 0.5rem 0; }
    .bill-to p { margin: 0.25rem 0; color: var(--text-muted); }

    .quote-table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; }
    .quote-table th { text-align: left; padding: 1rem; background: #f8fafc; font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
    .quote-table td { padding: 1.5rem 1rem; border-bottom: 1px solid var(--border); }
    .sub-text { font-size: 0.75rem; color: var(--text-muted); margin: 0.5rem 0 0; }
    .text-right { text-align: right; }
    
    .totals-section { margin-left: auto; width: 300px; display: flex; flex-direction: column; gap: 1rem; }
    .total-row { display: flex; justify-content: space-between; font-size: 0.9375rem; }
    .grand-total { border-top: 2px solid var(--border); padding-top: 1rem; font-weight: 700; font-size: 1.125rem; color: var(--primary); }
    
    .quote-footer { margin-top: 4rem; padding-top: 1.5rem; border-top: 1px solid var(--border); text-align: center; color: var(--text-muted); font-size: 0.8125rem; }

    .action-footer { display: flex; justify-content: center; padding: 1.5rem; }
    .completed-msg { color: var(--success); font-weight: 600; }
    
    @media (max-width: 768px) {
      .detail-grid { grid-template-columns: 1fr; }
      .full-width { grid-column: span 1; }
      .quote-summary { grid-template-columns: repeat(2, 1fr); }
      .quote-card { padding: 1.5rem; }
      .quote-header { flex-direction: column; gap: 1.5rem; }
      .quote-meta p { text-align: left; }
    }
  `]
})
export class JobDetailComponent {
  private route = inject(ActivatedRoute);
  private jobService = inject(JobService);
  private companyService = inject(CompanyService);
  private fb = inject(FormBuilder);

  jobId = this.route.snapshot.params['id'];
  job = this.jobService.getJobById(this.jobId);
  company = this.companyService.getCompanyDetails();
  showQuote = signal(false);
  isEditing = signal(false);
  currentTimestamp = new Date();

  editForm: FormGroup;

  constructor() {
    this.editForm = this.fb.group({
      customerName: ['', Validators.required],
      address: ['', Validators.required],
      cleaningType: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      surveyDetails: [''],
      otherDetails: [''],
      quoteInfo: this.fb.group({
        pricingTemplate: [''],
        serviceTemplate: [''],
        isVatExempt: [false]
      })
    });

    // Patch form when job changes/loads
    effect(() => {
      const j = this.job();
      if (j) {
        this.editForm.patchValue({
          customerName: j.customerName,
          address: j.address,
          cleaningType: j.cleaningType,
          price: j.price,
          surveyDetails: j.surveyDetails,
          otherDetails: j.otherDetails || j.instructions,
          quoteInfo: {
            pricingTemplate: j.quoteInfo?.pricingTemplate,
            serviceTemplate: j.quoteInfo?.serviceTemplate,
            isVatExempt: j.quoteInfo?.isVatExempt
          }
        });
      }
    });
  }

  toggleQuoteView() {
    this.showQuote.update(v => !v);
  }

  toggleEdit() {
    this.isEditing.set(true);
    this.showQuote.set(false);
  }

  cancelEdit() {
    this.isEditing.set(false);
    // Values will reset automatically on next effect run or stay same if job didn't change
  }

  saveEdit() {
    if (this.editForm.valid) {
      const currentJob = this.job();
      if (currentJob) {
        const formVal = this.editForm.value;
        const updatedJob: Job = {
          ...currentJob,
          customerName: formVal.customerName,
          address: formVal.address,
          cleaningType: formVal.cleaningType,
          price: formVal.price,
          surveyDetails: formVal.surveyDetails,
          otherDetails: formVal.otherDetails,
          instructions: formVal.otherDetails,
          quoteInfo: {
            ...currentJob.quoteInfo,
            ...formVal.quoteInfo
          } as any
        };
        this.jobService.updateJob(updatedJob);
        this.isEditing.set(false);
      }
    }
  }

  updateStatus(status: any) {
    this.jobService.updateJobStatus(this.jobId, status);
  }
}
