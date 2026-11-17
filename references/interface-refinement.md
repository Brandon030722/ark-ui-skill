# Task-first interface refinement

Use this reference on a new design or when iterating an existing Ark or Terra interface. The product recipe or faction evidence determines the visual identity. The refinement method draws on [OJO App UI/UX Best Practices](https://github.com/touchine-ojo/OJO-Design-Skills/tree/3ef911afdc605395a9d74b39eacd0298b70960f9/skills/app-ui-ux-best-practices).

## Decide from the task and evidence

1. Identify the user, the decision, and what changes after the action. For a rework, exercise that flow and capture the starting state at a common desktop and portrait width.
2. Translate the evidence into observable decisions about energy, finish, density, weight, and seriousness. Record the choices that visibly affect the screen, such as an unshadowed court document, a high-contrast compact control desk, or an oversized party switch with a short mechanical offset.
3. Give the dominant material a bounded responsibility. A dossier fold can open provenance, cloth stitching can mark a route constraint, and an equipment chamfer can frame a lock. Keep surrounding text and navigation readable when the material treatment is hidden.
4. Place the task's information and commitment in the composition before styling controls. Reserve one stable surface for each value and put optional evidence in a disclosure reachable from that value. Use the same ownership when adapting to portrait.

## Verify control behavior

- Map applicable idle, hover, press, keyboard focus, disabled, busy, success, and error states. Include a stable indication of selection. If the underlying task has no asynchronous or failure path, leave those states out.
- Tie blocked states to the exact prerequisite, and keep the reason visible near the action. Confirm irreversible or consequential actions with a summary of the selected record and an explicit cancel path. Return focus to a useful entry point when the overlay closes.
- Let motion confirm an actual action, guide the next step, maintain context, or express the material. Compare the final state with reduced motion. Tune travel and easing to the material and avoid running unowned decorative loops.
- Read the screen without color and then at a narrow viewport. Check that the user can identify the current selection, follow the reading order, operate the main controls with a keyboard, and find the exact result or recovery path.

## Reference examples

| Identity | Spatial decision | Observable state |
| --- | --- | --- |
| Ark | Access queue along the command board | Held routes show the blocker. Confirmation updates the selected route. |
| Endfield | Transfer ledger and route alternatives below the heading | Reserve and load are tied to the selected destination. |
| Ex Astris | Centered folio above an arched chronology | Stepping through the journey changes the date, weather, and notes. |
| POPUCOM | Party stage with rounded challenge tiles | Readiness is reversible and the active challenge is visibly marked. |
| Corporate | Flat case-study index under an editorial heading | Project, studio, and career views have distinct content. |
| Terra | Use the selected faction's spatial and interaction profiles | The route, case, instrument or shipment owns the choice, prerequisite, and result. |

Use the project's existing language, type system, components, and implementation stack where they support the direction. Adapt OJO's evaluation method to the chosen evidence and task.
