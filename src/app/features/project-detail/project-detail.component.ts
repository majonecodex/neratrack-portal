import { Component, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import {
  ClientProject,
  Milestone,
  PriorityLevel,
  ProjectStatus,
} from '../../core/models/project.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent],
  template: `
    <a routerLink="/dashboard" class="back-link">&larr; Back to Dashboard</a>

    @if (toastMessage()) {
      <div class="toast" role="status" aria-live="polite">{{ toastMessage() }}</div>
    }

    @if (loading()) {
      <div class="loading-box">Loading project details...</div>
    } @else if (error()) {
      <div class="state-box">
        <div class="alert-error">{{ error() }}</div>
        <button type="button" class="btn btn-primary" (click)="loadProject()">Retry</button>
      </div>
    } @else if (project(); as p) {
      @if (actionError()) {
        <div class="alert-error">{{ actionError() }}</div>
      }

      <header class="detail-header">
        <div>
          <span class="client-name">{{ p.clientName }}</span>
          <h1>{{ p.name }}</h1>
          <p class="description">{{ p.description }}</p>
        </div>
        <app-status-badge [status]="p.status" />
      </header>

      <section class="meta-grid">
        <div class="meta-card">
          <span class="meta-label">Target Deadline</span>
          <span class="meta-value">{{ p.deadline }}</span>
        </div>
        <div class="meta-card">
          <span class="meta-label">Milestone Progress</span>
          <span class="meta-value">{{ progress() }}% ({{ completedMilestones() }}/{{ p.milestones.length }})</span>
        </div>
        <div class="meta-card">
          <span class="meta-label">Change Requests</span>
          <span class="meta-value">{{ p.changeRequests.length }}</span>
        </div>
      </section>

      <div class="progress-bar" aria-label="Milestone progress">
        <div class="progress-fill" [style.width.%]="progress()"></div>
      </div>

      <section class="panel">
        <h2>Tech Stack</h2>
        <div class="tech-tags">
          @for (tech of p.techStack; track tech) {
            <span class="tag">{{ tech }}</span>
          }
        </div>
      </section>

      <section class="panel">
        <h2>Update Project Status</h2>
        <div class="status-form">
          <select
            class="select-input"
            [ngModel]="selectedStatus()"
            (ngModelChange)="selectedStatus.set($event)"
            [disabled]="saving()"
            aria-label="Project status">
            @for (status of statuses; track status) {
              <option [ngValue]="status">{{ status }}</option>
            }
          </select>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="saving() || selectedStatus() === p.status"
            (click)="saveStatus()">
            {{ saving() ? 'Saving...' : 'Save Status' }}
          </button>
        </div>
      </section>

      <section class="panel">
        <h2>Milestones</h2>
        <ul class="milestone-list">
          @for (milestone of p.milestones; track milestone.id) {
            <li class="milestone-item" [class.done]="milestone.completed">
              <label>
                <input
                  type="checkbox"
                  [checked]="milestone.completed"
                  [disabled]="saving()"
                  (change)="toggleMilestone(milestone, $any($event.target).checked)" />
                <span class="milestone-title">{{ milestone.title }}</span>
              </label>
              <span class="milestone-date">Due: {{ milestone.dueDate }}</span>
            </li>
          } @empty {
            <li class="empty-note">No milestones defined for this project.</li>
          }
        </ul>
      </section>

      <section class="panel">
        <h2>Change Requests</h2>
        <div class="cr-list">
          @for (cr of p.changeRequests; track cr.id) {
            <article class="cr-card">
              <div class="cr-top">
                <h3>{{ cr.title }}</h3>
                <span class="priority" [ngClass]="priorityClass(cr.priority)">{{ cr.priority }}</span>
              </div>
              <p class="cr-desc">{{ cr.description }}</p>
              <span class="cr-date">Submitted: {{ cr.submittedAt }}</span>
            </article>
          } @empty {
            <p class="empty-note">No change requests submitted for this project.</p>
          }
        </div>
      </section>
    }
  `,
  styles: [`
    :host { display: block; }
    .back-link { display: inline-block; margin-bottom: 1.25rem; color: #0d9488; font-weight: 600; font-size: 0.9rem; text-decoration: none; }
    .back-link:hover { text-decoration: underline; }
    .loading-box, .state-box { text-align: center; padding: 3rem; background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 12px; color: #64748b; }
    .toast {
      position: fixed; right: 1.5rem; bottom: 1.5rem; z-index: 30;
      background: #0f766e; color: #ffffff; padding: 10px 16px; border-radius: 8px;
      font-size: 0.88rem; font-weight: 600; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);
      animation: toast-in 0.2s ease-out;
    }
    @keyframes toast-in {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .alert-error { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 12px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-weight: 500; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.5rem; }
    .client-name { font-size: 0.78rem; font-weight: 600; color: #0d9488; text-transform: uppercase; letter-spacing: 0.03em; }
    h1 { margin: 4px 0 8px; font-size: 1.6rem; color: #0f172a; }
    .description { margin: 0; color: #475569; font-size: 0.95rem; line-height: 1.5; max-width: 720px; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
    .meta-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.9rem 1.1rem; display: flex; flex-direction: column; gap: 4px; }
    .meta-label { font-size: 0.78rem; color: #64748b; font-weight: 500; }
    .meta-value { font-size: 1.05rem; font-weight: 700; color: #0f172a; }
    .progress-bar { height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin-bottom: 1.5rem; }
    .progress-fill { height: 100%; background: #0d9488; transition: width 0.25s ease; }
    .panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.25rem 1.35rem; margin-bottom: 1.25rem; }
    .panel h2 { margin: 0 0 0.9rem; font-size: 1.05rem; color: #0f172a; }
    .tech-tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag { background: #f8fafc; border: 1px solid #e2e8f0; color: #334155; padding: 3px 8px; border-radius: 6px; font-size: 0.78rem; font-weight: 500; }
    .status-form { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
    .select-input { padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.9rem; background: #ffffff; color: #0f172a; }
    .select-input:focus { outline: none; border-color: #0d9488; }
    .btn { padding: 8px 16px; border-radius: 8px; font-size: 0.88rem; font-weight: 600; cursor: pointer; border: 1px solid transparent; }
    .btn-primary { background: #0d9488; color: #ffffff; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .milestone-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.65rem; }
    .milestone-item { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.65rem 0.8rem; border: 1px solid #e2e8f0; border-radius: 8px; }
    .milestone-item label { display: flex; align-items: center; gap: 0.65rem; cursor: pointer; }
    .milestone-item input { width: 16px; height: 16px; accent-color: #0d9488; }
    .milestone-title { font-size: 0.9rem; color: #0f172a; font-weight: 500; }
    .milestone-item.done .milestone-title { color: #64748b; text-decoration: line-through; }
    .milestone-date { font-size: 0.8rem; color: #64748b; white-space: nowrap; }
    .cr-list { display: flex; flex-direction: column; gap: 0.85rem; }
    .cr-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.9rem 1rem; background: #f8fafc; }
    .cr-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; margin-bottom: 0.4rem; }
    .cr-top h3 { margin: 0; font-size: 0.95rem; color: #0f172a; }
    .cr-desc { margin: 0 0 0.5rem; font-size: 0.86rem; color: #475569; line-height: 1.45; }
    .cr-date { font-size: 0.78rem; color: #64748b; }
    .priority { padding: 2px 8px; border-radius: 999px; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; white-space: nowrap; }
    .priority.low { background: #f1f5f9; color: #475569; }
    .priority.medium { background: #fef3c7; color: #b45309; }
    .priority.high { background: #fee2e2; color: #b91c1c; }
    .empty-note { margin: 0; color: #64748b; font-size: 0.88rem; }
  `],
})
export class ProjectDetailComponent implements OnInit, OnDestroy {
  private projectService = inject(ProjectService);
  private route = inject(ActivatedRoute);
  private toastTimer?: ReturnType<typeof setTimeout>;

