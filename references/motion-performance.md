# Motion & interaction performance contract

Apply this reference alongside [design-language.md](design-language.md) and [frontend-evidence.md](frontend-evidence.md) whenever designing, implementing, or auditing Ark UI interfaces. Motion should express product identity and confirm real state changes without sacrificing frame pacing, input responsiveness, or battery life.

## 1. Family motion profiles

Do not share one generic easing curve or press gesture across all five product families. Match timing, deceleration, and tactile direction to the visual owner:

| Family | Motion character | Easing curve | Press vector | Direct feedback | Reveal |
|---|---|---|---|---|---|
| `ark` | Decisive tactical cut; zero overshoot | `cubic-bezier(0.16, 1, 0.3, 1)` | `translate(2px, 0)` | `180ms` | `560ms` |
| `endfield` | Calibrated mechanical detent | `cubic-bezier(0.2, 0.9, 0.2, 1)` | `translate(0, 2px)` | `200ms` | `600ms` |
| `exa` | Unhurried archival/orbital settle | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | `scale(0.985)` | `240ms` | `680ms` |
| `popucom` | Crisp physical piece press (short offset, no floaty wobble) | `cubic-bezier(0.22, 1.15, 0.36, 1)` | `translate(0, 3px)` | `150ms` | `480ms` |
| `corporate` | Quiet editorial glide; minimal travel | `cubic-bezier(0.25, 0.1, 0.25, 1)` | `translate(3px, 0)` | `200ms` | `540ms` |

For named Terra factions, follow the faction motion profiles in [packs/terra-faction-ui/references/motion-grammar.md](../packs/terra-faction-ui/references/motion-grammar.md) together with the composited performance rules below.

## 2. Semantic timing budget

Align durations with perceived responsiveness so controls never feel sluggish:

- **Press / tap acknowledgment (`--ark-press`)**: `90–130ms`. Pointer down and keyboard activation must register immediately.
- **Direct state response (`--ark-direct`)**: `160–240ms`. Hover cues, focus rings, active rail strips, tab indicators, toggles, and record selection.
- **Commit & overlay settle (`--ark-settle`)**: `240–380ms`. Native `<dialog>` entrance, backdrop fade, panel content refresh, and commitment sweep.
- **Section / stage reveal (`--ark-reveal`)**: `480–720ms` (`220ms` at `minimal`). Cap stagger chains at `<= 4` visible steps with `40–60ms` intervals so primary data is readable immediately.
- **Live state attention loop (`--ark-attention`)**: `1800–2400ms`. Allow at most one state-owned ambient loop per viewport at `moderate`, zero at `minimal`, and pause loops whenever the state is no longer live or the document is hidden.

## 3. Composited-only animation rule

Keep animations on the browser compositor thread (`60fps` / `120fps`) and avoid main-thread layout or repaint storms:

- **Animate only**: `transform` (or individual `translate`, `scale`, `rotate`), `opacity`, and bounded one-shot `clip-path` reveals.
- **Never animate in `@keyframes` or continuous loops**: `box-shadow`, `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-width`, `font-size`, `color`, `background-position`, or `filter: blur()`.
- **Never write `transition: all`**: explicitly list only the properties that genuinely transition (e.g., `transition: transform var(--ark-direct) var(--ark-ease), background-color var(--ark-direct) ease, color var(--ark-direct) ease`).
- **Avoid `box-shadow` transitions on interactive controls**: for hard offset shadows (such as `popucom` or `endfield` readouts), let the shadow snap cleanly on `:active` while transitioning `translate` and `background-color`.
- **Replace paint-heavy pulse rings**: instead of animating `box-shadow` spread on a status dot, place a `::after` pseudo-element on the indicator and animate `transform: scale(1) -> scale(2.4)` with `opacity: 0.75 -> 0`.
- **Replace infinite `clip-path` loops**: use `transform: scaleX()` with `transform-origin` on a bar/rule element.

```css
/* Good: 100% GPU-composited status pulse */
.ark-pulse {
  position: relative;
  width: 0.5rem;
  height: 0.5rem;
  background: var(--ark-state);
}
.ark-pulse::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--ark-state);
  opacity: 0;
  pointer-events: none;
  animation: ark-pulse-ring 2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
@keyframes ark-pulse-ring {
  0% { transform: scale(1); opacity: 0.65; }
  75%, 100% { transform: scale(2.6); opacity: 0; }
}
```

## 4. Interaction responsiveness & INP discipline

Protect Interaction to Next Paint (INP) on both desktop and mobile hardware:

- **Zero forced synchronous reflows**: never use `void el.offsetWidth` or `getBoundingClientRect()` inside `click`, `input`, or `scroll` handlers to restart animations or check visibility.
  - Use `IntersectionObserver` for viewport reveals and `unobserve()` each node as soon as it becomes visible (disconnect the observer once all targets have revealed).
  - To retrigger a CSS class animation safely, cancel any prior scheduled frame/animation and toggle the class across `requestAnimationFrame` frames, or use the Web Animations API (`element.animate(...)`).
- **Interruptible actions & timer hygiene**: store timer IDs for busy/committing states and clear any pending timer before starting a new transition so rapid clicks never desynchronize `aria-busy`, `disabled`, or visual state.
- **Touch & pointer ergonomics**:
  - Set `touch-action: manipulation` on buttons, tabs, pickers, and interactive cards to eliminate mobile tap latency.
  - Gate hover-only movement behind `@media (hover: hover) and (pointer: fine)` so touch devices never get stuck in a lifted hover state after a tap.
  - Use `overscroll-behavior: contain` on scrollable drawers, panels, and dialogs.
- **Rendering containment & offscreen budget**:
  - Apply `contain: layout paint` to self-contained panels, cards, readouts, and decorative art stages so local state updates do not invalidate the whole page.
  - Apply `content-visibility: auto` with an explicit `contain-intrinsic-size` to below-the-fold sections on long pages.
  - Limit `backdrop-filter: blur()` to at most one small fixed/sticky chrome surface (never stack blurred panels over animated stages or long scroll feeds); prefer high-alpha neutral fills on data panels.
  - Do not sprinkle permanent `will-change: transform` across static elements; reserve layer promotion for actively animating elements only.
- **Background-tab pause**: listen to `visibilitychange` and set `data-page-hidden="true"` on `document.documentElement` so ambient CSS loops switch to `animation-play-state: paused` when the tab is inactive.

## 5. Choreography & state-transition checklist

Every interactive Ark UI screen should cover these state transitions cleanly:

1. **Navigation & active indicator**: rail and tab selection stripes animate along their axis via `transform: scaleY()` / `scaleX()` rather than snapping abruptly.
2. **Content & record switch**: changing a tab, record, or view triggers a brief (`160–220ms`) composited settle (`opacity` + `4–8px` directional `translate`) without delaying readability.
3. **Press & commitment**: controls provide immediate tactile press feedback (`:active`) aligned with the family's press vector; irreversible commits animate a bounded confirmation sweep and end in a stable committed state.
4. **Dialogs & overlays**: native `<dialog>` elements enter with a crisp `180–220ms` composited settle and subtle backdrop fade, close cleanly via `Escape` or Cancel, and return focus to a predictable trigger.
5. **Reduced-motion parity**: gate non-essential arrival/ambient animations behind `@media (prefers-reduced-motion: no-preference)` and provide a `@media (prefers-reduced-motion: reduce)` fallback that renders the final visible state immediately with zero loops, zero displacement, and full visual contrast for selection, focus, and error states.
