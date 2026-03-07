import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobService } from '../../../core/services/job.service';
import { CompanyService } from '../../../core/services/company.service';

@Component({
  selector: 'app-earnings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="earnings-container">
      <div class="page-header">
        <h2>Earnings History</h2>
      </div>

      <div class="stats-grid">
        <div class="card stat-card">
          <div class="stat-icon completed">✅</div>
          <div class="stat-info">
            <h3>Completed Jobs</h3>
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
        <div class="card stat-card">
          <div class="stat-icon tasks">📈</div>
          <div class="stat-info">
            <h3>Avg. Per Job</h3>
            <p class="stat-value">{{ company().currencySymbol }}{{ avgEarning() }}</p>
          </div>
        </div>
      </div>

      <div class="card history-card">
        <h3>Recent Transactions</h3>
        <table class="earnings-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let entry of history()">
              <td>{{ entry.date | date:'mediumDate' }}</td>
              <td>{{ entry.customerName }}</td>
              <td>Cleaning Service</td>
              <td class="amount-cell">{{ company().currencySymbol }}{{ entry.amount }}</td>
            </tr>
            <tr *ngIf="history().length === 0">
              <td colspan="4" class="empty-table">No earnings history yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 2rem; }
    .history-card h3 { margin: 0 0 1.5rem; font-size: 1.125rem; }
    .earnings-table { width: 100%; border-collapse: collapse; }
    .earnings-table th { text-align: left; padding: 1rem; border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; }
    .earnings-table td { padding: 1.25rem 1rem; border-bottom: 1px solid var(--border); font-size: 0.875rem; }
    .amount-cell { font-weight: 600; color: var(--success); }
    .empty-table { text-align: center; padding: 3rem; color: var(--text-muted); }
  `]
})
export class EarningsComponent {
  private jobService = inject(JobService);
  private companyService = inject(CompanyService);

  company = this.companyService.getCompanyDetails();
  stats = this.jobService.getStats();
  history = this.jobService.getEarningsHistory();
  avgEarning = computed(() => {
    const s: any = this.stats();
    return s.completedCount > 0 ? (s.totalEarnings / s.completedCount).toFixed(2) : '0';
  });
}
