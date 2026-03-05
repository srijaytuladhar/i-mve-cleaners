import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-quote-details',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="card">
      <h3>Quote Details</h3>
      <div class="quote-header">
        <span class="quote-id">#QT-2026-001</span>
        <span class="badge badge-pending">Draft</span>
      </div>
      <div class="quote-info">
        <p>Estimate for Premium Cleaning Package</p>
        <div class="price-row">
          <span>Total Estimate:</span>
          <strong>$450.00</strong>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .quote-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .quote-id { font-weight: 700; font-size: 1.125rem; }
    .price-row { margin-top: 1rem; display: flex; justify-content: space-between; font-size: 1.125rem; }
  `]
})
export class QuoteDetailsComponent { }
