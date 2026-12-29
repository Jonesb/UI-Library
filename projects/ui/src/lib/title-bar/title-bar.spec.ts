import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JbTitleBar } from './title-bar';

@Component({
  imports: [JbTitleBar],
  template: `
    <jb-title-bar heading="Orders">
      <button type="button" class="end-content">Sign out</button>
      <img jbTitleBarStart class="start-content" alt="Logo" />
    </jb-title-bar>
  `,
})
class Host {}

describe('JbTitleBar', () => {
  it('shows the start content, the heading and then the end content', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const header = (fixture.nativeElement as HTMLElement).querySelector('header');

    expect(header?.querySelector('.heading')?.textContent).toBe('Orders');
    expect(Array.from(header?.children ?? [], (child) => child.className)).toEqual([
      'start-content',
      'heading',
      'end',
    ]);
    expect(header?.querySelector('.end > .end-content')?.textContent).toBe('Sign out');
  });
});
