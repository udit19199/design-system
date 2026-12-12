---
name: Udit
description: One dark look for the portfolio and every app, built from nine axes that switch independently.
defaults:
  palette: signal
  ground: lab
  type: editorial
  shape: eased
  depth: tactile
  density: regular
  motion: detent
  texture: none
  focus: ring
presets:
  lab:
    label: "Lab"
    note: "Portfolio default. Serif headlines, tactile keys, the lab grid. After Shu Ding and Emil Kowalski."
    palette: signal
    ground: lab
    type: editorial
    shape: eased
    depth: tactile
    density: regular
    motion: detent
    texture: grid
    focus: ring
  essay:
    label: "Essay"
    note: "Writing and case studies. Warm paper, serif text, nothing raised. After Karri Saarinen and Benji Taylor."
    palette: sand
    ground: lab
    type: literary
    shape: square
    depth: flat
    density: roomy
    motion: ease
    texture: none
    focus: bold
  console:
    label: "Console"
    note: "Tools. Pure black, mono, dashed rules, no motion. After Rauno Freiberg and Anthony Hobday."
    palette: graphite
    ground: ink
    type: mono
    shape: square
    depth: flat
    density: compact
    motion: none
    texture: dashed
    focus: dashed
  studio:
    label: "Studio"
    note: "Apps. Black ground, Inter, soft corners. After Vercel Geist and Jason Yuan."
    palette: cobalt
    ground: ink
    type: grotesk
    shape: soft
    depth: soft
    density: regular
    motion: snap
    texture: none
    focus: ring
  night:
    label: "Night"
    note: "Friendly apps. Navy, rounded faces, springy. After Ryan Mulligan and Maggie Appleton."
    palette: midnight
    ground: lifted
    type: rounded
    shape: round
    depth: soft
    density: regular
    motion: spring
    texture: grain
    focus: bold
roles:
  content-primary: "n 0.964"
  content-secondary: "n 0.873"
  content-tertiary: "n 0.77"
  content-on-accent: "n 0.149"
  accent: "var(--accent-fill)"
  danger: "oklch(0.72 0.14 72.8)"
  hover-shift: "0.05"
palettes:
  graphite:
    label: "Graphite"
    n-h: "0"
    n-c: "0"
    accent-fill: "oklch(0.662 0.162 262.5)"
  signal:
    label: "Signal"
    n-h: "262.5"
    n-c: "0.008"
    accent-fill: "oklch(0.662 0.162 262.5)"
  cobalt:
    label: "Cobalt"
    n-h: "266"
    n-c: "0.018"
    accent-fill: "oklch(0.65 0.177 266)"
  sand:
    label: "Sand"
    n-h: "95"
    n-c: "0.006"
    accent-fill: "oklch(0.68 0.15 258)"
  midnight:
    label: "Midnight"
    n-h: "264"
    n-c: "0.03"
    accent-fill: "oklch(0.74 0.125 254)"
ground:
  ink:
    label: "Ink"
    surface-page: "n 0"
    surface-raised: "n 0.205"
    surface-sunken: "n 0.15"
    border-default: "n 0.29"
    border-strong: "n 0.51"
    shine: "0.09"
    shade: "0.8"
  lab:
    label: "Lab"
    surface-page: "n 0.177"
    surface-raised: "n 0.213"
    surface-sunken: "n 0.149"
    border-default: "n 0.31"
    border-strong: "n 0.52"
    shine: "0.07"
    shade: "0.55"
  lifted:
    label: "Lifted"
    surface-page: "n 0.235"
    surface-raised: "n 0.265"
    surface-sunken: "n 0.2"
    border-default: "n 0.34"
    border-strong: "n 0.56"
    shine: "0.06"
    shade: "0.45"
