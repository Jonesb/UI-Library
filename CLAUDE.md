# UI library

An Angular component library, `@jonesb/ui-library`, and a test bed that shows its components. `README.md` covers how to use both.

## Commands

- `npm start`: the test bed, using the library's source
- `npm run lint`, `npm test`, `npm run build`: the checks that CI runs, after `npm ci`
- `npx ng test ui --watch=false --include="**/table.spec.ts"`: one test file
- `npx prettier --write .`: fixes formatting
- `npm run package`: the `.tgz` file that other projects install

## Structure

- `projects/ui`: the library. Each component or service has a folder in `src/lib`, and `src/public-api.ts` exports everything public.
- `projects/ui/styles/theme.css`: every theme token, inside `@layer jb-theme` so that projects can override it.
- `projects/test-bed`: the application that shows the components.

`tsconfig.json` points `@jonesb/ui-library` at the library's source, so the tests and the test bed don't need a build first.

## Conventions

- Selectors start with `jb` (`jb-table`, `jbNavItem`) and exported names with `Jb` (`JbTable`). File names have no prefix or type (`table.ts`).
- These names, the inputs and outputs, and the tokens are a public interface. Add to them rather than renaming or removing.
- Colours in component CSS come only from the `--jb-color-*` tokens. A new token needs a light and a dark value in `theme.css`, and a row in the README.
- Don't use Angular Material.
- Components use signals (`input`, `model`, `computed`), and state their accessible names and roles.
- Tests sit beside the code they cover, as `name.spec.ts`. jsdom does no layout, so check the look of a change in the test bed, in light and dark.
- A new component also needs an export in `public-api.ts`, a place in the test bed and a section in the README.
