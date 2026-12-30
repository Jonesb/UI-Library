import { openFormPage } from '../form-test-page';
import { OneColumnPage } from './one-column-page';

async function openFilled() {
  const page = await openFormPage(OneColumnPage);
  await page.fill('Name (required)', 'Sam Example');
  await page.fill('Email (required)', 'sam@example.com');
  await page.fill('Topic (required)', 'A delivery');
  await page.fill('Message (required)', 'Please call before you deliver.');
  await page.click('I agree to be contacted (required)');
  return page;
}

describe('OneColumnPage', () => {
  it('shows no errors before the form is used', async () => {
    const { errors, result } = await openFormPage(OneColumnPage);
    expect(errors()).toEqual({});
    expect(result()).toBe('');
  });

  it('shows an error beside each required control when submitted empty', async () => {
    const { control, errors, result, submit } = await openFormPage(OneColumnPage);
    await submit();
    expect(errors()).toEqual({
      'Name (required)': 'Error: Enter your name',
      'Email (required)': 'Error: Enter your email address',
      'Topic (required)': 'Error: Choose a topic',
      'Message (required)': 'Error: Enter a message',
      'I agree to be contacted (required)': 'Error: Tick the box to agree to be contacted',
    });
    expect(document.activeElement).toBe(control('Name (required)'));
    expect(result()).toBe('');
  });

  it('rejects a badly formed email address, and clears the earlier result', async () => {
    const { control, errors, fill, result, submit } = await openFilled();
    await submit();
    await fill('Email (required)', 'sam.example.com');
    await submit();
    expect(errors()).toEqual({
      'Email (required)': 'Error: Enter an email address like name@example.com',
    });
    expect(document.activeElement).toBe(control('Email (required)'));
    expect(result()).toBe('');
  });

  it('reports a valid request and keeps its values', async () => {
    const { control, errors, result, submit } = await openFilled();
    await submit();
    expect(errors()).toEqual({});
    expect(result()).toBe('Request sent for Sam Example');
    expect(control('Name (required)').value).toBe('Sam Example');
  });
});
