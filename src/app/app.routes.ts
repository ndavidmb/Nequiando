import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Va antes del shell para que el formulario tape la barra de tabs
  {
    path: 'tareas/nueva',
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.newTaskRoute),
  },
  { path: '', loadChildren: () => import('./shell/shell.routes').then((m) => m.routes) },
];
