import { Component, input } from '@angular/core';

/**
 * The bar across the top of an application. Elements marked `jbTitleBarStart` go before the
 * heading, and all other content goes at the end.
 */
@Component({
  selector: 'jb-title-bar',
  templateUrl: './title-bar.html',
  styleUrl: './title-bar.css',
})
export class JbTitleBar {
  readonly heading = input.required<string>();
}
