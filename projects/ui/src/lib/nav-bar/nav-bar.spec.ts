import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { JbNavItem } from '../nav-item/nav-item';
import { JbNavBar } from './nav-bar';

@Component({
  imports: [JbNavBar, JbNavItem, RouterLink, RouterLinkActive],
  template: `
    <jb-nav-bar [(expanded)]="expanded">
      <a
        jbNavItem
        label="Orders"
        routerLink="/orders"
        routerLinkActive
        ariaCurrentWhenActive="page"
      >
        <svg class="orders-icon"></svg>
      </a>
      <button type="button" jbNavItem label="Help">?</button>
    </jb-nav-bar>
  `,
})
class Host {
  readonly expanded = signal(true);
}

@Component({ template: '' })
class Page {}

function find(root: HTMLElement, selector: string) {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function setUp() {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: 'orders', component: Page }])],
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    nav: find(root, 'nav'),
    toggle: find(root, 'nav > button'),
    link: find(root, 'a'),
    button: find(root, 'button[jbNavItem]'),
  };
}

describe('JbNavBar', () => {
  it('starts expanded, with labels on show and no tooltips', async () => {
    const { nav, toggle, link } = await setUp();
    expect(nav.getAttribute('aria-label')).toBe('Main navigation');
    expect(nav.classList).not.toContain('shrunk');
    expect(toggle.getAttribute('aria-label')).toBe('Expand navigation');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(find(link, '.label').classList).not.toContain('visually-hidden');
    expect(link.hasAttribute('title')).toBe(false);
    expect(link.querySelector('.icon > .orders-icon')).not.toBeNull();
  });

  it('shrinks to icons and back, and tells the project', async () => {
    const { fixture, nav, toggle } = await setUp();
    toggle.click();
    await fixture.whenStable();
    expect(nav.classList).toContain('shrunk');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Expand navigation');
    expect(fixture.componentInstance.expanded()).toBe(false);

    toggle.click();
    await fixture.whenStable();
    expect(nav.classList).not.toContain('shrunk');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.componentInstance.expanded()).toBe(true);
  });

  it('keeps the name of each shrunk item and adds a tooltip', async () => {
    const { fixture, toggle, link, button } = await setUp();
    toggle.click();
    await fixture.whenStable();
    for (const [item, name] of [
      [link, 'Orders'],
      [button, 'Help'],
    ] as const) {
      const label = find(item, '.label');
      expect(label.textContent).toBe(name);
      expect(label.classList).toContain('visually-hidden');
      expect(label.closest('[aria-hidden="true"], [hidden]')).toBeNull();
      expect(item.getAttribute('title')).toBe(name);
    }
  });

  it('marks a router link as the current page after navigation', async () => {
    const { fixture, link } = await setUp();
    expect(link.hasAttribute('aria-current')).toBe(false);
    await TestBed.inject(Router).navigateByUrl('/orders');
    await fixture.whenStable();
    expect(link.getAttribute('aria-current')).toBe('page');
  });
});
