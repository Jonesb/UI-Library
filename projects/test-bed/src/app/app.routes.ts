import { Routes } from '@angular/router';
import { SplitButtonPage } from './split-button-page/split-button-page';
import { ChildPage } from './child-page/child-page';
import { ListPage } from './form-pages/list-page/list-page';
import { OneColumnPage } from './form-pages/one-column-page/one-column-page';
import { SectionsPage } from './form-pages/sections-page/sections-page';
import { TablePage } from './table-page/table-page';
import { ThemePage } from './theme-page/theme-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'table' },
  { path: 'table', component: TablePage, title: 'Table and filter' },
  { path: 'split-button', component: SplitButtonPage, title: 'Split button' },
  { path: 'theme', component: ThemePage, title: 'Theme' },
  { path: 'first-child', component: ChildPage, title: 'First child' },
  { path: 'second-child', component: ChildPage, title: 'Second child' },
  { path: 'forms/one-column', component: OneColumnPage, title: 'One column' },
  { path: 'forms/sections', component: SectionsPage, title: 'Grouped sections' },
  { path: 'forms/list', component: ListPage, title: 'Form and list' },
];
