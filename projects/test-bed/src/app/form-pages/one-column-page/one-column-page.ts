import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { focusFirstInvalid } from '../focus-first-invalid';

@Component({
  imports: [FormsModule],
  selector: 'app-one-column-page',
  templateUrl: './one-column-page.html',
  styleUrls: ['../form.css', './one-column-page.css'],
})
export class OneColumnPage {
  protected readonly topics = ['An order', 'A delivery', 'A return', 'Something else'];

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly phone = signal('');
  protected readonly topic = signal('');
  protected readonly preferredDate = signal('');
  protected readonly message = signal('');
  protected readonly consent = signal(false);

  protected readonly result = signal('');

  protected submit(form: NgForm, element: HTMLFormElement): void {
    if (form.invalid) {
      this.result.set('');
      form.control.markAllAsTouched();
      focusFirstInvalid(element);
      return;
    }
    this.result.set(`Request sent for ${this.name()}`);
  }
}