type:
  editorial:
    label: "Editorial"
    font-display: "var(--font-instrument), \"Iowan Old Style\", Georgia, serif"
    font-text: "var(--font-inter), system-ui, sans-serif"
    font-label: "var(--font-plex), ui-monospace, monospace"
    font-features: "\"cv01\", \"ss03\""
    display-weight: "400"
    display-tracking: "-0.01em"
    label-case: "uppercase"
    label-tracking: "0.08em"
  grotesk:
    label: "Grotesk"
    font-display: "var(--font-inter), system-ui, sans-serif"
    font-text: "var(--font-inter), system-ui, sans-serif"
    font-label: "var(--font-plex), ui-monospace, monospace"
    font-features: "\"cv01\", \"ss03\", \"cv11\""
    display-weight: "600"
    display-tracking: "-0.035em"
    label-case: "uppercase"
    label-tracking: "0.06em"
  literary:
    label: "Literary"
    font-display: "var(--font-newsreader-roman), Georgia, serif"
    font-text: "var(--font-newsreader-roman), Georgia, serif"
    font-label: "var(--font-plex), ui-monospace, monospace"
    font-features: "\"onum\", \"pnum\""
    display-weight: "450"
    display-tracking: "-0.02em"
    label-case: "uppercase"
    label-tracking: "0.08em"
  mono:
    label: "Mono"
    font-display: "var(--font-plex), ui-monospace, monospace"
    font-text: "var(--font-plex), ui-monospace, monospace"
    font-label: "var(--font-plex), ui-monospace, monospace"
    font-features: "normal"
    display-weight: "500"
    display-tracking: "-0.02em"
    label-case: "uppercase"
    label-tracking: "0.06em"
  rounded:
    label: "Rounded"
    font-display: "ui-rounded, \"SF Pro Rounded\", system-ui, sans-serif"
    font-text: "system-ui, -apple-system, sans-serif"
    font-label: "ui-rounded, \"SF Pro Rounded\", system-ui, sans-serif"
    font-features: "normal"
    display-weight: "600"
    display-tracking: "-0.02em"
    label-case: "none"
    label-tracking: "0.01em"
shape:
  square:
    label: "Square"
    radius-sm: "0px"
    radius-md: "0px"
    radius-lg: "0px"
  eased:
    label: "Eased"
    radius-sm: "2px"
    radius-md: "3px"
    radius-lg: "4px"
  soft:
    label: "Soft"
    radius-sm: "4px"
    radius-md: "8px"
    radius-lg: "12px"
  round:
    label: "Round"
    radius-sm: "999px"
    radius-md: "999px"
    radius-lg: "18px"
depth:
  flat:
    label: "Flat"
    shadow-raised: "none"
    shadow-control: "none"
    shadow-pressed: "none"
    shadow-sunken: "none"
    shadow-overlay: "0 0 0 1px var(--border-default)"
    wall: "0px"
  tactile:
    label: "Tactile"
    shadow-raised: "inset 0 1px 0 oklch(1 0 0 / var(--shine)), 0 1px 0 oklch(0 0 0 / var(--shade)), 0 14px 26px -20px oklch(0 0 0 / var(--shade))"
    shadow-control: "inset 0 1px 0 oklch(1 0 0 / var(--shine)), inset 0 -1px 0 oklch(0 0 0 / calc(var(--shade) * 0.6)), 0 2px 0 oklch(0 0 0 / calc(var(--shade) * 0.9))"
    shadow-pressed: "inset 0 2px 4px oklch(0 0 0 / calc(var(--shade) * 0.8))"
    shadow-sunken: "inset 0 1px 2px oklch(0 0 0 / var(--shade)), 0 1px 0 oklch(1 0 0 / var(--shine))"
    shadow-overlay: "inset 0 1px 0 oklch(1 0 0 / var(--shine)), 0 18px 40px -12px oklch(0 0 0 / var(--shade))"
    wall: "2px"
  soft:
    label: "Soft"
    shadow-raised: "0 1px 2px oklch(0 0 0 / calc(var(--shade) * 0.5)), 0 8px 24px -12px oklch(0 0 0 / var(--shade))"
    shadow-control: "0 1px 2px oklch(0 0 0 / calc(var(--shade) * 0.6))"
    shadow-pressed: "none"
    shadow-sunken: "inset 0 1px 2px oklch(0 0 0 / calc(var(--shade) * 0.4))"
    shadow-overlay: "0 24px 48px -16px oklch(0 0 0 / var(--shade))"
    wall: "0px"
density:
  compact:
    label: "Compact"
    text-label: "11px"
    text-body: "13px"
    text-lead: "15px"
    text-title: "19px"
    text-display: "clamp(32px, 5vw, 56px)"
    space: "3.5px"
    control-h: "28px"
  regular:
    label: "Regular"
    text-label: "11px"
    text-body: "14px"
    text-lead: "17px"
    text-title: "22px"
    text-display: "clamp(40px, 7vw, 88px)"
    space: "4px"
    control-h: "34px"
  roomy:
    label: "Roomy"
    text-label: "12px"
    text-body: "16px"
    text-lead: "19px"
    text-title: "26px"
    text-display: "clamp(44px, 8vw, 104px)"
    space: "5px"
    control-h: "42px"
