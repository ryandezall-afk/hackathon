import type { GameConfig } from "@inglorious/engine"

import Desk, { createDeskEntity } from "./canvas/desk.ts"
import { HEIGHT, WIDTH } from "./constants.ts"
import Investigation, {
  createInvestigationEntity,
} from "./types/investigation-type.ts"

export default {
  types: {
    investigation: Investigation,
    Desk,
  },

  entities: {
    game: {
      type: "Game",
      devMode: true,
      size: [WIDTH, HEIGHT, 0],
      backgroundColor: "#0B1018",
    },
    investigation: createInvestigationEntity(),
    desk: createDeskEntity(),
  },
} satisfies GameConfig
