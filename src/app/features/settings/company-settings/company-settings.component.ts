import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyService } from '../../../core/services/company.service';
import { CompanyDetail } from '../../../shared/models/models';

@Component({
  selector: 'app-company-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="settings-card card">
      <div class="card-header">
        <h3>Company Profile</h3>
        <p>This information appears on your quotations and invoices.</p>
      </div>

      <form [formGroup]="companyForm" (ngSubmit)="onSubmit()">
        <div class="form-section">
          <label>Company Logo</label>
          <div class="logo-upload-container">
            <div class="logo-preview" *ngIf="logoPreview()">
              <img [src]="logoPreview()" alt="Company Logo">
              <button type="button" class="remove-logo" (click)="removeLogo()">×</button>
            </div>
            <div class="upload-placeholder" *ngIf="!logoPreview()" (click)="logoInput.click()">
              <span>📁 Upload Logo</span>
            </div>
            <input type="file" #logoInput (change)="onFileSelected($event)" accept="image/*" hidden>
            <p class="help-text">JPG or PNG. Max 500KB recommended.</p>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group full-width">
            <label>Company Name</label>
            <input type="text" formControlName="name" class="input-field" placeholder="e.g. Gurkha Cleaners Services">
          </div>

          <div class="form-group">
            <label>Business Email</label>
            <input type="email" formControlName="email" class="input-field" placeholder="billing@company.com">
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" formControlName="phone" class="input-field" placeholder="+1 555-0000">
          </div>

          <div class="form-group full-width">
            <label>Business Address</label>
            <input type="text" formControlName="address" class="input-field" placeholder="123 Street, City, Country">
          </div>

          <div class="form-group">
            <label>Currency Symbol</label>
            <div class="currency-entry">
              <input type="text" formControlName="currencySymbol" class="input-field" placeholder="$">
              <div class="symbol-suggestions">
                <button type="button" *ngFor="let s of ['$', '£', '€', 'Rs', '¥']" (click)="setCurrency(s)" class="suggestion-btn">{{ s }}</button>
              </div>
            </div>
          </div>

          <div class="form-group full-width">
            <label>Additional Details (Footer/Notes)</label>
            <textarea formControlName="details" class="input-field" rows="3" placeholder="Tax ID, Bank Details, or Tagline..."></textarea>
          </div>
        </div>

        <div class="form-footer">
          <button type="submit" class="btn btn-primary" [disabled]="companyForm.invalid">Save Changes</button>
          <span *ngIf="saveSuccess()" class="success-msg">✅ Settings saved!</span>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .settings-card { padding: 2rem; max-width: 800px; }
    .card-header { margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem; }
    .card-header h3 { margin: 0 0 0.5rem; }
    .card-header p { margin: 0; color: var(--text-muted); font-size: 0.875rem; }

    .form-section { margin-bottom: 2rem; }
    .logo-upload-container { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
    .logo-preview { position: relative; width: 120px; height: 120px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
    .logo-preview img { width: 100%; height: 100%; object-fit: contain; background: #f8fafc; }
    .upload-placeholder { width: 120px; height: 120px; border: 2px dashed var(--border); border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-muted); font-size: 0.8125rem; transition: border-color 0.2s; }
    .upload-placeholder:hover { border-color: var(--primary); color: var(--primary); }
    .remove-logo { position: absolute; top: 4px; right: 4px; background: rgba(239, 68, 68, 0.9); color: white; border: none; border-radius: 50%; width: 20px; height: 20px; cursor: pointer; font-size: 14px; line-height: 1; }
    .help-text { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; }

    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.25rem; }
    .full-width { grid-column: span 2; }
    
    .currency-entry { display: flex; flex-direction: column; gap: 0.5rem; }
    .symbol-suggestions { display: flex; gap: 0.5rem; margin-top: 0.25rem; }
    .suggestion-btn { 
      padding: 0.25rem 0.5rem; 
      border: 1px solid var(--border); 
      background: white; 
      border-radius: 4px; 
      cursor: pointer; 
      font-size: 0.75rem;
      transition: all 0.2s;
    }
    .suggestion-btn:hover { border-color: var(--primary); color: var(--primary); }
    
    .form-footer { margin-top: 2rem; display: flex; align-items: center; gap: 1.5rem; border-top: 1px solid var(--border); padding-top: 1.5rem; }
    .success-msg { color: var(--success); font-weight: 600; font-size: 0.875rem; }

    @media (max-width: 640px) {
      .form-grid { grid-template-columns: 1fr; }
      .full-width { grid-column: span 1; }
    }
  `]
})
export class CompanySettingsComponent {
  private fb = inject(FormBuilder);
  private companyService = inject(CompanyService);

  companyForm: FormGroup;
  logoPreview = signal<string>('');
  saveSuccess = signal(false);

  constructor() {
    const current = this.companyService.getCompanyDetails()();
    this.companyForm = this.fb.group({
      name: [current.name, Validators.required],
      email: [current.email || ''],
      phone: [current.phone || ''],
      address: [current.address || '', Validators.required],
      details: [current.details || ''],
      currencySymbol: [current.currencySymbol || '$', Validators.required]
    });
    this.logoPreview.set(current.logo);
  }

  setCurrency(symbol: string) {
    this.companyForm.patchValue({ currencySymbol: symbol });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.logoPreview.set(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo() {
    this.logoPreview.set('');
  }

  onSubmit() {
    if (this.companyForm.valid) {
      const details: CompanyDetail = {
        ...this.companyForm.value,
        logo: this.logoPreview()
      };
      this.companyService.updateCompanyDetails(details);
      this.saveSuccess.set(true);
      setTimeout(() => this.saveSuccess.set(false), 3000);
    }
  }
}
