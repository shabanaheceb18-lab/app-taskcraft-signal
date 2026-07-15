import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError, delay, BehaviorSubject } from 'rxjs';
import { Task, TaskStatus, TaskPriority, TaskCreateDTO, TaskUpdateDTO } from '../models/task.modal';
import { User, AuthResponse } from '../models/user.modal';

@Injectable({
  providedIn: 'root'
})
export class MockApiService {
  private tasksSubject = new BehaviorSubject<Task[]>(this.initializeTasks());
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  // Mock users
  private users: User[] = [
    {
      id: '1',
      email: 'admin@taskcraft.com',
      name: 'Admin User',
      role: 'admin',
      password: 'Admin@123'
    },
    {
      id: '2',
      email: 'user@taskcraft.com',
      name: 'Regular User',
      role: 'user',
      password: 'User@123'
    }
  ];

  private initializeTasks(): Task[] {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return [
      {
        id: '1',
        title: 'Complete Project Proposal',
        description: 'Write and submit the project proposal for the new client including budget and timeline',
        status: 'in-progress',
        priority: 'high',
        dueDate: tomorrow,
        assignedTo: 'John Doe',
        createdAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: '2',
        title: 'Design System Implementation',
        description: 'Implement the new design system components in the application',
        status: 'pending',
        priority: 'medium',
        dueDate: nextWeek,
        assignedTo: 'Jane Smith',
        createdAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        id: '3',
        title: 'Code Review Session',
        description: 'Review all pending pull requests and provide feedback',
        status: 'completed',
        priority: 'low',
        dueDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        assignedTo: 'Mike Johnson',
        createdAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: '4',
        title: 'Database Optimization',
        description: 'Optimize database queries and add necessary indexes',
        status: 'pending',
        priority: 'high',
        dueDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
        assignedTo: 'Sarah Wilson',
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: '5',
        title: 'User Testing',
        description: 'Conduct user testing sessions with the new features',
        status: 'pending',
        priority: 'medium',
        dueDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
        assignedTo: 'Emma Brown',
        createdAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000)
      }
    ];
  }

  // Auth endpoints
  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    const user = this.users.find(
      u => u.email === credentials.email && u.password === credentials.password
    );

    if (!user) {
      return throwError(() => new Error('Invalid credentials'));
    }

    const { password, ...userWithoutPassword } = user;
    this.currentUserSubject.next(userWithoutPassword);

    return of({
      user: userWithoutPassword,
      token: 'mock-jwt-token-' + Math.random().toString(36).substr(2)
    }).pipe(delay(500));
  }

  register(userData: any): Observable<AuthResponse> {
    const existingUser = this.users.find(u => u.email === userData.email);
    if (existingUser) {
      return throwError(() => new Error('User already exists'));
    }

    const newUser: User = {
      id: (this.users.length + 1).toString(),
      email: userData.email,
      name: userData.name,
      role: 'user',
      password: userData.password
    };

    this.users.push(newUser);
    const { password, ...userWithoutPassword } = newUser;

    return of({
      user: userWithoutPassword,
      token: 'mock-jwt-token-' + Math.random().toString(36).substr(2)
    }).pipe(delay(500));
  }

  // Task endpoints
  getTasks(): Observable<Task[]> {
    return this.tasksSubject.asObservable().pipe(delay(300));
  }

  getTaskById(id: string): Observable<Task> {
    const task = this.tasksSubject.getValue().find(t => t.id === id);
    if (!task) {
      return throwError(() => new Error('Task not found'));
    }
    return of(task).pipe(delay(300));
  }

  createTask(taskData: TaskCreateDTO): Observable<Task> {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentTasks = this.tasksSubject.getValue();
    this.tasksSubject.next([...currentTasks, newTask]);

    return of(newTask).pipe(delay(400));
  }

  updateTask(id: string, updates: TaskUpdateDTO): Observable<Task> {
    const currentTasks = this.tasksSubject.getValue();
    const index = currentTasks.findIndex(t => t.id === id);

    if (index === -1) {
      return throwError(() => new Error('Task not found'));
    }

    const updatedTask: Task = {
      ...currentTasks[index],
      ...updates,
      updatedAt: new Date()
    };

    currentTasks[index] = updatedTask;
    this.tasksSubject.next([...currentTasks]);

    return of(updatedTask).pipe(delay(400));
  }
  partialUpdateTask(id: string, updates: Partial<Task>): Observable<Task> {
  const currentTasks = this.tasksSubject.getValue();
  const index = currentTasks.findIndex(t => t.id === id);

  if (index === -1) {
    return throwError(() => new Error('Task not found'));
  }

  const updatedTask: Task = {
    ...currentTasks[index],
    ...updates,
    updatedAt: new Date()
  };

  currentTasks[index] = updatedTask;
  this.tasksSubject.next([...currentTasks]);

  return of(updatedTask).pipe(delay(400));
  }

  deleteTask(id: string): Observable<void> {
    const currentTasks = this.tasksSubject.getValue();
    const filtered = currentTasks.filter(t => t.id !== id);

    if (filtered.length === currentTasks.length) {
      return throwError(() => new Error('Task not found'));
    }

    this.tasksSubject.next(filtered);
    return of(void 0).pipe(delay(300));
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }
}