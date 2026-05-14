import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { FormGroup } from '@angular/forms';
import {
  ApiService,
  CreateTaskDto,
  TaskDto,
  TaskStatus,
  UpdateTaskDto,
} from '../../services/api.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DragDropModule, RouterLink],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.css',
})
export class TasksComponent implements OnInit {
  projectId = 0;
  tasks: TaskDto[] = [];
  loading = false;
  saving = false;
  error = '';
  editingId: number | null = null;

  readonly TaskStatus = TaskStatus;

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required]],
    description: [''],
    });

  }

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.paramMap.get('projectId') || 0);
    if (!this.projectId) {
      this.router.navigateByUrl('/projects');
      return;
    }
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = '';

    this.api.getTasks(this.projectId).subscribe({
      next: (data) => (this.tasks = data ?? []),
      error: () => (this.error = 'Failed to load tasks'),
      complete: () => (this.loading = false),
    });
  }

  get todoTasks(): TaskDto[] {
    return this.tasks.filter((t) => t.status === TaskStatus.ToDo);
  }

  get inProgressTasks(): TaskDto[] {
    return this.tasks.filter((t) => t.status === TaskStatus.InProgress);
  }

  get doneTasks(): TaskDto[] {
    return this.tasks.filter((t) => t.status === TaskStatus.Done);
  }

  startCreate(): void {
    this.editingId = null;
    this.form.reset();
  }

  editTask(task: TaskDto): void {
    this.editingId = task.id;
    this.form.patchValue({
      title: task.title,
      description: task.description ?? '',
    });
  }

  saveTask(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;

    if (this.editingId) { debugger
      const dto: UpdateTaskDto = {
        title: this.form.value.title!,
        description: this.form.value.description || null,
        status: this.tasks.find((t) => t.id === this.editingId)?.status ?? TaskStatus.ToDo,
      };

      this.api.updateTask(this.editingId, dto).subscribe({
        next: () => {
          this.form.reset();
          this.editingId = null;
          this.loadTasks();
        },
        error: () => {
          this.error = 'Failed to update task';
          this.saving = false;
        },
        complete: () => (this.saving = false),
      });

      return;
    }

    const dto: CreateTaskDto = {
      title: this.form.value.title!,
      description: this.form.value.description || null,
      projectId: this.projectId,
    };

    this.api.createTask(dto).subscribe({
      next: () => {
        this.form.reset();
        this.loadTasks();
      },
      error: () => {
        this.error = 'Failed to create task';
        this.saving = false;
      },
      complete: () => (this.saving = false),
    });
  }

  deleteTask(id: number): void {
    if (!confirm('Delete this task?')) return;

    this.api.deleteTask(id).subscribe({
      next: () => this.loadTasks(),
      error: () => (this.error = 'Failed to delete task'),
    });
  }

  drop(event: CdkDragDrop<TaskDto[]>, status: TaskStatus): void {
    const task = event.item.data as TaskDto;
  
    if (task.status === status) return;
  
  
    task.status = status;
  
    this.api.updateTaskStatus(task.id, { status }).subscribe({
      error: () => {
        this.error = 'Failed to update task status';
        this.loadTasks(); // rollback
      },
    });
  }

  statusLabel(status: TaskStatus): string {
    if (status === TaskStatus.ToDo) return 'To Do';
    if (status === TaskStatus.InProgress) return 'In Progress';
    return 'Done';
  }

  back(): void {
    this.router.navigateByUrl('/projects');
  }
}