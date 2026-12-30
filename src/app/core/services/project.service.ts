import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { ClientProject } from '../models/project.model';
import { FALLBACK_PROJECTS } from '../data/fallback-projects';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  private readonly isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  private fallbackProjects: ClientProject[] = structuredClone(FALLBACK_PROJECTS);

  getProjects(): Observable<ClientProject[]> {
    if (!this.isLocal) {
      return of(structuredClone(this.fallbackProjects));
    }
    return this.http.get<ClientProject[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  getProjectById(id: string): Observable<ClientProject> {
    if (!this.isLocal) {
      const found = this.fallbackProjects.find(p => p.id === id);
      return found
        ? of(structuredClone(found))
        : throwError(() => new Error(`API Error (404): Project ${id} not found`));
    }
    return this.http.get<ClientProject>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  updateProject(id: string, payload: Partial<ClientProject>): Observable<ClientProject> {
    if (!this.isLocal) {
      const index = this.fallbackProjects.findIndex(p => p.id === id);
      if (index === -1) {
        return throwError(() => new Error(`API Error (404): Project ${id} not found`));
      }
      const updated: ClientProject = { ...this.fallbackProjects[index], ...payload };
      this.fallbackProjects[index] = updated;
      return of(structuredClone(updated));
    }
    return this.http.patch<ClientProject>(`${this.apiUrl}/${id}`, payload).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    const message = error.status === 0
      ? 'Cannot connect to API server. Make sure json-server is running on port 3000.'
      : `API Error (${error.status}): ${error.message}`;
    return throwError(() => new Error(message));
  }
}
