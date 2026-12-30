import { Component, input, model } from '@angular/core';

/** Navigation for the left-hand side, holding `jbNavItem` links or buttons, and `jb-nav-group`. */
@Component({
  selector: 'jb-nav-bar',
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.css',
})
export class JbNavBar {
  /** The accessible name of the navigation. */
  readonly label = input('Main navigation');

  /** Whether items show their labels, or only their icons. */
  readonly expanded = model(true);

  protected toggle(): void {
    this.expanded.update((expanded) => !expanded);
  }
}
