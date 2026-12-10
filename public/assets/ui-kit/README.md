# Tools UI Kit — Akvantis

Cloned from the **Shokobox Card Generator** (`card-generator.michaelkondratenko.com`),
which is the reference implementation of the kit. The donor repository is read-only
for this project — nothing here writes back to it.

Specimen: **`ui-kit/preview/index.html`** — the one page for the whole kit: tokens, roles, page
components and every tool component, rendered by the kit's own files (2026-10-10: the tools'
specimen that lived at `A1/public/ui-kit.html` was merged into it). In use: **`A1/public/box.html`** and
**`Stick-Maker/public/index.html`**.

## Where this is edited

**Here — `Akvantis/ui-kit/kit/` — and nowhere else.**

Every project ships its own committed copy under `public/assets/ui-kit/`, because the
projects deploy separately and none of them has a build step. Those copies are output:

```bash
node ui-kit/sync.mjs            # write them
node ui-kit/sync.mjs --check    # exit 1 if any has drifted
```

Edit a copy instead of this folder and `--check` will catch it, but only if somebody
runs it — so the habit is: change lands here, sync, commit both. See
`README.md` for why the duplication is kept rather than solved.

The fonts travel with the kit for the same reason: `tokens.css` declares `@font-face`
against `../fonts/`, so a project that gets the stylesheets without the face renders
the whole rail in a fallback. `sync-kit` lays down both.

## Files

