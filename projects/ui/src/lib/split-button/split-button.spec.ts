import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JbSplitButton, JbSplitButtonItem } from './split-button';

const items: readonly JbSplitButtonItem[] = [
  { key: 'copy', label: 'Save a copy' },
  { key: 'template', label: 'Save as template', disabled: true },
  { key: 'close', label: 'Save and close' },
];

@Component({
  imports: [JbSplitButton],
  template: `
    <jb-split-button
      label="Save"
      menuLabel="More ways to save"
      [items]="items()"
      [disabled]="disabled()"
      (action)="record('action')"
      (itemSelect)="record($event)"
    />
  `,
})
class Host {
  readonly items = signal(items);
  readonly disabled = signal(false);
  readonly events: { value: unknown; focused: Element | null; menuDisplay: string | undefined }[] =
    [];

  protected record(value: unknown) {
    this.events.push({
      value,
      focused: document.activeElement,
      menuDisplay: document.querySelector<HTMLElement>('[role="menu"]')?.style.display,
    });
  }
}

@Component({
  imports: [JbSplitButton],
  template: `
    <jb-split-button label="Save" [items]="[]" />
    <jb-split-button label="Send" [items]="[]" />
  `,
})
class TwoButtons {}

let removeRoot: (() => void) | undefined;

async function setUp() {
  const fixture = TestBed.createComponent(Host);
  const root = fixture.nativeElement as HTMLElement;
  // Only an element in the page can take focus.
  document.body.append(root);
  removeRoot = () => {
    root.remove();
  };
  await fixture.whenStable();

  const find = (selector: string) => {
    const element = root.querySelector<HTMLButtonElement>(selector);
    if (!element) throw new Error(`Nothing matches ${selector}`);
    return element;
  };
  const arrow = find('[aria-haspopup]');
  const render = () => fixture.whenStable();

  return {
    host: fixture.componentInstance,
    main: find('button:not([aria-haspopup], [role])'),
    arrow,
    menu: find('[role="menu"]'),
    menuItems: () => Array.from(root.querySelectorAll<HTMLElement>('[role="menuitem"]')),
    isOpen: () => arrow.getAttribute('aria-expanded') === 'true',
    focused: () => document.activeElement?.textContent.trim(),
    render,
    click: async (element: HTMLElement) => {
      element.click();
      await render();
    },
    /** Presses a key on whatever has focus. */
    press: async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      document.activeElement?.dispatchEvent(event);
      await render();
      return event;
    },
  };
}

/** Stands in for a method that jsdom lacks. The real one also shows or hides the list. */
function fakePopoverMethod(name: 'showPopover' | 'hidePopover', newState: 'open' | 'closed') {
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    value(this: HTMLElement) {
      // jsdom won't focus anything in a closed popover.
      this.style.display = newState === 'open' ? 'block' : '';
      this.dispatchEvent(new ToggleEvent('toggle', { newState }));
    },
  });
}

