import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-email-canvas',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="card canvas-card">
      <div class="canvas-header">
        <h3>Email Canvas Builder</h3>
        <button class="btn btn-primary">Save Design</button>
      </div>
      <div class="builder-layout">
        <div class="widgets-panel">
          <div class="widget" *ngFor="let w of ['Text', 'Image', 'Button', 'Divider']">{{w}}</div>
        </div>
        <div class="canvas-area">
          <div class="canvas-placeholder">Drag widgets here to build your email</div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .canvas-card { height: 600px; display: flex; flex-direction: column; }
    .canvas-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .builder-layout { flex: 1; display: flex; gap: 1.5rem; }
    .widgets-panel { width: 200px; display: flex; flex-direction: column; gap: 0.75rem; }
    .widget { padding: 1rem; background: #f8fafc; border: 1px solid var(--border); border-radius: 8px; cursor: move; font-size: 0.875rem; }
    .canvas-area { flex: 1; border: 2px dashed var(--border); border-radius: 12px; display: flex; align-items: center; justify-content: center; background: #fff; }
    .canvas-placeholder { color: var(--text-muted); font-size: 0.875rem; }
    h3 { margin: 0; }
  `]
})
export class EmailCanvasComponent { }
