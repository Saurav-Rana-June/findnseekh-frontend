# FindnSeekh responsive pattern (Home reference)

Canonical reference for how the **Home** page (`home-page.html`) and its sections handle layout, typography, units, colour and control density. **Reuse this pattern on every new screen** unless product explicitly needs a different breakpoint map.

Related: [ui-reusability.md](./ui-reusability.md), tokens in `src/styles/_variables.scss` and `src/styles/_tokens-density.scss`.

---

## 1. Core idea

| Layer | What changes on small screens | Where it lives |
|--------|--------------------------------|----------------|
| **Units** | Nothing — everything is `rem` so it follows the user's root font size | Tokens in `_variables.scss` / `_tokens-density.scss` |
| **Colour** | Nothing — components only reference colour tokens | `_variables.scss` `:root` |
| **Density** | Type scale, button/field/pill heights, icons, card padding, section rhythm | `:root` overrides in `_tokens-density.scss` at **`max-width: 639px`** |
| **Section shell** | Shared headings, spacing, background modifiers | `styles.scss` → `.section`, `.section--*`, `.section-head(--row)`, `.section-title`, `.section-lead`, `.section-note` |
| **Layout** | Grid columns, hide/show chrome, stack vs row | Per-section `.scss` at **layout breakpoints** (560, 639, 760, 1020) |
| **Tiles / cards** | Title/body font pairing, media ratio | Shared components (`custom-*-card`, step tile) at **`max-width: 560px`** / **639px** |
| **CTAs on mobile** | Unify primary buttons to **md control tokens** | Parent section: `:host ::ng-deep` CSS variables on `app-custom-primary-button` at **639px** |
| **Touch feedback** | No blue tap splash; no sticky hover on tap | `styles.scss` @639 + `@media (hover: hover) and (pointer: fine)` on shared controls/cards |

**Default rule:** Prefer **CSS variables** (`var(--text-sm)`, `var(--space-md)`, `var(--control-height-md)`) over raw values. Add a local value only when no token fits, and write it in `rem` (e.g. the hero search pill `min-height: 4.5rem`).

---

## 2. Units and colour rules (non-negotiable)

1. **Sizes are `rem`** (spacing, radii, heights, font sizes, icon sizes, translate distances). `16px = 1rem`.
2. **Allowed `px`:** 1px / 1.5px hairline borders and dividers, and media-query breakpoints (CSS variables cannot be used inside `@media`).
3. **Fluid values** use `clamp(min-token, vw|cqw, max-token)` — e.g. `clamp(var(--space-xl), 5vw, var(--space-3xl))`.
4. **No hex / `rgb()` / `rgba()` in component files** (`.html`, `.scss`, inline `styles`). Use colour tokens. For a translucent tint of a token use `color-mix(in srgb, var(--color-white) 8%, transparent)`.
5. SVG art: set colours with CSS classes (`fill: var(--color-…)`, `stroke: var(--color-…)`) or `currentColor`, never `fill="#…"` attributes. Data-driven colours (e.g. `TeacherAvatarSpec`) are the only exception.
6. New colours, shadows, radii or motion curves are added to `_variables.scss` first, then used.

## 2a. Type scale (one scale, everywhere)

Every font size on every screen comes from **one scale** (Refactoring UI):

| Token | px | Use |
|-------|----|-----|
| `--text-xs` | 12 | captions, badges, fine print, chips |
| `--text-sm` | 14 | secondary text, meta lines, labels, notes |
| `--text-md` (= `--text-base`) | 16 | body, UI default, inputs |
| `--text-lg` | 18 | lead paragraphs, emphasised values |
| `--text-xl` | 20 | card titles |
| `--text-2xl` | 24 | large card / summary titles |
| `--text-3xl` | 30 | — |
| `--text-4xl` | 36 | — |
| `--text-5xl` | 48 | — |
| `--text-6xl` | 60 | — |

Rules:

