import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { JbNavBar } from '../nav-bar/nav-bar';
import { JbNavItem } from '../nav-item/nav-item';

/**
 * A button in `jb-nav-bar` that opens and closes a list of `jbNavItem` links or buttons. Mark the
 * group's icon with `jbNavGroupIcon`.
 */
@Component({
  selector: 'jb-nav-group',
  imports: [JbNavItem],
  templateUrl: './nav-group.html',
  styleUrl: './nav-group.css',
})
export class JbNavGroup {
  private readonly navBar = inject(JbNavBar);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The text of the parent button, and the accessible name of the list of children. */
  readonly label = input.required<string>();

  /**
   * Whether the children are on show. This becomes true by itself when a child becomes the current
   * page.
   */
  readonly open = model(false);

  private readonly currentItem = signal<Element | null>(null);

  protected readonly expanded = this.navBar.expanded.asReadonly();
  protected readonly holdsCurrentPage = computed(() => !this.open() && this.currentItem() !== null);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.followCurrentItem();
      // Projects and `RouterLinkActive` set `aria-current` on the element, so no signal reports it.
      const observer = new MutationObserver(() => {
        this.followCurrentItem();
      });
      observer.observe(this.host.nativeElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['aria-current'],
      });
      destroyRef.onDestroy(() => {
        observer.disconnect();
      });
    });
  }

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  private followCurrentItem(): void {
    const item = this.host.nativeElement.querySelector('[aria-current="page"]');
    // Opening only for a different item lets a visitor close the group and keep it closed.
    if (item === this.currentItem()) return;
    this.currentItem.set(item);
    if (item) this.open.set(true);
  }
}
