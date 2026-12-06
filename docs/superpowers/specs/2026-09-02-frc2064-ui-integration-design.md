# Integrating `@frc2064/ui` into `main-site`

**Date:** 2026-09-02
**Status:** Approved, ready for implementation planning
**Scope:** `main-site` only. `docs-site` is explicitly out of scope.

## Goal

Replace `main-site`'s hand-rolled design system with `@frc2064/ui`, the team's
Material 3 Expressive library, so buttons, cards, chips, type and motion read
identically here and in the team's SvelteKit apps. Adopt light/dark theming as
part of the move.

## Background

`main-site` is Astro 6 + Tailwind 4 + MDX on the Vercel adapter: 11 files,
~1,150 lines, plus a 302-line `global.css` that hand-rolls a partial design
system (`@theme` brand colors, `.t-eyebrow` / `.t-h1` / `.t-h2` typography).
It is light-mode only — no `dark:` utility appears anywhere in the source.

`@frc2064/ui` v0.1.2 names "the Astro `2064.team` site" as a target consumer.
It has two halves:

- **`ui.css`** (1,347 lines) — framework-agnostic classes and the full M3 token
  set: `.btn-filled/tonal/outlined/text/danger`, `.icon-btn`, `.card*`,
  `.chip*`, `.stat-tile`, `.data-table`, `.field*`, `.type-*`, `.t-display`,
  `.t-eyebrow`, plus shape and motion tokens.
- **Svelte 5 components** — `SiteHeader`, `BottomNav`, `M3Modal`, `M3Drawer`,
  `M3Input`, `M3Select`, `SegmentedToggle`, `Toast`, `ThemeToggle`,
  `ThemePicker`, `PageHeader`, `ScrollToTop`, plus a `createTheme` store and a
  `prepaint` anti-flash helper.

`main-site` already depends on React, but **React is entirely unused** — zero
`.tsx`/`.jsx` files, zero React imports. Adding Svelte therefore replaces a
dead integration rather than introducing a second live framework.

## Decisions

| Decision | Choice |
|---|---|
| Scope | `main-site` only |
| Depth | `ui.css` classes **and** Svelte components; drop React |
| Theming | Full dark mode with a user-facing toggle |
| Existing wrappers | Delete `M3Button.astro` / `M3Card.astro`; use library classes directly |
| Mobile nav | Hamburger opening the library's `M3Drawer` (no `BottomNav`) |
| Toolchain | bun (1.4.0), matching `bun.lock` and the Vercel build |
| Library source | `@frc2064/ui` v0.1.3 release tarball (not a `github:` spec) |
| Sequencing | Foundation first, then page-by-page |

`BottomNav` was rejected: the library's `SiteHeader` hides its nav below `md`
and expects `BottomNav` there, but a bottom tab bar is an app pattern that does
not suit a marketing site. The hamburger + `M3Drawer` fills that gap.

## Migration surface

Measured against `main-site/src`:

| Item | Count | Disposition |
|---|---|---|
| `brand-red`, `brand-ink`, `brand-bone` utilities | 59 | Free — `ui.css` defines these same three tokens |
| `brand-charcoal`, `brand-black`, `brand-red-deep`, `brand-grey` | 27 | Map to M3 role tokens; no library equivalent |
| Raw `white` / `black` utilities | 98 | Convert to role tokens — the bulk of the work |
| `.t-*` typography uses | 67 | `.t-eyebrow` collides; the rest are ours to keep |
| `M3Button` call sites | 11 across 4 files | Convert to `.btn` classes |
| `M3Card` call sites | 0 | Dead file — delete |
| Site-specific CSS classes | ~23 | Must survive the `global.css` strip |

The 98 hardcoded white/black utilities, not the dependency wiring, are the bulk
of this project. They are why dark mode cannot simply be switched on.

## Install-time hazards

Three were found by probing the install, and each fails in a way that is hard
to diagnose from the error alone.

