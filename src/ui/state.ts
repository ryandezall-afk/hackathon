/*
 * The view of the game state that the screens render.
 *
 * The state itself lives in the Inglorious engine (src/game/entities.ts);
 * `viewOf` turns those entities into the UiState shape the screens expect.
 */
import { dateKey, findDailyCase } from "@/game/daily.ts"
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
  /** Set when this is a Daily Case. */
  dailyKey?: string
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
  /** Today's local date key, for the Daily Case. */
  today?: string
  /** The Daily Case day to show, when it isn't today (see SessionEntity). */
  dailyKey?: string
}

export interface GameEntities {
  session: SessionEntity
  investigation: InvestigationEntity
  progress: ProgressEntity
}

/** `today` is the local date key ("2026-12-03"), worked out by the caller. */
export function viewOf(
  { session, investigation: inv, progress }: GameEntities,
  today = dateKey(new Date()),
): UiState {
  return {
    screen: session.screen,
    progress: progress.progress,
    returning: session.returning,
    confirmingNew: Boolean(session.confirmingNew),
    departmentId: session.departmentId,
    outcome: session.outcome,
    today,
    dailyKey: session.dailyKey,
    investigation: inv.caseId
      ? {
          caseId: inv.caseId,
          dailyKey: inv.dailyKey,
          flagged: new Set(inv.flagged),
          inspected: new Set(inv.inspected),
          selected: inv.selected,
          verdictOpen: inv.verdictOpen,
          verdict: inv.verdict,
        }
      : undefined,
  }
}

/** A campaign case or a Daily Case, by id. */
export function caseById(id: string): CaseFile {
  const found = CASES.find((c) => c.id === id) ?? findDailyCase(id)
  if (!found) throw new Error(`Unknown case ${id}`)
  return found
}

export function departmentById(id: DepartmentId): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0]
}

export function casesIn(id: DepartmentId): CaseFile[] {
  return CASES.filter((c) => c.departmentId === id)
}
