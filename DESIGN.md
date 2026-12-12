---
name: Udit
description: One look for the portfolio and every app, built from seven axes that switch independently.
defaults:
  mode: dark
  palette: signal
  type: editorial
  shape: eased
  depth: tactile
  density: regular
  motion: detent
presets:
  lab:
    label: "Lab"
    note: "Portfolio default. Dark, serif headlines, tactile keys."
    mode: dark
    palette: signal
    type: editorial
    shape: eased
    depth: tactile
    density: regular
    motion: detent
  paper:
    label: "Paper"
    note: "Writing and case studies. Light, roomy, flat."
    mode: light
    palette: signal
    type: editorial
    shape: square
    depth: flat
    density: roomy
    motion: ease
  console:
    label: "Console"
    note: "Tools and dashboards. Mono, compact, no motion."
    mode: dark
    palette: graphite
    type: mono
    shape: square
    depth: flat
    density: compact
    motion: none
  studio:
    label: "Studio"
    note: "Apps. Grotesk, soft corners, soft shadows."
    mode: dark
    palette: cobalt
    type: grotesk
    shape: soft
    depth: soft
    density: regular
    motion: ease
  daylight:
    label: "Daylight"
    note: "Light apps. System faces, round controls, nothing to download."
    mode: light
    palette: azure
    type: system
    shape: round
    depth: soft
    density: regular
    motion: ease
modes:
  dark:
    surface-page: "n 0.177"
    surface-raised: "n 0.213"
    surface-sunken: "n 0.149"
    content-primary: "n 0.964"
    content-secondary: "n 0.873"
    content-tertiary: "n 0.77"
    content-on-accent: "n 0.149"
    border-default: "n 0.31"
    border-strong: "n 0.52"
    accent: "var(--accent-dark)"
    danger: "oklch(0.72 0.14 72.8)"
    shine: "0.07"
    shade: "0.55"
    hover-shift: "0.05"
  light:
    surface-page: "n 0.975"
    surface-raised: "n 0.995"
    surface-sunken: "n 0.945"
    content-primary: "n 0.2"
    content-secondary: "n 0.36"
    content-tertiary: "n 0.47"
    content-on-accent: "n 0.99"
    border-default: "n 0.895"
    border-strong: "n 0.62"
    accent: "var(--accent-light)"
    danger: "oklch(0.52 0.13 55)"
    shine: "0.85"
    shade: "0.12"
    hover-shift: "-0.05"
palettes:
  graphite:
    label: "Graphite"
    n-h: "0"
    n-c: "0"
    accent-dark: "oklch(0.662 0.162 262.5)"
    accent-light: "oklch(0.52 0.2 262.5)"
  signal:
    label: "Signal"
    n-h: "262.5"
    n-c: "0.008"
    accent-dark: "oklch(0.662 0.162 262.5)"
    accent-light: "oklch(0.52 0.2 262.5)"
  cobalt:
    label: "Cobalt"
    n-h: "266"
    n-c: "0.018"
    accent-dark: "oklch(0.65 0.177 266)"
    accent-light: "oklch(0.5 0.21 266)"
  azure:
    label: "Azure"
    n-h: "248"
    n-c: "0.01"
    accent-dark: "oklch(0.7 0.14 248)"
    accent-light: "oklch(0.51 0.15 248)"
  steel:
    label: "Steel"
    n-h: "255"
    n-c: "0.012"
    accent-dark: "oklch(0.68 0.09 255)"
    accent-light: "oklch(0.5 0.09 255)"
type:
  editorial:
    label: "Editorial"
    font-display: "var(--font-instrument), \"Iowan Old Style\", Georgia, serif"
    font-text: "var(--font-inter), system-ui, sans-serif"
    font-label: "var(--font-plex), ui-monospace, monospace"
    display-weight: "400"
    display-tracking: "-0.01em"
    label-case: "uppercase"
    label-tracking: "0.08em"
  grotesk:
    label: "Grotesk"
    font-display: "var(--font-inter), system-ui, sans-serif"
    font-text: "var(--font-inter), system-ui, sans-serif"
    font-label: "var(--font-plex), ui-monospace, monospace"
    display-weight: "600"
    display-tracking: "-0.03em"
    label-case: "uppercase"
    label-tracking: "0.08em"
  mono:
    label: "Mono"
    font-display: "var(--font-plex), ui-monospace, monospace"
    font-text: "var(--font-plex), ui-monospace, monospace"
    font-label: "var(--font-plex), ui-monospace, monospace"
    display-weight: "500"
    display-tracking: "-0.02em"
    label-case: "uppercase"
    label-tracking: "0.06em"
  system:
    label: "System"
    font-display: "ui-serif, \"New York\", Georgia, serif"
    font-text: "system-ui, -apple-system, sans-serif"
    font-label: "system-ui, -apple-system, sans-serif"
    display-weight: "500"
    display-tracking: "-0.01em"
    label-case: "none"
    label-tracking: "0em"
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
  ease:
    label: "Ease"
    press-y: "0px"
    press-scale: "0.97"
    dur-press: "160ms"
    ease-press: "cubic-bezier(0.23, 1, 0.32, 1)"
    dur-move: "220ms"
  none:
    label: "None"
    press-y: "0px"
    press-scale: "1"
    dur-press: "0ms"
    ease-press: "linear"
    dur-move: "0ms"
---

# Udit

One system for the portfolio and every app. Every screen wears the same roles; what changes between projects is a setting on seven axes, never a new color or a new component. Status: draft, decided by the agent from the lab's history (Signal palette, one blue accent, amber for errors) and waiting on Udit's review.

## Use it

Put `data-ds` and any axis attributes on the root element. An axis you leave out takes its default.

```html
<html data-ds data-mode="light" data-palette="azure" data-type="grotesk">
```

Copy `app/styles/tokens.css` and `components/ui/` into the project. A preset is just a saved set of the seven attributes; `/kitchen-sink` prints the attributes for whatever you pick.

To bring your own face, override the font role on the root: `[data-ds] { --font-display: "Your Face", serif; }`. The type axis only chooses which of the loaded faces fills each role.

## Axes

- **mode**: `dark` or `light`. Swaps the lightness of every neutral; components never branch on mode.
- **palette**: the neutral tint and the one accent. Graphite is pure grey; the others tint every neutral toward the blue.
- **type**: which faces fill display, text and label. Editorial is the signature; Mono for tools; System for zero downloads.
- **shape**: three radii. Round turns controls into pills and keeps cards at 18px.
- **depth**: how raised things read. Tactile is the signature: lit top edge, a 2px wall that collapses on press, recessed inputs.
- **density**: type sizes, spacing unit and control height together, so a compact screen stays in proportion.
- **motion**: what a press does. Detent drops into its wall; Ease scales to 0.97; None changes colour only. Reduced motion turns every move off.

## Colors

Neutrals are written `n L`: lightness L with the palette's hue and chroma. Every role is checked by `node scripts/ds-theme.ts` on every surface, in both modes and all five palettes.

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
- **dur-move** with **ease-out**: anything that changes position: a switch thumb, a segment indicator.
- Only `transform`, `opacity`, `color`, `background-color`, `box-shadow` and `border-color` animate. Hover effects only apply on devices that hover.

## Components

Folder: `components/ui`. Every component has a `*.meta.ts` next to it saying when not to use it. Pages build from these and roles only; `node scripts/ds-validate.ts` checks `components/ui` and every route under `app/` after every edit. The lab (`app/page.tsx`, `app/studies`, `app/type`, `app/system` and their styles) is a sandbox and is not checked.
