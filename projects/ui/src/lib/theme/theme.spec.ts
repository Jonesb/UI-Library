import { TestBed } from '@angular/core/testing';
import { JbTheme } from './theme';

const storageKey = 'jb-theme-mode';

/** Stands in for the system's dark setting, which jsdom doesn't have. */
function fakeSystemMode(initiallyDark: boolean) {
  const query = Object.assign(new EventTarget(), { matches: initiallyDark });
  vi.stubGlobal('matchMedia', () => query);
  return {
    setDark(dark: boolean) {
      query.matches = dark;
      query.dispatchEvent(new Event('change'));
    },
  };
}

function shownMode() {
  return document.documentElement.getAttribute('data-jb-mode');
}

/** Creates the service again from what the page has saved, as a reload would. */
function reload() {
  TestBed.resetTestingModule();
  document.documentElement.removeAttribute('data-jb-mode');
  return TestBed.inject(JbTheme);
}

describe('JbTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-jb-mode');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [false, 'light'],
    [true, 'dark'],
  ])('follows the system when nothing is saved (dark: %s)', (systemDark, expected) => {
    fakeSystemMode(systemDark);
    const theme = TestBed.inject(JbTheme);
    expect(theme.mode()).toBe('system');
    expect(theme.resolvedMode()).toBe(expected);
    expect(shownMode()).toBeNull();
  });

  it('follows a system change while the page is open', () => {
    const system = fakeSystemMode(false);
    const theme = TestBed.inject(JbTheme);
    system.setDark(true);
    expect(theme.resolvedMode()).toBe('dark');
    system.setDark(false);
    expect(theme.resolvedMode()).toBe('light');
  });

  it('stops listening to the system when it is destroyed', () => {
    const system = fakeSystemMode(false);
    const theme = TestBed.inject(JbTheme);
    TestBed.resetTestingModule();
    system.setDark(true);
    expect(theme.resolvedMode()).toBe('light');
  });

  it('toggles away from the mode on screen and keeps the choice after a reload', () => {
    fakeSystemMode(true);
    TestBed.inject(JbTheme).toggle();
    expect(shownMode()).toBe('light');

    const reloaded = reload();
    expect(reloaded.mode()).toBe('light');
    expect(shownMode()).toBe('light');

    reloaded.toggle();
    expect(reloaded.mode()).toBe('dark');
    expect(shownMode()).toBe('dark');
  });

  it('keeps a choice when the system changes', () => {
    const system = fakeSystemMode(false);
    const theme = TestBed.inject(JbTheme);
    theme.setMode('light');
    system.setDark(true);
    expect(theme.resolvedMode()).toBe('light');
  });

  it('forgets the choice when set to system', () => {
    fakeSystemMode(false);
    const theme = TestBed.inject(JbTheme);
    theme.setMode('dark');
    theme.setMode('system');
    expect(theme.resolvedMode()).toBe('light');
    expect(shownMode()).toBeNull();
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it.each(['purple', '', 'system'])('treats the saved value "%s" as no choice', (saved) => {
    fakeSystemMode(true);
    localStorage.setItem(storageKey, saved);
    const theme = TestBed.inject(JbTheme);
    expect(theme.mode()).toBe('system');
    expect(theme.resolvedMode()).toBe('dark');
    expect(shownMode()).toBeNull();
  });

  it('still switches when storage is blocked', () => {
    fakeSystemMode(false);
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Access is denied', 'SecurityError');
    });
    const theme = TestBed.inject(JbTheme);
    expect(theme.mode()).toBe('system');
    theme.toggle();
    expect(theme.resolvedMode()).toBe('dark');
    expect(shownMode()).toBe('dark');
  });
});
