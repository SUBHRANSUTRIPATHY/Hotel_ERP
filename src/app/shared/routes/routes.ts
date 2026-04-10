import { Routes } from '@angular/router';

export const dashData: Routes = [
  {
    path: 'pages',
    data: {
      title: 'Hotel ERP',
      breadcrumb: 'Hotel ERP',
    },
    loadChildren: () => import('../../../app/component/pages/pages.routes').then(r => r.pages),
  },
  {
    path: 'sample-page',
    data: {
      title: 'Hotel ERP',
      breadcrumb: 'Hotel ERP',
    },
    loadChildren: () =>
      import('../../../app/component/sample-page/sample-pages.routes').then(r => r.samplePages),
  },
];