motion:
  detent:
    label: "Detent"
    press-y: "2px"
    press-scale: "1"
    dur-press: "70ms"
    ease-press: "cubic-bezier(0.45, 0, 0.15, 1)"
    dur-move: "200ms"
    ease-move: "cubic-bezier(0.23, 1, 0.32, 1)"
  ease:
    label: "Ease"
    press-y: "0px"
    press-scale: "0.97"
    dur-press: "160ms"
    ease-press: "cubic-bezier(0.23, 1, 0.32, 1)"
    dur-move: "240ms"
    ease-move: "cubic-bezier(0.16, 1, 0.3, 1)"
  spring:
    label: "Spring"
    press-y: "0px"
    press-scale: "0.96"
    dur-press: "200ms"
    ease-press: "cubic-bezier(0.34, 1.36, 0.64, 1)"
    dur-move: "320ms"
    ease-move: "cubic-bezier(0.34, 1.36, 0.64, 1)"
  snap:
    label: "Snap"
    press-y: "0px"
    press-scale: "0.98"
    dur-press: "70ms"
    ease-press: "cubic-bezier(0.32, 0.08, 0.24, 1)"
    dur-move: "260ms"
    ease-move: "cubic-bezier(0.32, 0.08, 0.24, 1)"
  none:
    label: "None"
    press-y: "0px"
    press-scale: "1"
    dur-press: "0ms"
    ease-press: "linear"
    dur-move: "0ms"
    ease-move: "linear"
texture:
  none:
    label: "None"
    texture: "none"
  grain:
    label: "Grain"
    texture: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.07'/%3E%3C/svg%3E\")"
  grid:
    label: "Grid"
    texture: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M0 .5H24M.5 0V24' stroke='white' stroke-opacity='.045'/%3E%3C/svg%3E\")"
  dashed:
    label: "Dashed"
    texture: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cpath d='M0 .5H96M.5 0V96' stroke='white' stroke-opacity='.1' stroke-dasharray='3 3'/%3E%3C/svg%3E\")"
focus:
  ring:
    label: "Ring"
    focus-width: "2px"
    focus-style: "solid"
    focus-offset: "2px"
    focus-color: "var(--accent)"
  bold:
    label: "Bold"
    focus-width: "3px"
    focus-style: "solid"
    focus-offset: "4px"
    focus-color: "currentColor"
  dashed:
    label: "Dashed"
    focus-width: "2px"
    focus-style: "dashed"
    focus-offset: "3px"
    focus-color: "var(--accent)"
---

# Udit

One system for the portfolio and every app. Every screen wears the same roles; what changes between projects is a setting on nine axes, never a new color or a new component. Status: draft, decided by the agent from the lab's history (Signal palette, one blue accent, amber for errors) and waiting on Udit's review.

## Use it

Put `data-ds` and any axis attributes on the root element. An axis you leave out takes its default.

```html
<html data-ds data-palette="midnight" data-ground="ink" data-type="grotesk">
```

Copy `app/styles/tokens.css` and `components/ui/` into the project. A preset is just a saved set of the nine attributes; `/kitchen-sink` prints the attributes for whatever you pick.

To bring your own face, override the font role on the root: `[data-ds] { --font-display: "Your Face", serif; }`. The type axis only chooses which of the loaded faces fills each role.

## Axes

Dark only. Each axis borrows from designers whose public sites were read on 12 Dec 2026; `/influences` lists all 59 and where each idea landed.

