/*
 * ScamQuest game state, held as Inglorious engine entities.
 *
 * - session:       which screen is showing, and the last case outcome
 * - investigation: the case being worked on (inspected, flagged, verdict)
 * - progress:      XP, ranks, achievements, case records, Daily Case results
 *
 * Every change is an engine event (see EVENTS). The UI only notifies events
 * and reads state; the rules themselves live in rules.ts.
 */
import type { Handler } from "@inglorious/engine"
import type { BaseEntity } from "@inglorious/store"

import {
  dailyCaseFor,
  dailyRecordFor,
  findDailyCase,
  isDateKey,
} from "./daily.ts"
import { CASES, findCase } from "./data/cases/index.ts"
import { DEPARTMENTS } from "./data/progression.ts"
import type { Decision, DepartmentId, Progress } from "./model.ts"
import {
  applyResult,
  isUnlocked,
  newProgress,
  type Outcome,
  scoreCase,
  type ScoredCase,
} from "./rules.ts"

export type Screen =
  | "boot"
  | "hq"
  | "department"
  | "investigation"
  | "results"
  | "dossier"
  | "resources"
  | "daily"

export interface SessionEntity extends BaseEntity {
  screen: Screen
  /** True once an agent has enlisted (or a save was loaded). */
  returning: boolean
  /**
   * The Daily Case day being played or just finished. Unset, the Daily
   * screen shows today. Kept so a case begun before midnight still shows its
   * result after it.
   */
  dailyKey?: string
  /** True while the boot screen asks to confirm erasing the saved agent. */
  confirmingNew?: boolean
  departmentId?: DepartmentId
  outcome?: Outcome
}

export interface InvestigationEntity extends BaseEntity {
  caseId: string | null
  /** Set when this is a Daily Case: the day it belongs to. */
  dailyKey?: string
  inspected: string[]
  flagged: string[]
  selected?: string
  verdictOpen: boolean
  verdict?: Decision
}

export interface ProgressEntity extends BaseEntity {
  progress: Progress
}

/** Every event the UI may notify, with its payload. */
export interface EventPayloads {
  agentEnlist: string
  screenGo: Screen
  newAgentAsk: void
  newAgentCancel: void
  departmentOpen: DepartmentId
  caseOpen: string
  /** Starts the Daily Case for a day ("2026-12-03"): today, from the UI. */
  dailyStart: string
  caseAbort: void
  evidenceInspect: string
  flagToggle: string
  verdictOpen: void
  verdictClose: void
  verdictPick: Decision
  verdictSubmit: void
  progressReset: void
  progressLoad: Progress
}

// Internal events, chained from the ones above.
interface CaseScored {
  caseId: string
  scored: ScoredCase
}

interface InvestigationStart {
  caseId: string
  dailyKey?: string
}

interface DailyScored {
  dailyKey: string
  caseId: string
  scored: ScoredCase
  flagged: string[]
}

/** Campaign cases first, then the Daily Case dataset. */
const anyCase = (id: string | null | undefined) =>
  findCase(id) ?? findDailyCase(id)

const progressOf = (api: Parameters<Handler<ProgressEntity>>[2]) =>
  (api.getEntity("progress") as ProgressEntity).progress

function departmentUnlocked(id: DepartmentId, progress: Progress) {
  const dept = DEPARTMENTS.find((d) => d.id === id)
  return Boolean(dept && isUnlocked(dept, progress, CASES))
}

// --- session -----------------------------------------------------------------

export const Session: {
  agentEnlist: Handler<SessionEntity, string>
  screenGo: Handler<SessionEntity, Screen>
  newAgentAsk: Handler<SessionEntity>
  newAgentCancel: Handler<SessionEntity>
  departmentOpen: Handler<SessionEntity, DepartmentId>
  caseOpen: Handler<SessionEntity, string>
  dailyStart: Handler<SessionEntity, string>
  dailyScored: Handler<SessionEntity, DailyScored>
  caseAbort: Handler<SessionEntity>
  outcomeReady: Handler<SessionEntity, Outcome>
  progressReset: Handler<SessionEntity>
  progressLoad: Handler<SessionEntity, Progress>
} = {
  agentEnlist(entity, codename) {
    if (!codename.trim()) return
    entity.screen = "hq"
    entity.returning = true
  },

  screenGo(entity, screen) {
    if (screen === "investigation" || screen === "results") return
    if (screen !== "boot" && !entity.returning) return
    entity.screen = screen
    entity.confirmingNew = false
    entity.dailyKey = undefined
  },

  // Starting over is confirmed on the boot screen; confirming notifies
  // progressReset, which erases the saved agent.
  newAgentAsk(entity) {
    if (entity.screen === "boot" && entity.returning)
      entity.confirmingNew = true
  },

  newAgentCancel(entity) {
    entity.confirmingNew = false
  },

  departmentOpen(entity, id, api) {
    if (!departmentUnlocked(id, progressOf(api))) return
    entity.screen = "department"
    entity.departmentId = id
  },

  caseOpen(entity, caseId, api) {
    const caseFile = findCase(caseId)
    if (!caseFile) return
    if (!departmentUnlocked(caseFile.departmentId, progressOf(api))) return
    entity.screen = "investigation"
    entity.departmentId = caseFile.departmentId
    entity.dailyKey = undefined
    api.notify("investigationStart", { caseId })
  },

  // One attempt a day: a day that already has a result can't be replayed.
  dailyStart(entity, dailyKey, api) {
    if (!entity.returning || !isDateKey(dailyKey)) return
    if (progressOf(api).daily[dailyKey]) return
    entity.screen = "investigation"
    entity.dailyKey = dailyKey
    api.notify("investigationStart", {
      caseId: dailyCaseFor(dailyKey).id,
      dailyKey,
    })
  },

  dailyScored(entity, { dailyKey }) {
    entity.screen = "daily"
    entity.dailyKey = dailyKey
  },

  caseAbort(entity, _, api) {
    const inv = api.getEntity("investigation") as InvestigationEntity
    if (inv.dailyKey) {
      entity.screen = "daily"
      entity.dailyKey = undefined
      return
    }
    entity.screen = "department"
    entity.departmentId =
      findCase(inv.caseId)?.departmentId ?? entity.departmentId
  },

  outcomeReady(entity, outcome) {
    entity.screen = "results"
    entity.outcome = outcome
    entity.departmentId = findCase(outcome.result.caseId)?.departmentId
  },

  progressReset(entity) {
    entity.screen = "boot"
    entity.returning = false
    entity.confirmingNew = false
    entity.departmentId = undefined
    entity.outcome = undefined
    entity.dailyKey = undefined
  },

  progressLoad(entity, progress) {
    entity.returning = Boolean(progress.codename)
  },
}

