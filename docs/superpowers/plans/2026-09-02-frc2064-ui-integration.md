# `@frc2064/ui` Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `main-site`'s hand-rolled design system with `@frc2064/ui`, adopting its Material 3 tokens, classes, Svelte components and light/dark theming.

**Architecture:** `ui.css` supplies tokens and component classes to plain Astro markup; four Svelte islands (`AppHeader`, `SiteNotice`) carry the interactive pieces. Foundation lands first behind transitional brand-color aliases, then each page migrates to role tokens, then the aliases are deleted.

**Tech Stack:** Astro 6, Tailwind 4, Svelte 5, `@frc2064/ui` v0.1.2, lucide-svelte, bun 1.4.0, Vercel adapter.

**Spec:** `docs/superpowers/specs/2026-09-02-frc2064-ui-integration-design.md`

**Branch:** `feat/frc2064-ui-integration`

## Global Constraints

- **Package manager is bun.** Never run `npm install` in this repo — npm 12 refuses git dependencies (`EALLOWGIT`) and would write a second lockfile alongside `bun.lock`.
- **Install the library from its release tarball:** `https://github.com/FRC-2064/ui/releases/download/v0.1.3/frc2064-ui-0.1.3.tgz`. Do NOT use a `github:` spec — bun runs a git dependency's `prepare` script without installing that dependency's devDependencies first, so `svelte-kit` is missing and the install dies with exit 127. The tarball needs no build step.
- **`main-site` has no test framework and this plan does not add one.** Verification per task is `astro check` + `astro build` + an explicit manual checklist. Report it as such; never describe it as test coverage.
- **The user tests manually between tasks.** Stop after each task's commit and hand off.
- **Never claim a task passes without pasting the actual command output.**

### Role-token mapping

Apply this table wherever a page is migrated. It is the single source of truth for the conversion.

| Current utility | Replacement | Notes |
|---|---|---|
| `bg-white` (page section) | `bg-surface` | |
| `bg-white` (card face) | `bg-surface-container-lowest` | |
| `bg-brand-bone` (alt section) | `bg-surface-container` | |
| `text-brand-black` | `text-on-surface` | |
| `text-black/65`, `/60`, `/55` | `text-on-surface-variant` | drop the opacity suffix |
| `text-black/45`, `/40`, `/10` | `text-on-surface-variant/70`, `/60`, `/20` | keep a softened step |
| `border-black/10`, `/5`, `/15` | `border-outline-variant` | |
| `text-brand-charcoal` | `text-on-surface-variant` | |
| `bg-brand-charcoal` | `bg-surface-container-highest` | |
| `bg-brand-red` / `text-brand-red` | unchanged | `ui.css` defines `--color-brand-red` |
| `bg-brand-ink` / `bg-brand-bone` token | unchanged | `ui.css` defines both |

### The dark-hero rule

**Not every `text-white` becomes a role token.** `ui.css` declares `--color-brand-ink` a brand constant that is *never* theme-swapped. Every page hero and the footer sit on `bg-brand-ink`, so they stay dark in both themes.

> Inside a `bg-brand-ink` / `bg-brand-red` subtree, leave `text-white`, `text-white/65`, `border-white/10` and friends exactly as they are. Only tokenize what sits on a themed surface.

This is what keeps the migration tractable: roughly half the 98 raw white/black utilities live in dark subtrees and need no change.

---

### Task 1: Dependencies and the Svelte integration

**Files:**
- Modify: `main-site/package.json`
- Modify: `main-site/astro.config.mjs`
- Create: `main-site/svelte.config.js`

**Interfaces:**
- Consumes: nothing.
- Produces: a working `.svelte` import path for every later task, and `@frc2064/ui` resolvable at `@frc2064/ui`, `@frc2064/ui/theme`, `@frc2064/ui/nav`, `@frc2064/ui/ui.css`.

- [ ] **Step 1: Swap the framework dependencies in `main-site/package.json`**

Remove these five entries from `dependencies`:

```
"@astrojs/react", "@types/react", "@types/react-dom", "react", "react-dom"
```

They are dead weight — the site has zero `.tsx`/`.jsx` files and zero React imports.

Add to `dependencies`:

```json
"@astrojs/svelte": "^7.0.0",
"@frc2064/ui": "https://github.com/FRC-2064/ui/releases/download/v0.1.3/frc2064-ui-0.1.3.tgz",
"lucide-svelte": "^0.475.0",
"svelte": "^5.20.0"
```

