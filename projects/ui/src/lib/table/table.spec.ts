import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JbFilter } from '../filter/filter';
import { JbTable, JbTableColumn, JbTableSort } from './table';

interface Part {
  name: string;
  stock: number | null;
  added: string;
}

const parts: readonly Part[] = [
  { name: 'Bolt 10', stock: 9, added: '2026-03-01' },
  { name: 'anchor', stock: null, added: '2025-12-24' },
  { name: 'Bolt 9', stock: 100, added: '2026-01-15' },
  { name: '', stock: 20, added: '2024-06-30' },
];

const columns: readonly JbTableColumn<Part>[] = [
  { key: 'name', header: 'Name', value: (part) => part.name, sortable: true },
  { key: 'stock', header: 'Stock', value: (part) => part.stock, sortable: true, align: 'end' },
  {
    key: 'added',
    header: 'Added',
    value: (part) => part.added,
    format: (part) => part.added.split('-').reverse().join('/'),
  },
];

@Component({
  imports: [JbFilter, JbTable],
  template: `
    <jb-filter label="Filter parts" [(value)]="filter" />
    <jb-table
      caption="Parts"
      [rows]="rows()"
      [columns]="columns"
      [filter]="filter()"
      [(sort)]="sort"
    />
  `,
})
class Host {
  readonly rows = signal(parts);
  readonly columns = columns;
  readonly filter = signal('');
  readonly sort = signal<JbTableSort | null>(null);
}

async function setUp() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;

  const header = (name: string) => {
    const cell = Array.from(root.querySelectorAll('th')).find(
      (th) => th.textContent.trim() === name,
    );
    if (!cell) throw new Error(`No column is called ${name}`);
    return cell;
  };
  const cells = () =>
    Array.from(root.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('td'), (cell) => cell.textContent),
    );

  return {
    host: fixture.componentInstance,
    root,
    header,
    cells,
    column: (index: number) => cells().map((row) => row[index]),
    render: () => fixture.whenStable(),
    clickHeader: async (name: string) => {
      header(name).querySelector('button')?.click();
      await fixture.whenStable();
    },
    typeFilter: async (text: string) => {
      const field = root.querySelector('input');
      if (!field) throw new Error('The filter has no input');
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
    status: () => root.querySelector('[role="status"]')?.textContent,
  };
}

describe('JbTable', () => {
  it('shows each value, using the format when there is one and blank for null', async () => {
    const { cells, root } = await setUp();
    expect(cells()).toEqual([
      ['Bolt 10', '9', '01/03/2026'],
      ['anchor', '', '24/12/2025'],
      ['Bolt 9', '100', '15/01/2026'],
      ['', '20', '30/06/2024'],
    ]);
    expect(root.querySelector('caption')?.textContent.trim()).toBe('Parts');
    const region = root.querySelector('[role="region"]');
    expect(region?.getAttribute('aria-label')).toBe('Parts');
    expect(region?.getAttribute('tabindex')).toBe('0');
  });

  it('aligns a column to the end', async () => {
    const { header, root } = await setUp();
    expect(header('Stock').classList).toContain('end');
    expect(root.querySelector('td:nth-child(2)')?.classList).toContain('end');
    expect(header('Name').classList).not.toContain('end');
  });

  it('cycles text through ascending, descending and original order, empty last', async () => {
    const { clickHeader, column, header, host } = await setUp();
    const original = ['Bolt 10', 'anchor', 'Bolt 9', ''];

    await clickHeader('Name');
    expect(column(0)).toEqual(['anchor', 'Bolt 9', 'Bolt 10', '']);
    expect(header('Name').getAttribute('aria-sort')).toBe('ascending');
    expect(host.sort()).toEqual({ key: 'name', direction: 'ascending' });

    await clickHeader('Name');
    expect(column(0)).toEqual(['Bolt 10', 'Bolt 9', 'anchor', '']);
    expect(header('Name').getAttribute('aria-sort')).toBe('descending');

    await clickHeader('Name');
    expect(column(0)).toEqual(original);
    expect(header('Name').hasAttribute('aria-sort')).toBe(false);
    expect(host.sort()).toBeNull();
  });

  it('sorts numbers by size, null last', async () => {
    const { clickHeader, column } = await setUp();
    await clickHeader('Stock');
    expect(column(1)).toEqual(['9', '20', '100', '']);
    await clickHeader('Stock');
    expect(column(1)).toEqual(['100', '20', '9', '']);
  });

  it('starts again at ascending when another column is chosen', async () => {
    const { clickHeader, header } = await setUp();
    await clickHeader('Name');
    await clickHeader('Name');
    await clickHeader('Stock');
    expect(header('Stock').getAttribute('aria-sort')).toBe('ascending');
    expect(header('Name').hasAttribute('aria-sort')).toBe(false);
  });

  it('sorts by the value rather than the format, from a sort the project sets', async () => {
    const { host, column, render } = await setUp();
    host.sort.set({ key: 'added', direction: 'ascending' });
    await render();
    expect(column(2)).toEqual(['30/06/2024', '24/12/2025', '15/01/2026', '01/03/2026']);
  });

  it('gives a sort button to sortable columns only', async () => {
    const { header } = await setUp();
    expect(header('Name').querySelector('button')).not.toBeNull();
    expect(header('Added').querySelector('button')).toBeNull();
  });

  it('never changes the input array', async () => {
    const { host, clickHeader, typeFilter } = await setUp();
    const rows = [...parts];
    host.rows.set(rows);
    await clickHeader('Name');
    await typeFilter('bolt');
    await clickHeader('Name');
    expect(rows).toEqual(parts);
  });

  it('shows and counts only the rows that match the filter', async () => {
    const { typeFilter, column, status } = await setUp();
    expect(status()).toBe('');
    await typeFilter('  BOLT ');
    expect(column(0)).toEqual(['Bolt 10', 'Bolt 9']);
    expect(status()).toBe('Showing 2 of 4 rows');

    await typeFilter('   ');
    expect(column(0)).toHaveLength(4);
    expect(status()).toBe('');
  });

  it('filters by the text on show in any column', async () => {
    const { typeFilter, column } = await setUp();
    await typeFilter('24/12');
    expect(column(0)).toEqual(['anchor']);
    await typeFilter('2025-12');
    expect(column(0)).toEqual(['No rows to show']);
  });

  it('keeps the sort while filtering', async () => {
    const { clickHeader, typeFilter, column } = await setUp();
    await clickHeader('Name');
    await typeFilter('bolt');
    expect(column(0)).toEqual(['Bolt 9', 'Bolt 10']);
  });

  it('says so when nothing matches', async () => {
    const { typeFilter, cells, status, root } = await setUp();
    await typeFilter('zebra');
    expect(cells()).toEqual([['No rows to show']]);
    expect(root.querySelector('tbody td')?.getAttribute('colspan')).toBe('3');
    expect(status()).toBe('Showing 0 of 4 rows');
  });
});