// --- investigation -----------------------------------------------------------

function clear(entity: InvestigationEntity) {
  entity.caseId = null
  entity.inspected = []
  entity.flagged = []
  entity.selected = undefined
  entity.verdictOpen = false
  entity.verdict = undefined
  entity.dailyKey = undefined
}

const active = (entity: InvestigationEntity) => anyCase(entity.caseId)

export const Investigation: {
  investigationStart: Handler<InvestigationEntity, InvestigationStart>
  evidenceInspect: Handler<InvestigationEntity, string>
  flagToggle: Handler<InvestigationEntity, string>
  verdictOpen: Handler<InvestigationEntity>
  verdictClose: Handler<InvestigationEntity>
  verdictPick: Handler<InvestigationEntity, Decision>
  verdictSubmit: Handler<InvestigationEntity>
  caseAbort: Handler<InvestigationEntity>
  progressReset: Handler<InvestigationEntity>
} = {
  investigationStart(entity, { caseId, dailyKey }) {
    clear(entity)
    entity.caseId = caseId
    entity.dailyKey = dailyKey
  },

  evidenceInspect(entity, id) {
    if (!active(entity)?.hotspots[id]) return
    entity.selected = id
    if (!entity.inspected.includes(id)) entity.inspected.push(id)
  },

  flagToggle(entity, id) {
    // You can only flag what you have looked at.
    if (!entity.inspected.includes(id)) return
    const index = entity.flagged.indexOf(id)
    if (index === -1) entity.flagged.push(id)
    else entity.flagged.splice(index, 1)
  },

  verdictOpen(entity) {
    if (active(entity)) entity.verdictOpen = true
  },

  verdictClose(entity) {
    entity.verdictOpen = false
  },

  verdictPick(entity, decision) {
    if (entity.verdictOpen) entity.verdict = decision
  },

  verdictSubmit(entity, _, api) {
    const caseFile = active(entity)
    if (!caseFile || !entity.verdict) return
    const scored = scoreCase(caseFile, entity.flagged, entity.verdict)
    if (entity.dailyKey)
      api.notify("dailyScored", {
        dailyKey: entity.dailyKey,
        caseId: caseFile.id,
        scored,
        flagged: [...entity.flagged],
      } satisfies DailyScored)
    else api.notify("caseScored", { caseId: caseFile.id, scored })
    clear(entity)
  },

  caseAbort: clear,
  progressReset: clear,
}

// --- progress ----------------------------------------------------------------

export const ProgressType: {
  agentEnlist: Handler<ProgressEntity, string>
  caseScored: Handler<ProgressEntity, CaseScored>
  dailyScored: Handler<ProgressEntity, DailyScored>
  progressReset: Handler<ProgressEntity>
  progressLoad: Handler<ProgressEntity, Progress>
} = {
  agentEnlist(entity, codename) {
    const name = codename.trim().slice(0, 18)
    if (name) entity.progress.codename = name
  },

  caseScored(entity, { caseId, scored }, api) {
    const caseFile = findCase(caseId)
    if (!caseFile) return
    const outcome = applyResult(entity.progress, caseFile, scored)
    entity.progress = outcome.progress
    api.notify("outcomeReady", outcome)
  },

  // Daily results are kept apart: no XP, no campaign records or achievements.
  dailyScored(entity, { dailyKey, caseId, scored, flagged }) {
    const caseFile = findDailyCase(caseId)
    if (!caseFile || entity.progress.daily[dailyKey]) return
    entity.progress = {
      ...entity.progress,
      daily: {
        ...entity.progress.daily,
        [dailyKey]: dailyRecordFor(dailyKey, caseFile, scored, flagged),
      },
    }
  },

  progressReset(entity) {
    entity.progress = newProgress()
  },

  progressLoad(entity, progress) {
    entity.progress = { ...newProgress(), ...progress }
  },
}
