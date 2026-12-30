import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-child-page',
  templateUrl: './child-page.html',
  styleUrl: './child-page.css',
})
export class ChildPage {
  protected readonly title = inject(ActivatedRoute).snapshot.title;
}
