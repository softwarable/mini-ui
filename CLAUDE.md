# mini-ui: maintainer notes

A UI kit for mini (`softwarable/mini_ts`): tokens, a CSS kit and components. Several projects pin it by tag, so it
stays generic and its public names stay stable.

## Layout

- `css/`: the tokens (`tokens.css`, the palette written in by `pnpm palette`), the page base and the kit (`kit.css`
  imports `select.css`, `control-groups.css` and `check.css`). The full list of kit classes is at the top of
  `kit.css`.
- `src/`: one file per component (`toast.ts`, `menu.ts`, `md-editor.ts`…), the kit and checkbox as text (`kit.ts`,
  `check.ts`), `theme.ts`, `palette.ts`, `icons.ts` (the control icons and `iconSet()`). `index.ts` is the main import: it defines the
  main elements. Tests sit beside what they test (`*.test.ts`).
- `src/lib/`: helpers the components need (dates, focus, markdown, date labels and the TextParser shape).
- `src/generated/`: written by scripts, never by hand: `css.ts` (`pnpm css`) and `lucide.ts` (`pnpm icons`). A test
  fails when either is out of date.
- `test/`: tests across files, and `text-parser.ts`: an example parser for the tests and the demo (not exported).
- `tests-browser/`: tests in real browsers (Vitest browser mode, Playwright: Chromium and WebKit) for what happy-dom
  can't show: shared stylesheets, the mini layer, computed styles and colours, the native dialog and popover, focus.
  Playwright is pinned to an exact version to match its installed browsers: bump it only on purpose, then
  `pnpm exec playwright install chromium webkit`.
- `demo/`: the demo page (`pnpm dev`): every class and component, live. Add each new class or component there.
- `README.md`: user docs. Update it with every public change.

## Commands

pnpm only. Before a change is done: `pnpm check` (Biome), `pnpm typecheck`, `pnpm test` (unit and browser),
`pnpm size`, `pnpm build`. CI (`.github/workflows/ci.yml`) runs the same. A style or a behaviour only a browser shows
gets a test in `tests-browser/`.

`pnpm size` holds the budgets (in `scripts/size.ts`, listed in the README). Mention any import that grows by more
than 0.5 KB gzipped; raise a budget only on purpose, with the reason beside it.

## Rules

- **Generic only.** No app's names, data, defaults or demo content. What differs per app is set by the app: tokens,
  component variables, properties.
- **A page carries only what it uses.** Each import defines only its own elements; the main import stays small (toast,
  dialog, menu, drawer). Components draw their own icons with `lib/svg.ts`, importing them from `generated/lucide`.
- **No icon catalogue.** mini-ui carries the icons its components use and the everyday control icons only. Icons that
  people pick (names saved in their data) are the app's, given with `iconSet()`; they don't come back into mini-ui.
- **mini is the only runtime dependency** (a peer). Everything else is a dev dependency: Lucide's icons are copied in
  by `pnpm icons`, with its licence. No code may need Vite to run: no `?inline`, no `import.meta.glob`.
- **Names:** everything public starts with `mini-`: elements (`<mini-menu>`), variables (`--mini-*`), and kit classes
  that match on their own (`.mini-btn`). Modifiers and parts that only match together with or inside one of those stay
  short (`.mini-btn.primary`, `.mini-menu .item`). A component's shadow root keeps its own private class names.
- **One look.** A component draws buttons and fields with the kit's `controls` slice (`.mini-btn`, `.mini-tool`,
  `.mini-field`), never versions of its own, so they look as they do on the page. Its styles are a list
  (``static styles = [controls, css`…`]``): each shared piece is one stylesheet for every component (mini v0.5+).
- **The mini layer.** Every rule in css/ is inside `@layer mini` (a test checks), so a page's own CSS wins. A new
  file wraps its rules the same way; `@import`s stay outside the block.
- **Motion and stacking come from tokens:** `--mini-duration*`, `--mini-ease*`, `--mini-z-*`. No component writes a
  time or a z-index of its own (a test checks), so reduced motion stops everything and the layers stay in order.
- **Tokens first.** Use a token wherever one exists: no raw colours or sizes. Don't alias tokens. A component exposes
  what an app may change as `--mini-<component>-*` variables or `::part()`, and documents them.
- **Stable names.** A public name (element, attribute, event, variable, class, export) isn't renamed or removed
  without a new major version.
- **The markdown format is people's data.** Notes are stored in it, so `src/lib/markdown.ts` keeps reading what it
  wrote before. Change it only with tests for the old shapes.
- **Touch and keyboard:** controls are sized by `--mini-control-h`, `--mini-tool-size` and `--mini-hit`, so they grow
  on touch screens; everything works from the keyboard and has a visible focus ring.
- **Browsers:** evergreen, 2024 and later (`light-dark()`, popover, container queries).
