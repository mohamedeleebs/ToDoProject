import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
export enum TaskStatus {
  ToDo = 0,
  InProgress = 1,
  Done = 2,
}

export interface RegisterDto {
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponseDto {
  token: string;
  email: string;
}

export interface ProjectDto {
  id: number;
  name: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProjectDto {
  name: string;
  description?: string | null;
}

export interface TaskDto {
  id: number;
  title: string;
  description?: string | null;
  status: TaskStatus;
  projectId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string | null;
  projectId: number;
}

export interface UpdateTaskDto {
  title: string;
  description?: string | null;
  status: TaskStatus;
}

export interface UpdateTaskStatusDto {
  status: TaskStatus;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly baseUrl = 'https://localhost:7081/api';
  private readonly tokenKey = 'tm_token';
  private readonly emailKey = 'tm_email';

  constructor(private http: HttpClient) {}

  register(dto: RegisterDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.baseUrl}/auth/register`, dto).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  login(dto: LoginDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.baseUrl}/auth/login`, dto).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.emailKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getEmail(): string | null {
    return localStorage.getItem(this.emailKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private saveSession(res: AuthResponseDto): void {
    localStorage.setItem(this.tokenKey, res.token);
    localStorage.setItem(this.emailKey, res.email);
  }

  getProjects(): Observable<ProjectDto[]> {
    return this.http.get<ProjectDto[]>(`${this.baseUrl}/projects`);
  }

  createProject(dto: CreateProjectDto): Observable<ProjectDto> {
    return this.http.post<ProjectDto>(`${this.baseUrl}/projects`, dto);
  }

  updateProject(id: number, dto: CreateProjectDto): Observable<ProjectDto> {
    return this.http.put<ProjectDto>(`${this.baseUrl}/projects/${id}`, dto);
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/projects/${id}`);
  }

  getTasks(projectId: number): Observable<TaskDto[]> {
    return this.http.get<TaskDto[]>(`${this.baseUrl}/tasks/${projectId}`);
  }

  createTask(dto: CreateTaskDto): Observable<TaskDto> {
    return this.http.post<TaskDto>(`${this.baseUrl}/tasks`, dto);
  }

  updateTask(id: number, dto: UpdateTaskDto): Observable<TaskDto> {
    return this.http.put<TaskDto>(`${this.baseUrl}/tasks/${id}`, dto);
  }

  updateTaskStatus(id: number, dto: UpdateTaskStatusDto): Observable<TaskDto> {
    return this.http.put<TaskDto>(`${this.baseUrl}/tasks/${id}/status`, dto);
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/tasks/${id}`);
  }
}