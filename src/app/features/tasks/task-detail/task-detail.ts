import { Component, inject, signal, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task';
import { AuthService } from '../../../core/services/auth';
import { Task, TaskStatus, TaskPriority } from '../../../core/models/task.modal';
import { PermissionDirective } from '../../../shared/directives/permission';
import { HighlightDirective } from '../../../shared/directives/highlight';
import { AbsPipe } from '../../../shared/pipes/abs-pipes';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, PermissionDirective, HighlightDirective, AbsPipe],
  templateUrl: './task-detail.html',
  styleUrls: ['./task-detail.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskDetailComponent implements OnInit {
  private taskService = inject(TaskService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  taskId = signal<string | null>(null);
  task = signal<Task | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');

  isAdmin = this.authService.isAdmin;

  // ✅ FIXED: Expose Math to template
  Math = Math;

  statusOptions: { value: TaskStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];

  priorityOptions: { value: TaskPriority; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.taskId.set(id);
      this.loadTask(id);
    } else {
      this.errorMessage.set('Task ID not found');
      this.isLoading.set(false);
    }
  }

  loadTask(id: string): void {
    this.isLoading.set(true);
    this.taskService.getTaskById(id).subscribe({
      next: (task) => {
        this.task.set(task);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load task: ' + error.message);
        this.isLoading.set(false);
      }
    });
  }

  updateStatus(status: TaskStatus): void {
    const currentTask = this.task();
    if (!currentTask) return;

    this.isLoading.set(true);
    this.taskService.updateTask(currentTask.id, { status }).subscribe({
      next: (updatedTask) => {
        this.task.set(updatedTask);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to update status');
        this.isLoading.set(false);
      }
    });
  }

  updatePriority(priority: TaskPriority): void {
    const currentTask = this.task();
    if (!currentTask) return;

    this.isLoading.set(true);
    this.taskService.updateTask(currentTask.id, { priority }).subscribe({
      next: (updatedTask) => {
        this.task.set(updatedTask);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to update priority');
        this.isLoading.set(false);
      }
    });
  }

  deleteTask(): void {
    const currentTask = this.task();
    if (!currentTask) return;

    if (confirm(`Are you sure you want to delete "${currentTask.title}"?`)) {
      this.isLoading.set(true);
      this.taskService.deleteTask(currentTask.id).subscribe({
        next: () => {
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          this.errorMessage.set('Failed to delete task');
          this.isLoading.set(false);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }

  getStatusColor(status: TaskStatus): string {
    const colors = {
      pending: '#ff9800',
      'in-progress': '#2196f3',
      completed: '#4caf50'
    };
    return colors[status] || '#666';
  }

  getPriorityColor(priority: TaskPriority): string {
    const colors = {
      low: '#4caf50',
      medium: '#ff9800',
      high: '#f44336'
    };
    return colors[priority] || '#666';
  }

  getPriorityIcon(priority: TaskPriority): string {
    const icons = {
      low: '🟢',
      medium: '🟡',
      high: '🔴'
    };
    return icons[priority] || '⚪';
  }

  isOverdue(): boolean {
    const currentTask = this.task();
    if (!currentTask || currentTask.status === 'completed') return false;
    return new Date(currentTask.dueDate) < new Date();
  }

  getDaysUntilDue(): number {
    const currentTask = this.task();
    if (!currentTask) return 0;
    const today = new Date();
    const dueDate = new Date(currentTask.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.floor(diffDays / 7)} weeks ago`;
  }
}