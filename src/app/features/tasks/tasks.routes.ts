import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/tasks/tasks.page').then((m) => m.TasksPage) },
];

export const newTaskRoute: Routes = [
  { path: '', loadComponent: () => import('./pages/new-task/new-task.page').then((m) => m.NewTaskPage) },
];
