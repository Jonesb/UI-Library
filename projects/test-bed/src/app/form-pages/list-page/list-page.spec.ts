import { openFormPage } from '../form-test-page';
import { ListPage } from './list-page';

async function openFilled() {
  const page = await openFormPage(ListPage);
  await page.fill('Part (required)', 'Limit switch');
  await page.fill('Counted by (required)', 'Sam Example');
  await page.fill('Quantity (required)', '0');
  await page.fill('Counted on (required)', '2026-03-09');
  return page;
}

function rows(root: HTMLElement) {
  return Array.from(root.querySelectorAll('tbody tr'), (row) =>
    Array.from(row.querySelectorAll('td'), ({ textContent }) => textContent.trim()),
  );
}

describe('ListPage', () => {
  it('shows an error beside each required control when submitted empty', async () => {
    const { control, errors, result, root, submit } = await openFormPage(ListPage);
    expect(errors()).toEqual({});
    await submit();
    expect(errors()).toEqual({
      'Part (required)': 'Error: Choose a part',
      'Counted by (required)': 'Error: Enter who counted the stock',
      'Quantity (required)': 'Error: Enter the quantity',
      'Counted on (required)': 'Error: Enter the date of the count',
    });
    expect(document.activeElement).toBe(control('Part (required)'));
    expect(result()).toBe('');
    expect(rows(root)).toEqual([['No counts yet']]);
  });

  it('rejects a quantity below 0', async () => {
    const { errors, fill, submit } = await openFilled();
    await fill('Quantity (required)', '-1');
    await submit();
    expect(errors()).toEqual({ 'Quantity (required)': 'Error: Enter a quantity of 0 or more' });
  });

  it('rejects a next count before this one, until either date changes', async () => {
    const { control, errors, fill, root, submit } = await openFilled();
    await fill('Next count due', '2026-03-08');
    await submit();
    expect(errors()).toEqual({
      'Next count due': 'Error: Enter a date that is not before "Counted on"',
    });
    expect(document.activeElement).toBe(control('Next count due'));
    expect(rows(root)).toEqual([['No counts yet']]);

    await fill('Counted on (required)', '2026-03-08');
    expect(errors()).toEqual({});
    await submit();
    expect(rows(root)).toHaveLength(1);
    expect(rows(root)[0]).toContain('8 Mar 2026');
  });

  it('asks for a valid value when the browser cannot read what was typed', async () => {
    const { control, errors, fill, submit } = await openFilled();
    // jsdom never reports half-typed text, so the test stands in for the browser here.
    const badInput = vi.spyOn(control('Next count due').validity, 'badInput', 'get');
    badInput.mockReturnValue(true);
    await fill('Next count due', '');
    await submit();
    expect(errors()).toEqual({ 'Next count due': 'Error: Enter a valid value' });
  });

  it('adds each valid count to the table and clears the form', async () => {
    const { click, control, errors, fill, result, root, submit } = await openFilled();
    await fill('Next count due', '2026-06-01');
    await click('Labels');
    await click('Location');
    await click('Damaged');
    await fill('Notes', 'Two boxes are open.');
    await submit();

    const first = ['Limit switch', '0', '9 Mar 2026', '1 Jun 2026', 'Labels, Location', 'Damaged'];
    expect(rows(root)).toEqual([first]);
    expect(result()).toBe('Added a count for Limit switch');
    expect(errors()).toEqual({});
    for (const label of [
      'Part (required)',
      'Counted by (required)',
      'Quantity (required)',
      'Counted on (required)',
      'Next count due',
      'Notes',
    ]) {
      expect(control(label).value, label).toBe('');
    }
    const checked = Array.from(root.querySelectorAll<HTMLInputElement>('input:checked'));
    expect(checked.map(({ value }) => value)).toEqual(['Good']);

    await fill('Part (required)', 'Rubber foot');
    await fill('Counted by (required)', 'Sam Example');
    await fill('Quantity (required)', '12');
    await fill('Counted on (required)', '2026-03-10');
    await submit();
    expect(rows(root)).toEqual([
      first,
      ['Rubber foot', '12', '10 Mar 2026', 'Not set', 'None', 'Good'],
    ]);
  });
});
