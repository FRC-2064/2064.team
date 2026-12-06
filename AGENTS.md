# `2064.team` Agent Design Guidelines

Before creating or editing any UI in `main-site/` or `docs-site/`, read:

1. `main-site/node_modules/@frc2064/ui/AGENTS.md` (especially **Section 6: Public Marketing Websites**)
2. `main-site/node_modules/@frc2064/ui/DESIGN.md` (especially **Section 7: Dashboard Mode vs. Public Website Mode**)

## Site-Specific Rules

- **`2064.team` uses Public Website Mode:** `main-site/src/styles/global.css` layers `@frc2064/ui/brand.css` after `@frc2064/ui/ui.css`, pairing v1's borderless M3 Expressive tonal surfaces with Team 2064's official **Panther Red (`#CD2030`) + Charcoal (`#414143` / `#121213`) + Roboto** brand identity.
- **Keep zero `1px` borders and zero card drop shadows** on cards, sponsor tiles, headers, and footer blocks. Separate sections with tonal contrast (`--color-surface` ↔ `--color-surface-container-low` ↔ `--color-surface-container`) and generous spacing.
- **Display vs. UI typography:** Use `.brand-display` / `.brand-heading` / `.brand-title` (`Roboto Black Italic`) on hero titles, section headings, and robot names. Keep nav items, buttons, body prose, and captions in crisp `Roboto Regular (400)` / `Medium (500)` sentence-case (no ALL-CAPS italic buttons, no `300` Light captions).
- **Signature brand flair:** Use `.flair-iso` (geometric isogrid pattern) subtly on hero, CTA, and footer bands, `.brand-marquee-window` / `.brand-marquee-track` for the scrolling sponsor rail, and `.brand-logo-plate` so sponsor logos remain readable in both Dark and Light themes.
- **Docs alignment:** `docs-site/src/styles/global.css` mirrors the exact same Charcoal/Studio-Light tonal palette, borderless `20px` cards, and pill sidebar active state inside Starlight.
- **Verification:** Run `bun run check && bun run build` from the repo root before finishing.
