import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JbThemeToggle } from './theme-toggle';

function createToggle() {
  const fixture = TestBed.createComponent(JbThemeToggle);
  fixture.detectChanges();
  return fixture;
}

function toggleButton(fixture: ComponentFixture<JbThemeToggle>) {
  const button = (fixture.nativeElement as HTMLElement).querySelector('button');
  if (!button) throw new Error('The toggle has no button');
  return button;
}

describe('JbThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-jb-mode');
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is a named switch that shows the mode', async () => {
    const fixture = createToggle();
    const button = toggleButton(fixture);
    expect(button.getAttribute('role')).toBe('switch');
    expect(button.getAttribute('aria-label')).toBe('Dark mode');
    expect(button.getAttribute('aria-checked')).toBe('false');

    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.getAttribute('data-jb-mode')).toBe('dark');
  });

  it('shows the saved choice after a reload', () => {
    toggleButton(createToggle()).click();

    TestBed.resetTestingModule();
    expect(toggleButton(createToggle()).getAttribute('aria-checked')).toBe('true');
  });

  it('hides its icons from assistive technology', () => {
    const icon = toggleButton(createToggle()).querySelector('svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('works when storage is blocked', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Access is denied', 'SecurityError');
    });
    const fixture = createToggle();
    toggleButton(fixture).click();
    await fixture.whenStable();
    expect(toggleButton(fixture).getAttribute('aria-checked')).toBe('true');
  });
});
