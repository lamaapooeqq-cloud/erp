import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

const authGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) { router.navigate(['/login']); return false; }
  return true;
};

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard',   loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'tasks',       loadComponent: () => import('./features/tasks/task-list/task-list.component').then(m => m.TaskListComponent) },
      { path: 'tasks/new',   loadComponent: () => import('./features/tasks/task-create/task-create.component').then(m => m.TaskCreateComponent) },
      { path: 'tasks/:id',   loadComponent: () => import('./features/tasks/task-detail/task-detail.component').then(m => m.TaskDetailComponent) },
      { path: 'requests',    loadComponent: () => import('./features/service-requests/request-list/request-list.component').then(m => m.RequestListComponent) },
      { path: 'requests/new',loadComponent: () => import('./features/service-requests/request-create/request-create.component').then(m => m.RequestCreateComponent) },
      { path: 'departments', loadComponent: () => import('./features/departments/departments.component').then(m => m.DepartmentsComponent) },
      { path: 'systems',       loadComponent: () => import('./features/systems/systems.component').then(m => m.SystemsComponent) },
      { path: 'systems/:id',   loadComponent: () => import('./features/systems/system-detail/system-detail.component').then(m => m.SystemDetailComponent) },
      { path: 'time-tracking', loadComponent: () => import('./features/time-tracking/time-tracking.component').then(m => m.TimeTrackingComponent) },
      { path: 'leaves',        loadComponent: () => import('./features/leaves/leaves.component').then(m => m.LeavesComponent) },
      { path: 'contracts',     loadComponent: () => import('./features/contracts/contracts.component').then(m => m.ContractsComponent) },
      { path: 'approvals',     loadComponent: () => import('./features/approvals/approvals.component').then(m => m.ApprovalsComponent) },
      { path: 'calendar',      loadComponent: () => import('./features/calendar/calendar.component').then(m => m.CalendarComponent) },
    ],
  },
  { path: '**', redirectTo: '/dashboard' },
];