1. **Scale tokens never change with the viewport.** A `--text-sm` is 14px on every screen. To make something smaller on phones, step to the next token down in a media query (e.g. card title `--text-xl` → `--text-lg` @639).
2. **Responsive headings use role tokens**, which step down the same scale:

   | Role | Desktop | ≤1020 | ≤639 | Used by |
   |------|---------|-------|------|---------|
   | `--text-hero` | 60 | 48 | 36 | page `h1` (Home hero) |
   | `--text-display` | 36 | 36 | 24 | `.section-title` |
   | `--text-title` | 24 | 24 | 20 | `.section-title--sm` |
   | `--text-lead` | 18 | 18 | 16 | `.section-lead`, hero / CTA lead |

3. **Never** write `font-size: 0.95rem`, `1.375rem`, `em` values, `clamp(… vw …)` or `cqw` font sizes, and never hide a raw size inside the `font:` shorthand. Control / pill / field font tokens (`--control-font-*`, `--pill-font-*`, `--field-font-*`) are aliases of scale tokens.
4. **Inputs stay at 16px on phones** (`--field-font-*`, `--combo-input-font`): iOS zooms the page into any smaller field.
5. Hierarchy comes from **weight and colour first** (600/700 vs 400; `--color-text` vs `--color-muted`), size second. Two weights for UI text: 400/500 and 600/700.
6. **12px is for captions only** — chips, badges, uppercase footer headings, copyright. Meta lines (location · experience, course meta), breadcrumbs, links and control labels stay at 14px or more on every screen.
7. **Size by importance, not by look.** A display numeral (review score) can be large, but never larger than the page title (`h1`). Use `--text-hero` only for the Home `h1`.
8. Rendered sizes (verified in the browser):

   | Page | Desktop | Mobile |
   |------|---------|--------|
   | Home | 12 · 14 · 16 · 18 · 20 · 24 · 36 · 60 | 12 · 14 · 16 · 18 · 20 · 24 · 36 |
   | Teacher list | 12 · 14 · 16 · 18 · 20 · 36 | 12 · 14 · 16 · 18 · 20 · 24 |
   | Teacher profile (+ modal) | 12 · 14 · 16 · 18 · 20 · 24 · 36 | 12 · 14 · 16 · 18 · 20 · 24 · 30 |
   | Account profile (teacher) | 12 · 14 · 16 · 18 · 20 · 30 · 36 | 12 · 14 · 16 · 18 · 20 · 24 |
   | My teaching listings | 12 · 14 · 16 · 18 · 20 · 36 | 12 · 14 · 16 · 18 · 24 |
   | Enquiries inbox | 12 · 14 · 16 · 18 · 20 · 36 | 12 · 14 · 16 · 18 · 20 · 24 |

   Role map used across these pages: 12 chips/badges · 14 body-secondary, labels, meta · 16 body, inputs · 18 sub-titles (choice cards, notice, coordinates), lead · 20 card titles · 24 sub-section titles · 36 / 60 page `h1`.
9. **Avatars** use the scale too (`app-custom-avatar`: xs/sm 12 · md 16 · lg 20 · xl 24 · 2xl 30); never pass a raw `fontSize`. On phones, step initials down so they never exceed the page title.
10. Illustrative mock UI (how-it-works previews) may use 12px throughout; it is `aria-hidden` decoration, not body copy.

---

## 3. Breakpoint ladder

### Primary density breakpoint (use everywhere for type + controls)

```text
≤639px  →  "Mobile compact" (gutter 1.125rem, nav-height 4rem, card-padding 1rem)
≥640px  →  Desktop / tablet token defaults
```

Sass helper (optional): `@include mixins.below(sm)` → `max-width: 639px` (`$breakpoints.sm: 640px` in `_variables.scss`).

### Layout breakpoints used on Home (do not conflate with density)

