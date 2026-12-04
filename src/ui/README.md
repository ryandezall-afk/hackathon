# ScamQuest UI (Developer 2)

The interface and visual design for ScamQuest. Run `pnpm dev` and open the page.

## Screens

| Screen                                                 | File                       |
| ------------------------------------------------------ | -------------------------- |
| Boot / enlist codename                                 | `screens/boot.ts`          |
| Headquarters dashboard                                 | `screens/hq.ts`            |
| Department case list                                   | `screens/hq.ts`            |
| Investigation workstation                              | `screens/investigation.ts` |
| Verdict dialog                                         | `screens/investigation.ts` |
| Case report (results)                                  | `screens/results.ts`       |
| Profile (rank track, mastery, achievements, save data) | `screens/dossier.ts`       |
| Resources (official sources, field notes)              | `screens/resources.ts`     |
| Evidence viewers                                       | `components/artifacts.ts`  |

The design system (colours, type, components) is in `public/scamquest.css`. It follows the Visual Direction in GamePlan.md: navy and charcoal surfaces, a cyber-green primary, amber warnings, red threats, and monospace type for technical data.

## How the UI talks to the game

The game runs on the Inglorious engine (`src/game/`). The UI doesn't hold game state:

1. A click calls `send(event, payload)` in `app.ts`, which notifies the engine and applies the event at once.
2. The engine entities (`session`, `investigation`, `progress` in `src/game/entities.ts`) update.
3. `viewOf` in `state.ts` turns those entities into the `UiState` the screens render.

Progress is saved to `localStorage` (`scamquest.save.v1`) whenever it changes. Players can also export and import a `.json` save file from the Profile screen. Every save is validated by `parseSave` in `src/game/save.ts`.

The look follows the team reference images: the "Reference style pass" section at the end of `public/scamquest.css` adds the sidebar shell, display font (Rajdhani), framed panels, badges, rank track and achievement shields.

| What                             | Where                          |
| -------------------------------- | ------------------------------ |
| Case format (master)             | `src/game/model.ts`            |
| Cases, one file each             | `src/game/data/cases/`         |
| Departments, ranks, achievements | `src/game/data/progression.ts` |
| Scoring, XP, unlocks, mastery    | `src/game/rules.ts`            |
| Engine entities and events       | `src/game/entities.ts`         |

## Writing evidence

Any artifact text, including email attachments, can mark an inspectable detail with `[[id|visible text]]`, where `id` is a key in the case's `hotspots`. The UI renders it as a clickable detail that can be flagged. A test checks that every marked id has a hotspot and every hotspot is marked.
