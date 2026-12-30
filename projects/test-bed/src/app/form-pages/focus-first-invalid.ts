/** Moves focus to the first control that Angular has marked as invalid. */
export function focusFirstInvalid(form: HTMLFormElement): void {
  // The form and its groups get the same class, so the selector names the controls.
  form.querySelector<HTMLElement>(':is(input, select, textarea).ng-invalid')?.focus();
}
