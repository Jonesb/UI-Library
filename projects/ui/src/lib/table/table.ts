import { Component, computed, input, model } from '@angular/core';

export interface JbTableColumn<T> {
  /** Identifies the column, and must be unique in the table. */
  key: string;
  header: string;
  /** The value to sort by, and to show when there is no `format`. */
  value: (row: T) => string | number | null;
  /** The text to show and to filter by, when it differs from the value. */
  format?: (row: T) => string;
  sortable?: boolean;
  align?: 'start' | 'end';
}

export interface JbTableSort {
  key: string;
  direction: 'ascending' | 'descending';
}

const textOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

@Component({
  selector: 'jb-table',
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class JbTable<T extends object> {
  readonly rows = input.required<readonly T[]>();
  readonly columns = input.required<readonly JbTableColumn<T>[]>();
  readonly caption = input.required<string>();

  /** Shows only the rows where some column's text contains this, ignoring case. */
  readonly filter = input('');
  readonly emptyText = input('No rows to show');

  /** The current sort, or `null` for the order of `rows`. */
  readonly sort = model<JbTableSort | null>(null);

  private readonly filterText = computed(() => this.filter().trim().toLowerCase());

  private readonly filteredRows = computed(() => {
    const text = this.filterText();
    if (text === '') return this.rows();
    const columns = this.columns();
    return this.rows().filter((row) =>
      columns.some((column) => this.cellText(row, column).toLowerCase().includes(text)),
    );
  });

  protected readonly visibleRows = computed(() => {
    const sort = this.sort();
    const column = this.columns().find(({ key }) => key === sort?.key);
    if (!sort || !column) return this.filteredRows();
    return [...this.filteredRows()].sort((a, b) =>
      compareValues(column.value(a), column.value(b), sort.direction),
    );
  });

  protected readonly status = computed(() =>
    this.filterText() === ''
      ? ''
      : `Showing ${String(this.filteredRows().length)} of ${String(this.rows().length)} rows`,
  );

  protected cellText(row: T, column: JbTableColumn<T>): string {
    return column.format ? column.format(row) : String(column.value(row) ?? '');
  }

  protected sortDirection(column: JbTableColumn<T>): JbTableSort['direction'] | null {
    const sort = this.sort();
    return sort?.key === column.key ? sort.direction : null;
  }

  /** Moves a column on from its original order to ascending, to descending, and back. */
  protected cycleSort({ key }: JbTableColumn<T>): void {
    this.sort.update((sort) => {
      if (sort?.key !== key) return { key, direction: 'ascending' };
      return sort.direction === 'ascending' ? { key, direction: 'descending' } : null;
    });
  }
}

type CellValue = string | number | null;

function compareValues(a: CellValue, b: CellValue, direction: JbTableSort['direction']): number {
  // Empty values go last in both directions, so they are compared before the direction applies.
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
  const order =
    typeof a === 'number' && typeof b === 'number'
      ? a - b
      : textOrder.compare(String(a), String(b));
  return direction === 'ascending' ? order : -order;
}

function isEmpty(value: CellValue): boolean {
  return value === null || value === '' || Number.isNaN(value);
}
