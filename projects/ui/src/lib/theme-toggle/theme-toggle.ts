import { Component, computed, inject } from '@angular/core';
import { JbTheme } from '../theme/theme';

/** A switch between light and dark mode. */
@Component({
  selector: 'jb-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.css',
})
export class JbThemeToggle {
  protected readonly theme = inject(JbTheme);
  protected readonly dark = computed(() => this.theme.resolvedMode() === 'dark');
}