```
ui-kit/kit/           →  <project>/public/assets/ui-kit/
├── tokens.css   CSS custom properties — color, status, type metrics, numbers, space, radius,
│                motion, elevation, focus, field; ends with the one :focus-visible ring and
│                the reduced-motion rule
├── type.css     the type roles: .t-display .t-h1 .t-h2 .t-h3 .t-title .t-lead .t-body .t-small
│                .t-caption .t-label — for pages that read
├── field.css    the input family — .field .field-label .dark-input .select .field-value-input
│                .field-hint .field-error, .is-error / .is-success; tools load it before kit.css
├── page.css     the ground of a page that scrolls: reset, body, .plate .spec .group-label, the
│                panel on a page; after panel.css
├── locale.css   the location picker and the region sheet; `.locale-lang` = the `En ⌄` form
├── foot.css     the page's foot: social marks and the legal line
├── header.css   the bar: .header (its row scrolls), .is-fit (hugs its row), .has-menu / .is-mobile (the mobile header); requires tokens.css
├── header.js    the bar's behaviour: away on a scroll down, the ink under the section on screen (2026-10-25); the burger's four dots
├── menu.css     the mobile menu: .menu — the card the burger of .header.has-menu / .is-mobile opens (2026-12-07, the A1 landing's)
├── menu.js      the mobile menu's behaviour: opens, closes, builds its folds and contact row from the page (2026-12-07)
├── swatch.css   the color swatch and the finish row (.swatch-btn, .color-block); requires tokens.css
├── panel.css    the plate title and the collapsible plate; requires tokens.css
├── number.css   the step number in a circle (Figma «Number»); requires tokens.css
├── bubble.css   the (i) after a name and the bubble of a few words it opens (.bubble-btn, .bubble) (2026-10-26)
├── bubble.js    the bubble's behaviour: [data-bubble="words"] opens it on a click; Esc, a click away close it
├── hotspot.css  the "+" in a black disc on a picture — a button that opens more; requires tokens.css
├── button.css   the one button, tools and pages alike — color from the --btn role; requires tokens.css
├── segmented.css the segmented tabs (Kit.segmented) — kit.css @imports it; a page links it alone
├── calendar.css the date picker's popover (.cal) — the look of kit.css «CALENDAR», for a page without kit.css (2026-11-22)
├── calendar.js  the date picker on its own: input[data-calendar], DD.MM.YYYY, typeable; window.KitCalendar (parse, iso, bind) (2026-11-22)
├── calc.css     the benefit calculator, A1 against bottles: one kit slider (bottles a month, their icons over it, people as a hint) → over 5 years the saving or the loss on a tinted plate, the payback or the threshold, both prices, the order button; the bottle's price calibrated by its own slider; folded as an infographic (2026-12-10)
├── calc.js      its behaviour: numbers from data-*, words (and their plural forms, data-plural) from the markup; window.KitCalc.init; event kit-calc
├── range.css    the slider (.range — track, fill, a native input over them), moved out of kit.css so a page can link it; kit.css @imports it; Kit.range() builds it in a tool (2026-12-10)
├── progress.css the progress plate (Kit.progress) — Figma Progress Bar; kit.css @imports it
├── status.css   status pills (.status-pill) and alert banners (.alert), by data-tone; kit.css @imports it
├── chips.css    a row of filters (.chips .chip, aria-pressed) and the EDGE FADE rule (.edge-fade) — whatever
│                scrolls sideways fades out at the end that hides more; kit.css @imports it (2026-11-06)
├── edge-fade.js sets .is-fade-start / .is-fade-end on every .edge-fade (Kit.edgeFade) — standalone
├── section.css  the screens of a landing: .sec-cover .sec-benefits .sec-split .sec-cta .sec-faq;
│                specimen preview/sections.html; requires tokens, grid, type, button (+ page);
│                every section is listed in docs/DESIGN.md → Sections
├── section.js   the sections' behaviour: the quote's fill on scroll (2026-10-25)
├── a1-marks.js  the A1's own value icons from the carton (Figma `icons/A1`, 2492:557): window.A1Marks,
│                `<i data-a1="leak-protection">` swapped at load. NOT the interface set — see icons.js (2026-11-21)
├── waves.js     the sheet of water with rings, as a card's ground (`.fig-card.has-waves` +
│                `<canvas class="fig-wave" data-waves>`); window.Waves, mounts itself, stops off screen.
│                Tuned on A1-Landing-Page/public/water-waves.html — numbers travel from there (2026-11-21)
├── choice.css   a plate that is chosen: cards (a 1px accent edge when chosen) and rows (a marker, no plate) (2026-10-25)
├── choice.js    a counted choice: − / + and a tap on the card, the ends dimmed, `input` fired (2026-10-25)
├── order.js     the order form (section.css «ORDER», from the A1 landing): steps, counts, the bar, sending (2026-10-25)
├── np.js        a Nova Poshta branch or parcel locker, picked from the carrier's own list (field.css «SUGGEST»; public API, no key) (2026-10-26)
├── accordion.js the collapsible plate's behaviour — aria-expanded, data-open, inert; no kit.js
├── mobile-fold.js a section that folds under its name on a phone — data-mfold; the line plate, a divider, a large plus (section.css MOBILE FOLD)
├── locale.js    the location picker's behaviour — open / close, `akv-region`, the current row
├── slider.js    the controls of .sec-slides / .sec-gallery / .sec-reviews — arrows, or dots and
│                pause with data-autoplay; requires button.css, no kit.js
├── grid-overlay.js  the grid's columns over a page and a round button to show them — previews only
├── grid.css     the layout grid: --grid-cols / --grid-gutter / --grid-margin per breakpoint, and .grid
├── kit.css      components; requires tokens.css, panel.css, button.css and field.css, in that order
├── kit.js       the builders: controls that are made rather than written (window.Kit)
└── icons.js     GENERATED by ui-kit/build-icons.mjs — the one icon set (Lucide + Akvantis): window.KitIcons,
                 and every <i data-icon="name"> on a page swapped for its <svg>; load it before kit.js

ui-kit/fonts/            →  <project>/public/assets/fonts/
└── CyGrotesk-Key*         the licensed face tokens.css reaches for
```

```html
<link rel="stylesheet" href="assets/ui-kit/tokens.css">
<link rel="stylesheet" href="assets/ui-kit/panel.css">
<link rel="stylesheet" href="assets/ui-kit/button.css">
<link rel="stylesheet" href="assets/ui-kit/field.css">
<link rel="stylesheet" href="assets/ui-kit/kit.css">
<script src="assets/ui-kit/kit.js"></script>
```

**`panel.css` is separate because one consumer cannot take `kit.css`.** A reading
document — the passport page a scanned carton opens — needs the collapsible plate and
cannot have a stylesheet that starts `html, body { height: 100dvh; overflow: hidden }`.
While the control lived in `kit.css` that page carried a hand-lifted copy, the Stick
Maker had redeclared the sign locally as a chevron, and `kit.css` held a reduced-motion
rule for `.panel-chevron` — a class it never defined. One file, four surfaces, no copies.
The sign is the chevron; `.panel-sign`, the plus that became a minus, is gone.