| Breakpoint | Typical use on Home |
|------------|---------------------|
| **560px** | Tighter grid gaps; **card title/desc** compact tier on skill card + step tile; CTA buttons stack |
| **639px** | Featured teachers grid → 1 column; teacher media 16:10; popular pills shrink |
| **760px** | Hero search stacks into a card |
| **container 48rem** | How-it-works: rail ↔ 3 columns (container query on the list, not a media query) |
| **1020px** | Hero → 1 column, map hidden; explore skills 4→2; featured teachers 3→2; CTA listing card drops below copy |
| **960px** | Site header → mobile drawer (layout shell, not home feature) |

When adding a new section, pick the **smallest set** of breakpoints you need: usually **639** (density) + one **layout** breakpoint for grids.

---

## 4. Global page structure (every home section follows this)

```html
<section class="section section--white|cream|tint|brand [section--bordered]" id="…" aria-labelledby="…">
  <div class="page-container">
    <!-- optional; add --row when the head carries one action on the right -->
    <div class="section-head section-head--row">
      <div>
        <h2 class="section-title">…</h2>
        <p class="section-lead">…</p>
      </div>
      <app-custom-primary-button variant="link" trailingIcon="arrow-right" label="See all …" />
    </div>
    <!-- content: grid, CTA band, etc. -->
    <p class="section-note">Small print…</p>
  </div>
</section>
```

| Class | Role |
|--------|------|
| `page-container` | Max width (`--container`, 75rem) + horizontal `var(--gutter)` |
| `section` | Vertical padding via `clamp(var(--section-padding-y-min), …)` (tokens shrink at 639px) |
| `section--white` / `--cream` / `--tint` / `--brand` | Background (white / cream / sage `--color-primary-50` / green band with cream text) |
| `section--bordered` | Hairline top + bottom border between same-coloured neighbours |
| `section-head` | Bottom margin via section-head tokens; `--center` centres it |
| `section-head--row` | Title block left, single action right (baseline-aligned); wraps under the title on narrow screens |
| `section-title` | `var(--text-display)` (36 → 24 @639), 700, balanced |
| `section-title--sm` | In-page sub-section heading (`--text-title`: 24 → 20 @639): profile "About", "Reviews"… |
| `section-lead` | `var(--text-lead)` (18 → 16 @639), muted |
| `section-note` | Muted `--text-sm` small print below content |
| `card-grid card-grid--3` | Card grid 3 → 2 @1020 → 1 @639 (teacher cards) |
| `card-grid card-grid--4` | Card grid 4 → 2 @1020, tighter gap @560 (skill cards) |

Grids of cards always use `.card-grid` — do not write a per-section grid.

Section `.scss` files should only contain **layout** (grids, rows) and section-specific pieces. Do **not** redefine background modifiers, `.section-title` or `.section-lead`. On the brand band, reuse `.section-title` and only override its colour.

---

## 5. Home page section map

Order in `home-page.html`:

| # | Component | Layout notes | Mobile density / behaviour |
|---|-----------|--------------|---------------------------|
| 1 | `app-home-hero` | 1.1fr / 0.9fr → 1 col @1020; map hidden @1020 | Search pill stacks into a card @760; popular pills `--control-height-sm` @639 |
| 1a | `app-hero-map-visual` | Sage map, 560:540 aspect, sizes in `cqw` clamped to rem | See §9 Motion |
| 2 | `app-explore-skills-section` | `section--white section--bordered`; 4→2 @1020; gap @560 | Head action = `link` button; cards compact @560 |
| 3 | `app-featured-teachers-section` | `section--tint`; 3→2 @1020; 1 col @639 | Cards use `layout="media"`; head action = `link` button |
| 4 | `app-how-it-works-section` | `section--white section--bordered`; rail by default, 3 columns when the list is ≥48rem | Compact mocks in rail mode; secondary cues hidden; avatars dropped when a mock is <20rem |
| 5 | `app-become-teacher-cta` | `section--brand`; 7fr/5fr → 1 col @1020 | CTA tokens @639; buttons full width @560 |

---

## 5a. Teacher list page (second reference screen)

`teacher-list-page.html` follows the same shell:

