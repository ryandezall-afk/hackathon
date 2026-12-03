import { HEIGHT, WIDTH } from "@/constants.ts"
import { CAMPAIGN } from "@/data/campaign.ts"
import { getCase } from "@/data/cases/index.ts"
import type {
  InvestigationEntity,
  PlayerDecision,
} from "@/types/investigation.ts"

/**
 * Where every clickable thing sits on each screen, in canvas pixels (y down).
 * The renderer draws these and the click handler hit-tests them, so a button
 * can never be drawn in one place and clicked in another.
 *
 * Placeholder layout: the UI team can replace it freely.
 */
export interface Region {
  id: string
  x: number
  y: number
  w: number
  h: number
  label: string
  event: string
  payload?: unknown
  disabled?: boolean
}

export const PAD = 24
export const HEADER_H = 56
export const DECISIONS: PlayerDecision[] = [
  "trust",
  "investigate",
  "ignore",
  "report",
]

export const MESSAGE_PANEL = { x: PAD, y: HEADER_H + PAD, w: 740, h: 480 }
export const EVIDENCE_PANEL = {
  x: MESSAGE_PANEL.x + MESSAGE_PANEL.w + PAD,
  y: MESSAGE_PANEL.y,
  w: WIDTH - (MESSAGE_PANEL.x + MESSAGE_PANEL.w + PAD) - PAD,
  h: MESSAGE_PANEL.h,
}
const EVIDENCE_ROW_H = 36
const BUTTON_H = 48
const BOTTOM_Y = HEIGHT - PAD - BUTTON_H

export function regionsFor(
  inv: InvestigationEntity,
  selectedEvidenceId: string | null,
): Region[] {
  if (inv.status === "idle") return dashboardRegions()
  if (inv.status === "completed") return resultsRegions()
  return investigationRegions(inv, selectedEvidenceId)
}

export const CASE_ROW = { x: PAD, y: HEADER_H + 96, w: WIDTH - PAD * 2, h: 84 }
const CASE_ROW_GAP = 12

function dashboardRegions(): Region[] {
  return CAMPAIGN.flatMap((level, index) => {
    if (!level.caseId) return []
    return [
      {
        id: `start-${level.caseId}`,
        x: CASE_ROW.x + CASE_ROW.w - 180,
        y: CASE_ROW.y + index * (CASE_ROW.h + CASE_ROW_GAP) + 18,
        w: 160,
        h: CASE_ROW.h - 36,
        label: "Open case",
        event: "caseStart",
        payload: level.caseId,
      },
    ]
  })
}

export function caseRowY(index: number) {
  return CASE_ROW.y + index * (CASE_ROW.h + CASE_ROW_GAP)
}

export function evidenceRowY(index: number) {
  return EVIDENCE_PANEL.y + 48 + index * EVIDENCE_ROW_H
}

export const EVIDENCE_DETAIL_Y = (count: number) => evidenceRowY(count) + 16

function investigationRegions(
  inv: InvestigationEntity,
  selectedEvidenceId: string | null,
): Region[] {
  const caseDef = getCase(inv.activeCaseId)
  if (!caseDef) return []

  const evidenceRows: Region[] = caseDef.evidence.map((item, index) => ({
    id: `evidence-${item.id}`,
    x: EVIDENCE_PANEL.x + 12,
    y: evidenceRowY(index),
    w: EVIDENCE_PANEL.w - 24,
    h: EVIDENCE_ROW_H - 4,
    label: item.label,
    event: "evidenceInspect",
    payload: item.id,
  }))

  const flagButton: Region[] = selectedEvidenceId
    ? [
        {
          id: "flag-toggle",
          x: EVIDENCE_PANEL.x + 12,
          y: EVIDENCE_PANEL.y + EVIDENCE_PANEL.h - 12 - 40,
          w: EVIDENCE_PANEL.w - 24,
          h: 40,
          label: inv.flaggedIds.includes(selectedEvidenceId)
            ? "Remove red flag"
            : "Mark as red flag",
          event: "evidenceFlagToggle",
          payload: selectedEvidenceId,
        },
      ]
    : []

  const decisionW = 170
  const decisions: Region[] = DECISIONS.map((decision, index) => ({
    id: `decision-${decision}`,
    x: PAD + index * (decisionW + 12),
    y: BOTTOM_Y,
    w: decisionW,
    h: BUTTON_H,
    label: decision[0].toUpperCase() + decision.slice(1),
    event: "decisionSelect",
    payload: decision,
  }))

  const submit: Region = {
    id: "submit",
    x: WIDTH - PAD - 220,
    y: BOTTOM_Y,
    w: 220,
    h: BUTTON_H,
    label: "Submit verdict",
    event: "caseSubmit",
    disabled: !inv.selectedDecision,
  }

  return [...evidenceRows, ...flagButton, ...decisions, submit]
}

function resultsRegions(): Region[] {
  return [
    {
      id: "back",
      x: WIDTH - PAD - 220,
      y: BOTTOM_Y,
      w: 220,
      h: BUTTON_H,
      label: "Back to cases",
      event: "caseExit",
    },
  ]
}

export function hitTest(regions: Region[], x: number, y: number) {
  return regions.find(
    (r) =>
      !r.disabled && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h,
  )
}
