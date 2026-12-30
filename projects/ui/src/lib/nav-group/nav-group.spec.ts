import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { JbNavBar } from '../nav-bar/nav-bar';
import { JbNavItem } from '../nav-item/nav-item';
import { JbNavGroup } from './nav-group';

@Component({
  imports: [JbNavBar, JbNavGroup, JbNavItem, RouterLink, RouterLinkActive],
  template: `
    <jb-nav-bar [(expanded)]="expanded">
      <jb-nav-group class="reports" label="Reports" [(open)]="reportsOpen">
        <svg jbNavGroupIcon class="reports-icon"></svg>
        <a
          jbNavItem
          class="sales"
          label="Sales"
          routerLink="/reports/sales"
          routerLinkActive
          ariaCurrentWhenActive="page"
        >
          <svg></svg>
        </a>
        <a
          jbNavItem
          class="stock"
          label="Stock"
          routerLink="/reports/stock"
          routerLinkActive
          ariaCurrentWhenActive="page"
        >
          <svg></svg>
        </a>
      </jb-nav-group>
      <jb-nav-group class="account" label="Account">
        <svg jbNavGroupIcon></svg>
        <button
          type="button"
          jbNavItem
          class="profile"
          label="Profile"
          [attr.aria-current]="profileCurrent() ? 'page' : null"
        >
          <svg></svg>
        </button>
      </jb-nav-group>
    </jb-nav-bar>
  `,
})
class Host {
  readonly expanded = signal(true);
  readonly reportsOpen = signal(false);
  readonly profileCurrent = signal(false);
}

@Component({ template: '' })
class Page {}

function find(root: HTMLElement, selector: string) {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function group(root: HTMLElement, selector: string) {
  const host = find(root, selector);
  return { parent: find(host, 'button[aria-expanded]'), children: find(host, '[role="group"]') };
}

async function setUp({ url = '/', profileCurrent = false } = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', pathMatch: 'full', component: Page },
        { path: 'reports/sales', component: Page },
        { path: 'reports/stock', component: Page },
      ]),
    ],
  });
  await TestBed.inject(Router).navigateByUrl(url);
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.profileCurrent.set(profileCurrent);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    reports: group(root, '.reports'),
    account: group(root, '.account'),
    click: async (element: HTMLElement) => {
      element.click();
      await fixture.whenStable();
    },
    goTo: async (address: string) => {
      await TestBed.inject(Router).navigateByUrl(address);
      await fixture.whenStable();
    },
  };
}

type Group = ReturnType<typeof group>;

function expectOpen({ parent, children }: Group, open: boolean) {
  expect(parent.getAttribute('aria-expanded')).toBe(String(open));
  expect(children.hidden).toBe(!open);
}

/** Waits for a group that opens by itself, because `whenStable()` doesn't wait for its observer. */
async function waitUntilOpen(target: Group) {
  await vi.waitFor(() => {
    expectOpen(target, true);
  });
}

/** Lets the group's observer run, so that a test can show that it changed nothing. */
async function settle(fixture: { whenStable(): Promise<unknown> }) {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

describe('JbNavGroup', () => {
  it('starts closed, with a native button as its parent', async () => {
    const { reports, root } = await setUp();
    expect(reports.parent.tagName).toBe('BUTTON');
    expect(reports.parent.getAttribute('type')).toBe('button');
    expect(find(reports.parent, '.label').textContent).toBe('Reports');
    expect(reports.parent.querySelector('.icon > .reports-icon')).not.toBeNull();
    expect(reports.children.contains(find(root, '.sales'))).toBe(true);
    expectOpen(reports, false);
  });

  it('opens and closes on its own, and tells the project', async () => {
    const { host, reports, account, click } = await setUp();
    await click(reports.parent);
    expectOpen(reports, true);
    expect(host.reportsOpen()).toBe(true);

    await click(account.parent);
    expectOpen(account, true);
    expectOpen(reports, true);

    await click(reports.parent);
    expectOpen(reports, false);
    expect(host.reportsOpen()).toBe(false);
    expectOpen(account, true);
  });

  it('opens and closes when the project changes the binding', async () => {
    const { fixture, host, reports } = await setUp();
    host.reportsOpen.set(true);
    await fixture.whenStable();
    expectOpen(reports, true);
    host.reportsOpen.set(false);
    await fixture.whenStable();
    expectOpen(reports, false);
  });

  it('names the list of children after the group', async () => {
    const { reports, account } = await setUp();
    expect(reports.children.getAttribute('aria-label')).toBe('Reports');
    expect(account.children.getAttribute('aria-label')).toBe('Account');
  });

  it('works in a shrunk bar, with names and tooltips', async () => {
    const { fixture, host, root, reports, account, click } = await setUp();
    await click(reports.parent);
    host.expanded.set(false);
    await fixture.whenStable();
    expectOpen(reports, true);
    expectOpen(account, false);
    for (const [item, name] of [
      [reports.parent, 'Reports'],
      [find(root, '.sales'), 'Sales'],
      [account.parent, 'Account'],
      [find(root, '.profile'), 'Profile'],
    ] as const) {
      const label = find(item, '.label');
      expect(label.textContent).toBe(name);
      expect(label.classList).toContain('visually-hidden');
      expect(item.getAttribute('title')).toBe(name);
    }

    await click(reports.parent);
    expectOpen(reports, false);
    await click(account.parent);
    expectOpen(account, true);

    host.expanded.set(true);
    await fixture.whenStable();
    expectOpen(reports, false);
    expectOpen(account, true);
  });

  it('opens for a router link that is current on the first page', async () => {
    const { host, root, reports, account } = await setUp({ url: '/reports/sales' });
    await waitUntilOpen(reports);
    expect(find(root, '.sales').getAttribute('aria-current')).toBe('page');
    expect(host.reportsOpen()).toBe(true);
    expectOpen(account, false);
  });

  it('opens for an item that the project marks as current, at first or later', async () => {
    const first = await setUp({ profileCurrent: true });
    await waitUntilOpen(first.account);
    expectOpen(first.reports, false);

    TestBed.resetTestingModule();
    const later = await setUp();
    expectOpen(later.account, false);
    later.host.profileCurrent.set(true);
    await waitUntilOpen(later.account);
  });

  it('opens after navigation, and again for a different child', async () => {
    const { reports, click, goTo } = await setUp();
    await goTo('/reports/sales');
    await waitUntilOpen(reports);

    await click(reports.parent);
    expectOpen(reports, false);
    await goTo('/reports/stock');
    await waitUntilOpen(reports);
  });

  it('stays closed around the current page, and marks its parent meanwhile', async () => {
    const { fixture, reports, account, click, goTo } = await setUp();
    expect(reports.parent.hasAttribute('aria-current')).toBe(false);
    await goTo('/reports/sales');
    await waitUntilOpen(reports);
    expect(reports.parent.hasAttribute('aria-current')).toBe(false);

    await click(reports.parent);
    await goTo('/reports/sales?year=2026');
    await settle(fixture);
    expectOpen(reports, false);
    expect(reports.parent.getAttribute('aria-current')).toBe('true');
    expect(account.parent.hasAttribute('aria-current')).toBe(false);

    await click(reports.parent);
    expect(reports.parent.hasAttribute('aria-current')).toBe(false);

    await click(reports.parent);
    await goTo('/');
    await vi.waitFor(() => {
      expect(reports.parent.hasAttribute('aria-current')).toBe(false);
    });
    expectOpen(reports, false);
  });
});