| Block | Classes / components |
|-------|----------------------|
| Header | `section section--cream section--bordered` → breadcrumb → centred `section-title` + `section-lead` → `app-custom-search-bar` → category chips (`app-custom-status-pill size="xl"`, `solid` when selected, `neutral` otherwise) |
| Results | `section section--tint` → toolbar (count · segmented mode control · Filters · sort dropdown) → optional filters panel (removable `sm` pills) → `card-grid card-grid--3` of `layout="media"` teacher cards → pagination → `section-note` |
| Empty | `app-custom-empty-state` with an `[action]` reset button |

Mobile (≤639px): category chips become one horizontally scrolling row bleeding to the screen edges; toolbar wraps (mode + Filters, then sort); pagination hides the Prev/Next words and keeps the icons.

## 5b. Teacher profile page (third reference screen)

`teacher-profile-page.html` alternates section backgrounds so every block is its own band:

| # | Band | Content |
|---|------|---------|
| 1 | `section--cream --bordered` | Back button + breadcrumb → profile card (`--radius-xl`): square avatar, name (`section-title`) + Verified pill, specialty, meta line (category · mode · stars), actions (Save / Share = `variant="secondary"` with `heart`/`share` icons, Send Enquiry = primary), `<dl>` stats 4 → 2 @1020 |
| 2 | `section--white --bordered` | `tp-split--7-5`: About / Skills (soft `lg` pills) / Qualifications (verified badges) | "How lessons work" format cards |
| 3 | `section--tint --bordered` | Courses: `card-grid--3` of `app-custom-course-card badgePosition="top" actionSize="md"`, centred "View all" (`secondary`) |
| 4 | `section--white --bordered` | `tp-split--5-7`: reviews panel (score + `app-custom-star-rating`) | FAQ accordion (`aria-expanded`, `aria-controls`) |
| 5 | `section--tint` | More teachers: `section-head--row` + `link` action, `card-grid--3` media cards |

Splits collapse to one column @1020. @639 the profile card actions become Save | Share on one row and a full-width Send Enquiry below; the avatar shrinks to 4.5rem. Loading uses `app-loader`, not-found uses `app-custom-empty-state`. The enquiry modal uses `app-custom-segmented-control` for the teaching mode and `app-custom-inline-alert` for errors.

## 5c. Account / settings page (profile — fourth reference screen)

`profile-page.html` is the pattern for **form-heavy settings pages**:

| Block | Pattern |
|-------|---------|
| Shell | `section section--cream`; header = back button + breadcrumb, `section-title` + `section-lead`, actions right (`secondary` + primary submit using `form="…"` so it can sit outside the form) |
| Notice | One consolidated completion notice (`--color-warning-*`), "N of 4 sections ready" pill and a "Complete missing fields" button that scrolls to the first incomplete card. The global "Action Required" strip is hidden on this route so the message never shows twice. |
| Layout | `pp-layout` 4fr / 8fr: sticky left rail (identity card + section nav with complete/incomplete rings) and a column of un-nested form cards. Rail collapses above the form @1020 and the section nav is hidden there. |
| Card | `pp-card`: title (`--text-xl`) + description, divider, fields. Sub-sections inside a card use a divider, never a nested card (`app-teacher-location-coordinates appearance="plain"`). |
| Fields | `app-custom-textfield`, `app-custom-choice-cards` (radio cards, arrow-key navigation), `app-custom-skills-editor`; grids 3 → 1 / 2 → 1 @760 |
| Footer | Note + Discard (`secondary`, restores the last saved values) + Save (primary) |

Mobile @639: header actions and the footer buttons go full-width; card padding uses `--card-padding`.

## 5d. Management list (My teaching listings — fifth reference screen)

`listings-page.html` is the pattern for **"my items" management pages**:

