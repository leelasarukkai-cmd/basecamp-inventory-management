---
name: saas-ui-redesign
description: Redesign the Vue 3 client into a modern SaaS UI — convert the horizontal top nav into a left vertical sidebar, introduce a :root design-token layer, standardize spacing/radius/shadow/type, and unify cards, KPI tiles, badges, modals, and charts. Use this skill when asked to modernize, restyle, or redesign the frontend UI/layout, convert the top nav to a sidebar, make the app look more polished or professional, or unify inconsistent styling.
---

# SaaS UI Redesign (Vue 3 client)

Redesign the **Factory Inventory Management System** frontend (`client/`, Vue 3 + Vite) into a modern SaaS-style interface: a **left vertical navigation sidebar** (replacing the top nav bar), a **single design-token layer**, consistent spacing, and unified components. This is a **styling + layout** change only — routes, data flow, `api.js`, and everything under `server/` stay untouched.

## Golden rule — delegate all `.vue` edits

> **MANDATORY RULE (from CLAUDE.md): ANY time you need to create or significantly modify a .vue file, you MUST delegate to vue-expert.**

This skill **orchestrates**; the `vue-expert` subagent **edits**. Drive it file-by-file (or by area) with the exact target CSS/markup from this doc. Do the reading, planning, token math, and browser verification yourself; hand `vue-expert` concrete instructions. Never hand-edit `.vue` files directly.

## What you are changing (the map)

- **One source of layout truth:** the single **non-scoped** `<style>` block in `client/src/App.vue` holds the shell + all shared primitives (`.card`, `.stat-card`, `.badge.*`, `table`, `.loading`, `.error`). Every other view/component uses `<style scoped>`.
- **No design tokens exist today** — colors/space/radius/shadow are hardcoded literals repeated ~200×. Step 1 fixes this.
- **Coupling to watch:** `FilterBar.vue` hardcodes `.filters-bar { top: 70px }` (the old header height). `ProfileMenu.vue` and `LanguageSwitcher.vue` dropdowns anchor `right: 0` and open downward.
- **Routes** (`client/src/main.js`, do not change): `/`, `/inventory`, `/orders`, `/spending`, `/demand`, `/reports`. **Nav item order** is defined by the markup in `App.vue`, not by `main.js` (Overview, Inventory, Orders, Finance, Demand, Reports).

## Step 1 — Design-token layer

Add a `:root` block at the **top of the global `<style>` in `App.vue`**, derived from the existing palette so nothing visually breaks. Then replace literals with `var(--…)` everywhere (Step 4).

```css
:root {
  /* Color — slate + blue, taken from the current palette */
  --ink: #0f172a;         /* primary text / headings */
  --ink-2: #334155;       /* body text */
  --muted: #64748b;       /* secondary / labels */
  --faint: #94a3b8;       /* placeholder / icons */
  --line: #e2e8f0;        /* borders / dividers */
  --line-2: #cbd5e1;      /* input borders */
  --bg: #f8fafc;          /* app background */
  --panel: #ffffff;       /* cards / surfaces */
  --panel-2: #f1f5f9;     /* subtle fills / tracks */
  --brand: #2563eb;       /* primary action / active */
  --brand-2: #3b82f6;     /* accents / focus ring */
  --brand-soft: #eff6ff;  /* active/hover tint */
  --success: #059669; --success-soft: #d1fae5; --success-ink: #065f46;
  --warn: #d97706;    --warn-soft: #fed7aa;    --warn-ink: #92400e;
  --danger: #dc2626;  --danger-soft: #fecaca;  --danger-ink: #991b1b;
  --info-soft: #dbeafe; --info-ink: #1e40af;

  /* Space — 4/8px grid */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px;

  /* Radius */
  --r-sm: 6px; --r: 10px; --r-lg: 14px; --r-pill: 9999px;

  /* Shadow */
  --sh-1: 0 1px 2px rgba(15,23,42,.04), 0 1px 3px rgba(15,23,42,.06);
  --sh-2: 0 4px 12px rgba(15,23,42,.06);
  --sh-pop: 0 12px 32px rgba(15,23,42,.16);

  /* Type scale */
  --fs-xs: .75rem; --fs-sm: .875rem; --fs-md: 1rem; --fs-lg: 1.125rem;
  --fs-xl: 1.5rem; --fs-2xl: 1.875rem;

  /* Shell */
  --sidebar-w: 248px;
}
```

