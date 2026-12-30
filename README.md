# UI library

Angular components that share one theme, with light and dark modes:

| Component                               | Selector                                                                                  |
| :-------------------------------------- | :---------------------------------------------------------------------------------------- |
| Navigation bar that expands and shrinks | `jb-nav-bar`, with `jbNavItem` on each link or button                                     |
| Table with sorting and filtering        | `jb-table`                                                                                |
| Split button with a list of sub-items   | `jb-split-button`                                                                         |
| Title bar                               | `jb-title-bar`                                                                            |
| Filter (a search box)                   | `jb-filter`                                                                               |
| Light and dark switch                   | `jb-theme-toggle`                                                                         |
| Component                               | Selector                                                                                  |
| :-------------------------------------- | :---------------------------------------------------------------------------------------- |
| Navigation bar that expands and shrinks | `jb-nav-bar`, with `jbNavItem` on each link or button, and `jb-nav-group` for child items |
| Table with sorting and filtering        | `jb-table`                                                                                |
| Title bar                               | `jb-title-bar`                                                                            |
| Filter (a search box)                   | `jb-filter`                                                                               |
| Light and dark switch                   | `jb-theme-toggle`                                                                         |

The package is `@jonesb/ui-library`. It isn't published to a registry, so projects install it from a file.

## Working on the library

You need Node 24.15 or later in version 24, or Node 26 or later.

| Command           | What it does                                                                       |
| :---------------- | :--------------------------------------------------------------------------------- |
| `npm ci`          | Installs everything                                                                |
| `npm start`       | Runs the test bed at <http://localhost:4200>, and reloads when the library changes |
| `npm run lint`    | Checks the code with ESLint and the formatting with Prettier                       |
| `npm test`        | Runs all the tests once                                                            |
| `npm run build`   | Builds the library to `dist/ui` and the test bed to `dist/test-bed`                |
| `npm run package` | Builds, then packs the library as `dist/jonesb-ui-library-0.1.0.tgz`               |

The "Form examples" pages in the test bed show three ways to build a form with native controls and the theme tokens: a template-driven form, a reactive form and a signal form. The library has no form components apart from the filter.

## Using the library in another project

The project needs Angular 22.3 or later in version 22.

1. In this repository, run `npm ci` and then `npm run package`.
2. In the other project, install the file:

   ```bash
   npm install /path/to/UI-Library/dist/jonesb-ui-library-0.1.0.tgz
   ```

3. Add the theme at the top of the project's global styles, usually `src/styles.css`. The library doesn't style the page itself, so use the tokens for that too:

   ```css
   @import '@jonesb/ui-library/theme.css';

   body {
     margin: 0;
     background: var(--jb-color-background);
     color: var(--jb-color-text);
     font-family: var(--jb-font-family);
   }
   ```

4. Import the components you need. This example uses most of them.

   `src/app/app.ts`:

   ```ts
   import { Component, signal } from '@angular/core';
   import { RouterLink, RouterLinkActive } from '@angular/router';
   import {
     JbFilter,
     JbNavBar,
     JbNavItem,
     JbTable,
     JbTableColumn,
     JbThemeToggle,
     JbTitleBar,
   } from '@jonesb/ui-library';

   interface Order {
     customer: string;
     total: number | null;
   }

   @Component({
     selector: 'app-root',
     imports: [
       JbFilter,
       JbNavBar,
       JbNavItem,
       JbTable,
       JbThemeToggle,
       JbTitleBar,
       RouterLink,
       RouterLinkActive,
     ],
     templateUrl: './app.html',
   })
   export class App {
     protected readonly filter = signal('');
     protected readonly orders: Order[] = [
       { customer: 'Ada', total: 120 },
       { customer: 'Grace', total: 75.5 },
       { customer: 'Linus', total: null },
     ];
     protected readonly columns: JbTableColumn<Order>[] = [
       { key: 'customer', header: 'Customer', value: (order) => order.customer, sortable: true },
       {
         key: 'total',
         header: 'Total',
         value: (order) => order.total,
         format: (order) => (order.total === null ? 'Not priced' : `£${order.total.toFixed(2)}`),
         sortable: true,
         align: 'end',
       },
     ];
   }
   ```

   `src/app/app.html`:

   ```html
   <jb-title-bar heading="Orders">
     <jb-theme-toggle />
   </jb-title-bar>

   <div style="display: flex">
     <jb-nav-bar>
       <a jbNavItem label="Home" routerLink="/" routerLinkActive ariaCurrentWhenActive="page">
         <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
           <path d="M12 3 3 11h2v9h5v-6h4v6h5v-9h2z" />
         </svg>
       </a>
     </jb-nav-bar>

     <main style="flex: 1; min-width: 0; padding: 1.5rem">
       <jb-filter label="Filter orders" [(value)]="filter" />
       <jb-table caption="Orders" [rows]="orders" [columns]="columns" [filter]="filter()" />
     </main>
   </div>
   ```

