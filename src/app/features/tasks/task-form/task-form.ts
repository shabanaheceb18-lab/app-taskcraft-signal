import { Component, inject, signal, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task';
import { AuthService } from '../../../core/services/auth';
import { TaskStatus, TaskPriority } from '../../../core/models/task.modal';
import { PermissionDirective } from '../../../shared/directives/permission';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PermissionDirective],
  templateUrl: './task-form.html',
  styleUrls: ['./task-form.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  taskForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    status: ['pending', [Validators.required]],
    priority: ['medium', [Validators.required]],
    dueDate: ['', [Validators.required]],
    assignedTo: ['', [Validators.required]]
  });

  isEditMode = signal(false);
  taskId = signal<string | null>(null);
  isLoading = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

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

  assigneeOptions: string[] = [
    'John Doe',
    'Jane Smith',
    'Mike Johnson',
    'Sarah Wilson',
    'Emma Brown'
  ];

  minDate = new Date().toISOString().split('T')[0];

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode.set(true);
      this.taskId.set(id);
      this.loadTask(id);
    }
  }

  loadTask(id: string): void {
    this.isLoading.set(true);
    this.taskService.getTaskById(id).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: new Date(task.dueDate).toISOString().split('T')[0],
          assignedTo: task.assignedTo
        });
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load task: ' + error.message);
        this.isLoading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const formData = this.taskForm.value;

    if (this.isEditMode() && this.taskId()) {
      this.taskService.updateTask(this.taskId()!, formData).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigate(['/tasks', this.taskId()]);
        },
        error: (error) => {
          this.errorMessage.set('Failed to update task: ' + error.message);
          this.isSubmitting.set(false);
        }
      });
    } else {
      this.taskService.createTask(formData).subscribe({
        next: (newTask) => {
          this.isSubmitting.set(false);
          this.router.navigate(['/tasks', newTask.id]);
        },
        error: (error) => {
          this.errorMessage.set('Failed to create task: ' + error.message);
          this.isSubmitting.set(false);
        }
      });
    }
  }

  cancel(): void {
    if (this.isEditMode() && this.taskId()) {
      this.router.navigate(['/tasks', this.taskId()]);
    } else {
      this.router.navigate(['/tasks']);
    }
  }

  // Form control getters for template
  get titleControl() { return this.taskForm.get('title'); }
  get descriptionControl() { return this.taskForm.get('description'); }
  get statusControl() { return this.taskForm.get('status'); }
  get priorityControl() { return this.taskForm.get('priority'); }
  get dueDateControl() { return this.taskForm.get('dueDate'); }
  get assignedToControl() { return this.taskForm.get('assignedTo'); }

  get isFormValid(): boolean {
    return this.taskForm.valid && !this.isSubmitting();
  }
}