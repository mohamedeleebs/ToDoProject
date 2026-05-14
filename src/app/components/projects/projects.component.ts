import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService, CreateProjectDto, ProjectDto } from '../../services/api.service';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
})
export class ProjectsComponent implements OnInit {
  loading = false;
  saving = false;
  error = '';
  projects: ProjectDto[] = [];
  editingId: number | null = null;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.error = '';

    this.api.getProjects().subscribe({
      next: (data) => (this.projects = data ?? []),
      error: () => (this.error = 'Failed to load projects'),
      complete: () => (this.loading = false),
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.form.reset();
  }

  editProject(p: ProjectDto): void {
    this.editingId = p.id;
    this.form.patchValue({
      name: p.name,
      description: p.description ?? '',
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const dto: CreateProjectDto = this.form.getRawValue() as CreateProjectDto;

    const request$ = this.editingId
      ? this.api.updateProject(this.editingId, dto)
      : this.api.createProject(dto);

    request$.subscribe({
      next: () => {
        this.form.reset();
        this.editingId = null;
        this.loadProjects();
      },
      error: () => {
        this.error = 'Failed to save project';
        this.saving = false;
      },
      complete: () => (this.saving = false),
    });
  }

  remove(id: number): void {
    if (!confirm('Delete this project?')) return;

    this.api.deleteProject(id).subscribe({
      next: () => this.loadProjects(),
      error: () => (this.error = 'Failed to delete project'),
    });
  }

  openTasks(id: number): void {
    this.router.navigate(['/projects', id, 'tasks']);
  }

  logout(): void {
    this.api.logout();
    this.router.navigateByUrl('/login');
  }
}