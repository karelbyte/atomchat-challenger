import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '../../core/services/session.service';
import { TaskService } from '../../core/services/task.service';
import { Task } from '../../core/models/task.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksComponent implements OnInit {
  private router = inject(Router);
  private session = inject(SessionService);
  private taskService = inject(TaskService);

  tasks = signal<Task[]>([]);
  loading = signal(false);
  error = signal('');
  newTitle = '';
  newDescription = '';
  editingId = signal<string | null>(null);
  editTitle = '';
  editDescription = '';
  deleteConfirmId = signal<string | null>(null);

  get userId(): string {
    return this.session.user()?.id ?? '';
  }

  get userEmail(): string {
    return this.session.user()?.email ?? '';
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    if (!this.userId) return;
    this.loading.set(true);
    this.error.set('');
    this.taskService.getAll().subscribe({
      next: (list) => {
        this.tasks.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar tareas');
        this.loading.set(false);
      },
    });
  }

  addTask(): void {
    const title = this.newTitle.trim();
    const description = this.newDescription.trim();
    if (!title) {
      this.error.set('El título es requerido');
      return;
    }
    this.error.set('');
    this.taskService.create(title, description).subscribe({
      next: (task) => {
        this.tasks.update((list) => [task, ...list]);
        this.newTitle = '';
        this.newDescription = '';
      },
      error: () => this.error.set('Error al crear tarea'),
    });
  }

  startEdit(task: Task): void {
    this.editingId.set(task.id);
    this.editTitle = task.title;
    this.editDescription = task.description;
  }

  saveEdit(): void {
    const id = this.editingId();
    if (!id) return;
    this.taskService.update(id, { title: this.editTitle.trim(), description: this.editDescription.trim() }).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === id ? updated : t)));
        this.editingId.set(null);
      },
      error: () => this.error.set('Error al actualizar tarea'),
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  toggleCompleted(task: Task): void {
    this.taskService.update(task.id, { completed: !task.completed }).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === task.id ? updated : t)));
      },
      error: () => this.error.set('Error al actualizar tarea'),
    });
  }

  confirmDelete(id: string): void {
    this.deleteConfirmId.set(id);
  }

  doDelete(): void {
    const id = this.deleteConfirmId();
    if (!id) return;
    this.taskService.delete(id).subscribe({
      next: () => {
        this.tasks.update((list) => list.filter((t) => t.id !== id));
        this.deleteConfirmId.set(null);
      },
      error: () => {
        this.error.set('Error al eliminar tarea');
        this.deleteConfirmId.set(null);
      },
    });
  }

  cancelDelete(): void {
    this.deleteConfirmId.set(null);
  }

  logout(): void {
    this.session.clear();
    this.router.navigate(['/']);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
