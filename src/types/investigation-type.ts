import type { Handler } from "@inglorious/engine"

import { getCase } from "@/data/cases/index.ts"
import { scoreCase } from "@/logic/scoring.ts"
import type {
  InvestigationEntity,
  PlayerDecision,
} from "@/types/investigation.ts"

/**
 * The investigation loop: start a case, inspect and flag evidence, pick a
 * decision, submit for a result, and exit back to case selection.
 *
 * Events: caseStart(caseId), evidenceInspect(id), evidenceFlagToggle(id),
 * decisionSelect(decision), caseSubmit, caseExit.
 * Notifies caseCompleted(result) for progression to pick up.
 */
const Investigation: {
  caseStart: Handler<InvestigationEntity, string>
  evidenceInspect: Handler<InvestigationEntity, string>
  evidenceFlagToggle: Handler<InvestigationEntity, string>
  decisionSelect: Handler<InvestigationEntity, PlayerDecision>
  caseSubmit: Handler<InvestigationEntity>
  caseExit: Handler<InvestigationEntity>
} = {
  caseStart(entity, caseId) {
    if (!getCase(caseId)) return

    entity.activeCaseId = caseId
    entity.status = "investigating"
    entity.inspectedIds = []
    entity.flaggedIds = []
    entity.selectedDecision = null
    entity.result = null
  },

  evidenceInspect(entity, evidenceId) {
    if (entity.status !== "investigating") return
    if (!hasEvidence(entity, evidenceId)) return
    if (!entity.inspectedIds.includes(evidenceId))
      entity.inspectedIds.push(evidenceId)
  },

  evidenceFlagToggle(entity, evidenceId) {
    if (entity.status !== "investigating") return
    // You can only flag what you have looked at.
    if (!entity.inspectedIds.includes(evidenceId)) return

    const index = entity.flaggedIds.indexOf(evidenceId)
    if (index === -1) entity.flaggedIds.push(evidenceId)
    else entity.flaggedIds.splice(index, 1)
  },

  decisionSelect(entity, decision) {
    if (entity.status !== "investigating") return
    entity.selectedDecision = decision
  },

  caseSubmit(entity, _, api) {
    const caseDef = getCase(entity.activeCaseId)
    if (entity.status !== "investigating" || !caseDef) return
    if (!entity.selectedDecision) return

    const result = scoreCase(
      caseDef,
      entity.flaggedIds,
      entity.selectedDecision,
    )
    entity.result = result
    entity.status = "completed"
    api.notify("caseCompleted", result)
  },

  caseExit(entity) {
    entity.activeCaseId = null
    entity.status = "idle"
    entity.inspectedIds = []
    entity.flaggedIds = []
    entity.selectedDecision = null
    entity.result = null
  },
}

function hasEvidence(entity: InvestigationEntity, evidenceId: string) {
  return Boolean(
    getCase(entity.activeCaseId)?.evidence.some((e) => e.id === evidenceId),
  )
}

export function createInvestigationEntity(): InvestigationEntity {
  return {
    id: "investigation",
    type: "investigation",
    activeCaseId: null,
    status: "idle",
    inspectedIds: [],
    flaggedIds: [],
    selectedDecision: null,
    result: null,
  }
}

export default Investigation
