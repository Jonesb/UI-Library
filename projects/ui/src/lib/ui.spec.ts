import { TestBed } from '@angular/core/testing';
import { Ui } from './ui';

describe('Ui', () => {
  it('renders', async () => {
    const fixture = TestBed.createComponent(Ui);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toBe('UI library');
  });
});
