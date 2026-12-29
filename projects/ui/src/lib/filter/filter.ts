import { Component, ElementRef, input, model, viewChild } from '@angular/core';

/** A search box. Bind its `value` to the `filter` of a `jb-table`, or use it alone. */
@Component({
  selector: 'jb-filter',
  templateUrl: './filter.html',
  styleUrl: './filter.css',
})
export class JbFilter {
  /** The accessible name of the search box. */
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly value = model('');

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  protected clear(): void {
    const field = this.field().nativeElement;
    // The binding alone would miss text typed since the last render.
    field.value = '';
    this.value.set('');
    field.focus();
  }

  protected onEscape(event: Event): void {
    if (this.value() === '') return;
    // Stops the same key press from also closing a dialog around the filter.
    event.preventDefault();
    this.clear();
  }
}
