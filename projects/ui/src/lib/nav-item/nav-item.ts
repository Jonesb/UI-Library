import { Component, computed, inject, input } from '@angular/core';
import { JbNavBar } from '../nav-bar/nav-bar';

/**
 * Turns a project's own link or button into an item of `jb-nav-bar`. Its content is the icon. Set
 * `aria-current="page"` on the item for the current page.
 */
@Component({
  selector: 'a[jbNavItem], button[jbNavItem]',
  templateUrl: './nav-item.html',
  styleUrl: './nav-item.css',
  host: {
    '[attr.title]': 'tooltip()',
  },
})
export class JbNavItem {
  private readonly navBar = inject(JbNavBar);

  readonly label = input.required<string>();

  protected readonly expanded = this.navBar.expanded.asReadonly();
  protected readonly tooltip = computed(() => (this.expanded() ? null : this.label()));
}
