import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-messages-list',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Messages</h2>
      </div>
      <div class="card chat-layout">
        <div class="sidebar-chat">
          <div class="search-box">Search messages...</div>
          <div class="chat-item active">
            <div class="avatar">👤</div>
            <div class="chat-info">
              <strong>Support</strong>
              <p>Welcome to CleanPro!</p>
            </div>
          </div>
        </div>
        <div class="main-chat">
          <div class="empty-chat">Select a conversation to start messaging</div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .chat-layout { display: flex; height: 600px; padding: 0; overflow: hidden; }
    .sidebar-chat { width: 300px; border-right: 1px solid var(--border); padding: 1rem; }
    .search-box { background: #f1f5f9; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1rem; }
    .chat-item { display: flex; gap: 0.75rem; padding: 1rem; border-radius: 8px; cursor: pointer; }
    .chat-item.active { background: #eff6ff; color: var(--primary); }
    .avatar { font-size: 1.5rem; }
    .chat-info strong { display: block; font-size: 0.875rem; }
    .chat-info p { font-size: 0.75rem; margin: 0; opacity: 0.8; }
    .main-chat { flex: 1; display: flex; align-items: center; justify-content: center; background: #fafafa; }
    .empty-chat { color: var(--text-muted); font-size: 0.875rem; }
  `]
})
export class MessagesListComponent { }
