import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Opens a form page for a test, and finds its controls by the text of their labels. */
export async function openFormPage(page: Type<unknown>) {
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;

  function control(label: string): Control {
    const element = Array.from(root.querySelectorAll('label')).find(
      ({ textContent }) => textContent.trim() === label,
    )?.control;
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLSelectElement ||
      element instanceof HTMLTextAreaElement
    ) {
      return element;
    }
    throw new Error(`No control is labelled ${label}`);
  }

  return {
    root,
    control,

    fill: async (label: string, value: string): Promise<void> => {
      const element = control(label);
      element.value = value;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      await fixture.whenStable();
    },

    /** Chooses options in a list box. */
    select: async (label: string, values: string[]): Promise<void> => {
      const element = control(label);
      if (!(element instanceof HTMLSelectElement)) throw new Error(`${label} is not a list box`);
      for (const option of element.options) option.selected = values.includes(option.text);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      await fixture.whenStable();
    },

    click: async (label: string): Promise<void> => {
      control(label).click();
      await fixture.whenStable();
    },

    submit: async (): Promise<void> => {
      root.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
      await fixture.whenStable();
    },

    /** The label of each invalid control, with the text that its `aria-describedby` points at. */
    errors: (): Record<string, string | undefined> => {
      const invalid = Array.from(root.querySelectorAll<Control>('[aria-invalid="true"]'));
      return Object.fromEntries(
        invalid.map((element) => [
          element.labels?.item(0).textContent.trim() ?? '',
          root
            .querySelector(`#${element.getAttribute('aria-describedby') ?? 'none'}`)
            ?.textContent.trim(),
        ]),
      );
    },

    result: (): string | undefined => {
      return root.querySelector('.result[role="status"]')?.textContent.trim();
    },
  };
}
