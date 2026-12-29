import { Component, signal } from '@angular/core';
import { JbFilter, JbTable, JbTableColumn } from '@jonesb/ui-library';
import { Part, parts } from './parts';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

@Component({
  imports: [JbFilter, JbTable],
  selector: 'app-table-page',
  templateUrl: './table-page.html',
  styleUrl: './table-page.css',
})
export class TablePage {
  protected readonly filter = signal('');
  protected readonly parts = parts;
  protected readonly columns: readonly JbTableColumn<Part>[] = [
    { key: 'name', header: 'Part', value: (part) => part.name, sortable: true },
    { key: 'supplier', header: 'Supplier', value: (part) => part.supplier, sortable: true },
    {
      key: 'stock',
      header: 'In stock',
      value: (part) => part.stock,
      sortable: true,
      align: 'end',
    },
    {
      key: 'lastOrdered',
      header: 'Last ordered',
      value: (part) => part.lastOrdered,
      format: ({ lastOrdered }) =>
        lastOrdered === null ? 'Never' : dateFormat.format(new Date(lastOrdered)),
      sortable: true,
    },
  ];
}