1. **`dist/` is not committed, and bun cannot build it.** It is gitignored,
   and `git ls-tree v0.1.2` returns zero `dist/` files, so a `github:` install
   must run the `prepare` script (`svelte-kit sync && svelte-package`). npm
   installs the dependency's own devDependencies before doing so and succeeds;
   **bun does not**, so `svelte-kit` is absent and the install dies with
   `exit 127`. `trustedDependencies` does not help — it makes bun willing to
   run the script, not able to. This blocked the first attempt at Task 1 and is
   a known bun issue (oven-sh/bun#10297, #16548).

   **Resolution:** `@frc2064/ui` v0.1.3 was cut with a prebuilt tarball
   attached to its GitHub release, and `main-site` depends on that URL. A
   tarball needs no build step, so every package manager can consume it, and
   `dist/` stays uncommitted as `CONTRIBUTING.md` requires. Verified: bun
   installs it from the published URL in 260ms with `ui.css` at 1,347 lines.

   A related trap worth keeping: a second `bun install` over a dirty tree
   exited 0 with no error and no package installed. Only the explicit
   post-install assertion caught it, which is why that step stays in the plan.
2. **npm 12 refuses git dependencies by default** (`EALLOWGIT`), and
   `--allow-git=true` is rejected as invalid — only `all`, `none` or `root` are
   accepted. This does not affect the bun path but will bite anyone who reaches
   for npm in this repo.
3. **`fonts.css` ordering.** A rule-producing `@import` is honoured only before
   every other rule, so `@import "@frc2064/ui/fonts.css"` placed after
   `@import "tailwindcss"` is silently dropped by Lightning CSS — no build
   error, the site just renders in fallback fonts. Avoided entirely by using
   `<link>` tags in the document head instead.

`lucide-svelte@0.475.0` is deprecated in favour of `@lucide/svelte`, but it is
the library's pinned peer dependency, so we match it rather than diverge.

## Design

### Dependencies and config

`main-site/package.json`:

- Add `@frc2064/ui: "github:FRC-2064/ui#v0.1.2"`, `svelte ^5.20`,
  `lucide-svelte ^0.475.0`, `@astrojs/svelte`.
- Remove `@astrojs/react`, `react`, `react-dom`, `@types/react`,
  `@types/react-dom`.
- Add `"trustedDependencies": ["@frc2064/ui"]`.

`astro.config.mjs` swaps `react()` for `svelte()`. A new
`main-site/svelte.config.js` supplies `vitePreprocess` so `.svelte` files may
use TypeScript.

### Fonts

`BaseLayout`'s head carries the preconnect pair and the three families —
Roboto Flex, Roboto, JetBrains Mono — per the library README. This is faster
than a CSS `@import` and sidesteps hazard 3 above. The existing Roboto
`@import` at the top of `global.css` is deleted.

### Stylesheet and the cascade

Every library class lives inside `@layer components` (`ui.css` lines 336–1129
and 1165 onward). Unlayered CSS beats layered CSS regardless of specificity, so
today's unlayered `global.css` rules would silently override the library's — the
`.t-eyebrow` collision being the visible case.

`global.css` becomes:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";

@theme {
  /* TRANSITIONAL — removed in the final commit */
  --color-brand-charcoal: #414143;
  --color-brand-black: #000000;
  --color-brand-red-deep: #A4111F;
  --color-brand-grey: #808285;
}

@layer components {
  /* kept site-specific rules */
}
```

**Deleted:** the Roboto `@import`; the entire `@theme` color block (`ui.css`
already defines `brand-red`, `brand-ink` and `brand-bone`); our `.t-eyebrow`.

**Kept:** `.t-h1`, `.t-h2`, `.t-h3`, `.t-subtitle`, `.t-body`, `.t-subscript`
— `ui.css` offers only `.t-display`, `.t-eyebrow` and the `.type-*` scale, so
these have no equivalent — and the site-specific rules (`sponsor-logo-*`,
`marquee`, `wordmark*`, `flair-video*`, `logo-slot*`, `card-lift`,
`brand-rule`), each audited for hardcoded colors.

`:root` and `body` replace `#000` / `#fff` with `var(--color-on-surface)` and
`var(--color-surface)`.

The kept rules move into `@layer components`, where they beat library
components but lose to Tailwind utilities — the predictable arrangement. The
known risk is that `.t-h*` set `line-height`, so a utility such as `text-5xl`
now wins that property where it previously lost. Every page is being checked
visually in both themes, which is when this surfaces.

### Theming

`src/lib/theme.ts` exports one `createTheme({ key: 'site_theme' })` store.
Vite gives each page bundle a single module instance, so every island shares
that store.

`BaseLayout`'s head runs `<script is:inline set:html={prepaint('site_theme')} />`.
Astro evaluates `prepaint` at build time and inlines the result, stamping
`data-theme` on `<html>` before first paint. **The key passed to `prepaint` and
the key passed to `createTheme` must be identical** — if they drift, the inline
script paints the stale theme and the store corrects it after hydration, which
is the exact flash the script exists to prevent.

Note that `ui.css` activates dark mode on its own, under
`@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`.
Importing it makes the site dark for dark-OS visitors immediately, which is why
the role-token migration is not optional once `ui.css` lands.

### The Astro to Svelte boundary

Two constraints govern the header, and both are properties of the boundary
rather than of the library:

1. The library's `SiteHeader` takes `brand` and `actions` as Svelte
   **snippets**, and Astro cannot pass named Svelte snippets across the
   boundary.
2. `NavItem.icon` is a component reference, which is **not serializable** as an
   island prop.

Therefore `src/components/AppHeader.svelte` wraps the library `SiteHeader`,
defining the `brand` and `actions` snippets internally — wordmark,
`ThemeToggle`, and the hamburger `.icon-btn` — and owning the `M3Drawer` used
below `md`. The nav array is declared inside this component. Astro passes only
`pathname` and the environment-dependent `docsUrl`. It hydrates `client:load`,
because the sliding pill measures on mount and the drawer must respond to the
first tap.

`src/components/SiteNotice.svelte` similarly wraps `M3Modal` around the
existing `localStorage` acceptance logic, replacing the hand-rolled dialog and
its inline script.

**Correction to an earlier claim in this document:** an earlier draft said this
change gains a real focus trap. It does not. `M3Modal` sets `role="dialog"` but
implements no focus management — no focus-on-open, no Tab cycling, no focus
restore, no `inert` on the background. The hand-rolled dialog it replaces had
none either, so this is not a regression, but neither is it the improvement
claimed. What the swap actually buys is M3 styling, the shared motion curves,
and Escape/scrim dismissal. Proper focus management belongs upstream in
`M3Modal`, where every consumer would get it; see the deferred findings.

### Files

| Action | Files |
|---|---|
| New | `svelte.config.js`, `src/lib/theme.ts`, `src/components/AppHeader.svelte`, `src/components/SiteNotice.svelte` |
| Delete | `src/components/SiteHeader.astro`, `src/components/M3Button.astro`, `src/components/M3Card.astro` |
| Restyle | `src/layouts/BaseLayout.astro`, `src/components/SiteFooter.astro`, `src/components/EventCard.astro`, `src/components/RobotCard.astro`, `src/pages/{index,robots,events,sponsors}.astro` |

## Implementation sequence

Each step leaves a site that builds and renders.

1. **Foundation** — dependencies, `astro.config.mjs`, `svelte.config.js`, the
   `ui.css` import, head fonts, `prepaint`, and the `global.css` strip with
   transitional brand aliases in place. Light mode looks essentially unchanged.
2. **Header** — add `AppHeader.svelte` with drawer and theme toggle; delete
   `SiteHeader.astro`.
3. **Site notice** — replace the hand-rolled dialog with `SiteNotice.svelte`.
4. **Buttons and cards** — delete `M3Button.astro` and `M3Card.astro`, convert
   the 11 call sites to `.btn` classes.
5. **Role tokens** — one commit per page plus the footer. This is where the 98
   white/black utilities are removed.
6. **Cleanup** — delete the transitional `@theme` aliases; grep guards clean.

## Verification

`main-site` has no test framework, and this design does not introduce one for a
four-page static site. Verification is build-level and manual, and should be
reported as such rather than described as test coverage.

- `bun install`, then assert `node_modules/@frc2064/ui/dist/styles/ui.css`
  exists — the guard against the empty-package failure.
- `bun run --cwd main-site astro check` clean.
- `bun run build` clean.
- Grep guards: no `brand-charcoal|brand-black|brand-red-deep|brand-grey`
  remaining; no unintentional raw `white` / `black` utilities.
- Manual: four pages against light and dark, at mobile and desktop widths; the
  toggle persists across reload; no theme flash when reloading in dark; the
  drawer opens and closes on Escape and on scrim click (focus is NOT trapped —
  a known upstream gap in `M3Modal`, see above); the nav pill tracks the
  active route.

**Deployment risk.** Vercel's build hits the same `prepare` requirement.
`trustedDependencies` is committed, so it should hold, but the first deploy is
where a failure would appear. Confirm the built CSS is present locally before
pushing.
