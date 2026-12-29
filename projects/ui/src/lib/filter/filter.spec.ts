import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JbFilter } from './filter';

@Component({
  imports: [JbFilter],
  template: `<jb-filter label="Filter orders" placeholder="Name" [(value)]="value" />`,
})
class Host {
  readonly value = signal('');
}

async function setUp() {
  const fixture = TestBed.createComponent(Host);
  const root = fixture.nativeElement as HTMLElement;
  // Only an element in the page can take focus.
  document.body.append(root);
  await fixture.whenStable();
  const field = root.querySelector('input');
  if (!field) throw new Error('The filter has no input');
  return {
    field,
    value: fixture.componentInstance.value,
    clearButton: () => root.querySelector<HTMLElement>('button[aria-label="Clear filter"]'),
    render: () => fixture.whenStable(),
    type: async (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
  };
}

function pressEscape(field: HTMLElement) {
  const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
  field.dispatchEvent(event);
  return event;
}

describe('JbFilter', () => {
  it('names its search box and shows the placeholder', async () => {
    const { field } = await setUp();
    expect(field.type).toBe('search');
    expect(field.getAttribute('aria-label')).toBe('Filter orders');
    expect(field.placeholder).toBe('Name');
  });

  it('passes typed text out and shows a value passed in', async () => {
    const { field, value, type, render } = await setUp();
    await type('ada');
    expect(value()).toBe('ada');

    value.set('grace');
    await render();
    expect(field.value).toBe('grace');
  });

  it('clears with the button, which only shows when there is text', async () => {
    const { field, value, type, clearButton, render } = await setUp();
    expect(clearButton()).toBeNull();
    await type('ada');
    clearButton()?.click();
    await render();
    expect(value()).toBe('');
    expect(field.value).toBe('');
    expect(clearButton()).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('clears with Escape', async () => {
    const { field, value, type, render } = await setUp();
    await type('ada');
    const event = pressEscape(field);
    await render();
    expect(value()).toBe('');
    expect(field.value).toBe('');
    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves Escape to the page when there is nothing to clear', async () => {
    const { field } = await setUp();
    expect(pressEscape(field).defaultPrevented).toBe(false);
  });
});
