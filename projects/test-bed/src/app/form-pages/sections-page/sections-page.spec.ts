import { openFormPage } from '../form-test-page';
import { SectionsPage } from './sections-page';

async function openFilled(parts: string[]) {
  const page = await openFormPage(SectionsPage);
  await page.fill('Ordered by (required)', 'Sam Example');
  await page.fill('Email (required)', 'sam@example.com');
  await page.fill('Supplier (required)', 'Rollwell');
  await page.fill('Quantity of each (required)', '5');
  await page.fill('Order date (required)', '2026-03-09');
  await page.select('Parts (required)', parts);
  return page;
}

describe('SectionsPage', () => {
  it('shows an error beside each required control when submitted empty', async () => {
    const { control, errors, result, submit } = await openFormPage(SectionsPage);
    expect(errors()).toEqual({});
    await submit();
    expect(errors()).toEqual({
      'Ordered by (required)': 'Error: Enter who is ordering',
      'Email (required)': 'Error: Enter an email address',
      'Supplier (required)': 'Error: Choose a supplier',
      'Parts (required)': 'Error: Choose at least one part',
      'Quantity of each (required)': 'Error: Enter a quantity of at least 1',
      'Order date (required)': 'Error: Enter the order date',
    });
    expect(document.activeElement).toBe(control('Ordered by (required)'));
    expect(result()).toBe('');
  });

  it('rejects a badly formed email address and a quantity below 1', async () => {
    const { errors, fill, result, submit } = await openFilled(['Limit switch']);
    await fill('Email (required)', 'sam.example.com');
    await fill('Quantity of each (required)', '0');
    await submit();
    expect(errors()).toEqual({
      'Email (required)': 'Error: Enter an email address like name@example.com',
      'Quantity of each (required)': 'Error: Enter a quantity of at least 1',
    });
    expect(result()).toBe('');
  });

  it('needs the delivery address only for a delivery', async () => {
    const { click, control, errors, result, submit } = await openFilled(['Limit switch']);
    expect(control('Delivery address').disabled).toBe(true);

    await click('Deliver');
    expect(control('Delivery address (required)').disabled).toBe(false);
    await submit();
    expect(errors()).toEqual({
      'Delivery address (required)': 'Error: Enter the delivery address',
    });
    expect(document.activeElement).toBe(control('Delivery address (required)'));
    expect(result()).toBe('');

    await click('Collect');
    expect(control('Delivery address').disabled).toBe(true);
    expect(errors()).toEqual({});
    await submit();
    expect(result()).toBe('Order placed with Rollwell for 1 part');
  });

  it('reports a valid order', async () => {
    const { click, errors, fill, result, submit } = await openFilled([
      'Ball bearing 608',
      'Flange coupling',
    ]);
    await click('Deliver');
    await fill('Delivery address (required)', '1 Example Street');
    await submit();
    expect(errors()).toEqual({});
    expect(result()).toBe('Order placed with Rollwell for 2 parts');
  });
});