  project = signal<ClientProject | null>(null);
  loading = signal<boolean>(true);
  saving = signal<boolean>(false);
  error = signal<string | null>(null);
  actionError = signal<string | null>(null);
  selectedStatus = signal<ProjectStatus>('Planning');
  toastMessage = signal<string | null>(null);

  readonly statuses: ProjectStatus[] = ['Planning', 'In Development', 'UAT', 'Completed'];

  completedMilestones = computed(() =>
    (this.project()?.milestones ?? []).filter(m => m.completed).length
  );

  progress = computed(() => {
    const milestones = this.project()?.milestones ?? [];
    if (!milestones.length) return 0;
    return Math.round((this.completedMilestones() / milestones.length) * 100);
  });

  ngOnInit(): void {
    this.loadProject();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => this.toastMessage.set(null), 2500);
  }

  loadProject(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Project ID is missing from the URL.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.actionError.set(null);

    this.projectService.getProjectById(id).subscribe({
      next: (data) => {
        this.project.set(data);
        this.selectedStatus.set(data.status);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  saveStatus(): void {
    const current = this.project();
    if (!current) return;
    const status = this.selectedStatus();
    if (status === current.status) return;

    this.saving.set(true);
    this.actionError.set(null);

    this.projectService.updateProject(current.id, { status }).subscribe({
      next: (updated) => {
        this.project.set(updated);
        this.selectedStatus.set(updated.status);
        this.saving.set(false);
        this.showToast('Status updated');
      },
      error: (err: Error) => {
        this.actionError.set(err.message);
        this.saving.set(false);
      },
    });
  }

  toggleMilestone(milestone: Milestone, completed: boolean): void {
    const current = this.project();
    if (!current) return;

    const updatedMilestones = current.milestones.map(m =>
      m.id === milestone.id ? { ...m, completed } : m
    );

    this.saving.set(true);
    this.actionError.set(null);

    this.projectService.updateProject(current.id, { milestones: updatedMilestones }).subscribe({
      next: (updated) => {
        this.project.set(updated);
        this.saving.set(false);
        this.showToast(completed ? 'Milestone marked complete' : 'Milestone reopened');
      },
      error: (err: Error) => {
        this.actionError.set(err.message);
        this.saving.set(false);
      },
    });
  }

  priorityClass(priority: PriorityLevel): string {
    switch (priority) {
      case 'High': return 'high';
      case 'Medium': return 'medium';
      case 'Low': return 'low';
    }
  }
}