The face is Cy Grotesk Key, self-hosted and declared in `tokens.css` — nothing to load from a CDN.

## The scale

One primitive list, and everything dimensional aliases it.

```
--number-*   0 2 4 8 12, then 8 to 288      the only place a pixel is written down
--space-*    var(--number-*), step for step  gaps, padding, insets
--radius-*   4 8 12 16, off the same steps   corners
```

`--space-16` and `--radius-16` are provably the same 16 rather than two numbers that
happen to agree. That is the whole reason for the indirection: two independent lists of
the same values drift the first time one of them is edited.

**The head is finer than the tail on purpose.** 2 and 4 are hairlines and icon insets,
where one step is the difference between two states of the same control. Past 16 nothing
on a 300 px rail or a 1440 px stage needs to land between 24 and 32 — **20 and 28 are
absent by decision, not oversight.** A scale that can express every even number decides
nothing, and a token nobody had to choose is a token that does not hold a layout together.

**288 is the ceiling** because it is the widest measurement the shell has: the rail is 300
and its content is 288 once the plate takes its inset. Anything above that is a layout
rather than a gap.

`--rail` and `--rail-collapsed` stay off the scale deliberately — 300 is the rail's own
measurement, and rounding it to 288 to tidy the list would change what the number is for.

## Roles and the button — 2026-10-10

`tokens.css` now carries the **roles** a page reaches for — `--page --ink --ink-muted
--ink-faint --ink-quiet --rule --tile --tile-hover --btn --btn-hover --btn-ink` — moved
out of `passport.css` with their values unchanged, plus `--radius-pill`.

**`button.css` is the one button.** It replaced two `.btn`s that disagreed: grey in
`kit.css`, accent in `passport.css`. The shape is written once and the color is the
`--btn` role (`--btn`, `--btn-hover`, `--btn-ink`, `--btn-edge`). Since 2026-10-25 there are three
levels, each four tokens per theme (`--btn-primary*`, `--btn-secondary*`, `--btn-tertiary*`);
a level class copies them into the role, so the same class works on `.btn`, `.round-btn` and
`.hotspot`:

| | `.btn-primary` | `.btn-secondary` | `.btn-tertiary` = bare `.btn` |
|---|---|---|---|
| dark | cyan, one step lighter on hover | white, filled | white at 10 %, 20 % on hover |
| light | black, `#323434` on hover | cyan | the ink at 8 %, 14 % on hover |

`.btn-warning` and `.btn-danger` are tertiary in weight (20 % of their hue). `.btn-ghost` is the
quietest: an outline and no fill (on paper the one control edge, grey under the cursor). There is no cyan
secondary: the accent is the primary's. `.is-frost` on `.btn-secondary` or `.btn-tertiary` (2026-11-04) is a state, not a level: the
same button on the frosted plate the header wears, for a button floating over a picture, a 3D scene or the page. `.is-on` (a toggle that stays pressed) takes the
primary's fill. `.round-btn` and `.hotspot` have two levels and no cyan: primary is the solid ink
(`--btn-solid*`: white on the dark ground, black on paper) and tertiary, drawn as the outline
(`--btn-outline*`: white with the control edge on paper); `.round-btn` is
tertiary by default, `.hotspot` primary. The tool's call to
action is `.btn-secondary` — `.print-btn` is gone. Old names still resolve, for published
pages: `.btn-primary.btn-white` → secondary; `.btn-secondary.btn-white`, `.btn-white`,
`.btn-neutral` → tertiary.
**In a row**, buttons stand 8 apart (`--btn-gap`, also between wrapped rows) — `.sec-actions`,
`.popup-actions` and the slider's arrows read it.
Variants re-point the role on the element and never paint a background of their own. That is
what lets `.is-frosted` swap a button's fill (`--btn: var(--frost-700)`) without outranking
hover or `.is-on`.

## Heading levels

Three, and they are the whole hierarchy of a rail:

| class | | names |
|---|---|---|
| `.sidebar-title` | 16 / 600 | the tool |
| `.panel-title` | 14 / 600 | a plate |
| `.field-label` | 11 / 400 | one field |
| `.group-label` | 10 / 700 caps | a group of controls inside a plate |