| Block | Pattern |
|-------|---------|
| Notice | The global `app-teacher-profile-banner` renders `app-custom-notice` on the cream ground above every page while the teacher profile is incomplete (hidden on `/profile`, which has its own notice with progress). |
| Header | Back button + breadcrumb, `section-title` + `section-lead`, one primary action (Create Listing, `plus` icon) |
| Toolbar | Status chips with counts (`status-pill size="xl"`, `solid` when active) + pill-shaped search field (`ariaLabel`, no visible label); divider below. Chips scroll in one row @639. |
| Grid | `card-grid card-grid--2` (2 → 1 @639) of `app-custom-course-card [customActions] [iconSrc]` with side status badge (`soft` published · `warning` draft · `muted` paused) |
| Actions | Button pyramid per card: Edit / Delete = `secondary` (Delete hovers red), Pause = `tonal`, Publish = primary. @639 the price gets its own line and the actions split one row. |
| Delete | `app-custom-modal [showFooter]="true"`: Keep (`secondary`) + Delete (`danger`) — destructive styling only in the confirmation step. |
| Empty | `app-custom-empty-state` with "Show all listings" (filtered) or "Create Listing" (none yet) |

## 5e. Inbox (enquiries — sixth reference screen)

`requests-page.html` is the pattern for **message/request inboxes**:

| Block | Pattern |
|-------|---------|
| Header | Back + breadcrumb, `section-title` + lead (text depends on tab); Sent tab adds "Explore teachers" (`secondary`) |
| Toolbar | Teachers get `app-custom-segmented-control` (Sent / Received, `badge` = pending count); status chips with counts (`xl`, `solid` active). Full-width switch and one scrolling chip row @639. |
| Card | Stacked list (`rq-card`): `app-custom-avatar size="lg"`, name (`--text-xl`) + role pill (`muted`), meta (skill · date, 14px), status pill (`warning` pending · `soft` accepted · `muted` declined/cancelled). Cards that need a reply get a primary border. |
| Reply | Quote box with reply icon: sage when accepted, cream when declined. |
| Footer | `#LR-id` + actions: pending → Decline (`secondary`, red hover) + Accept (primary); otherwise "Accepted/Declined on …". Sent tab: View teacher (`link`) + Cancel request. Actions split the width @639. |
| Confirm | `app-custom-modal [showFooter]="true"` — Keep (`secondary`) + Cancel (`danger`). |

The modal **only renders its footer with `[showFooter]="true"`** — always set it when projecting `modal-footer`.

## 6. Token cheat sheet

Sources: `src/styles/_variables.scss`, `src/styles/_tokens-density.scss`.

**Colour**

- Brand: `--color-primary`, `--color-primary-hover`, `--color-primary-50 … 900`
- Sage surfaces: `--color-primary-50` (section tint), `--color-primary-100` (map / media / chips), `--color-primary-200` (map roads, borders on sage)
- Neutrals: `--color-cream`, `--color-white`, `--color-text`, `--color-muted`, `--color-border`, `--color-border-strong`
- Accents: `--color-star` (rating star), `--color-on-primary-muted` (body copy on the green band)
- Danger: `--color-danger`, `--color-danger-hover` (delete confirmation)
- Warning surfaces: `--color-warning-50` (bg), `--color-warning-200` (border), `--color-warning-900` (text) — completion notices, `warning` pills

**Spacing** — `--space-3xs` .125 · `--space-2xs` .25 · `--space-xs` .5 · `--space-sm` .75 · `--space-md` 1 · `--space-lg` 1.5 · `--space-xl` 2 · `--space-2xl` 3 · `--space-3xl` 4 (rem)

**Radii** — `--radius-xs` .375 · `--radius-sm` .625 · `--radius-md` 1 · `--radius-lg` 1.5 · `--radius-xl` 2 (rem) · `--radius-pill`

**Shadows** — `--shadow-rest` (cards at rest), `--shadow-card-hover`, `--shadow-float`, `--shadow-sm|md|lg`, `--shadow-search`

**Motion** — `--dur-fast` 150ms, `--dur` 260ms, `--dur-enter` 420ms, `--ease`, `--ease-emphasized`

**Typography** — scale `--text-xs … --text-6xl` (fixed, §2a); roles `--text-hero`, `--text-display`, `--text-title`, `--text-lead` (responsive)

