/*
 * The view of the game state that the screens render.
 *
 * The state itself lives in the Inglorious engine (src/game/entities.ts);
 * `viewOf` turns those entities into the UiState shape the screens expect.
 */
import { CASES } from "@/game/data/cases/index.ts"
import { DEPARTMENTS } from "@/game/data/progression.ts"
import type {
  InvestigationEntity,
  ProgressEntity,
  Screen,
  SessionEntity,
} from "@/game/entities.ts"
import type {
  CaseFile,
  Decision,
  Department,
  DepartmentId,
  Progress,
} from "@/game/model.ts"
import type { Outcome } from "@/game/rules.ts"

export type { Screen }

export interface Investigation {
  caseId: string
  flagged: Set<string>
  inspected: Set<string>
  selected?: string
  verdictOpen: boolean
  verdict?: Decision
}

export interface UiState {
  screen: Screen
  progress: Progress
  returning: boolean
  /** The boot screen is asking to confirm erasing the saved agent. */
  confirmingNew?: boolean
  departmentId?: DepartmentId
  investigation?: Investigation
  outcome?: Outcome
}

export interface GameEntities {
  session: SessionEntity
  investigation: InvestigationEntity
  progress: ProgressEntity
}

export function viewOf({
  session,
  investigation: inv,
  progress,
}: GameEntities): UiState {
  return {
    screen: session.screen,
    progress: progress.progress,
    returning: session.returning,
    confirmingNew: Boolean(session.confirmingNew),
    departmentId: session.departmentId,
    outcome: session.outcome,
    investigation: inv.caseId
      ? {
          caseId: inv.caseId,
          flagged: new Set(inv.flagged),
          inspected: new Set(inv.inspected),
          selected: inv.selected,
          verdictOpen: inv.verdictOpen,
          verdict: inv.verdict,
        }
      : undefined,
  }
}

export function caseById(id: string): CaseFile {
  const found = CASES.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown case ${id}`)
  return found
}

export function departmentById(id: DepartmentId): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0]
}

export function casesIn(id: DepartmentId): CaseFile[] {
  return CASES.filter((c) => c.departmentId === id)
}
