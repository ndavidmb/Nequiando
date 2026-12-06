import type { Routes } from '@angular/router';

import { ShellPage } from './shell.page';

export const routes: Routes = [
  {
    path: '',
    component: ShellPage,
    children: [
      { path: 'tareas', loadChildren: () => import('../features/tasks/tasks.routes').then((m) => m.routes) },
      {
        path: 'categorias',
        loadChildren: () => import('../features/categories/categories.routes').then((m) => m.routes),
      },
      { path: '', redirectTo: 'tareas', pathMatch: 'full' },
    ],
  },
];