**Pills (density)** — `--pill-*-sm|md|lg|xl`; `xl` = touch-height chip (2.75rem → 2.25rem @639)

**Controls (density)** — `--control-height-sm|md|lg`, `--control-padding-x-*`, `--control-font-*`, `--control-gap`, `--icon-size-sm|md|lg`

**Cards (density)** — `--card-padding` (1.5rem → 1rem @639), `--card-gap` (1rem → .75rem)

**Section rhythm** — `--section-padding-y-min|max`, `--section-head-margin-min|max`

---

## 7. Buttons and links

`app-custom-primary-button` variants: `primary`, `outline`, `ghost`, `cream`, `secondary`, `danger`, **`link`**, **`outline-light`**, `custom`.

| Need | Use |
|------|-----|
| Section head "See all … →" / card "View profile →" | `variant="link" trailingIcon="arrow-right"` (keeps the control height as touch target, arrow nudges on hover) |
| Secondary CTA on the green band | `variant="outline-light"` |
| Primary CTA on the green band | `variant="cream"` |

### Mobile primary button pattern (copy-paste)

```scss
@media (max-width: 639px) {
  :host ::ng-deep .YOUR_WRAPPER app-custom-primary-button {
    --cp-btn-min-height: var(--control-height-md);
    --cp-btn-padding-x: var(--control-padding-x-md);
    --cp-btn-font-size: var(--control-font-md);
    --cp-btn-gap: var(--control-gap);
  }
}
```

Keep **HTML** `size="lg"` or `size="md"` for desktop; mobile appearance is driven by these variables, not duplicate buttons.

---

## 8. Shared cards and tiles

| Component | Notes |
|-----------|-------|
| `custom-skill-category-card` | 4:3 media (photo via optional `imageUrl`, else icon art), title + description + arrow. Compact tier @560 |
| `custom-teacher-card` | `layout="profile"` (default: banner + round avatar — teacher list, similar teachers) or `layout="media"` (4:3 portrait, mode badge, plain meta line, `link` CTA — Home). Media goes 16:10 @639 |
| `custom-how-it-works-step-tile` | Number + connector (`--how-step-gap` on parent), title + copy, **`<ng-content>` preview slot**. Rail by default; columns inside a `steps` container ≥48rem (§8a) |
| `custom-teacher-summary` | Avatar + name + verified + accent + meta row, `sm|md|lg`, `[trailing]` slot. Used by hero cards, step previews, CTA listing preview |
| `custom-verified-badge` | Filled seal, `currentColor`, `sm|md|lg` |
| `custom-search-bar` | Location / skill / submit pill; stacks into a card @760. Two-way `[(location)]`, `[(skill)]`, `(submitted)`. Home hero + teacher list |
| `custom-empty-state` | Dashed panel, icon, title, description, `[action]` slot |
| `custom-status-pill` | Chips; `size="xl"` for filter/suggestion chips; `removable` for active-filter chips |
| `custom-pagination` | 2.75rem page circles (active = primary), text Prev/Next (icons only @639) |
| `custom-course-card` | `badgePosition="side"` (listings dashboard) or `"top"` (profile); price renders as bold value + muted unit; `actionSize` |
| `custom-segmented-control` | Options may carry a `badge` count (inbox pending). |
| `custom-segmented-control` (base) | Single-choice pill toggle, `[(value)]`, `aria-pressed`; list-page mode filter, enquiry modal mode |
| `custom-star-rating` | Five read-only stars (`--color-star`), `sm|md`, accessible "N out of 5 stars" |
| `custom-primary-button` | Variants incl. `secondary` (white outlined pill: Save, Share, "View all …"), `tonal` (sage fill: Add skill, Use current location), `link`, `outline-light`; icons incl. `heart`, `share`, `list`, `logout`, `navigation`; `form` input for submit buttons outside their form |
| `custom-notice` | Amber (or `tone="info"`) attention card: icon, title, `[notice-meta]` pill, description, `[notice-action]` button (full-width @639) |
| `custom-choice-cards` | Radio group as selectable cards (title, hint, radio dot), `[(value)]`, arrow keys, `columns`; teaching mode, learning mode, level |
| `custom-skills-editor` | Removable skill chips + input (Enter / comma / "a, b; c") + `tonal` Add + Quick-add suggestions with "+N more"; `[(skills)]` |
| `custom-course-card` (management) | `[customActions]` + `[iconSrc]` (category tile via `categoryIconUrl()`), `has-custom-actions` mobile footer |
| `teacher-location-coordinates` | `appearance="card"` (sign-up step) or `"plain"` (divider sub-section inside a form card) |
| `custom-dropdown` | Trigger hooks: `--dropdown-trigger-min-height`, `-padding-x`, `-font-size`, `-border` to match toolbar controls |