`.panel-title` was 12 / 700 in caps with .08em of tracking. Caps is what a heading reaches for
when it has no size to spend, and a plate's name at 12 beside a group's at 10 is two points of
difference — not a hierarchy anyone reads, so the caps were carrying it. Four more points and a
lighter weight say the same thing without shouting, and they leave the group label its own job:
caps at 10 now reads as the smaller, tighter thing inside the larger one rather than as the
same thing two pixels down.

**It lands on both tools.** Every plate in the Box Maker and the Stick Maker wears this class,
which is the point of the kit — a heading that is one size in one tool and another size in the
other is the drift the folder exists to prevent.

## What changed from the donor

Only the accent. The grey scale, the type ramp, the radii and the 4 px spacing grid
are byte-identical, because those are what make the two tools read as the same object.

| Role | Shokobox | Akvantis A1 |
|---|---|---|
| Brand accent — toggles, slider thumb, active button | Peach `#FE8455` | Blue `#4EA1FF` |
| UI accent — CTA hover / active only | Orange `#FF7446` | Blue-1000 `#3D93FF` |

The families keep their step names, so a rule written against the donor works here
unedited once `--peach` is read as `--blue`. Prefer the semantic aliases in new code:
`--accent`, `--accent-deep`, `--accent-ink`.

## Shell

`.app` → `.sidebar` + `.main`. Composition B: the sidebar is a transparent 300 px
scroll column and each section is its own `.sidebar-tile`, with the 12 px seam coming
from the column's flex gap rather than from borders. The logo opens the first content
plate instead of sitting in a tile of its own.

`.is-frosted` on `.app` swaps every surface for a translucent one and blurs what is
behind it. It is for tools whose canvas runs the full width of the window underneath
the rail — the Box Maker is one. The edge is an inset shadow, so switching the variant
on cannot move anything by a pixel.

## Components

**CSS-only** — `.sidebar-tile`, `.sidebar-panel`, `.panel-title`, `.group-label`,
`.group-note`, `.sidebar-divider`, `.toggle-row` + `.toggle-switch`, `.dark-input`,
`.select`, `.file-in`, `.swatch-input`, `.swatch-btn`, `.slider` + `.value-row` +
`.ends`, `.toast`, `.stage`, `.stage-hint`,
`.view-tab`, `.camera-tab`, `.bottom-bar`, `.header` + `.header-mark` + `.header-nav` +
`.header-ink` + `.header-aside`, `.preview-caption`, `.section-disabled`,
`.popup` + `.popup-overlay`.

**`.header` is a shell, and the row inside it is the consumer's.** Brand mark left,
section links centre, one control right, floating as a frosted pill over a fixed page. It
came out of `product-matrix`, where it was written first — that page now carries only what
is genuinely local to it: the family lockups that go inside a link, the greyed state for a
reserved code, and the square corners the bar takes when a panel opens under it.

**888 px, fixed, and the row is what gives.** A bar that sized itself to its contents
would be a different width in every mode the consumer offers, and a fixed element that
changes width when you toggle something is a fixed element that moves. So when a row stops
fitting, the link padding comes down rather than the pill going out: from 768 it is 4
either side, which holds sixteen sections inside 888 with about 100 px to spare. Past that
the row scrolls, which is the phone behaviour and was always the intent there.

**The ink is positioned by script, and the kit only dresses it.** `.header-ink` is one
element on the bar's bottom edge that travels; the consumer sets `width`, `transform` and
`.is-on`. An `::after` on the active link cannot animate — a pseudo-element belongs to its
element, so moving the class destroys one marker and creates another.

**`.header-aside` holds one control.** The bar is a line, not a toolbar, and the second
thing put in that slot is the thing that starts the row scrolling on a laptop. Its label
lights when a `.toggle-switch` inside it is on, so the pair reads as one control.

