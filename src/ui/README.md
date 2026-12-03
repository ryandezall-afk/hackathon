# ScamQuest UI (Developer 2)

The interface and visual design for ScamQuest. Run `pnpm dev` and open the page.

## Screens

| Screen                      | File                       |
| --------------------------- | -------------------------- |
| Boot / enlist codename      | `screens/boot.ts`          |
| Headquarters dashboard      | `screens/hq.ts`            |
| Department case list        | `screens/hq.ts`            |
| Investigation workstation   | `screens/investigation.ts` |
| Verdict dialog              | `screens/investigation.ts` |
| Case report (results)       | `screens/results.ts`       |
| Dossier (ranks, mastery...) | `screens/dossier.ts`       |
| Evidence viewers            | `components/artifacts.ts`  |

The design system (colours, type, components) is in `public/scamquest.css`. It follows the Visual Direction in GamePlan.md: navy and charcoal surfaces, a cyber-green primary, amber warnings, red threats, and monospace type for technical data.

## What is mocked (for other team members)

Everything in `mock/` is a placeholder that exists only so the screens can be clicked through. Replace it and keep the shapes in `model.ts`:

- `mock/cases.ts`: 3 sample cases (email, listing, chat). **Developers 3 and 4**
- `mock/adapter.ts`: scoring, XP, ranks, unlocks, mastery. **Developers 3 and 4**
- `mock/progression.ts`: rank names, XP thresholds, achievements. **Developer 4**
- Progress is kept in memory only; nothing is saved. **Developer 1 / 4**

## Writing evidence

Any artifact text can mark an inspectable detail with `[[id|visible text]]`, where `id` is a key in the case's `hotspots`. The UI renders it as a clickable detail that can be flagged.