### 8a. Sequential steps: rail on narrow, columns on wide

For a short ordered explainer (3 steps), never use a carousel on mobile — steps 2 and 3 get missed. Pattern:

- Real `<ol role="list">` (role restores list semantics Safari drops with `list-style: none`); visible number is `aria-hidden`, the title carries a visually hidden "Step N:".
- Wrap the list in `container: steps / inline-size`. The step tile defaults to the **rail** (number + vertical line left, title → copy → preview right) and switches to **columns** (number + horizontal line on top, preview → title → copy) at `@container steps (min-width: 48rem)`. Without the container it stays a rail — safe at any width.
- Grid: `minmax(0, 1fr)` by default, `repeat(3, minmax(0, 1fr))` in the container query (never `auto-fit` → no 2+1 orphans).
- Mocks are live HTML, `aria-hidden`, sized with `min-height` (never fixed height, never `transform: scale()`). Compact by default; mark secondary cues `.preview__secondary` and reveal them only in column mode. Make the mock its own container and drop decorative bits (avatars) under 20rem.
- Verified at 320 / 390 / 768 / 1024 / 1366 px with no horizontal scroll.

Compact tier (≤560px) for the skill card:

| Element | ≤560px |
|---------|--------|
| Title / name | `var(--text-md)`, 600 |
| Description | `var(--text-xs)`, `line-height: 1.45` |

Put compact tiers in the **shared component** SCSS, not in every feature section. (The step tile no longer needs one: its rail layout is already the compact form.)

---

## 9. Motion (hero map reference)

The hero map keeps the previous hero's ideas (learner **pulse**, teardrop **pins**, **floating** teacher cards) and adds entrance choreography:

| Element | Animation |
|---------|-----------|
| Learner pin | `pin-drop` entrance, then infinite `pulse` ring |
| Category pins | `pin-drop` staggered via `--pin-delay` (60 / 120 / 180ms) |
| Route | fades in, then dashes "march" toward the teacher (`stroke-dashoffset`) |
| Teacher cards | `card-rise` entrance (`transform`), then `float` on the **`translate`** property so both can run without fighting |

Rules: animate only `transform` / `translate` / `opacity` / `stroke-dashoffset`; durations from motion tokens; easing `--ease-emphasized` for entrances. `prefers-reduced-motion` is handled globally in `styles.scss` — don't add per-component overrides.

---

## 10. Progressive disclosure (mobile-only UI)

With `section-head--row` + a `link` button, the head action simply wraps below the title on phones, so most sections no longer need a duplicate footer button. Keep the old pattern only for **large filled buttons** that would crowd the title:

- Desktop: action in `section-head--row`.
- Mobile @639: hide the head action; show a centred duplicate below the list.

---

## 11. Touch feedback on mobile (no tap splash)

Global rules in `styles.scss` @639 remove `-webkit-tap-highlight-color` and the non-keyboard focus outline. Keep `:focus-visible` rings.

Wrap **lift / colour / shadow hover** on tappable UI so touch devices do not inherit hover after tap:

```scss
@media (hover: hover) and (pointer: fine) {
  .your-card:hover { /* hover styles */ }
}
```

