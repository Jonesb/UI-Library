import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

function find(root: HTMLElement, selector: string) {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function open(url: string) {
  const fixture = TestBed.createComponent(App);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

describe('test bed', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-jb-mode');
    document.documentElement.classList.remove('forest');
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens on the table page and shows its components', async () => {
    const { root } = await open('/');
    expect(TestBed.inject(Router).url).toBe('/table');
    for (const name of ['title-bar', 'theme-toggle', 'nav-bar', 'filter', 'table']) {
      expect(root.querySelector(`jb-${name}`), name).not.toBeNull();
    }
    expect(find(root, 'a[aria-current="page"]').textContent).toBe('Table and filter');
  });

  it('switches the page between light and dark', async () => {
    const { root } = await open('/');
    find(root, 'jb-theme-toggle button').click();
    expect(document.documentElement.getAttribute('data-jb-mode')).toBe('dark');
  });

  it('filters the table', async () => {
    const { fixture, root } = await open('/table');
    expect(root.querySelectorAll('tbody tr')).toHaveLength(20);
    const field = root.querySelector('input');
    if (!field) throw new Error('The filter has no input');
    field.value = 'rollwell';
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(root.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(find(root, '[role="status"]').textContent).toBe('Showing 3 of 20 rows');
  });

  it('shows the last action chosen on the split button page', async () => {
    const { fixture, root } = await open('/split-button');
    expect(find(root, 'a[aria-current="page"]').textContent).toBe('Split button');
    const status = find(root, '[role="status"]');
    expect(status.textContent).toBe('Last action: None yet');

    find(root, 'jb-split-button button').click();
    await fixture.whenStable();
    expect(status.textContent).toBe('Last action: Save');
  });

  it('switches to the Forest colours, and keeps them while moving between pages', async () => {
    const { fixture, root } = await open('/theme');
    const choices = () => Array.from(root.querySelectorAll<HTMLInputElement>('input[type=radio]'));
    expect(choices().map(({ checked }) => checked)).toEqual([true, false]);
    choices()[1].click();
    expect(document.documentElement.classList).toContain('forest');

    await TestBed.inject(Router).navigateByUrl('/table');
    await TestBed.inject(Router).navigateByUrl('/theme');
    await fixture.whenStable();
    expect(choices().map(({ checked }) => checked)).toEqual([false, true]);
  });

  it('opens the group of child items on the page of a child', async () => {
    const { fixture, root } = await open('/table');
    const parent = find(root, 'jb-nav-group button[aria-expanded]');
    expect(find(parent, '.label').textContent).toBe('Child items');
    expect(parent.getAttribute('aria-expanded')).toBe('false');

    await TestBed.inject(Router).navigateByUrl('/second-child');
    await vi.waitFor(() => {
      expect(parent.getAttribute('aria-expanded')).toBe('true');
    });
    await fixture.whenStable();
    expect(find(root, 'jb-nav-group a[aria-current="page"]').textContent).toBe('Second child');
    expect(find(root, 'main h1').textContent).toBe('Second child');
  });

  it.each([
    ['/forms/one-column', 'One column'],
    ['/forms/sections', 'Grouped sections'],
    ['/forms/list', 'Form and list'],
  ])('opens %s from the group of form examples', async (url, heading) => {
    const { root } = await open(url);
    expect(find(root, 'main h1').textContent).toBe(heading);
    const links = Array.from(root.querySelectorAll('a[aria-current="page"]'));
    expect(links.map(({ textContent }) => textContent)).toEqual([heading]);

    const parent = links[0].closest('jb-nav-group')?.querySelector('button[aria-expanded]');
    expect(parent?.querySelector('.label')?.textContent).toBe('Form examples');
    expect(parent?.getAttribute('aria-expanded')).toBe('true');
  });
});
