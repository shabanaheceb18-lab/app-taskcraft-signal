import { Component, inject, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {
  private taskService = inject(TaskService);
  private authService = inject(AuthService);

  // Statistics
  totalTasks = this.taskService.taskCount;
  completedTasks = this.taskService.completedCount;
  pendingTasks = this.taskService.pendingCount;
  inProgressTasks = this.taskService.inProgressCount;
  
  // Computed stats
  completionRate = computed(() => {
    const total = this.totalTasks();
    if (total === 0) return 0;
    return Math.round((this.completedTasks() / total) * 100);
  });

  // Priority counts
  highPriorityTasks = this.taskService.highPriorityTasks;
  mediumPriorityTasks = this.taskService.mediumPriorityTasks;
  lowPriorityTasks = this.taskService.lowPriorityTasks;

  // Recent tasks (last 5)
  recentTasks = computed(() => {
    const tasks = this.taskService.tasks();
    return tasks
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  });

  // Overdue tasks
  overdueTasks = computed(() => this.taskService.getOverdueTasks());
  
  // Tasks due this week
  tasksDueThisWeek = computed(() => this.taskService.getTasksDueThisWeek());

  // User info
  userName = this.authService.userName;
  isAdmin = this.authService.isAdmin;

  constructor() {
    // Load tasks
    this.taskService.loadTasks();
  }

  ngOnInit(): void {
    // Additional initialization if needed
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: '#ff9800',
      'in-progress': '#2196f3',
      completed: '#4caf50'
    };
    return colors[status] || '#666';
  }

  getPriorityIcon(priority: string): string {
    const icons: Record<string, string> = {
      high: '🔴',
      medium: '🟡',
      low: '🟢'
    };
    return icons[priority] || '⚪';
  }

  getDaysUntilDue(task: any): number {
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getDueDateStatus(task: any): string {
    const days = this.getDaysUntilDue(task);
    if (task.status === 'completed') return 'completed';
    if (days < 0) return 'overdue';
    if (days <= 2) return 'urgent';
    return 'on-track';
  }
}