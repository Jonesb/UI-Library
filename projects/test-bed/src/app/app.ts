import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { JbNavBar, JbNavGroup, JbNavItem, JbThemeToggle, JbTitleBar } from '@jonesb/ui-library';

@Component({
  imports: [
    JbNavBar,
    JbNavGroup,
    JbNavItem,
    JbThemeToggle,
    JbTitleBar,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
