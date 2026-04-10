import { Routes } from '@angular/router';

import { dashData } from './shared/routes/routes';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/pages/dashboard',
    pathMatch: 'full',
  },

  {
    path: '',
    loadComponent: () => import('./shared/component/layout/content/content').then(m => m.Content),
    children: dashData,
  },
];
