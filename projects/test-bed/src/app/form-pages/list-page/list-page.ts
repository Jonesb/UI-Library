import { Component, signal } from '@angular/core';
import {
  Field,
  FieldTree,
  form,
  FormField,
  FormRoot,
  min,
  required,
  validate,
} from '@angular/forms/signals';
import { JbTable, JbTableColumn } from '@jonesb/ui-library';
import { parts } from '../../table-page/parts';

interface StockCount {
  part: string;
  countedBy: string;
  quantity: number | null;
  /** An ISO date, such as `2026-03-09`, or `''` while it is empty. */
  countedOn: string;
  /** An ISO date, or `''` if no count is due. */
  nextCountDue: string;
  checks: { labels: boolean; packaging: boolean; location: boolean };
  condition: 'Good' | 'Damaged';
  notes: string;
}

const emptyCount: StockCount = {
  part: '',
  countedBy: '',
  quantity: null,
  countedOn: '',
  nextCountDue: '',
  checks: { labels: false, packaging: false, location: false },
  condition: 'Good',
  notes: '',
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

@Component({
  imports: [FormField, FormRoot, JbTable],
  selector: 'app-list-page',
  templateUrl: './list-page.html',
  styleUrls: ['../form.css', './list-page.css'],
})
export class ListPage {
  protected readonly partNames = parts.map(({ name }) => name);

  protected readonly count = form(
    signal(emptyCount),
    (path) => {
      required(path.part, { message: 'Choose a part' });
      required(path.countedBy, { message: 'Enter who counted the stock' });
      required(path.quantity, { message: 'Enter the quantity' });
      min(path.quantity, 0, { message: 'Enter a quantity of 0 or more' });
      required(path.countedOn, { message: 'Enter the date of the count' });
      validate(path.nextCountDue, ({ value, valueOf }) =>
        // ISO dates are in date order when they are in text order.
        value() !== '' && value() < valueOf(path.countedOn)
          ? { kind: 'beforeCount', message: 'Enter a date that is not before "Counted on"' }
          : null,
      );
    },
    {
      submission: {
        action: (count) => {
          this.add(count);
          return Promise.resolve();
        },
        onInvalid: (count) => {
          this.result.set('');
          count().errorSummary().at(0)?.fieldTree().focusBoundControl();
        },
      },
    },
  );

  protected readonly result = signal('');
  protected readonly records = signal<readonly StockCount[]>([]);
  protected readonly columns: readonly JbTableColumn<StockCount>[] = [
    { key: 'part', header: 'Part', value: ({ part }) => part },
    { key: 'quantity', header: 'Quantity', value: ({ quantity }) => quantity, align: 'end' },
    {
      key: 'countedOn',
      header: 'Counted on',
      value: ({ countedOn }) => countedOn,
      format: ({ countedOn }) => dateFormat.format(new Date(countedOn)),
    },
    {
      key: 'nextCountDue',
      header: 'Next count due',
      value: ({ nextCountDue }) => nextCountDue,
      format: ({ nextCountDue }) =>
        nextCountDue === '' ? 'Not set' : dateFormat.format(new Date(nextCountDue)),
    },
    { key: 'checks', header: 'Checks done', value: ({ checks }) => checksText(checks) },
    { key: 'condition', header: 'Condition', value: ({ condition }) => condition },
  ];

  /** The error to show beside a control, or `null` while there is nothing to show. */
  protected errorText(field: Field<unknown>): string | null {
    const state = field();
    const error = state.touched() ? state.errors().at(0) : undefined;
    if (!error) return null;
    // A half-typed date or number gives an error without a message.
    return error.message ?? 'Enter a valid value';
  }

  private add(count: FieldTree<StockCount>): void {
    const record = count().value();
    this.records.update((records) => [...records, record]);
    count().reset(emptyCount);
    this.result.set(`Added a count for ${record.part}`);
  }
}

function checksText({ labels, packaging, location }: StockCount['checks']): string {
  const done = [labels && 'Labels', packaging && 'Packaging', location && 'Location'];
  return done.filter((name) => name !== false).join(', ') || 'None';
}