### Navigation bar

```html
<jb-nav-bar label="Main navigation" [(expanded)]="navExpanded">
  <a jbNavItem label="Orders" routerLink="/orders" routerLinkActive ariaCurrentWhenActive="page">
    <!-- An icon, 20 by 20 pixels -->
  </a>
  <button type="button" jbNavItem label="Sign out" (click)="signOut()">
    <!-- An icon -->
  </button>
</jb-nav-bar>
```

- `label` names the navigation for screen readers. The default is `Main navigation`.
- `expanded` is two-way and optional. The bar starts expanded.
- Each item is your own link or button. Its content is the icon, and its `label` becomes a tooltip when the bar is shrunk.
- The item with `aria-current="page"` is shown as the current page. `ariaCurrentWhenActive` sets that for router links.
- The bar takes the height of its container.

To give an item child items, put them in a `jb-nav-group`, inside the bar:

```html
<jb-nav-group label="Reports" [(open)]="reportsOpen">
  <svg jbNavGroupIcon><!-- An icon, 20 by 20 pixels --></svg>
  <a
    jbNavItem
    label="Sales"
    routerLink="/reports/sales"
    routerLinkActive
    ariaCurrentWhenActive="page"
  >
    <!-- An icon -->
  </a>
</jb-nav-group>
```

- `label` is required. It is the text of the parent button, which opens and closes the group, and it names the list of children for screen readers.
- The content marked `jbNavGroupIcon` is the parent's icon.
- `open` is two-way and optional. A group starts closed, and several can be open at once.
- The children are ordinary items. Give each one an icon, because the shrunk bar shows only icons.
- A group opens by itself when one of its children becomes the current page, even if you set `open` to `false`. A visitor can then close it, and its parent shows that the current page is inside.
- The parent isn't a link. If the group has an overview page, give that page its own child item. If its address is the start of its siblings' addresses, add `[routerLinkActiveOptions]="{ exact: true }"` to that item, so that it isn't also marked as current on their pages.
- Groups can't go inside other groups.

### Table

```html
<jb-table
  caption="Orders"
  emptyText="No orders yet"
  [rows]="orders"
  [columns]="columns"
  [filter]="filter()"
  [(sort)]="sort"
/>
```

- `rows`, `columns` and `caption` are required. The table never changes the `rows` array. To update it, pass a new array.
- Each `JbTableColumn` has:
  - `key`: a unique name for the column
  - `header`: its heading
  - `value`: returns the text, number or `null` to sort by, and to show if there is no `format`
  - `format`: optional, returns the text to show
  - `sortable`: optional, makes the header a sort button
  - `align`: optional, `start` or `end`
- A sort button moves through ascending, descending and the original order. Empty values always go last.
- For dates, return an ISO string such as `2026-03-09` from `value` and the readable date from `format`.
- `filter` keeps the rows where any column's shown text contains it, ignoring case.
- `emptyText` shows when there are no rows. The default is `No rows to show`.
- `sort` is two-way and optional: `{ key: 'total', direction: 'descending' }`, or `null` for the original order.

### Split button

```html
<jb-split-button
  label="Save"
  menuLabel="More ways to save"
  [items]="saveItems"
  [disabled]="saving()"
  (action)="save()"
  (itemSelect)="saveAs($event.key)"
/>
```

```ts
protected readonly saveItems: JbSplitButtonItem[] = [
  { key: 'copy', label: 'Save a copy' },
  { key: 'template', label: 'Save as a template', disabled: true },
];
```

- `label` and `items` are required. `label` is the text of the main button.
- Each `JbSplitButtonItem` has:
  - `key`: a unique name for the item
  - `label`: its text
  - `disabled`: optional. The item can still take focus, so that screen reader users can find it, but choosing it does nothing.