**Rule:** after this block exists, use `var(--token)` for every color/space/radius/shadow. Introduce no new hex literals.

## Step 2 — Convert top nav → left sidebar (`App.vue`)

**Template:** replace `<header class="top-nav">…</header>` + `<FilterBar/>` + `<main>` structure so the shell is a two-column grid: a persistent `<aside class="sidebar">` and a `<div class="content">` that wraps `<FilterBar/>` + `<main class="main-content">`.

```
.app (grid: var(--sidebar-w) 1fr; min-height:100vh)
├── aside.sidebar (sticky, full height, flex column)
│   ├── .sidebar-brand   → logo h1 + subtitle, stacked vertically
│   ├── nav.side-nav     → the 6 <router-link>s, vertical, with icon + label
│   └── .sidebar-footer  → <LanguageSwitcher/> + <ProfileMenu/> (pinned bottom)
└── .content (min-width:0)   ← min-width:0 prevents grid overflow
    ├── <FilterBar/>
    └── main.main-content
```

Keep the `<router-link>` list and `:class="{ active: $route.path === … }"` bindings exactly as-is — only their container/markup and CSS change. Keep `LanguageSwitcher` and `ProfileMenu` components and their event wiring (`@show-profile-details`, `@show-tasks`) unchanged; they just move into `.sidebar-footer`.

**CSS** (global block; replace `.app`, `.top-nav`, `.nav-container`, `.nav-tabs`, `.logo`, `.main-content` rules):

```css
.app { display: grid; grid-template-columns: var(--sidebar-w) 1fr; min-height: 100vh; }

.sidebar {
  position: sticky; top: 0; align-self: start;
  height: 100vh; overflow-y: auto;
  background: var(--panel); border-right: 1px solid var(--line);
  display: flex; flex-direction: column; gap: var(--s-2);
  padding: var(--s-5) var(--s-3);
}
.sidebar-brand { padding: 0 var(--s-2) var(--s-4); }
.sidebar-brand h1 { font-size: var(--fs-lg); font-weight: 700; color: var(--ink); letter-spacing: -.02em; }
.sidebar-brand .subtitle { display: block; margin-top: var(--s-1); font-size: var(--fs-xs); color: var(--muted); }

.side-nav { display: flex; flex-direction: column; gap: var(--s-1); }
.side-nav a {
  position: relative; display: flex; align-items: center; gap: var(--s-3);
  padding: var(--s-3) var(--s-3); border-radius: var(--r-sm);
  color: var(--muted); text-decoration: none; font-weight: 500; font-size: var(--fs-sm);
  transition: background .15s ease, color .15s ease;
}
.side-nav a:hover { color: var(--ink); background: var(--panel-2); }
.side-nav a.active { color: var(--brand); background: var(--brand-soft); }
.side-nav a.active::before {   /* left active bar (replaces the old bottom underline) */
  content: ''; position: absolute; left: 0; top: 8px; bottom: 8px;
  width: 3px; border-radius: var(--r-pill); background: var(--brand);
}

.sidebar-footer { margin-top: auto; padding-top: var(--s-3); border-top: 1px solid var(--line);
  display: flex; flex-direction: column; gap: var(--s-2); }

.content { min-width: 0; display: flex; flex-direction: column; }
.main-content { flex: 1; width: 100%; max-width: 1400px; margin: 0 auto; padding: var(--s-5) var(--s-6); }
```

**Responsive** (add): under ~900px collapse the sidebar to an icon rail (hide labels, narrow `--sidebar-w`) or a top drawer — the minimum bar is: no horizontal page scroll and all nav reachable.

## Step 3 — Fix the coupled layout

