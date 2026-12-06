import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Va antes del shell para que el formulario tape la barra de tabs
  {
    path: 'tareas/nueva',
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.newTaskRoute),
  },
  // Pantalla completa, sin tab bar: el shell navega aquí cuando el flag maintenance_mode está activo
  {
    path: 'mantenimiento',
    loadChildren: () => import('./features/maintenance/maintenance.routes').then((m) => m.routes),
  },
  { path: '', loadChildren: () => import('./shell/shell.routes').then((m) => m.routes) },
];