**`button.panel-title` is the whole strip, not the words.** It was `width: 100%; padding: 0`,
which sounds like the full row and is not — the plate holds a 16 px inset, so a click one pixel
above the title, or level with the chevron on the far right, landed on the plate and did
nothing. On a closed plate, where the title is the only thing in it, most of the visible object
was inert. A negative margin takes the box out to the tile's edges and the padding puts the
content back where it was, so the change is transparent to layout: the bottom margin cancels the
bottom padding and the panel's 24 px gap still measures from the same line. Expanded, the strip
stays the only target — a body full of inputs that also collapses the plate is a body where
every miss closes the panel. **The hover plate is on the closed state only** — closed, the strip
*is* the tile and the wash says the whole object is the button; open, the strip is the top edge
of a panel already showing everything it has, and lighting it offers to reveal something that is
not hidden. The color lift answers the cursor in both states; only the plate is conditional.

**`.panel-fold` animates the opening.** `hidden` cannot be animated — the element is gone on the
first frame, so the plate jumps and the chevron turns against nothing. The fold is a grid whose
single row goes `0fr → 1fr`, which is the one way to animate to a height nobody has measured:
`height: auto` is not interpolable and a JS `scrollHeight` is a number that goes stale the moment
a field wraps. The child clips, and `min-height: 0` is what lets it — a grid item's automatic
minimum size is its content, so without that the row refuses to go below what is in it.

**The fold carries its own gap, and it carries it inside the clip.** `hidden` took the element
out of the flow and the panel's 24 px gap went with it; a fold is still a flex item at zero
height, so a closed plate was left carrying 24 px of nothing under its title. A panel containing
a fold now applies no gap at all — `.sidebar-panel:has(> .panel-fold) { gap: 0 }` — and the
separation lives on the first item *inside* the clipping child, where it is content and collapses
with everything else.

**Inside, not on it.** The obvious version is `padding-top` on the clipping child, and it leaves
24 px of plate under every closed title — visible, and outside the button's hover area, so the
tile is taller than the thing you can click. `overflow: hidden` clips content; it does not clip
padding. At `0fr` the row gives the child a content height of zero and its border box is still
its padding, so the fold is 24 tall while reporting nothing. A margin on the child's first item
gets clipped like anything else, and a closed plate comes out exactly its title strip — the same
box the hover plate draws.

A third version cancelled the gap with a negative margin on the fold. It leans on a flex item
with a negative outer size collapsing the gap the way the arithmetic says it should, and it
writes the panel's 24 down in a second place where the two can disagree. `:has()` asks the
question directly and leaves nothing to keep in step.

Closed, the subtree takes **`inert`**, set by script rather than CSS: a fold with no height still
holds focusable inputs, and a Tab that lands inside a collapsed plate is a cursor that has left
the screen. `prefers-reduced-motion` drops both the fold and the chevron's rotation.

```html
<button class="panel-title" aria-expanded="false" aria-controls="x">Title <svg class="panel-chevron">…</svg></button>
<div class="panel-fold" id="x" data-open="false" inert>
  <div class="panel-body">…</div>
</div>
```

`.popup-overlay` is new. The kit had a popup and no way to show one — `.popup` is a plate, and
a plate on its own is a panel that happens to float. The overlay is what makes it modal: a
scrim that dims what is behind, centres the plate and swallows clicks aimed past it. It takes
`hidden` rather than a class, so the subtree leaves the accessibility tree instead of merely
going invisible.

Alignment (2026-10-25), a class on `.popup`: none — the text on the left, the actions on the
right; `.is-start` — everything on the left edge; `.is-center` — everything centered (the header
keeps 40 clear on both sides so the title never runs under the ✕).

**Built by `kit.js`** — the segmented tabs, the icon toggle, the stepper and the color picker. The first
two carry a sliding thumb whose geometry is derived from the option count, and a
hand-written copy of that maths is a copy that will eventually disagree with the
stylesheet; the stepper needs timers.

```js
Kit.segmented(el, [{label, value, icon?}, …], activeIndex, onChange)
Kit.iconToggle(el, [{label, value, icon?}, …], activeIndex, onChange)
Kit.toggle(switchEl, onChange)      // → { get(), set(v) }
Kit.stepper(numberInput, {holdMs?, repeatMs?})   // wraps it in a .stepper plate
Kit.steppers(root)                  // every input[type=number].dark-input in a subtree
Kit.slider(label, {min, max, step, value, ends?, format?}, onInput)  // → el, el.input
Kit.field(label, value, onInput, {type?, multiline?, placeholder?, id?, …})
Kit.progress(host, {value, min?, max?, step?, unit?, label?, accent?, readonly?, onChange?})  // → { el, get(), set(v) }
Kit.colorPicker(colorInput)          // → { open(), close() } — needs no call: see below
Kit.divider()
Kit.toast(msg, {chip?, invert?, ms?})
Kit.icons                            // shared SVG set, currentColor
```