- **`FilterBar.vue`:** change `.filters-bar { top: 70px }` → `top: 0` (the 70px header is gone; it now sticks to the top of the content column). Tokenize its colors and the focus ring `0 0 0 3px rgba(59,130,246,.1)`.
- **`ProfileMenu.vue` and `LanguageSwitcher.vue`:** re-anchor the dropdown so it opens **upward from the footer** instead of downward: `bottom: calc(100% + var(--s-2)); top: auto; left: 0; right: auto;`. Verify it stays fully on-screen at the bottom of the sidebar.

## Step 4 — Tokenize & unify components

Delegate per area to `vue-expert`. Preserve every view's `v-if`/loading/error states and `computed`-driven data — this is cosmetic only.

1. **Tokenize** literals → `var(--…)` across `App.vue` (global) and each scoped view/component.
2. **Dedupe primitives:** `.card` and the full `.badge.*` set are defined in the global `App.vue` **and** re-declared (scoped) in `Reports.vue`. Remove the duplicates from `Reports.vue`; keep the single global source (now tokenized).
3. **Unify KPI/stat tiles:** there are two idioms — the global `.stat-card` + `Dashboard.vue`'s scoped `.kpi-card`, and `Spending.vue`'s `.stats-grid-finance/.stat-*`. Converge on one tokenized `.stat-card` (consistent padding `var(--s-5)`, radius `var(--r)`, shadow `var(--sh-1)`, value size `var(--fs-2xl)`). Have views use the shared class instead of bespoke copies.
4. **Cards:** give `.card` a consistent `box-shadow: var(--sh-1)`, `border-radius: var(--r)`, `padding: var(--s-5)`. Normalize the divergent `.card-header` paddings.
5. **Modals** (`components/*Modal.vue`): unify the copy-pasted `.modal-overlay` (`position:fixed; inset:0; background:rgba(15,23,42,.5)`) and normalize the 7 ad-hoc header gradients to a small tokenized set (brand by default; success/warn/danger variants only where semantically meaningful, e.g. backlog=danger). Use `--sh-pop` for the modal surface.
6. **Charts:** keep hand-rolled SVG donut + CSS-div bars, but recolor from the token palette (`--success/--brand-2/--warn/--danger`) so charts match the system.

## ALWAYS / NEVER

**ALWAYS**
- Delegate `.vue` creation/modification to `vue-expert`.
- Use `var(--token)` for color/space/radius/shadow; snap spacing to the 4/8px scale.
- Keep unique `v-for` keys, date validation, and loading/error states intact.
- Verify in the browser after each area (see below).

**NEVER**
- Hand-edit `.vue` files yourself, or add new hex literals after Step 1.
- Touch `main.js` routes, `client/src/api.js`, or anything under `server/`.
- Use emojis in the UI (repo rule).
- Change nav item order, labels (i18n `t('nav.*')`), or component event wiring.

## Verification

Run after each area, and a full pass at the end. Prefer **Playwright MCP** (`mcp__playwright__*`, the repo-preferred tool); a plain browser open is an acceptable fallback.

1. Ensure servers are up: backend `:8001`, frontend `:3000` (`cd client && npm run dev`, or the `/start` command).
2. Visit every route: `/`, `/inventory`, `/orders`, `/spending`, `/demand`, `/reports`.
3. Per route, confirm:
   - Sidebar renders on the left, full height; the current route's item shows the **left active-bar** highlight.
   - `FilterBar` sits directly below/at the top of the content with no gap or overlap where the old 70px header used to be.
   - **No horizontal page scroll** at desktop width.
   - Profile and Language dropdowns open fully on-screen from the footer (upward).
   - Cards, tiles, and badges share consistent padding/radius/shadow; no console errors.
4. Narrow the viewport (~800px) and confirm the sidebar collapses gracefully (no overflow).
5. Screenshot `/` and one data-heavy route (e.g. `/spending`) for a before/after, and open the app in a browser window for sign-off.
6. `git status` should show only `client/**` (+ this skill / CLAUDE.md) changed — **`server/**` untouched.**

## Register the skill

Add one line under the `### Skills` section of the root `CLAUDE.md`, matching the existing format:

```
- **saas-ui-redesign** skill: Use when redesigning/modernizing the Vue frontend UI or converting the top nav to a left sidebar.
```
