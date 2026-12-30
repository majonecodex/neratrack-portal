import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { ClientProject } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  getProjects(): Observable<ClientProject[]> {
    return this.http.get<ClientProject[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  getProjectById(id: string): Observable<ClientProject> {
    return this.http.get<ClientProject>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  updateProject(id: string, payload: Partial<ClientProject>): Observable<ClientProject> {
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