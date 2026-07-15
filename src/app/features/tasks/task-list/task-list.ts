import { Component, inject, signal, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task';
import { AuthService } from '../../../core/services/auth';
import { Task, TaskFilter, TaskStatus, TaskPriority } from '../../../core/models/task.modal';
import { FilterPipe } from '../../../shared/pipes/filter-pipe';
import { SortPipe } from '../../../shared/pipes/sort-pipe';
import { PermissionDirective } from '../../../shared/directives/permission';
import { HighlightDirective } from '../../../shared/directives/highlight';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterLink, 
    FilterPipe, 
    SortPipe,
    PermissionDirective,
    HighlightDirective
  ],
  templateUrl: './task-list.html',
  styleUrls: ['./task-list.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent implements OnInit {
  // Make services public so they can be accessed in template
  public taskService = inject(TaskService);
  public authService = inject(AuthService);
  
  // Public signals from services
  tasks = this.taskService.tasks;
  taskCount = this.taskService.taskCount;
  completedCount = this.taskService.completedCount;
  pendingCount = this.taskService.pendingCount;
  inProgressCount = this.taskService.inProgressCount;
  isLoading = this.taskService.isLoading;
  
  // Computed signals
  isAdmin = this.authService.isAdmin;
  
  // Local state signals
  sortBy = signal<keyof Task>('createdAt');
  sortAscending = signal(true);
  currentFilter = signal<TaskFilter>({});
  selectedTasks = signal<string[]>([]);
  isBulkAction = signal(false);
  
  // Options for filters
  statusOptions: { value: TaskStatus | ''; label: string }[] = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];
  
  priorityOptions: { value: TaskPriority | ''; label: string }[] = [
    { value: '', label: 'All Priority' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];
  priorityColors: Record<TaskPriority, string> = {
    high: '#ffebee',
    medium: '#fff3e0',
    low: '#e8f5e9'
  };
  constructor() {
    // Load tasks when component initializes
    this.taskService.loadTasks();
  }

  ngOnInit(): void {
    // Additional initialization if needed
  }

  // FIXED: Properly typed status parameter
  updateTaskStatus(id: string, status: TaskStatus): void {
    this.taskService.updateTask(id, { status }).subscribe({
      next: () => {
        console.log('Task status updated successfully');
      },
      error: (error) => {
        console.error('Failed to update task status', error);
      }
    });
  }

  // FIXED: Properly typed status from event
  onStatusChange(event: Event, taskId: string): void {
    const selectElement = event.target as HTMLSelectElement;
    const status = selectElement.value as TaskStatus;
    if (status) {
      this.updateTaskStatus(taskId, status);
    }
  }

  deleteTask(id: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => {
          console.log('Task deleted successfully');
        },
        error: (error) => {
          console.error('Failed to delete task', error);
        }
      });
    }
  }

  applyFilter(filter: Partial<TaskFilter>): void {
    const currentFilter = this.currentFilter();
    const newFilter = { ...currentFilter, ...filter };
    this.currentFilter.set(newFilter);
    this.taskService.setFilter(newFilter);
  }

  clearFilter(): void {
    this.currentFilter.set({});
    this.taskService.resetFilter();
  }

  toggleSort(column: keyof Task): void {
    if (this.sortBy() === column) {
      this.sortAscending.update(value => !value);
    } else {
      this.sortBy.set(column);
      this.sortAscending.set(true);
    }
  }

  // Bulk selection methods
  toggleSelectAll(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      const allTaskIds = this.tasks().map(task => task.id);
      this.selectedTasks.set(allTaskIds);
    } else {
      this.selectedTasks.set([]);
    }
  }

  toggleSelectTask(taskId: string, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const currentSelection = this.selectedTasks();
    
    if (checkbox.checked) {
      this.selectedTasks.set([...currentSelection, taskId]);
    } else {
      this.selectedTasks.set(currentSelection.filter(id => id !== taskId));
    }
  }

  isTaskSelected(taskId: string): boolean {
    return this.selectedTasks().includes(taskId);
  }

  bulkUpdateStatus(status: TaskStatus): void {
    const selectedIds = this.selectedTasks();
    if (selectedIds.length === 0) return;
    
    if (confirm(`Update ${selectedIds.length} tasks to "${status}"?`)) {
      this.taskService.bulkUpdateStatus(selectedIds, status);
      this.selectedTasks.set([]);
    }
  }

  bulkDeleteTasks(): void {
    const selectedIds = this.selectedTasks();
    if (selectedIds.length === 0) return;
    
    if (confirm(`Delete ${selectedIds.length} tasks?`)) {
      this.taskService.bulkDelete(selectedIds);
      this.selectedTasks.set([]);
    }
  }

  getSelectedCount(): number {
    return this.selectedTasks().length;
  }

  // Helper methods
  getPriorityClass(priority: TaskPriority): string {
    const classes = {
      high: 'priority-high',
      medium: 'priority-medium',
      low: 'priority-low'
    };
    return classes[priority] || '';
  }

  getStatusClass(status: TaskStatus): string {
    const classes = {
      pending: 'status-pending',
      'in-progress': 'status-in-progress',
      completed: 'status-completed'
    };
    return classes[status] || '';
  }

  getStatusBadgeClass(status: TaskStatus): string {
    const classes = {
      pending: 'badge-warning',
      'in-progress': 'badge-info',
      completed: 'badge-success'
    };
    return classes[status] || '';
  }

  isOverdue(task: Task): boolean {
    return task.status !== 'completed' && new Date(task.dueDate) < new Date();
  }

  getDaysUntilDue(task: Task): number {
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // FIXED: Method to refresh tasks (public)
  refreshTasks(): void {
    this.taskService.refreshTasks();
  }
}