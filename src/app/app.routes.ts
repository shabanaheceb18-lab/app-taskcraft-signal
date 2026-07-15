import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { notFoundResolver } from './features/not-found/not-found/not-found.resolver';

export const routes: Routes = [
    {
        path: '',
        redirectTo: '/dashboard',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login')
            .then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register')
            .then(m => m.RegisterComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard')
            .then(m => m.DashboardComponent),
        canActivate: [authGuard]
    },
    {
        path: 'tasks',
        loadComponent: () => import('./features/tasks/task-list/task-list')
            .then(m => m.TaskListComponent),
        canActivate: [authGuard]
    },
    {
        path: 'tasks/create',
        loadComponent: () => import('./features/tasks/task-form/task-form')
            .then(m => m.TaskFormComponent),
        canActivate: [authGuard, roleGuard(['admin'])]
    },
    {
        path: 'tasks/edit/:id',
        loadComponent: () => import('./features/tasks/task-form/task-form')
            .then(m => m.TaskFormComponent),
        canActivate: [authGuard, roleGuard(['admin'])]
    },
    {
        path: 'tasks/:id',
        loadComponent: () => import('./features/tasks/task-detail/task-detail')
            .then(m => m.TaskDetailComponent),
        canActivate: [authGuard]
    },
    {
        path: '**',
        loadComponent: () => import('./features/not-found/not-found/not-found')
            .then(m => m.NotFoundComponent),
        resolve: { data: notFoundResolver }
    }
];