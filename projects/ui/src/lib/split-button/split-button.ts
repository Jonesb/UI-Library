import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

export interface JbSplitButtonItem {
  /** Identifies the item, and must be unique in the list. */
  key: string;
  label: string;
  disabled?: boolean;
}

let nextMenuNumber = 0;

/** A button with its own action, joined to a second button that opens a list of related ones. */
@Component({
  selector: 'jb-split-button',
  templateUrl: './split-button.html',
  styleUrl: './split-button.css',
})
export class JbSplitButton {
  /** The text of the main button. */
  readonly label = input.required<string>();
  readonly items = input.required<readonly JbSplitButtonItem[]>();
  /** The accessible name of the arrow button and of its list. */
  readonly menuLabel = input('More options');
  /** Disables both buttons. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Emits when the main button is chosen. */
  readonly action = output();
  /** Emits the item chosen from the list, once the list has closed. */
  readonly itemSelect = output<JbSplitButtonItem>();

  protected readonly menuId = `jb-split-button-menu-${String(nextMenuNumber++)}`;
  protected readonly open = signal(false);
  protected readonly arrowDisabled = computed(() => this.disabled() || this.items().length === 0);

  private readonly arrow = viewChild.required<ElementRef<HTMLButtonElement>>('arrow');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>('itemButton');

  constructor() {
    effect(() => {
      if (this.arrowDisabled() && this.open()) this.menu().nativeElement.hidePopover();
    });
  }

  protected onArrowClick(event: Event): void {
    // Replaces the browser's own toggle, which wouldn't move focus into the list.
    event.preventDefault();
    if (this.open()) this.closeMenu();
    else this.openMenu(0);
  }

  protected onArrowKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') this.openMenu(0);
    else if (event.key === 'ArrowUp') this.openMenu(-1);
    else return;
    event.preventDefault();
  }

  protected onItemKeydown(event: KeyboardEvent, index: number): void {
    switch (event.key) {
      case 'ArrowDown':
        this.focusItem((index + 1) % this.items().length);
        break;
      case 'ArrowUp':
        this.focusItem(index - 1);
        break;
      case 'Home':
        this.focusItem(0);
        break;
      case 'End':
        this.focusItem(-1);
        break;
      case 'Tab':
        // The browser then moves on from the arrow button, so its default has to happen.
        this.closeMenu();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected choose(item: JbSplitButtonItem): void {
    if (item.disabled) return;
    // Closes first, so that a project can move focus in its handler.
    this.closeMenu();
    this.itemSelect.emit(item);
  }

  private openMenu(index: number): void {
    // Escape returns focus to whatever had it, and Safari doesn't focus a button on click.
    this.arrow().nativeElement.focus();
    this.menu().nativeElement.showPopover();
    this.focusItem(index);
  }

  private closeMenu(): void {
    this.menu().nativeElement.hidePopover();
    this.arrow().nativeElement.focus();
  }

  /** Counts back from the end of the list when `index` is negative. */
  private focusItem(index: number): void {
    this.itemButtons().at(index)?.nativeElement.focus();
  }
}
