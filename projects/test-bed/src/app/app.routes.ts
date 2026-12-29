import { Routes } from '@angular/router';
import { TablePage } from './table-page/table-page';
import { ThemePage } from './theme-page/theme-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'table' },
  { path: 'table', component: TablePage, title: 'Table and filter' },
  { path: 'theme', component: ThemePage, title: 'Theme' },
];
