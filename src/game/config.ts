import type { GameConfig } from "@inglorious/engine"

import {
  Investigation,
  type InvestigationEntity,
  type ProgressEntity,
  ProgressType,
  Session,
  type SessionEntity,
} from "./entities.ts"
import { newProgress } from "./rules.ts"

/**
 * The ScamQuest game for the Inglorious engine. There is no canvas renderer:
 * the DOM UI in src/ui reads these entities and notifies events.
 * A fresh config each call, because the engine takes ownership of it.
 */
export function createGameConfig() {
  const session: SessionEntity = {
    id: "session",
    type: "Session",
    screen: "boot",
    returning: false,
  }
  const investigation: InvestigationEntity = {
    id: "investigation",
    type: "Investigation",
    caseId: null,
    inspected: [],
    flagged: [],
    verdictOpen: false,
  }
  const progress: ProgressEntity = {
    id: "progress",
    type: "Progress",
    progress: newProgress(),
  }

  return {
    types: { Session, Investigation, Progress: ProgressType },
    entities: {
      game: { type: "Game", size: [1280, 720], devMode: false },
      session,
      investigation,
      progress,
    },
  } satisfies GameConfig
}
