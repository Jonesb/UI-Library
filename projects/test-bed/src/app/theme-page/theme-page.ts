import { Component, DOCUMENT, inject, signal } from '@angular/core';

const forestClass = 'forest';

@Component({
  selector: 'app-theme-page',
  templateUrl: './theme-page.html',
  styleUrl: './theme-page.css',
})
export class ThemePage {
  private readonly rootClasses = inject(DOCUMENT).documentElement.classList;

  protected readonly forest = signal(this.rootClasses.contains(forestClass));
  protected readonly colourTokens = [
    '--jb-color-background',
    '--jb-color-surface',
    '--jb-color-hover',
    '--jb-color-selected',
    '--jb-color-text',
    '--jb-color-text-muted',
    '--jb-color-border',
    '--jb-color-control-border',
    '--jb-color-accent',
  ];

  protected setForest(forest: boolean): void {
    this.rootClasses.toggle(forestClass, forest);
    this.forest.set(forest);
  }
}