Do **not** add `trustedDependencies`, and do **not** use a `github:` spec. The library's `dist/` is gitignored and committed at no tag, so a `github:` install has to build the package via its `prepare` script — and bun runs that script without first installing the library's own devDependencies, so `svelte-kit` is not on PATH and the install fails with exit 127. This was hit for real and is why v0.1.3 ships a prebuilt tarball; a tarball needs no build step, so no lifecycle script and no trust entry are involved.

- [ ] **Step 2: Install**

```bash
cd /home/levi/repos/robotics/2064.team && bun install
```

- [ ] **Step 3: Assert the package actually built**

This is the guard against the silent-empty-package failure. Run it every time dependencies change:

```bash
ls -l main-site/node_modules/@frc2064/ui/dist/styles/ui.css \
      main-site/node_modules/@frc2064/ui/dist/index.js \
      main-site/node_modules/@frc2064/ui/dist/components/SiteHeader.svelte
```

Note the path: bun installs workspace dependencies under `main-site/node_modules/`, not the repo-root `node_modules/` (which holds only the root package's own devDependencies). Root-level paths will report a false failure.

Expected: all three exist, and `ui.css` is exactly 1,347 lines (`wc -l` it).
If any are missing, the tarball did not unpack as expected. Do not continue and do not work around it — report BLOCKED.

- [ ] **Step 4: Create `main-site/svelte.config.js`**

```js
import { vitePreprocess } from '@astrojs/svelte';

export default {
  preprocess: vitePreprocess()
};
```

This is what lets `.svelte` files use `lang="ts"`, which every component in later tasks does.

- [ ] **Step 5: Swap the integration in `main-site/astro.config.mjs`**

Replace the `react` import with `svelte`:

```js
import svelte from '@astrojs/svelte';
```

and change the integrations array from `integrations: [react(), mdx()]` to:

```js
integrations: [svelte(), mdx()],
```

Leave `site`, the `tailwindcss()` vite plugin and the `vercel()` adapter untouched.

- [ ] **Step 6: Verify the build is still green**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
```

Expected: both succeed. The site is visually unchanged — nothing imports the library yet.

- [ ] **Step 7: Commit**

```bash
git add main-site/package.json main-site/astro.config.mjs main-site/svelte.config.js bun.lock
git commit -m "Add @frc2064/ui and swap the unused React integration for Svelte"
```

---

### Task 2: Stylesheet foundation and theme plumbing

**Files:**
- Modify: `main-site/src/styles/global.css` (full restructure)
- Modify: `main-site/src/layouts/BaseLayout.astro:19-27` (head)
- Create: `main-site/src/lib/theme.ts`

**Interfaces:**
- Consumes: `@frc2064/ui/ui.css`, `@frc2064/ui/theme` from Task 1.
- Produces: `theme` — a `ThemeStore` singleton exported from `src/lib/theme.ts`, consumed by Task 3. `ThemeStore` has `preference: 'system'|'light'|'dark'`, `resolved: 'light'|'dark'`, `set(pref)`, `toggle()`.

- [ ] **Step 1: Create `main-site/src/lib/theme.ts`**

```ts
import { createTheme } from '@frc2064/ui/theme';

/**
 * One store for the whole site. The key must stay identical to the one
 * passed to `prepaint` in BaseLayout — if they drift, the inline script
 * paints the stale theme and the store corrects it after hydration, which
 * is the exact flash the script exists to prevent.
 */
export const theme = createTheme({ key: 'site_theme' });
```

- [ ] **Step 2: Rewrite the top of `main-site/src/styles/global.css`**

Replace the top of the file — the Roboto `@import`, the `@import "tailwindcss"`, the whole `@theme` color block, and the `:root` block — with:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";

@theme {
  /* TRANSITIONAL — the four brand colors ui.css does not define. Every
     usage is converted to role tokens in Tasks 6-8; this block is deleted
     in Task 9. Do not add anything here. */
  --color-brand-charcoal: #414143;
  --color-brand-black: #000000;
  --color-brand-red-deep: #A4111F;
  --color-brand-grey: #808285;
}

:root {
  color: var(--color-on-surface);
  background: var(--color-surface);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
```

Note `ui.css` already defines `--color-brand-red`, `--color-brand-ink` and `--color-brand-bone`, so those three are deliberately absent from the transitional block — they survive the migration.

- [ ] **Step 3: Fix `body` and delete the colliding `.t-eyebrow`**

Change the `body` rule's `background: #ffffff` to `background: var(--color-surface)`.

In `main-site/src/layouts/BaseLayout.astro`, also change the body element's class from
`class="min-h-screen text-brand-black antialiased"` to:

```astro
<body class="min-h-screen text-on-surface antialiased">
```

Without this the site-wide default text color stays pure black and every page is
black-on-dark in dark mode. (Pre-flight ruling 1: no other task covered this line.)

Delete the entire `.t-eyebrow` rule. It collides with the library's, and because our copy is unlayered it would silently win the cascade — unlayered CSS beats `@layer components` regardless of specificity, and every library class lives inside `@layer components`.

Keep `.t-h1`, `.t-h2`, `.t-h3`, `.t-subtitle`, `.t-body`, `.t-subscript`: `ui.css` offers only `.t-display`, `.t-eyebrow` and the `.type-*` scale, so these have no equivalent.

- [ ] **Step 4: Wrap the surviving site rules in a layer**

Wrap everything from `.t-h1` to the end of the file in:

```css
@layer components {
  /* ... all existing site-specific rules ... */
}
```

This puts our rules where they beat library components but lose to Tailwind utilities — the predictable arrangement.

**Known risk, watch for it in Step 7:** `.t-h1`/`.t-h2`/`.t-h3` set `line-height`, so a utility like `text-5xl` now wins that property where it previously lost. Headings may shift slightly. If any look wrong, the fix is to set the line-height with a utility at the call site, not to unwrap the layer.

- [ ] **Step 5: Point the head at the library's fonts**

In `main-site/src/layouts/BaseLayout.astro`, add to `<head>` after the existing `<meta name="viewport">`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..1000&family=Roboto:ital,wght@0,400;0,500;0,700;0,900;1,900&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

Use these `<link>` tags rather than `@import "@frc2064/ui/fonts.css"`. A rule-producing `@import` is honoured only before every other rule, so placing that import after `@import "tailwindcss"` gets it silently dropped by Lightning CSS — no build error, the site just renders in fallback fonts.

- [ ] **Step 6: Add the anti-flash script**

In the same `<head>`, as the **last** element, add:

```astro
<script is:inline set:html={prepaint('site_theme')}></script>
```

and add to the frontmatter imports at the top of `BaseLayout.astro`:

```astro
import { prepaint } from '@frc2064/ui';
```

Astro evaluates `prepaint` at build time and inlines the resulting string, stamping `data-theme` on `<html>` before first paint.

The string `'site_theme'` must match `src/lib/theme.ts` exactly.

If importing the barrel from `.astro` frontmatter fails the build (it pulls `.svelte` files through Vite), fall back to the literal equivalent and drop the import:

```astro
<script is:inline>
  try{var t=localStorage.getItem('site_theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}
</script>
```

- [ ] **Step 7: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist:
- All four pages still render, in the Roboto Flex family (not a fallback serif/sans).
- Headings have not shifted noticeably — this is the Step 4 risk.
- With OS set to **dark**, pages now look partly broken: dark backgrounds behind hardcoded `text-black`. **This is expected** — `ui.css` activates dark mode under `@media (prefers-color-scheme: dark)`, and Tasks 6–8 are what fix it. Confirm light mode is clean before moving on.

- [ ] **Step 8: Commit**

```bash
git add main-site/src/styles/global.css main-site/src/layouts/BaseLayout.astro main-site/src/lib/theme.ts
git commit -m "Adopt ui.css tokens, library fonts and the anti-flash theme script"
```

---

### Task 3: AppHeader — library header, mobile drawer, theme toggle

**Files:**
- Create: `main-site/src/components/AppHeader.svelte`
- Modify: `main-site/src/layouts/BaseLayout.astro` (replace `<SiteHeader />`)
- Delete: `main-site/src/components/SiteHeader.astro`

**Interfaces:**
- Consumes: `theme` from `src/lib/theme.ts` (Task 2); `SiteHeader`, `M3Drawer`, `ThemeToggle`, `isActive`, `NavItem` from the `@frc2064/ui` barrel.
- Produces: `AppHeader` with props `{ pathname: string; docsUrl: string }`.

Two boundary constraints drive this design, and both are properties of Astro↔Svelte rather than of the library:

1. The library's `SiteHeader` takes `brand` and `actions` as Svelte **snippets**, and Astro cannot pass named Svelte snippets across the boundary.
2. `NavItem.icon` is a component reference, so the nav array is **not serializable** as an island prop.

Hence a site-local Svelte wrapper that owns both.

- [ ] **Step 1: Create `main-site/src/components/AppHeader.svelte`**

```svelte
<script lang="ts">
  import { Menu } from 'lucide-svelte';
  import { SiteHeader, M3Drawer, ThemeToggle, isActive, type NavItem } from '@frc2064/ui';
  import { theme } from '../lib/theme';

  let { pathname, docsUrl }: { pathname: string; docsUrl: string } = $props();

  let drawerOpen = $state(false);

  const items: NavItem[] = $derived([
    { href: '/', label: 'Home' },
    { href: '/robots/', label: 'Robots' },
    { href: '/events/', label: 'Events' },
    { href: '/sponsors/', label: 'Sponsors' },
    { href: docsUrl, label: 'Docs' }
  ]);
</script>

{#snippet brand()}
  <a href="/" aria-label="2064 The Panther Project home">
    <img
      src="/brand/wordmark.png"
      alt="Panther Project 2064"
      class="h-9 object-contain sm:h-10"
      height="40"
    />
  </a>
{/snippet}

{#snippet actions()}
  <ThemeToggle {theme} />
  <!-- The library header hides its nav below `md`, so this is the only way
       to reach the site's pages on a phone. -->
  <button
    type="button"
    class="icon-btn md:hidden"
    title="Open menu"
    onclick={() => (drawerOpen = true)}
  >
    <Menu size={20} />
  </button>
{/snippet}

<SiteHeader {items} {pathname} {brand} {actions} />

<M3Drawer open={drawerOpen} title="Menu" onclose={() => (drawerOpen = false)}>
  <nav class="flex flex-col gap-1" aria-label="Mobile navigation">
    {#each items as item (item.href)}
      <a
        href={item.href}
        class="list-row type-body"
        aria-current={isActive(pathname, item.href) ? 'page' : undefined}
      >
        {item.label}
      </a>
    {/each}
  </nav>
</M3Drawer>
```

- [ ] **Step 2: Mount it in `BaseLayout.astro`**

In the frontmatter, replace the `SiteHeader` import with:

```astro
import AppHeader from '../components/AppHeader.svelte';
import { getDocsUrl } from '../data/site';

const docsUrl = getDocsUrl(import.meta.env.DEV);
```

In the body, replace `<SiteHeader />` with:

```astro
<AppHeader pathname={Astro.url.pathname} docsUrl={docsUrl} client:load />
```

`client:load` rather than `client:idle`: the sliding pill measures on mount, and the drawer must respond to the first tap.

- [ ] **Step 3: Delete the old header**

```bash
git rm main-site/src/components/SiteHeader.astro
```

- [ ] **Step 4: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist:
- Desktop (≥`md`): the segmented pill strip renders and the pill sits under the current page. Navigate between pages — it follows.
- Mobile (<`md`): the nav strip is hidden and a hamburger appears. Tapping it slides the drawer in **from the right**. Escape closes it; clicking the scrim closes it.
- The theme toggle switches light↔dark and the choice survives a reload.
- Reload while in dark mode: **no flash of light theme**. If it flashes, the `prepaint` key and the `createTheme` key have drifted.
- The Docs link points at `localhost:4322` in dev.

- [ ] **Step 5: Commit**

```bash
git add main-site/src/components/AppHeader.svelte main-site/src/layouts/BaseLayout.astro
git commit -m "Replace the Astro header with the library SiteHeader, drawer and theme toggle"
```

---

### Task 4: Site notice as an M3Modal

**Files:**
- Create: `main-site/src/components/SiteNotice.svelte`
- Modify: `main-site/src/layouts/BaseLayout.astro` (remove the hand-rolled dialog and its inline script)

**Interfaces:**
- Consumes: `M3Modal` from the `@frc2064/ui` barrel.
- Produces: `SiteNotice`, no props.

- [ ] **Step 1: Create `main-site/src/components/SiteNotice.svelte`**

```svelte
<script lang="ts">
  import { M3Modal } from '@frc2064/ui';

  const STORAGE_KEY = 'site-notice-accepted';

  // Starts closed so a visitor who already accepted never sees a flash of it.
  let open = $state(false);

  $effect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== 'true') open = true;
    } catch {
      // Private mode. Showing the notice is the safe answer.
      open = true;
    }
  });

  function accept() {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Storage failing is survivable — dismissing is what the user asked for.
    }
    open = false;
  }
</script>

<M3Modal {open} title="This site is a work in progress." maxWidth="md" onclose={accept}>
  <p class="type-body text-on-surface-variant">
    Some pages and content are still being updated. Please continue only if you
    understand that parts of the site may be incomplete.
  </p>
  <div class="mt-8 flex justify-end">
    <button type="button" class="btn btn-filled" onclick={accept}>Accept</button>
  </div>
</M3Modal>
```

Note this reuses the existing `site-notice-accepted` key, so anyone who already dismissed the old notice is not shown it again.

- [ ] **Step 2: Strip the hand-rolled dialog from `BaseLayout.astro`**

Delete the entire `<div id="site-notice" …>` block and the `<script is:inline>` block that drives it (everything referencing `site-notice`, `site-notice-accept`, `dismissNotice` and `storageKey`). Leave the `prepaint` script from Task 2 in place — it is a different script.

Add the import to frontmatter:

```astro
import SiteNotice from '../components/SiteNotice.svelte';
```

and mount it directly after `<AppHeader … />`:

```astro
<SiteNotice client:load />
```

- [ ] **Step 3: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist:
- Clear `localStorage` for the origin, reload: the modal appears with the M3 open animation.
- Tab through it. NOTE: `M3Modal` implements no focus trap, so focus WILL
  escape to the page behind. That is the library's current behaviour and matches
  the dialog this replaces; it is recorded as a deferred finding, not a bug in
  this task.
- Escape dismisses it, and so does Accept.
- Reload: it does not reappear.
- It reads correctly in both light and dark.

- [ ] **Step 4: Commit**

```bash
git add main-site/src/components/SiteNotice.svelte main-site/src/layouts/BaseLayout.astro
git commit -m "Replace the hand-rolled site notice with the library M3Modal"
```

---

### Task 5: Buttons — delete the Astro wrappers

**Files:**
- Delete: `main-site/src/components/M3Button.astro`, `main-site/src/components/M3Card.astro`
- Modify: `main-site/src/pages/index.astro` (4 call sites), `main-site/src/pages/sponsors.astro` (2), `main-site/src/components/EventCard.astro` (1), `main-site/src/components/RobotCard.astro` (2)

**Interfaces:**
- Consumes: `.btn` classes from `ui.css`.
- Produces: nothing importable — after this task no file imports `M3Button` or `M3Card`.

`M3Card.astro` has **zero call sites** anywhere in the repo. It is dead; delete it without replacement.

The old `variant` prop maps onto library classes as: `primary` → `btn btn-filled`, `secondary` → `btn btn-outlined`, `surface` → `btn btn-tonal`, `ghost` → `btn btn-outlined`.

The old wrapper appended a `→` glyph to every link. The library's `.btn` does not. Drop the arrow rather than reimplementing it — it was wrapper decoration, not part of the design system.

- [ ] **Step 1: Convert the 4 call sites in `index.astro`**

```astro
<a class="btn btn-filled" href="/robots/">View Robots</a>
<a class="btn btn-outlined" href="/events/">Upcoming Events</a>
```

and in the CTA section:

```astro
<a class="btn btn-tonal" href="/sponsors/">Primary Action</a>
<a class="btn btn-outlined" href="/events/">Secondary Action</a>
```

Remove the `import M3Button from '../components/M3Button.astro';` line.

- [ ] **Step 2: Convert the 2 call sites in `sponsors.astro`**

```astro
<a class="btn btn-filled" href={`mailto:${SPONSOR_CONTACT_EMAIL}`}>Become a Sponsor</a>
<a class="btn btn-outlined" href={HACK_CLUB_DONATION_URL} target="_blank" rel="noreferrer">
  Donate via Hack Club
</a>
```

Remove the `M3Button` import.

- [ ] **Step 3: Convert `EventCard.astro`**

The old wrapper rendered a non-interactive `<span>` when `disabled`. Preserve that, since `signupUrl` is genuinely optional:

```astro
{signupUrl ? (
  <a class="btn btn-filled" href={signupUrl} target="_blank" rel="noreferrer">Sign Up</a>
) : (
  <span class="btn btn-filled pointer-events-none opacity-45" aria-disabled="true">Sign Up</span>
)}
```

Remove the `M3Button` import.

- [ ] **Step 4: Convert `RobotCard.astro`**

```astro
<div class="flex flex-wrap gap-2">
  {techBinderUrl ? (
    <a class="btn btn-filled" href={techBinderUrl} target="_blank" rel="noreferrer">Tech Binder</a>
  ) : (
    <span class="btn btn-filled pointer-events-none opacity-45" aria-disabled="true">Tech Binder</span>
  )}
  {onshapeUrl ? (
    <a class="btn btn-outlined" href={onshapeUrl} target="_blank" rel="noreferrer">Onshape</a>
  ) : (
    <span class="btn btn-outlined pointer-events-none opacity-45" aria-disabled="true">Onshape</span>
  )}
</div>
```

Remove the `M3Button` import.

- [ ] **Step 5: Delete the wrappers**

```bash
git rm main-site/src/components/M3Button.astro main-site/src/components/M3Card.astro
```

- [ ] **Step 6: Verify nothing still references them**

```bash
grep -rn "M3Button\|M3Card" main-site/src || echo "clean"
```

Expected: `clean`.

- [ ] **Step 7: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
```

Manual checklist: buttons on home, sponsors, robots and events render in M3 style, have a visible press/ripple state, and are keyboard-focusable with a visible focus ring. Disabled Sign Up / Tech Binder / Onshape states are dimmed and not clickable.

- [ ] **Step 8: Commit**

```bash
git add -A main-site/src
git commit -m "Replace M3Button and M3Card wrappers with library .btn classes"
```

---

### Task 6: Cards to role tokens

**Files:**
- Modify: `main-site/src/components/EventCard.astro`, `main-site/src/components/RobotCard.astro`

**Interfaces:** none produced.

Apply the **role-token mapping** and the **dark-hero rule** from Global Constraints.

- [ ] **Step 1: Convert the `EventCard` shell**

Replace the article's `border border-black/10 bg-white shadow-[0_8px_28px_-20px_rgba(0,0,0,0.25)]` with the library's card class, keeping the layout utilities:

```astro
<article class="group card-lift card-elevated relative flex h-full flex-col overflow-hidden border border-outline-variant">
```

`.card`, `.card-elevated` and `.card-outlined` are **mutually exclusive variants**, not a base plus modifiers — never combine them. `.card-elevated` sets radius, a `surface-container-lowest` background and the theme-aware `--elev-1` shadow. None of the three set padding, so add no `p-0`: this card's padding already lives on its inner `div`. Only `.card-outlined` carries a border, so the explicit `border border-outline-variant` is what gives `.card-lift:hover` (which animates `border-color` to brand red) something to act on.

- [ ] **Step 2: Convert `EventCard`'s body colors**

- `bg-brand-charcoal` (image fallback) → `bg-surface-container-highest`
- `text-brand-black` (day number, title) → `text-on-surface`
- `text-brand-charcoal` (year, location) → `text-on-surface-variant`
- `text-black/45` (date label) → `text-on-surface-variant/70`
- `text-black/65` (summary) → `text-on-surface-variant`
- The date chip's `bg-white/95` → `bg-surface-container-lowest`, and its `text-white` on `bg-brand-red` stays white (dark-hero rule).
- The category pill `bg-brand-black/90 … text-white` → `bg-inverse-surface text-inverse-on-surface`.
- `border-white/30` on the date chip → `border-outline-variant`.
- `text-white/60` on the placeholder label sits on `bg-surface-container-highest`, which themes — change it to `text-on-surface-variant`.

- [ ] **Step 3: Convert the `RobotCard` shell**

```astro
<article class="group card-lift card-elevated relative flex h-full flex-col overflow-hidden border border-outline-variant transition hover:-translate-y-1">
```

Drop the two hardcoded `shadow-[…]` values — `.card-elevated` owns elevation, and its `--elev-1` is theme-aware where the hardcoded rgba shadows were not.

- [ ] **Step 4: Convert `RobotCard`'s body colors**

- `text-brand-black` (name) → `text-on-surface`
- `text-black/65` (summary) → `text-on-surface-variant`
- The image header keeps `bg-brand-ink` and its `text-white` / `text-white/50` children (dark-hero rule).
- The season badge keeps `bg-brand-red/95 text-white`.

- [ ] **Step 5: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist: visit `/robots/` and `/events/` in **both** themes. Card faces, titles and body text must all be legible in dark — no black-on-dark. Hover lift still works.

- [ ] **Step 6: Commit**

```bash
git add main-site/src/components/EventCard.astro main-site/src/components/RobotCard.astro
git commit -m "Convert event and robot cards to M3 role tokens"
```

---

### Task 7: Home and sponsors pages to role tokens

**Files:**
- Modify: `main-site/src/pages/index.astro`, `main-site/src/pages/sponsors.astro`

Apply the **role-token mapping** and the **dark-hero rule**.

- [ ] **Step 1: `index.astro` — leave the hero alone**

The hero `<section class="relative isolate overflow-hidden bg-brand-ink text-white">` and everything inside it stays exactly as-is: `text-white`, `text-white/70`, `border-white/10`, `bg-brand-ink`. Brand ink never theme-swaps.

- [ ] **Step 2: `index.astro` — convert the three light sections**

Sponsor marquee section:
- `border-y border-black/5 bg-white` → `border-y border-outline-variant bg-surface`
- `text-black/40` → `text-on-surface-variant/60`

Pillars section:
- `bg-white` → `bg-surface`
- `text-brand-black` → `text-on-surface`
- `text-black/60` → `text-on-surface-variant`
- pillar card `border border-black/10 bg-brand-bone … hover:bg-white` → `border border-outline-variant bg-surface-container … hover:bg-surface-container-high`
- the big index numeral `text-black/10` → `text-on-surface-variant/20`
- `text-black/65` (pillar body) → `text-on-surface-variant`

Gallery section:
- `bg-brand-bone` → `bg-surface-container`
- `text-brand-black` → `text-on-surface`
- `text-black/55` → `text-on-surface-variant`
- tile `border border-black/10 bg-brand-charcoal` → `border border-outline-variant bg-surface-container-highest`
- tile label `text-white/50` → `text-on-surface-variant` (it now sits on a themed surface)

- [ ] **Step 3: `index.astro` — leave the CTA alone**

The `bg-brand-red py-16 text-white` section and its `text-white/70` child stay as-is.

- [ ] **Step 4: `sponsors.astro` — leave the hero alone**

The `bg-brand-ink` hero, including the `border-white/10 bg-white/5` contact card and all its `text-white*` children, stays as-is.

- [ ] **Step 5: `sponsors.astro` — convert the two light sections**

Current-sponsors section:
- `bg-white` → `bg-surface`
- `text-brand-black` → `text-on-surface`
- `text-brand-charcoal/30` (the count) → `text-on-surface-variant/40`

Tiers section:
- `bg-brand-bone` → `bg-surface-container`
- `text-brand-black` → `text-on-surface`
- `text-black/65` → `text-on-surface-variant`
- non-featured tier card `border-black/10 bg-white hover:border-brand-red` → `border-outline-variant bg-surface-container-lowest hover:border-brand-red`
- non-featured `text-brand-charcoal` (range) → `text-on-surface-variant`
- non-featured perks `text-black/65` → `text-on-surface-variant`
- the **featured** tier keeps `bg-brand-ink text-white` and its `text-white/75` perks (dark-hero rule)

- [ ] **Step 6: Fix the sponsor logo cards in `global.css`**

`.sponsor-logo-card--page` hardcodes `background: #ffffff`, which stays white in dark mode. Inside the `@layer components` block, change it to:

```css
.sponsor-logo-card--page {
  border: 1px solid var(--color-outline-variant);
  background: var(--color-surface-container-lowest);
  padding: 1.1rem 1.3rem;
  box-shadow: 0 16px 36px rgba(24, 24, 26, 0.05);
}
```

Sponsor logos are supplied artwork that generally assumes a light backing, so `surface-container-lowest` (white in light, the lightest dark surface in dark) is the deliberate choice — check them visually in Step 7.

- [ ] **Step 7: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist: `/` and `/sponsors/` in **both** themes, at mobile and desktop widths. Every heading and paragraph legible. Heroes stay dark in light mode. Sponsor logos still readable against their cards in dark mode — flag it if any dark-on-dark logo disappears.

- [ ] **Step 8: Commit**

```bash
git add main-site/src/pages/index.astro main-site/src/pages/sponsors.astro main-site/src/styles/global.css
git commit -m "Convert home and sponsors pages to M3 role tokens"
```

---

### Task 8: Robots, events and footer to role tokens

**Files:**
- Modify: `main-site/src/pages/robots.astro`, `main-site/src/pages/events.astro`, `main-site/src/components/SiteFooter.astro`

- [ ] **Step 1: `robots.astro`**

Hero (`bg-brand-ink text-white`) stays as-is, including `text-white/65` and `text-white/40`.

Body section:
- `bg-white` → `bg-surface`
- empty state `border-dashed border-black/15 bg-brand-bone` → `border-dashed border-outline-variant bg-surface-container`
- `text-black/60` → `text-on-surface-variant`

- [ ] **Step 2: `events.astro`**

Hero stays as-is, including `text-white/45` and `text-white/70`.

Body section:
- `bg-white` → `bg-surface`
- `text-brand-black` (both section headings) → `text-on-surface`
- calendar wrapper `border border-black/10 bg-white shadow-[0_18px_48px_-30px_rgba(0,0,0,0.25)]` → `card-elevated border border-outline-variant` (see Task 6 Step 1 on why the card variants are never combined)

Note the Google Calendar iframe renders its own light UI regardless of theme. That is outside our control; leave it and do not try to filter it.

- [ ] **Step 3: `SiteFooter.astro`**

The footer is a `bg-brand-ink text-white` surface, so by the dark-hero rule **almost nothing changes**. The one exception is the wordmark plate:

- `<div class="rounded-xl bg-white p-4">` → `<div class="rounded-xl bg-brand-bone p-4">`

`brand-bone` is a library brand constant, so the plate stays light in both themes, which is what the wordmark artwork needs.

- [ ] **Step 4: Verify**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
bun run --cwd main-site dev
```

Manual checklist: `/robots/` and `/events/` in both themes. Footer legible on every page in both themes. The robots empty state only appears if the collection is empty — check it by temporarily filtering the collection to `[]` if you want to see it, then revert.

- [ ] **Step 5: Commit**

```bash
git add main-site/src/pages/robots.astro main-site/src/pages/events.astro main-site/src/components/SiteFooter.astro
git commit -m "Convert robots, events and footer to M3 role tokens"
```

---

### Task 9: Delete the transitional aliases and the dead CSS

**Files:**
- Modify: `main-site/src/styles/global.css`
- Modify: the 7 files carrying dead `flair-iso` markup

- [ ] **Step 1: Delete the dead CSS first**

**This must precede the gate grep in Step 3.** These rules in `global.css` have zero call sites in any `.astro` file (`.wordmark` matches only the `/brand/wordmark.png` *filename*, never a `class` attribute):

```
.m3-title
.logo-slot, .logo-slot--inverse
.wordmark, .wordmark__top, .wordmark__bottom, .wordmark--inverted, .wordmark--mono
.flair-video, .flair-video--dim, .flair-video--light
```

Delete all eleven rules — roughly 70 lines. `.flair-video` in particular is `position: fixed` full-viewport and is **not** a substitute for `.flair-iso`.

Ordering matters because `.wordmark__bottom` and `.wordmark--mono` reference `var(--color-brand-black)` at `global.css:121-142`. Left in place, they make Step 3's gate grep report a false failure (pre-flight ruling 2).

- [ ] **Step 2: Remove the dead `.flair-iso` markup**

`.flair-iso` and `.flair-iso--dim` are referenced in 7 files but **defined nowhere** — they are the leftovers of a half-finished rename and currently render as invisible empty overlays. Delete these no-op elements:

```
main-site/src/components/EventCard.astro   — the image-fallback overlay
main-site/src/components/RobotCard.astro   — the image-fallback overlay
main-site/src/components/SiteFooter.astro  — the footer overlay
main-site/src/pages/index.astro            — each gallery tile overlay
main-site/src/pages/robots.astro           — the hero overlay
main-site/src/pages/events.astro           — the hero overlay
main-site/src/pages/sponsors.astro         — the hero overlay and the featured-tier overlay
```

Each is a single `<div class="flair-iso flair-iso--dim … "></div>` with no children. Removing them changes nothing visually because the class has no styles.

If you would rather restore the isogrid effect than delete it, stop and ask — that is a design decision, not a cleanup.

- [ ] **Step 3: Confirm the transitional tokens are unused, then delete them**

```bash
grep -rnE "brand-charcoal|brand-black|brand-red-deep|brand-grey" main-site/src || echo "clean"
```

Expected: `clean`. If anything remains, convert it using the role-token mapping before continuing — do not delete the aliases while they are still referenced.

Then remove the entire transitional `@theme { … }` block added in Task 2, Step 2. `ui.css` supplies every token the site still uses.

- [ ] **Step 4: Audit what remains in `global.css` for hardcoded colors**

```bash
grep -nE "#[0-9a-fA-F]{3,8}|rgba?\(" main-site/src/styles/global.css
```

Every hit must be either inside a `box-shadow` (acceptable — shadows are tuned, not themed) or converted to a role token. Expected remaining offenders to fix: `.logo-slot`'s `rgba(0,0,0,…)` values are gone with Step 1; check `.card-lift` and the marquee mask survive untouched.

- [ ] **Step 5: Final verification**

```bash
bun run --cwd main-site astro check && bun run --cwd main-site build
grep -rnE "brand-charcoal|brand-black|brand-red-deep|brand-grey" main-site/src || echo "tokens clean"
grep -rn "flair-iso" main-site/src || echo "flair clean"
grep -rn "M3Button\|M3Card\|react" main-site/src main-site/package.json || echo "no dead refs"
```

Full manual pass — this is the acceptance gate:
- All four pages, light **and** dark, mobile **and** desktop widths.
- Theme toggle persists across reload; no flash on a dark reload.
- Drawer opens, closes on Escape and on scrim click. Focus is NOT trapped —
  a known upstream gap in `M3Modal` — so this is not part of the check.
- Nav pill tracks the active route across all four pages.
- Site notice appears once, then never again.

- [ ] **Step 6: Commit**

```bash
git add -A main-site/src
git commit -m "Drop transitional brand aliases and dead CSS"
```

---

## Deployment note

The tarball dependency removes this risk rather than mitigating it: there is no install-time build, so Vercel cannot hit the `prepare` failure that blocked the first attempt at Task 1. The tarball is a release asset on a fixed tag, so the resolved bytes are stable.

Still worth confirming once before the first deploy:

```bash
rm -rf node_modules && bun install
wc -l main-site/node_modules/@frc2064/ui/dist/styles/ui.css   # expect 1347
```