describe('JbSplitButton', () => {
  beforeEach(() => {
    fakePopoverMethod('showPopover', 'open');
    fakePopoverMethod('hidePopover', 'closed');
  });

  afterEach(() => {
    removeRoot?.();
    removeRoot = undefined;
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
  });

  it('emits the action from the main button and leaves the list closed', async () => {
    const { main, host, click, isOpen } = await setUp();
    expect(main.textContent.trim()).toBe('Save');
    await click(main);
    expect(host.events.map(({ value }) => value)).toEqual(['action']);
    expect(isOpen()).toBe(false);
  });

  it('opens the list from the arrow button at the first item, and closes it again', async () => {
    const { arrow, host, click, isOpen, focused } = await setUp();
    await click(arrow);
    expect(isOpen()).toBe(true);
    expect(focused()).toBe('Save a copy');

    await click(arrow);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(arrow);
    expect(host.events).toEqual([]);
  });

  it('closes the list and returns focus before it emits the chosen item', async () => {
    const { arrow, menuItems, host, click, isOpen } = await setUp();
    await click(arrow);
    await click(menuItems()[2]);
    expect(host.events).toEqual([{ value: items[2], focused: arrow, menuDisplay: '' }]);
    expect(isOpen()).toBe(false);
  });

  it('opens at the first item with Down and at the last with Up', async () => {
    const { arrow, press, isOpen, focused } = await setUp();
    arrow.focus();
    expect((await press('ArrowDown')).defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(focused()).toBe('Save a copy');

    await press('Tab');
    expect((await press('ArrowUp')).defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(focused()).toBe('Save and close');
  });

  it('moves through the list with the arrow keys, Home and End', async () => {
    const { arrow, click, press, focused } = await setUp();
    await click(arrow);
    for (const [key, label] of [
      ['ArrowDown', 'Save as template'],
      ['ArrowDown', 'Save and close'],
      ['ArrowDown', 'Save a copy'],
      ['ArrowUp', 'Save and close'],
      ['ArrowUp', 'Save as template'],
      ['Home', 'Save a copy'],
      ['End', 'Save and close'],
    ]) {
      expect((await press(key)).defaultPrevented, key).toBe(true);
      expect(focused(), key).toBe(label);
    }
  });

  it('closes on Tab, and leaves the browser to move on from the arrow button', async () => {
    const { arrow, click, press, isOpen } = await setUp();
    await click(arrow);
    expect((await press('Tab')).defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(arrow);
  });

  it('lets a disabled item take focus but not be chosen', async () => {
    const { arrow, menuItems, host, click, press, isOpen } = await setUp();
    expect(menuItems().map((item) => item.getAttribute('aria-disabled'))).toEqual([
      null,
      'true',
      null,
    ]);
    await click(arrow);
    await press('ArrowDown');
    const item = menuItems()[1];
    expect(document.activeElement).toBe(item);
    await click(item);
    expect(host.events).toEqual([]);
    expect(isOpen()).toBe(true);
  });

  it('disables both buttons and closes an open list', async () => {
    const { main, arrow, menu, host, click, render, isOpen } = await setUp();
    expect([main.disabled, arrow.disabled]).toEqual([false, false]);
    await click(arrow);
    host.disabled.set(true);
    await render();
    expect([main.disabled, arrow.disabled]).toEqual([true, true]);
    expect(isOpen()).toBe(false);
    expect(menu.style.display).toBe('');
  });

  it('disables only the arrow button when there are no items, and closes an open list', async () => {
    const { main, arrow, host, click, render, isOpen } = await setUp();
    await click(arrow);
    host.items.set([]);
    await render();
    expect([main.disabled, arrow.disabled]).toEqual([false, true]);
    expect(isOpen()).toBe(false);
  });

  it('states the roles, names and state of the arrow button and its list', async () => {
    const { arrow, menu, menuItems, click } = await setUp();
    expect(arrow.getAttribute('aria-haspopup')).toBe('menu');
    expect(arrow.getAttribute('aria-label')).toBe('More ways to save');
    expect(arrow.getAttribute('aria-expanded')).toBe('false');
    expect(arrow.getAttribute('aria-controls')).toBe(menu.id);
    expect(arrow.getAttribute('popovertarget')).toBe(menu.id);
    expect(menu.getAttribute('aria-label')).toBe('More ways to save');
    expect(menuItems().map((item) => item.textContent.trim())).toEqual(
      items.map(({ label }) => label),
    );
    await click(arrow);
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
  });

  it('gives each list its own id and a default name', async () => {
    const fixture = TestBed.createComponent(TwoButtons);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const menus = Array.from(root.querySelectorAll('[role="menu"]'));
    expect(new Set(menus.map(({ id }) => id)).size).toBe(2);
    expect(menus[0].getAttribute('aria-label')).toBe('More options');
  });
});
