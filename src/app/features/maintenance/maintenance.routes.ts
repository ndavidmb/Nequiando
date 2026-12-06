import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/maintenance/maintenance.page').then((m) => m.MaintenancePage) },
];
