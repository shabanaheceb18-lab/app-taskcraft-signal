import { Injectable, signal, computed, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, TaskFilter, TaskCreateDTO, TaskUpdateDTO, TaskStatus } from '../models/task.modal';
import { MockApiService } from '../services/mock-api';
import { forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private mockApi = inject(MockApiService);

  // Signals
  private tasksSignal = signal<Task[]>([]);
  private filterSignal = signal<TaskFilter>({});
  private loadingSignal = signal<boolean>(false);
  private selectedTaskIdSignal = signal<string | null>(null);

  // Computed signals - Filtered and sorted tasks
  public tasks = computed(() => {
    const tasks = this.tasksSignal();
    const filter = this.filterSignal();

    return tasks.filter(task => {
      let matches = true;

      if (filter.status) {
        matches = matches && task.status === filter.status;
      }

      if (filter.priority) {
        matches = matches && task.priority === filter.priority;
      }

      if (filter.searchTerm) {
        const search = filter.searchTerm.toLowerCase();
        matches = matches && (
          task.title.toLowerCase().includes(search) ||
          task.description.toLowerCase().includes(search) ||
          task.assignedTo.toLowerCase().includes(search)
        );
      }

      return matches;
    });
  });

  // Statistics
  public taskCount = computed(() => this.tasks().length);
  public completedCount = computed(() => 
    this.tasks().filter(task => task.status === 'completed').length
  );
  public pendingCount = computed(() => 
    this.tasks().filter(task => task.status !== 'completed').length
  );
  public inProgressCount = computed(() => 
    this.tasks().filter(task => task.status === 'in-progress').length
  );

  public isLoading = computed(() => this.loadingSignal());
  public selectedTask = computed(() => {
    const id = this.selectedTaskIdSignal();
    return id ? this.tasksSignal().find(task => task.id === id) : null;
  });

  // Priority-based groupings
  public highPriorityTasks = computed(() => 
    this.tasks().filter(task => task.priority === 'high')
  );
  public mediumPriorityTasks = computed(() => 
    this.tasks().filter(task => task.priority === 'medium')
  );
  public lowPriorityTasks = computed(() => 
    this.tasks().filter(task => task.priority === 'low')
  );

  constructor() {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loadingSignal.set(true);
    this.mockApi.getTasks().subscribe({
      next: (tasks) => {
        this.tasksSignal.set(tasks);
        this.loadingSignal.set(false);
      },
      error: () => {
        this.loadingSignal.set(false);
      }
    });
  }

  getTasks(): Observable<Task[]> {
    return this.mockApi.getTasks();
  }

  getTaskById(id: string): Observable<Task> {
    return this.mockApi.getTaskById(id);
  }

  createTask(task: TaskCreateDTO): Observable<Task> {
    this.loadingSignal.set(true);
    return this.mockApi.createTask(task);
  }

  updateTask(id: string, task: TaskUpdateDTO): Observable<Task> {
    this.loadingSignal.set(true);
    return this.mockApi.updateTask(id, task);
  }

  deleteTask(id: string): Observable<void> {
    this.loadingSignal.set(true);
    return this.mockApi.deleteTask(id);
  }

  setFilter(filter: TaskFilter): void {
    this.filterSignal.set(filter);
  }

  resetFilter(): void {
    this.filterSignal.set({});
  }

  selectTask(id: string | null): void {
    this.selectedTaskIdSignal.set(id);
  }

  refreshTasks(): void {
    this.loadTasks();
  }

  // Utility methods
  getTaskStatusCount(status: string): number {
    return this.tasks().filter(task => task.status === status).length;
  }

  getTaskPriorityCount(priority: string): number {
    return this.tasks().filter(task => task.priority === priority).length;
  }

  getOverdueTasks(): Task[] {
    const now = new Date();
    return this.tasks().filter(task => 
      task.status !== 'completed' && new Date(task.dueDate) < now
    );
  }

  getTasksDueThisWeek(): Task[] {
    const now = new Date();
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);

    return this.tasks().filter(task => 
      task.status !== 'completed' && 
      new Date(task.dueDate) >= now && 
      new Date(task.dueDate) <= weekFromNow
    );
  }

// Update bulkUpdateStatus method
bulkUpdateStatus(taskIds: string[], status: TaskStatus): void {
  if (taskIds.length === 0) return;
  
  this.loadingSignal.set(true);
  
  // Update local state immediately for better UX
  this.tasksSignal.update(tasks => 
    tasks.map(task => 
      taskIds.includes(task.id) 
        ? { ...task, status, updatedAt: new Date() }
        : task
    )
  );
  
  // Create update observables using partialUpdateTask
  const updateObservables = taskIds.map(id => 
    this.mockApi.partialUpdateTask(id, { status })
  );
  
  // Execute all updates in parallel
  forkJoin(updateObservables).subscribe({
    next: () => {
      this.loadingSignal.set(false);
      this.refreshTasks();
    },
    error: (error) => {
      console.error('Bulk update failed', error);
      this.loadingSignal.set(false);
      this.refreshTasks();
    }
  });
}

bulkDelete(taskIds: string[]): void {
  if (taskIds.length === 0) return;
  
  this.loadingSignal.set(true);
  
  // Update local state immediately
  this.tasksSignal.update(tasks => 
    tasks.filter(task => !taskIds.includes(task.id))
  );
  
  // Create delete observables
  const deleteObservables = taskIds.map(id => 
    this.mockApi.deleteTask(id)
  );
  
  // Execute all deletions in parallel
  forkJoin(deleteObservables).subscribe({
    next: () => {
      this.loadingSignal.set(false);
      this.refreshTasks();
    },
    error: (error) => {
      console.error('Bulk delete failed', error);
      this.loadingSignal.set(false);
      this.refreshTasks();
    }
  });
}
}

