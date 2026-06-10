# Premium pass: loader + Henry portrait

## 1. Stop the FOUC before the loader

**Problem:** `PageLoader` is wrapped in `<ClientOnly>` inside `__root.tsx`, so SSR ships the full page (hero, reviews, footer) and the loader only mounts after hydration → user sees content flash, then loader, then content again.

**Fix in `src/routes/__root.tsx`:** render `<PageLoader />` directly, no `ClientOnly`. The component already guards its timers behind `useEffect`, so SSR safely emits the overlay markup (a `fixed inset-0 z-[100] bg-background` shell) as part of the initial HTML — it covers the page from first paint until JS fades it out. Drop the now-unused `ClientOnly` import if nothing else needs it.

**Fix in `src/components/PageLoader.tsx`:** shorten `duration` default to `900ms` and start `leaving` at `duration - 250`. The overlay no longer needs to "wait for content" because content is already SSR'd underneath; the loader just needs to feel intentional, not slow.

## 2. Henry portrait — kill the orange line, animate the real border

**Problem:**
- The `motion.span` beam (orange `var(--marker)`) reads as a stray vertical bar to the left of the photo.
- `loading="lazy"` on an above-the-fold image stalls paint.
- The user wants the existing 1px gray frame to *itself* feel alive, not a new beam on top.

**Fix in `src/components/HenryPortrait.tsx`:**

- Remove the `motion.span` beam block entirely.
- Set `loading="eager"` and `fetchPriority="high"` on the `<img>` so it paints immediately.
- Replace the static `border border-background/20` with a frame layer that paints the same hairline gray rectangle AND a traveling highlight on top:
  - Outer wrapper keeps `aspect-square overflow-hidden` (no border class).
  - Add an absolutely-positioned `<span>` `inset-0 pointer-events-none` with `border border-background/20` — this is the resting hairline.
  - Add a second overlay `<span>` `inset-0 pointer-events-none` that draws a perimeter trace. Implementation: four 1px lines (top/right/bottom/left), each with a thin moving gradient (`background: linear-gradient(90deg, transparent, oklch(0.92 0 0 / 0.9), transparent)` for horizontal; `linear-gradient(180deg, …)` for vertical), masked with a `background-size: 30% 100%` and animated via Motion's `backgroundPosition` from `-30% 0` to `130% 0` (and the vertical analogues) on a synchronized 3.2s loop with sequential delays so the highlight visibly travels around the frame, left → top-right → down → bottom-left. Color uses neutral light (`oklch(0.92 0 0)`), NOT the orange marker, so it reads as the gray border brightening, not as a separate beam.
  - Result: the existing thin gray frame stays visible at rest; a soft white highlight sweeps along it.

## 3. Dot grid — thinner dots, colored halo ring around cursor

**Fix in `HenryPortrait.tsx` canvas loop:**

- Drop dot sizes: `BASE_R = 0.55`, `HOT_R = 1.4` (was 1.1 / 2.6).
- Reduce base alpha to `0.12` so the grid is a whisper at rest.
- Tighten influence radius to `RADIUS = 70`.
- After drawing dots, draw a **halo ring** at the cursor position when `mouse.active`:
  - Soft inner ring: `arc(mouse.x, mouse.y, 38, …)` with `ctx.strokeStyle = "oklch(0.68 0.22 305 / 0.55)"`, `lineWidth = 1.25`.
  - Outer glow ring: `arc(mouse.x, mouse.y, 56, …)` with `oklch(0.68 0.22 305 / 0.25)`, `lineWidth = 1`.
  - Use `ctx.shadowColor = "oklch(0.68 0.22 305)"`, `shadowBlur = 18` for the inner stroke only, then reset.
- Smooth the cursor: store `target.x/y` from pointer events and lerp `mouse.x/y` toward it in the RAF tick (factor `0.18`) so the halo glides instead of snapping.
- Keep `prefers-reduced-motion` guard: when reduced, skip the RAF loop and never draw the halo.

## 4. Files touched
- `src/routes/__root.tsx` — unwrap `PageLoader` from `ClientOnly`.
- `src/components/PageLoader.tsx` — shorter duration, snappier fade.
- `src/components/HenryPortrait.tsx` — remove beam, eager image, animated perimeter trace, thinner dots, halo ring, eased cursor.

No backend, schema, or route changes.