Applied on: `custom-skill-category-card`, `custom-teacher-card`, `custom-primary-button`, `custom-status-pill`, hero front card.

---

## 12. Layout shell (header / footer)

Not in `home-page.html`, but the same **639px density** idea applies (header: smaller logo/icons, drawer actions use control tokens; footer: `--text-sm` / `--text-xs`).

---

## 13. Checklist for a new screen / section

1. **HTML:** `section.section.section--{bg}` → `page-container` → optional `section-head(--row)` with `section-title` + `section-lead`.
2. **Units:** rem tokens only; px only for hairlines and breakpoints.
3. **Colour:** tokens only; `color-mix()` for translucency; no hex in `.html` / `.scss`.
4. **Desktop grids:** `minmax(0, 1fr)` and `> li { min-width: 0 }`; gaps from `--space-*`.
5. **639px:** rely on global tokens; override CTAs with the `--cp-btn-*` pattern.
6. **Layout breakpoint:** one media query for grid collapse (1020 / 760 / 639 / 560).
7. **Cards:** reuse/extend shared cards (`layout`, slots, optional inputs) before creating new ones.
8. **Touch:** guard hovers with `(hover: hover) and (pointer: fine)`.

---

## 14. File reference

| Concern | Path |
|---------|------|
| Colour / spacing / radius / shadow / motion tokens | `src/styles/_variables.scss` |
| Density tokens | `src/styles/_tokens-density.scss` |
| Section shell + modifiers | `src/styles/styles.scss` |
| Mixins `below(sm)` | `src/styles/_mixins.scss` |
| Home composition | `src/app/features/home/presentation/pages/home-page/home-page.html` |
| Hero + map | `.../home-hero/`, `.../hero-map-visual/` |
| Explore skills | `.../explore-skills-section/` |
| Featured teachers | `.../featured-teachers-section/` |
| How it works (rail ↔ columns) | `.../how-it-works-section/` + `shared/.../custom-how-it-works-step-tile/` |
| Become teacher CTA | `.../become-teacher-cta/` |
| Skill card | `shared/.../custom-skill-category-card/` |
| Teacher card | `shared/.../custom-teacher-card/` |
| Search bar | `shared/.../custom-search-bar/` |
| Empty state | `shared/.../custom-empty-state/` |
| Pagination | `shared/.../custom-pagination/` |
| Teacher profile page | `src/app/features/teachers/presentation/pages/teacher-profile-page/` |
| Segmented control | `shared/.../custom-segmented-control/` |
| Star rating | `shared/.../custom-star-rating/` |
| My teaching listings | `src/app/features/listings/presentation/pages/listings-page/` |
| Notice | `shared/.../custom-notice/` |
| Profile / settings page | `src/app/features/profile/presentation/pages/profile-page/` |
| Choice cards | `shared/.../custom-choice-cards/` |
| Skills editor | `shared/.../custom-skills-editor/` |
| Teacher list page | `src/app/features/teachers/presentation/pages/teacher-list-page/` |
| Teacher summary row | `shared/.../custom-teacher-summary/` |
| Verified badge | `shared/.../custom-verified-badge/` |
| Primary button | `shared/.../custom-primary-button/` |
| Status pill | `shared/.../custom-status-pill/` |
| Teacher formatting helpers | `shared/utils/teacher-format.utils.ts` |

---

## 15. Mental model (one diagram)

```text
                    ┌─────────────────────────────────────┐
                    │  :root tokens (rem, colour, motion)  │
                    │  @639 density overrides              │
                    └─────────────────┬───────────────────┘
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          ▼                           ▼                           ▼
   styles.scss                 section .scss                  shared cards
   .section--{bg}              grid @1020/760/639             compact @560
   .section-head--row          stack / hide chrome            layout / slots
   tap-highlight @639                                         hover @ pointer:fine
          │                           │
          └───────────┬───────────────┘
                      ▼
              ::ng-deep --cp-btn-* @639
              (section-level CTAs only)
```

This is the pattern established on Home; extend it app-wide before inventing new one-off mobile styles.