`Kit.stepper` takes an existing `<input type="number" class="dark-input">` rather than
building one, so `min` / `max` / `step` keep living on the input where the browser and
everything else expects them. Holding − or + steps once, pauses **1000 ms**, then
repeats every **70 ms** — the pause is what keeps a click a click. Repeating stops on
pointerup, pointercancel, pointerleave and window blur.

`Kit.iconToggle` reuses its DOM when the option shape is unchanged. This is
deliberate: a freshly inserted element has no previous position to transition from,
so a rebuilt thumb arrives instead of travelling and the animation never plays.

### Rule — surfaces on frost

Anything placed **on a frosted surface** (bar, popup, sheet) is **white at low alpha**, never
the grey `--tile`: `--on-frost` (`--white-10`), hover `--on-frost-hover` (`--white-14`).
A frosted container re-points `--tile` / `--tile-hover` to these, so its children need no
changes. Grey on frost reads as a second opaque layer and kills the blur.

### Location picker — `passport/passport.css`

Added 2026-09-28, pattern taken from Shokobox. Two parts:

- **Trigger** `a.lang-mark.locale` — region in ink · `• En/De/Ua` muted, same on phone and desktop; **nothing chosen → globe only** · globe (20), no chevron, **globe always at the far right**. Sits in the right corner of `.head`.
- **Sheet** `.regions` — on a phone drops from the top, full viewport width; from 768 a
  centred popup 480 wide, radius 24, fade + rise 8; over `--scrim-50`. Title
  `Select your location` + round × (40). Rows `.region` 72 tall, `--tile`, radius 16: icon
  (globe for Global, a round 20 px flag for a country — `FLAGS` in app.js; pin as fallback), region in its own language, language
  under it. No row is chosen by default. Chosen row `aria-current="true"`: `--btn` fill, `--btn-ink` text,
  check on the right; pressing it again un-chooses it. The choice is kept in the reader's
  browser (`localStorage` `akv-region`).
- **Compact** `.regions.regions-compact` (2026-11-06) — the A1 landing and the ID page: country names only (no flag/globe, no language, no pills), phone and tablet (< 1024) a card 12 from the top and sides, radius 24 all round; from 1024 a centred popup 360 wide, padding 24, title 20, rows 56 / radius 12, check on the chosen row. The geo note beside it is one line — «Region: Deutschland» · Change (opens the sheet) · ×.
- Opens on `.is-open` (script) or `:target` (no script); closes on ×, scrim, Esc.

Regions today: Global / English (`index.html`), Germany / Deutsch (`de.html`),
Україна / Українська (`ua.html` — the address says `ua`, the language code stays `uk`). Lives in `passport.css` because the passport cannot link
`kit.css`; lift it into its own `kit/locale.css` the day a second tool needs it.

## Rules carried over from the donor

- **Only one thing ever fills a segment or a panel: the thumb.** Inactive segments have
  no hover fill — two lit panels at once, one of which is not the selection, reads wrong.
- **The accent is a state, not a decoration.** Inside a panel it appears on the toggle
  when on and on the slider thumb; the filled CTA is white at rest and takes the accent
  only on hover and active.
