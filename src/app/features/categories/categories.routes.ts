import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/categories/categories.page').then((m) => m.CategoriesPage) },
];
