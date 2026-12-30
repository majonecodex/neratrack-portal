import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectStatus } from '../../../core/models/project.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="statusClass">
      <span class="dot"></span>
      {{ status }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    .planning { background: #f1f5f9; color: #475569; }
    .dev { background: #e0f2fe; color: #0369a1; }
    .uat { background: #fef3c7; color: #b45309; }
    .completed { background: #dcfce7; color: #15803d; }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: ProjectStatus;

  get statusClass(): string {
    switch (this.status) {
      case 'Planning': return 'planning';
      case 'In Development': return 'dev';
      case 'UAT': return 'uat';
      case 'Completed': return 'completed';
    }
  }
}