- **palette**: the neutral tint and the one blue accent. Graphite is zero chroma (Geist, Manu Arora); Signal is Shu Ding's blue-grey ink; Cobalt a deeper navy; Sand warm grey (Emil Kowalski, Karri Saarinen); Midnight slate navy with a lighter blue (Ryan Mulligan, Josh Comeau).
- **ground**: how dark the page sits. Ink is pure black (Geist, Rauno, Evil Rabbit); Lab is oklch 0.177 (Hamish Williams lands on the same value); Lifted is the #202020 to #333 family (Ilya Birman, Rasmus Andersson).
- **type**: Editorial (serif display, Inter with cv01/ss03, Plex labels); Grotesk (all Inter, tight display); Literary (Newsreader with oldstyle numbers, after Benji Taylor and Daniel Eden); Mono (Anthony Hobday); Rounded (system ui-rounded, after Rafael Conde and Jakub Krehel, nothing to download).
- **shape**: three radii. Round turns controls into pills and keeps cards at 18px.
- **depth**: Flat; Tactile, the signature (lit edge, a 2px wall that collapses on press, recessed inputs, after spec-01); Soft (two-layer shadows, after Josh Puckett).
- **density**: type sizes, spacing unit and control height together.
- **motion**: Detent drops into its wall; Ease scales to 0.97 on an expo curve (Emil, Pedro Duarte); Spring overshoots (Maggie Appleton, Bruno Simon); Snap is 70ms on one custom curve (Jason Yuan); None. Reduced motion turns every move off.
- **texture**: the page surface. None; Grain (spec-01 noise); Grid (24px lines, after Anthony Hobday and the lab); Dashed (Rauno's dashed rules).
- **focus**: Ring (offset 2px in the accent, Emil and Geist); Bold (3px in the text colour, offset 4px, Rafael Conde and Lynn Fisher); Dashed (Henry Desroches).

## Details every axis shares

- Hairlines are 0.5px on 2x screens (`--hairline`, Rasmus Andersson).
- Hover arrives in 100ms and leaves in 200ms (Raphael Schaad, Jordan Hughes).
- Labels use tabular, slashed-zero numbers (Robin Rendle).
- Selection is a 40% tint of the accent (Hayden Bleasel).
- `data-ds-enter` on a container staggers its children up 8px, 70ms apart (Anthony Fu). Use it once per page, on first load content only.

## Colors

Neutrals are written `n L`: lightness L with the palette's hue and chroma. Surfaces and borders come from the ground axis; text from the roles. Every role is checked by `node scripts/ds-theme.ts` on every surface in every palette.

- **surface-page**: The page behind everything.
  - Use: `body`, full-bleed sections.
- **surface-raised**: Anything that sits above the page.
  - Use: Panels, cards, controls at rest, menus.
- **surface-sunken**: Anything set into the page.
  - Use: Inputs, wells, switch tracks, code blocks.
- **content-primary**: Headings and the one thing to read first.
  - Use: Titles, values, button labels on raised surfaces.
- **content-secondary**: Body text.
  - Use: Paragraphs, descriptions, list rows.
- **content-tertiary**: Metadata, one line at most.
  - Use: Labels above inputs, timestamps, counters, hints.
  - Avoid: Paragraphs. It reads as disabled at length; use `content-secondary`.
- **content-on-accent**: Text and icons on an accent fill.
  - Use: Primary button label, selected segment.
- **border-default**: Dividers and panel edges.
  - Use: Hairlines between rows, panel outlines on flat depth.
  - Avoid: The edge of a control someone must find. It is under 3:1; use `border-strong`.
- **border-strong**: Edges that identify a control.
  - Use: Input and switch outlines, focus-free control edges. Checked at 3:1 on every surface.
- **accent**: The one colour. Action and state, nothing decorative.
  - Use: Primary button fill, links, focus ring, the on state, the kicker dot.
  - Avoid: Large backgrounds and headings. One accent only works while it is rare.
- **danger**: Errors and destructive actions. Amber, not red or green.
  - Use: Field errors, the destructive button's label.

## Typography

- **font-display** at `text-display` or `text-title`: page titles and section titles. Balanced wrap.
- **font-text** at `text-body` and `text-lead`: everything you read.
- **font-label** at `text-label`: kickers, tags, field labels, metadata. Uppercase in the faces that set it.

## Shape and depth

- **radius-sm**: tags, swatches, the focus ring of small things.
- **radius-md**: buttons, inputs, segments.
- **radius-lg**: panels and cards. A control inside a panel keeps `radius-md`.
- **shadow-raised / shadow-control / shadow-pressed / shadow-sunken / shadow-overlay**: set by depth; components pick by job, never by look.

## Motion

- **dur-press / ease-press / press-y / press-scale**: the press, set by the motion axis.
- **dur-move** with **ease-move**: anything that changes position: a switch thumb, a segment indicator. **ease-out** is for colour changes.
- Only `transform`, `opacity`, `color`, `background-color`, `box-shadow` and `border-color` animate. Hover effects only apply on devices that hover.

## Components

Folder: `components/ui`. Every component has a `*.meta.ts` next to it saying when not to use it. Pages build from these and roles only; `node scripts/ds-validate.ts` checks `components/ui` and every route under `app/` after every edit. The lab (`app/page.tsx`, `app/studies`, `app/type`, `app/system` and their styles) is a sandbox and is not checked.
