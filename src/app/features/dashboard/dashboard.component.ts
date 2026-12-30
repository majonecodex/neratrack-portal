import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { ClientProject } from '../../core/models/project.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Client Delivery Portal</h1>
        <p class="subtitle">Track custom software milestones, UAT progress, and change requests.</p>
      </div>
    </div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    <!-- KPI Summary Cards -->
    <section class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Client Projects</span>
        <span class="kpi-value">{{ projects().length }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Active in Development / UAT</span>
        <span class="kpi-value accent">{{ activeCount() }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Completed Deliveries</span>
        <span class="kpi-value success">{{ completedCount() }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Avg. Milestone Completion</span>
        <span class="kpi-value">{{ averageProgress() }}%</span>
      </div>
    </section>

    <!-- Search & Filter Controls -->
    <section class="controls">
      <input
        type="text"
        placeholder="Search by project or client name..."
        [ngModel]="searchQuery()"
        (ngModelChange)="searchQuery.set($event)"
        class="search-input"
      />
      <div class="filter-pills">
        @for (status of statuses; track status) {
          <button
            type="button"
            class="pill"
            [class.active]="selectedStatus() === status"
            (click)="selectedStatus.set(status)">
            {{ status }}
          </button>
        }
      </div>
    </section>

    <!-- Project Cards Grid -->
    @if (loading()) {
      <div class="loading-box">Loading client projects from REST API...</div>
    } @else {
      <section class="project-grid">
        @for (project of filteredProjects(); track project.id) {
          <article class="project-card">
            <div class="card-top">
              <div>
                <span class="client-name">{{ project.clientName }}</span>
                <h2>{{ project.name }}</h2>
              </div>
              <app-status-badge [status]="project.status" />
            </div>

            <p class="description">{{ project.description }}</p>

            <div class="progress-section">
              <div class="progress-header">
                <span>Milestone Progress</span>
                <span>{{ getProgress(project) }}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" [style.width.%]="getProgress(project)"></div>
              </div>
            </div>

            <div class="tech-tags">
              @for (tech of project.techStack; track tech) {
                <span class="tag">{{ tech }}</span>
              }
            </div>

            <div class="card-footer">
              <span class="deadline">Target: {{ project.deadline }}</span>
              <a [routerLink]="['/projects', project.id]" class="btn-link">Manage &rarr;</a>
            </div>
          </article>
        } @empty {
          <div class="empty-state">No projects match your current filter.</div>
        }
      </section>
    }
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    h1 { margin: 0; font-size: 1.65rem; color: #0f172a; }
    .subtitle { margin: 4px 0 0; color: #64748b; font-size: 0.95rem; }
    .alert-error {
      background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c;
      padding: 12px 16px; border-radius: 8px; margin-bottom: 1.5rem; font-weight: 500;
    }
    .kpi-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem; margin-bottom: 1.75rem;
    }
    .kpi-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px;
      padding: 1.1rem 1.25rem; display: flex; flex-direction: column; gap: 6px;
    }
    .kpi-label { font-size: 0.82rem; color: #64748b; font-weight: 500; }
    .kpi-value { font-size: 1.6rem; font-weight: 700; color: #0f172a; }
    .kpi-value.accent { color: #0284c7; }
    .kpi-value.success { color: #16a34a; }
    .controls {
      display: flex; flex-wrap: wrap; justify-content: space-between;
      gap: 1rem; margin-bottom: 1.5rem; align-items: center;
    }
    .search-input {
      flex: 1; min-width: 240px; max-width: 380px; padding: 9px 14px;
      border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.9rem;
      background: #ffffff; color: #0f172a;
    }
    .search-input:focus { outline: none; border-color: #0d9488; }
    .filter-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      padding: 6px 14px; border-radius: 999px; border: 1px solid #cbd5e1;
      background: #ffffff; color: #475569; font-size: 0.85rem; font-weight: 500; cursor: pointer;
    }
    .pill.active { background: #0d9488; color: #ffffff; border-color: #0d9488; }
    .project-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem;
    }
    .project-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;
      padding: 1.35rem; display: flex; flex-direction: column; gap: 1rem;
      height: 100%; transition: box-shadow 0.15s ease;
    }
    @media (max-width: 720px) {
      .project-grid { grid-template-columns: 1fr; }
    }
    .project-card:hover { box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06); }
    .card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .client-name { font-size: 0.78rem; font-weight: 600; color: #0d9488; text-transform: uppercase; letter-spacing: 0.03em; }
    h2 { margin: 4px 0 0; font-size: 1.12rem; color: #0f172a; }
    .description { margin: 0; font-size: 0.88rem; color: #475569; line-height: 1.5; }
    .progress-header {
      display: flex; justify-content: space-between; font-size: 0.8rem;
      font-weight: 600; color: #334155; margin-bottom: 6px;
    }
    .progress-bar { height: 7px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: #0d9488; transition: width 0.25s ease; }
    .tech-tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag {
      background: #f8fafc; border: 1px solid #e2e8f0; color: #334155;
      padding: 3px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 500;
    }
    .card-footer {
      margin-top: auto; padding-top: 0.85rem; border-top: 1px solid #f1f5f9;
      display: flex; justify-content: space-between; align-items: center;
    }
    .deadline { font-size: 0.8rem; color: #64748b; }
    .btn-link { color: #0d9488; font-weight: 600; font-size: 0.88rem; text-decoration: none; }
    .btn-link:hover { text-decoration: underline; }
    .loading-box, .empty-state {
      text-align: center; padding: 3rem; background: #ffffff;
      border: 1px dashed #cbd5e1; border-radius: 12px; color: #64748b;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private projectService = inject(ProjectService);

  projects = signal<ClientProject[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  searchQuery = signal<string>('');
  selectedStatus = signal<string>('All');

  readonly statuses = ['All', 'Planning', 'In Development', 'UAT', 'Completed'];

  filteredProjects = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const status = this.selectedStatus();
    return this.projects().filter(p => {
      const matchesStatus = status === 'All' || p.status === status;
      const matchesQuery = !query ||
        p.name.toLowerCase().includes(query) ||
        p.clientName.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  activeCount = computed(() =>
    this.projects().filter(p => p.status === 'In Development' || p.status === 'UAT').length
  );

  completedCount = computed(() =>
    this.projects().filter(p => p.status === 'Completed').length
  );

  averageProgress = computed(() => {
    const list = this.projects();
    if (!list.length) return 0;
    const total = list.reduce((acc, p) => acc + this.getProgress(p), 0);
    return Math.round(total / list.length);
  });

  ngOnInit(): void {
    this.projectService.getProjects().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      }
    });
  }

  getProgress(project: ClientProject): number {
    if (!project.milestones.length) return 0;
    const done = project.milestones.filter(m => m.completed).length;
    return Math.round((done / project.milestones.length) * 100);
  }
}