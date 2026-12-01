# Changelog

## Unreleased

- Added a dedicated motion and interaction performance contract (`references/motion-performance.md`) and expanded `ark-ui.tokens.json` with per-family easing curves, tactile press vectors, semantic timing budgets, and GPU-composited performance guardrails.
- Upgraded the vanilla starter, React component kit, product showcases, and Terra faction starter to eliminate paint-heavy `box-shadow`/`clip-path`/`color` loop animations, remove scroll-time `getBoundingClientRect()` polling and forced synchronous reflows (`offsetWidth`), fix primary-action press double-shift and rapid-click timer races, pause ambient loops when tabs are hidden, and add `touch-action: manipulation`, `@media (hover: hover)` gating, `contain`/`content-visibility`, and crisp dialog/tab/record transitions.
- Extended `scripts/audit-ark-ui.mjs` and `packs/terra-faction-ui/scripts/audit-faction-ui.mjs` to flag non-composited keyframes, `transition: all`, and forced synchronous reflow restarts.
- Extended OJO-style main-flow interactions to all 17 studies. Ark shows a route hold and its cause, Endfield compares live transfer constraints, Ex Astris exposes a dated chronology, POPUCOM retains the active challenge in keyboard flow, and Corporate opens the selected project case.
- Added faction-specific readiness signals and cancellable confirmations to the twelve Terra primary actions. Blockers, decision summaries and committed states use each faction's live values. Added browser coverage for all seventeen flows at desktop and phone widths.
- Rebuilt the POPUCOM lobby around an interactive course and party roster. Route switches update the checkpoint and clear readiness for the previous course. Readiness and keyboard focus both have visible state cues.
- Applied OJO-style feedback to Terra control labs with explicit validation, blocked and busy explanations, and a written state that stays tied to the submitted values.
- Added eight browser-shot promotional graphics covering the seventeen studies, control states, responsive POPUCOM, and a same-viewport before/after comparison.
- Integrated the twelve Terra faction recipes, tokens, starter and audits into the Ark UI repository. The root Ark UI skill now routes named factions through the faction pack.
- Adapted OJO’s evidence-derived register, material behavior, state coverage, and visual audit into a shared design refinement guide.
- Reworked the five original Ark UI samples with task-specific layouts, selectable records, and real alternate views. Added route and transfer confirmation, journey progression, and reversible party readiness.
- Ported the Terra showcase with its 24 bespoke controls and traditional control labs. Added direct faction and depth links, task labels and material cues in the picker, native keyboard-accessible dialogs, and a compact mobile controls entry. Replaced interaction-description badges with live task state.
- Added a local catalog and a static build for both collections.
