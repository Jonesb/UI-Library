import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { parts } from '../../table-page/parts';
import { focusFirstInvalid } from '../focus-first-invalid';

type Method = 'Collect' | 'Deliver';

const required: ValidatorFn = (control) => Validators.required(control);
const email: ValidatorFn = (control) => Validators.email(control);

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-sections-page',
  templateUrl: './sections-page.html',
  styleUrls: ['../form.css', './sections-page.css'],
})
export class SectionsPage {
  private readonly builder = inject(NonNullableFormBuilder);

  protected readonly suppliers = [...new Set(parts.map(({ supplier }) => supplier))];
  protected readonly partNames = parts.map(({ name }) => name);
  protected readonly methods: readonly Method[] = ['Collect', 'Deliver'];

  protected readonly form = this.builder.group({
    contact: this.builder.group({
      orderedBy: ['', required],
      email: ['', [required, email]],
    }),
    order: this.builder.group({
      supplier: ['', required],
      parts: this.builder.control<string[]>([], required),
      quantity: this.builder.control<number | null>(null, [required, Validators.min(1)]),
      orderDate: ['', required],
    }),
    delivery: this.builder.group({
      method: this.builder.control<Method>('Collect'),
      address: this.builder.control({ value: '', disabled: true }, required),
      time: [''],
      giftWrap: [false],
    }),
  });

  protected readonly result = signal('');

  constructor() {
    const { method, address } = this.form.controls.delivery.controls;
    method.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (value === 'Deliver') address.enable();
      else address.disable();
    });
  }

  protected showsError(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  protected submit(element: HTMLFormElement): void {
    if (this.form.invalid) {
      this.result.set('');
      this.form.markAllAsTouched();
      focusFirstInvalid(element);
      return;
    }
    const { supplier, parts } = this.form.getRawValue().order;
    const count = parts.length === 1 ? '1 part' : `${String(parts.length)} parts`;
    this.result.set(`Order placed with ${supplier} for ${count}`);
  }
}
