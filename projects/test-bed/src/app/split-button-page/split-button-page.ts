import { Component, signal } from '@angular/core';
import { JbSplitButton, JbSplitButtonItem } from '@jonesb/ui-library';

@Component({
  imports: [JbSplitButton],
  selector: 'app-split-button-page',
  templateUrl: './split-button-page.html',
  styleUrl: './split-button-page.css',
})
export class SplitButtonPage {
  protected readonly lastAction = signal('None yet');
  protected readonly saveItems: readonly JbSplitButtonItem[] = [
    { key: 'copy', label: 'Save a copy' },
    { key: 'template', label: 'Save as a template', disabled: true },
    { key: 'close', label: 'Save and close' },
    { key: 'new', label: 'Save and start a new one' },
  ];
  protected readonly exportItems: readonly JbSplitButtonItem[] = [
    { key: 'csv', label: 'Export as CSV' },
    { key: 'pdf', label: 'Export as PDF' },
    { key: 'print', label: 'Print' },
  ];
}
