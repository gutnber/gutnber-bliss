# Filosofía: copy update + animated photo

## 1. Copy changes (`src/routes/index.tsx`, section 003)

Replace the H2 (lines 191–198):
- Before: `{NO VENDEMOS} servicios. {HEREDAMOS} oficio.`
- After: `{NO VENDEMOS} servicios. {CREAMOS} sistemas que heredan oficios.`
  - Keep the same brutalist rhythm: braces on the verbs, italic light for the rest.

Replace the paragraph (lines 199–204):
- After: "Sistemas que «aprenden» o incorporan las habilidades de un oficio humano — como un sistema de automatización que hereda el trabajo de un diseñador, contador, vendedor, etc."

## 2. Animated photo block (lines 170–186)

Extract the photo `<div>` into a new component `src/components/HenryPortrait.tsx` so the index file stays clean. The component renders the existing `<img>` plus two overlays driven by Motion / requestAnimationFrame:

### a. Purple-dot grid (mouse-reactive)

- Absolute `<canvas>` over the image, sized to the container via `ResizeObserver`.
- Draw a grid of dots matching the existing halftone cadence (~12px spacing, radius ~1.2px) in `var(--ink)` at low alpha so it reads as part of the watermark.
- On `pointermove`, store mouse position in a ref; in the RAF loop, for each dot compute distance to the mouse and, within ~80px, lerp its color toward purple (`oklch(0.68 0.22 305)`) and scale radius up. Dots fade back when the mouse leaves.
- `pointerleave` clears the highlight; respect `prefers-reduced-motion` by skipping the RAF loop entirely.

### b. Border sweep (left→right)

- Absolute overlay with a thin `::before`/`<span>` line (1px tall on top, 1px on bottom, 1px wide on sides composed via four spans) animated with Motion's `animate` looping `x: ["-100%", "100%"]` over ~2.4s, easing `linear`, infinite.
- Use the marker accent (`var(--marker)`) with low opacity glow (`box-shadow: 0 0 8px var(--marker)`) so it reads as a scanning beam over the existing `border-background/20`.
- Wrap inside `overflow-hidden` so the beam clips to the frame.

The `<Brace>SUBJECT · HENRY · FUNDADOR</Brace>` label and existing halftone overlay stay untouched; the new canvas sits between the image and the label.

## 3. No other files touched

No backend, schema, or routing changes. Pure presentation update inside the existing 003 section.

## Technical notes
- New file: `src/components/HenryPortrait.tsx` (client component, uses `useRef` + `useEffect` for canvas; Motion already in deps for the border beam).
- Edited file: `src/routes/index.tsx` (swap copy in section 003, replace inline photo markup with `<HenryPortrait />`).
- Purple highlight token: inline `oklch(0.68 0.22 305)` for now (one-off accent); promote to a CSS var only if reused.