- `menuLabel` names the arrow button and its list for screen readers. The default is `More options`. If a page has several split buttons, give each a specific one, such as `More ways to save`.
- `disabled` disables both buttons. With no `items`, only the arrow button is disabled.
- `action` emits when the main button is chosen.
- `itemSelect` emits the item chosen from the list. The list has closed by then and focus is back on the arrow button, so you can move focus in your handler.

| Key                             | What it does                                                              |
| :------------------------------ | :------------------------------------------------------------------------ |
| Enter or Space                  | Presses the button, or chooses the item                                   |
| Down or Up, on the arrow button | Opens the list at the first or last item                                  |
| Down or Up, in the list         | Moves through the items, and round from one end to the other              |
| Home or End                     | Moves to the first or last item                                           |
| Escape                          | Closes the list                                                           |
| Tab or Shift+Tab                | Closes the list and moves to the next control, or back to the main button |

### Title bar

```html
<jb-title-bar heading="Orders">
  <img jbTitleBarStart src="logo.svg" alt="" />
  <jb-theme-toggle />
</jb-title-bar>
```

Content marked `jbTitleBarStart` goes before the heading, and everything else goes at the end. The heading isn't an `<h1>`, so give each page its own.

### Filter

```html
<jb-filter label="Filter orders" placeholder="Customer" [(value)]="filter" />
```

`label` is required and names the box for screen readers. The clear button and the Escape key empty it. Bind `value` to a table's `filter`, or use it for your own search.

### Light and dark switch

`<jb-theme-toggle />` has no settings. Put it in the title bar, on a settings page, or both.

## Theming

### Light and dark

The mode follows the system setting until the visitor uses the switch. That choice is then remembered in the browser's `localStorage`.

Inject `JbTheme` in the root component, so that a saved choice applies even on pages without a switch:

```ts
import { Component, inject } from '@angular/core';
import { JbTheme } from '@jonesb/ui-library';

@Component({/* ... */})
export class App {
  protected readonly theme = inject(JbTheme);
}
```

- `mode()`: `'light'`, `'dark'`, or `'system'` when there is no choice
- `resolvedMode()`: the mode on screen, `'light'` or `'dark'`
- `setMode(mode)`: sets and saves the mode, and `'system'` forgets the choice
- `toggle()`: switches to the opposite of the mode on screen

### Colours

Every colour comes from a CSS variable:

| Token                       | Used for                         | Light     | Dark      |
| :-------------------------- | :------------------------------- | :-------- | :-------- |
| `--jb-color-background`     | The page                         | `#f5f7fa` | `#12151b` |
| `--jb-color-surface`        | Bars, tables, inputs and buttons | `#ffffff` | `#1c212a` |
| `--jb-color-hover`          | Anything under the pointer       | `#e9edf3` | `#2a313d` |
| `--jb-color-selected`       | The current navigation item      | `#dfeafb` | `#243a5c` |
| `--jb-color-text`           | Text                             | `#1a1f29` | `#e8ebf0` |
| `--jb-color-text-muted`     | Less important text              | `#566072` | `#a7b0bf` |
| `--jb-color-border`         | Decorative lines                 | `#c9d0da` | `#3a4352` |
| `--jb-color-control-border` | The edges of controls            | `#7a8494` | `#7d8798` |
| `--jb-color-accent`         | Active items and focus rings     | `#1f5fbf` | `#8ab8ff` |

There is also `--jb-font-family` (the system's fonts) and `--jb-radius` (`6px`).

To use your own colours, set the tokens in your global styles, with a light and a dark value for each:

```css
:root {
  --jb-color-accent: light-dark(#1f7044, #7fd6a4);
  --jb-color-selected: light-dark(#dff2e7, #1f4531);
}
```

The library's values are in a CSS layer, so yours win whatever the order. Keep text at a contrast of at least 4.5:1 against its background, and accents and control edges at 3:1.

To offer several colour themes, put each set on a class and add that class to `<html>`. The Forest theme in the test bed does this.

## Limits

- It needs Angular 22.3 or later in version 22, and a browser that supports the CSS function `light-dark()`.
- The split button also needs a browser with the Popover API and CSS anchor positioning, including `anchor-scope`. It has been tried in Edge only, not in Firefox or Safari.
- Server-side rendering is untested.
- If the saved mode differs from the system's, the page may show the system's mode for a moment while it loads.
- The built-in labels, such as "Clear filter" and "More options", are in English only.
