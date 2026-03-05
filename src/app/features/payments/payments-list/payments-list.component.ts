import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-payments-list',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Payments</h2>
        <div class="stats-row">
          <span class="badge badge-success">Earned: $2,450</span>
          <span class="badge badge-pending">Pending: $120</span>
        </div>
      </div>
      <div class="card">
        <div class="empty-state">
          <div class="icon">💳</div>
          <h3>Payment Processing</h3>
          <p>Securely handle invoices and payouts for your services.</p>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .stats-row { display: flex; gap: 1rem; }
    .empty-state { text-align: center; padding: 4rem 2rem; }
    .icon { font-size: 3rem; margin-bottom: 1rem; }
  `]
})
export class PaymentsListComponent { }