- **Selected swatch: the fill pulls in, the ring takes the edge** — synced to Figma
  `Color/Swatch` (700:6224) on 2026-10-21: chosen → a 2px `--accent` ring, 3px gap, fill
  pulled in. Disc 32 by default (Figma draws 40) — fill 26 when chosen. The button is disc + 4
  (36) with the ring drawn inset on its edge, so a `.panel-fold`'s clip cannot cut it and a row
  does not move when one is chosen. `--swatch-size` sets the disc (`40px` = Figma's).
  Variants: `.swatch-split` (two halves, `--swatch-a` / `--swatch-b`), `.swatch-texture`
  (inline `background-image`), `.swatch-custom` (the color mesh + a native color input).
- **Every control is 48 px** on a `--black-700` ground at `--radius-8`, except the
  icon toggle (64 px) and the switch.
- **Buttons are fully rounded** — `.btn`, `.btn-ghost`, `.file-in` and the
  stepper ends are pills, not `--radius-8` plates. This is the one deliberate departure
  from the donor's geometry: in Akvantis the radius separates the things you *press*
  from the surfaces you put things *on*. Tabs (`.segmented`, `.iconseg`) are a track with a
  selection, not a button — since 2026-10-21 they follow the Figma `Tab Bar` (700:6211): a
  translucent track (`--white-10`, light `--white-06`) at radius 16, the choice a `--white-20`
  plate (light: a paper plate with `--shadow-sm`), labels Medium at the buttons' `--control-text`
  in `--ink` / `--ink-muted`. A scrolling row fades its ends by mask, not by paint.
- **A stepper puts its value in the middle**, − and + on either side. A number pushed
  against the left edge with its controls bunched at the right reads as a text field
  that happens to have buttons.
- **Stage chrome is anchored to `.main`, never to the window.** Pinning to `left: 300px`
  is short by the page padding and the flex gap, and does not survive a scroll.


## Number — `number.css`

The step number of the A1 manual, from the Figma component «Number» (A1 Packaging, 985:462).
Its own file for the same reason `panel.css` is: the manual is a reading document and cannot
take `kit.css`.

```html
<span class="num">9</span>                    <!-- fill = on, the default -->
<span class="num" data-fill="off">9</span>    <!-- hairline outline -->
<span class="num" data-fill="white">9</span>  <!-- white disc, over a dark picture -->
<span class="num" data-fill="simple">9</span> <!-- no disc, larger figure -->
```

`data-fill` takes the Figma property's own values, so markup and mock-up are compared without
translating names. One size, `--num-size` (default 24): the figure is 2/3 of it (5/6 for
`simple`), the `off` outline 1/24 — the two sizes in the mock-up, 24/16 and 36/24, are that
ratio. The colors are the print library's (#010006 / #FDFEFF), not the rail's `--black`,
because the number lives on paper; override `--num-ink` / `--num-paper` on any ancestor.


## Themes (2026-10-18)

The kit is dark by default. `data-theme="light"` on `<html>` (tokens.css) turns the page
over: paper ground, black ink, a black button, light frost and scrim. Only roles change —
`--page`, `--page-sunk`, `--ink*`, `--rule*`, `--tile*`, `--btn*`, `--frost-*`, `--scrim-*`,
`--focus-ring`. The first light page is the A1 guide (A1-Manual-Page).


## Color picker — `Kit.colorPicker` (2026-10-21)

The kit's own popover instead of the browser's: the color mesh the `.swatch-custom` disc wears
(hue by angle, saturation by radius, true HSV on a canvas), a brightness bar, the hex in a field,
the eyedropper where the browser has `EyeDropper`. Look in `swatch.css` (`.cpick*`), behaviour
in `kit.js`.

**It drives the `<input type="color">`, it does not replace it.** `kit.js` catches a click (or
Enter / Space) on any `input.swatch-input[type=color]` on the page, keeps the native panel shut
and opens this one; every change is written to the input with an `input` event, `change` on
close. Every existing consumer — the Builder's ripple rail and shot background, the Box Maker's
handle color — works without an edit. A page that does not load `kit.js` keeps the native picker.


## Icons — `icons.js` (2026-10-21)

**One set.** [Lucide](https://lucide.dev/icons) (ISC; its Feather-derived icons MIT —
`ui-kit/icons/LICENSE-lucide.txt`) plus the few drawings that are Akvantis' own
(`ui-kit/icons/akvantis/`: cube, dieline, perspective, orthographic, end and long panels). The audit
of 2026-10-21 found 106 drawings for the interface's icons — seven grids, nine stroke weights, a
plus drawn six ways — because the kit had no chevron, close or check to give a page. Now it has
every one, from a library with ~2,000 more an `add` away.

**The rule** (`ui-kit/icons/set.json`): grid 24 · **1.5 px stroke at every size** (each shape is
`vector-effect="non-scaling-stroke"`, so a 16 px icon is not a thinner icon) · round caps and
joins · `currentColor` · 20 px unless asked. `data-fill` is for media glyphs (play, pause) only.

```html
<script src="assets/ui-kit/icons.js"></script>      <!-- before kit.js -->
<i data-icon="chevron-down"></i>                     <!-- 20 -->
<i data-icon="x" data-size="16" class="popup-x" aria-label="Close"></i>
```
```js
KitIcons.svg('download', { size: 16 })   // the <svg> string
Kit.icon('download', { size: 16 })       // the same, from kit.js
```

Every `<i data-icon>` is swapped for its `<svg>` the moment `icons.js` runs (whatever is parsed by
then), again once the page has loaded, and whenever one is added later — a template string that
writes one needs no call. Classes, `id`, `style`, `title` and `data-*` travel to the `<svg>`; an
`aria-label` makes it an image. `Kit.icons.plus` and the other old keys still work and now draw
from the set.

```bash
node ui-kit/build-icons.mjs              # write kit/icons.js (the pre-commit hook does it)
node ui-kit/build-icons.mjs add NAME…    # copy a Lucide icon in (pinned version), then build
node ui-kit/build-icons.mjs --check      # pre-push: icons.js current with ui-kit/icons/
node ui-kit/build-icons.mjs inline FILE… # bake <i data-icon> into final <svg> — pages with no script
```

**Pages with no script** — the published passports, the static demos — carry the final `<svg>`:
`inline` bakes them, and a build script (A1-Manual-Page/tools/build.mjs, the passport builder's
`renderPage`) calls `KitIcons.svg` itself. **Enforced:** `sync.mjs --check` fails on an icon drawn
by hand in any project (a viewBox ≤ 28 stroked in `currentColor` without `data-icon`) and on a page
that uses kit icons without loading `icons.js`.

Not interface icons, and not in this set: product and feature pictograms, flags, social marks,
the Akvantis logo — each has its own source.

## Edges (2026-10-25)

Two widths — 1px at rest, 1.8px active — and colour by role, the same contrast in both themes:

| Role | Width | Colour | Contrast on its ground |
|---|---|---|---|
| A rule — a divider, a plate's or a frosted bar's edge, a table line | 1px | `--rule`, frost edge | ~1.2:1, decoration |
| A control's edge — a field, select, stepper, unchosen checkbox / radio, ghost / tertiary button | 1px | `--field-edge` / `--control-edge` | ≥ 3:1 (WCAG 1.4.11) — dark #848786, paper #848786 |
| Chosen or focused — a chosen choice, a field with the caret, an open group | 1.8px (the 1px border + a .8px inset shadow: the box does not grow) | the accent (`--choice-edge-on`, `--field-edge-focus`) | ≥ 3:1 — paper takes `--cyan-600` |
| The keyboard's focus ring; a chosen swatch's ring | 2px | the accent | ≥ 3:1 |

Nothing else: no 1.5, no 3. A line on paper reads thinner than the same line on black, so its
colour, not its width, carries the difference — that is why the paper edge is a grey of the dark
theme's weight, not the near-white it was.

## Speed on a weak device (2026-12-10)

Rules for every component, kept here so a page built from the kit is fast without its own fixes.

- **A weak device is `<html data-lite>`.** The page sets it in its head (no GPU for WebGL, or a slow phone). Every moving picture
  reads it: on `data-lite` it shows a still and starts nothing heavy. `waves.js` (no sheet), `gradient.js` (one still frame) and
  `ai.js` (the drop as `ai-drop.webp`, no WebGL) do this.
- **WebGL and other heavy starts wait for the page.** A shader, a 3D scene or a big canvas starts after `load`, when the main
  thread is free (`requestIdleCallback`, 2 s at most), not while the page is loading. A user's own action (opening the chat)
  may start it at once.
- **A component's still picture lives beside its script** in `kit/` and is found from the script's own address
  (`document.currentScript.src`), so every project gets it with the sync.
- **Measure, don't guess, before setting a value.** Read all sizes first, then write all of them; never read between writes. A
  value set on the page's root (`:root` custom properties) recounts the styles of the whole page: set it on the element that
  reads it, and only when it changes.
- **The picture that is the first screen's largest element** is never `loading="lazy"`.
