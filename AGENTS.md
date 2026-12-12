# Style Lab

A personal design system as a lab: 20 numbered visual studies, three versions each, so Udit can rate them and converge on a look that is recognizably his. Next.js 16 App Router, React 19, TypeScript, plain CSS.

References (borrow, never copy):
- Tactile hardware: https://spec-01.vercel.app/
- Markdown graph: https://x.com/emilkowalski/status/2092979832208425085

## Run

- `npm run dev` serves http://localhost:3000
- `npm run build` is the check before reporting; no tests or linter are configured.

## Map

| Path | What it is |
|---|---|
| `app/page.tsx` | Index: 20 study cards, each previewing that study's best-rated version. |
| `app/studies/[slug]/page.tsx` | One study: three variants, each with its own 1-5 rating. |
| `app/type/page.tsx` | Type lab: 25 pairs, a combinations filter, a 125-stack builder. |
| `DESIGN.md` | The design system's one source: nine axes (palette, ground, type, shape, depth, density, motion, texture, focus), dark only, five presets, every role with its job. |
| `scripts/ds-theme.ts` | Generates `app/styles/tokens.css` and `lib/axes.ts` from `DESIGN.md` and checks 285 contrast pairs (every palette on every ground). Run `npm run ds:theme` after editing `DESIGN.md`. |
| `scripts/ds-validate.ts` | `npm run ds:check`: theme drift, contrast, raw colours, unknown tokens, raw elements, label and per-view limits, kitchen-sink completeness. Runs after every Claude edit via `.claude/settings.json`. |
| `components/ui/` | The system's components, each with a `*.meta.ts`; styles in `ui.css`. Only layout props (`style: Layout`) are accepted. |
| `app/kitchen-sink/` | Every token and component under any axis combination, with measured contrast; prints the root attributes for the chosen mix. |
| `app/influences/` + `lib/influences.ts` | The 59 designers whose sites were read, what was borrowed, where it landed. |
| `app/interactions/` + `components/interactions/` | Interaction lab (Emil's aiforui.dev method): 50 numbered pieces in five batches grown from the studies rated 4; ratings in `ix-NN` keys. Next: rate, then a new batch keeps what the 4s and 5s share. |
| `app/system/page.tsx` | System decisions: 9 token decisions x 3 options on one sample screen, plus 6 component candidates; ratings in `system-*` keys. Feeds DESIGN.md. |
| `lib/decisions.ts` | Base tokens, the decision options and component candidates. |
| `components/Specimen.tsx` | The sample screen each option renders. |
| `components/studies/NN-*.tsx` | One component per study, `variant` prop 1-3. |
| `components/studies/index.ts` | Slug to component registry. |
| `components/StudyView.tsx` | Study header, three variant cards, prev/next. |
| `components/Rating.tsx` | 1-5 rating control persisted to localStorage. |
| `lib/studies.ts` | Study metadata, per-variant revision numbers (`revs`), `ratingKey`. |
| `app/styles/lab.css` | Tokens and shared study styles. |
| `app/styles/tactile.css` | Tactile hardware layer adapted from spec-01; loaded last. |
| `app/styles/variants.css` | Per-study and per-variant CSS. |
| `app/styles/app.css` | App chrome. |
| `app/styles/type.css` | Type lab. |

## Tokens

Dark warm neutral: `#111110` page, `#191918` surface, `#F4F3F1` content, `#A9A69F` secondary, `#363531` lines, `#5B8FF5` the single accent. Five faces: Inter, Instrument Serif (regular + italic), IBM Plex Mono, Newsreader Italic; Berkeley Mono is approximated by IBM Plex Mono.

## Ratings

- Per variant in localStorage: `study-NN-vN`, or `study-NN-rN-vN` for a rebuilt variant (`revs` in `lib/studies.ts` resolves it).
- 1 means anti-pattern: a design rated 1 is replaced with a new specimen, never kept. 5 means perfect.
- A rebuilt variant gets a new revision number so old scores do not attach to it.

## Rules

- The system (`DESIGN.md`, `components/ui`, and any new route under `app/`) follows `DESIGN.md` and must pass `npm run ds:check`; the lab studies are a sandbox and are not checked.

- One accent. New colors go through the token set, never ad hoc hex values.
- New colors are written in oklch; text pairs are checked with APCA (body |Lc| 75+, labels 60+) and accent text on dark with WCAG ~6:1.
- Every study is genuinely distinct: take one thing from a reference (type, line-work, structure or color) and push it somewhere new.
- Tactile means physical: layered bevels, 2px collapsing side walls, knurled rims, recessed wells, detent easing. Adapt the technique, not the colors.
- Check UI at desktop and 390px wide: no horizontal scroll, no overflow, no console errors. Break it with worst-case data before calling it done.
- Ratings decide what stays: replace 1s, keep 4s and 5s.

## State

- Design system v1 (Dec 2026): DESIGN.md, generated theme, 8 components with metadata, validator with edit hook, kitchen sink at `/kitchen-sink`. Roles and Avoid lines are drafts awaiting Udit's review.

- 20 studies x 3 variants. The five studies that were 1 on every version (03, 13, 14, 15, 19) were replaced, and every variant rated 1 was rebuilt (commits `c41c02d`, `571a5bc`).
- Waiting on Udit's ratings of the five replaced studies and the 14 rebuilt variants.
