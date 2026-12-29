import { computed, DestroyRef, DOCUMENT, inject, Service, signal } from '@angular/core';

export type JbResolvedThemeMode = 'light' | 'dark';
export type JbThemeMode = JbResolvedThemeMode | 'system';

const storageKey = 'jb-theme-mode';
const modeAttribute = 'data-jb-mode';

/** Holds the light or dark mode for the whole page, and remembers the visitor's choice. */
@Service()
export class JbTheme {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly systemMode = signal(this.readSystemMode());
  private readonly chosenMode = signal(readSavedMode());

  /** The visitor's choice, or `system` when there is none. */
  readonly mode = this.chosenMode.asReadonly();

  /** The mode on screen, with `system` worked out. */
  readonly resolvedMode = computed<JbResolvedThemeMode>(() => {
    const mode = this.chosenMode();
    return mode === 'system' ? this.systemMode() : mode;
  });

  constructor() {
    this.applyMode(this.chosenMode());

    const followSystem = () => {
      this.systemMode.set(this.readSystemMode());
    };
    this.systemDark.addEventListener('change', followSystem);
    inject(DestroyRef).onDestroy(() => {
      this.systemDark.removeEventListener('change', followSystem);
    });
  }

  setMode(mode: JbThemeMode): void {
    this.chosenMode.set(mode);
    this.applyMode(mode);
    saveMode(mode);
  }

  /** Switches to the opposite of the mode on screen. */
  toggle(): void {
    this.setMode(this.resolvedMode() === 'dark' ? 'light' : 'dark');
  }

  private readSystemMode(): JbResolvedThemeMode {
    return this.systemDark.matches ? 'dark' : 'light';
  }

  private applyMode(mode: JbThemeMode): void {
    if (mode === 'system') {
      this.root.removeAttribute(modeAttribute);
    } else {
      this.root.setAttribute(modeAttribute, mode);
    }
  }
}

function readSavedMode(): JbThemeMode {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    // The browser can block storage. There is then no saved choice to find, and following the
    // system is what a first visit does anyway.
    return 'system';
  }
}

function saveMode(mode: JbThemeMode): void {
  try {
    if (mode === 'system') {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, mode);
    }
  } catch {
    // The browser can block storage. The choice still applies to this visit, and there is nothing
    // the visitor could do about an error, so it stops here.
  }
}
