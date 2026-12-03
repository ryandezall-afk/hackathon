import type { Handler, Render } from "@inglorious/engine"
import type { BaseEntity } from "@inglorious/store"
import { v } from "@inglorious/utils/v.js"
import type { Vector3 } from "@inglorious/utils/vector.js"

import { HEIGHT, WIDTH } from "@/constants.ts"
import { CAMPAIGN } from "@/data/campaign.ts"
import { getCase } from "@/data/cases/index.ts"
import type { InvestigationEntity } from "@/types/investigation.ts"

import {
  CASE_ROW,
  caseRowY,
  EVIDENCE_DETAIL_Y,
  EVIDENCE_PANEL,
  evidenceRowY,
  HEADER_H,
  hitTest,
  MESSAGE_PANEL,
  PAD,
  type Region,
  regionsFor,
} from "./layout.ts"

/**
 * The investigator's desk: draws whichever screen the investigation is on and
 * turns clicks into game events. Placeholder visuals using the design system
 * colours; the UI team can replace the render without touching game logic.
 */
export interface DeskEntity extends BaseEntity {
  position: Vector3
  /** UI-only: the evidence item whose details are open. */
  selectedEvidenceId: string | null
}

// Design system: 06 - Design System (Obsidian vault)
const C = {
  bg: "#0B1018",
  bg2: "#141D29",
  panel: "#172333",
  green: "#20C982",
  amber: "#E7A644",
  red: "#E65C62",
  text: "#F1F4F7",
  text2: "#9EAFBF",
}
const SANS = "Inter, Manrope, system-ui, sans-serif"
const MONO = "'JetBrains Mono', 'Space Mono', monospace"

const Desk: {
  render: Render<DeskEntity>
  mouseClick: Handler<DeskEntity, Vector3>
  evidenceInspect: Handler<DeskEntity, string>
  caseStart: Handler<DeskEntity>
  caseExit: Handler<DeskEntity>
} = {
  mouseClick(entity, position, api) {
    const inv = api.getEntity("investigation") as InvestigationEntity
    // The engine's positions are y-up from the bottom; the layout is y-down.
    const [x, , yUp] = position
    const hit = hitTest(
      regionsFor(inv, entity.selectedEvidenceId),
      x,
      HEIGHT - yUp,
    )
    if (hit) api.notify(hit.event, hit.payload)
  },

  evidenceInspect(entity, evidenceId) {
    entity.selectedEvidenceId = evidenceId
  },

  caseStart(entity) {
    entity.selectedEvidenceId = null
  },

  caseExit(entity) {
    entity.selectedEvidenceId = null
  },

  render(entity, ctx, api) {
    const inv = api.getEntity("investigation") as InvestigationEntity
    const regions = regionsFor(inv, entity.selectedEvidenceId)

    ctx.fillStyle = C.bg
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    drawHeader(ctx, inv)

    if (inv.status === "idle") drawDashboard(ctx)
    else if (inv.status === "investigating")
      drawInvestigation(ctx, inv, entity.selectedEvidenceId)
    else drawResults(ctx, inv)

    regions.forEach((r) => drawButton(ctx, r, inv))
  },
}

export function createDeskEntity(): DeskEntity {
  // z = HEIGHT puts the desk's origin at the canvas's top-left corner.
  return {
    id: "desk",
    type: "Desk",
    position: v(0, 0, HEIGHT),
    selectedEvidenceId: null,
  }
}

export default Desk

// --- Drawing helpers ---------------------------------------------------------

type Ctx = CanvasRenderingContext2D

function text(
  ctx: Ctx,
  value: string,
  x: number,
  y: number,
  opts: {
    size?: number
    color?: string
    font?: string
    bold?: boolean
    maxWidth?: number
    lineHeight?: number
    align?: CanvasTextAlign
  } = {},
): number {
  const {
    size = 16,
    color = C.text,
    font = SANS,
    bold = false,
    maxWidth,
    align = "left",
  } = opts
  const lineHeight = opts.lineHeight ?? Math.round(size * 1.4)
  ctx.fillStyle = color
  ctx.font = `${bold ? "bold " : ""}${size}px ${font}`
  ctx.textAlign = align
  ctx.textBaseline = "top"
  const lines = maxWidth ? wrap(ctx, value, maxWidth) : value.split("\n")
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight))
  return lines.length * lineHeight
}

function wrap(ctx: Ctx, value: string, maxWidth: number): string[] {
  return value.split("\n").flatMap((paragraph) => {
    const lines: string[] = []
    let line = ""
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line)
        line = word
      } else line = next
    }
    lines.push(line)
    return lines
  })
}

function panel(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = C.panel,
) {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, w, h)
}

function drawHeader(ctx: Ctx, inv: InvestigationEntity) {
  panel(ctx, 0, 0, WIDTH, HEADER_H, C.bg2)
  text(ctx, "SCI // SCAMQUEST", PAD, 18, {
    size: 18,
    color: C.green,
    font: MONO,
    bold: true,
  })
  const caseDef = getCase(inv.activeCaseId)
  const where =
    inv.status === "idle"
      ? "Case files"
      : `${caseDef?.title ?? ""}${inv.status === "completed" ? " — Debrief" : ""}`
  text(ctx, where, WIDTH - PAD, 18, {
    size: 16,
    color: C.text2,
    align: "right",
  })
}

function drawDashboard(ctx: Ctx) {
  text(ctx, "Choose a case, investigator.", PAD, HEADER_H + 32, {
    size: 24,
    bold: true,
  })
  CAMPAIGN.forEach((level, index) => {
    const y = caseRowY(index)
    const playable = Boolean(level.caseId)
    panel(ctx, CASE_ROW.x, y, CASE_ROW.w, CASE_ROW.h)
    text(
      ctx,
      `LEVEL ${level.level} · ${level.difficultyLabel.toUpperCase()}`,
      CASE_ROW.x + 20,
      y + 14,
      {
        size: 12,
        font: MONO,
        color: playable ? C.green : C.text2,
      },
    )
    text(ctx, level.title, CASE_ROW.x + 20, y + 32, {
      size: 20,
      bold: true,
      color: playable ? C.text : C.text2,
    })
    text(ctx, level.summary, CASE_ROW.x + 20, y + 58, {
      size: 13,
      color: C.text2,
    })
    if (!playable)
      text(ctx, "Coming soon", CASE_ROW.x + CASE_ROW.w - 20, y + 34, {
        size: 14,
        color: C.text2,
        align: "right",
        font: MONO,
      })
  })
}

function drawInvestigation(
  ctx: Ctx,
  inv: InvestigationEntity,
  selectedId: string | null,
) {
  const caseDef = getCase(inv.activeCaseId)
  if (!caseDef) return
  const m = MESSAGE_PANEL
  const inner = m.w - 40

  // Message panel
  panel(ctx, m.x, m.y, m.w, m.h)
  let y = m.y + 16
  text(ctx, "BRIEFING", m.x + 20, y, { size: 12, font: MONO, color: C.amber })
  y += 20
  y +=
    text(ctx, caseDef.briefing, m.x + 20, y, {
      size: 14,
      color: C.text2,
      maxWidth: inner,
    }) + 20

  const c = caseDef.content
  panel(ctx, m.x + 20, y, inner, m.y + m.h - y - 20, C.bg2)
  y += 16
  text(ctx, `${caseDef.type.toUpperCase()} · ${c.timestamp}`, m.x + 36, y, {
    size: 12,
    font: MONO,
    color: C.text2,
  })
  y += 22
  text(ctx, c.senderName, m.x + 36, y, { size: 16, bold: true })
  y += 22
  text(ctx, c.senderHandle, m.x + 36, y, {
    size: 14,
    font: MONO,
    color: C.text2,
  })
  y += 32
  if (c.subject)
    y +=
      text(ctx, c.subject, m.x + 36, y, {
        size: 16,
        bold: true,
        maxWidth: inner - 32,
      }) + 8
  y +=
    text(ctx, c.body, m.x + 36, y, {
      size: 16,
      maxWidth: inner - 32,
      lineHeight: 24,
    }) + 16
  c.links?.forEach((link) => {
    y +=
      text(ctx, `🔗 ${link.displayText}`, m.x + 36, y, {
        size: 14,
        font: MONO,
        color: C.green,
      }) + 6
  })

  // Evidence panel
  const e = EVIDENCE_PANEL
  panel(ctx, e.x, e.y, e.w, e.h)
  text(ctx, "EVIDENCE — click to inspect", e.x + 16, e.y + 16, {
    size: 12,
    font: MONO,
    color: C.amber,
  })
  caseDef.evidence.forEach((item, index) => {
    const flagged = inv.flaggedIds.includes(item.id)
    const inspected = inv.inspectedIds.includes(item.id)
    const marker = flagged ? "⚑" : inspected ? "✓" : "·"
    text(ctx, marker, e.x + e.w - 28, evidenceRowY(index) + 8, {
      size: 14,
      color: flagged ? C.red : inspected ? C.green : C.text2,
    })
  })

  const selected = caseDef.evidence.find((item) => item.id === selectedId)
  if (selected) {
    const dy = EVIDENCE_DETAIL_Y(caseDef.evidence.length)
    text(ctx, selected.label.toUpperCase(), e.x + 16, dy, {
      size: 12,
      font: MONO,
      color: C.text2,
    })
    text(ctx, selected.inspectionNote, e.x + 16, dy + 20, {
      size: 14,
      maxWidth: e.w - 32,
    })
  }

  text(
    ctx,
    `Red flags marked: ${inv.flaggedIds.length}`,
    e.x + e.w,
    m.y + m.h + 4,
    {
      size: 12,
      font: MONO,
      color: C.text2,
      align: "right",
    },
  )
}

function drawResults(ctx: Ctx, inv: InvestigationEntity) {
  const result = inv.result
  const caseDef = getCase(inv.activeCaseId)
  if (!result || !caseDef) return

  const ratingColor =
    result.rating === "S" || result.rating === "A"
      ? C.green
      : result.rating === "B"
        ? C.amber
        : C.red
  panel(ctx, PAD, HEADER_H + PAD, 220, 220)
  text(ctx, "RATING", PAD + 110, HEADER_H + PAD + 20, {
    size: 12,
    font: MONO,
    color: C.text2,
    align: "center",
  })
  text(ctx, result.rating, PAD + 110, HEADER_H + PAD + 44, {
    size: 110,
    bold: true,
    color: ratingColor,
    align: "center",
    font: MONO,
  })
  text(
    ctx,
    `${result.scorePercentage}% · +${result.xpEarned} XP`,
    PAD + 110,
    HEADER_H + PAD + 180,
    { size: 14, font: MONO, align: "center" },
  )

  const x = PAD + 220 + PAD
  const w = WIDTH - x - PAD
  let y = HEADER_H + PAD
  text(
    ctx,
    result.decisionCorrect ? "✓ Correct decision" : "✗ Not the best decision",
    x,
    y,
    {
      size: 22,
      bold: true,
      color: result.decisionCorrect ? C.green : C.red,
    },
  )
  y += 34
  text(
    ctx,
    `You chose: ${inv.selectedDecision ?? "—"}   ·   Best: ${caseDef.correctDecision}`,
    x,
    y,
    { size: 14, font: MONO, color: C.text2 },
  )
  y += 26
  y +=
    text(ctx, result.summaryFeedback, x, y, {
      size: 15,
      maxWidth: w,
      lineHeight: 22,
    }) + 18

  const section = (
    title: string,
    color: string,
    items: { label: string; explanation: string }[],
  ) => {
    if (!items.length) return
    text(ctx, title, x, y, { size: 12, font: MONO, color })
    y += 20
    items.forEach((item) => {
      y +=
        text(ctx, `${item.label}: ${item.explanation}`, x + 12, y, {
          size: 13,
          maxWidth: w - 12,
          lineHeight: 18,
        }) + 6
    })
    y += 10
  }
  section(
    `RED FLAGS FOUND (${result.foundRedFlags.length})`,
    C.green,
    result.foundRedFlags,
  )
  section(
    `RED FLAGS MISSED (${result.missedRedFlags.length})`,
    C.amber,
    result.missedRedFlags,
  )
  section(
    `WRONGLY FLAGGED (${result.falsePositives.length})`,
    C.red,
    result.falsePositives,
  )
}

function drawButton(ctx: Ctx, r: Region, inv: InvestigationEntity) {
  const isEvidenceRow = r.event === "evidenceInspect"
  const active =
    (r.event === "decisionSelect" && inv.selectedDecision === r.payload) ||
    (r.event === "evidenceFlagToggle" &&
      inv.flaggedIds.includes(String(r.payload)))
  const accent =
    r.event === "evidenceFlagToggle" || r.payload === "report" ? C.red : C.green

  ctx.save()
  ctx.globalAlpha = r.disabled ? 0.35 : 1
  ctx.fillStyle = active ? accent : isEvidenceRow ? C.bg2 : C.panel
  ctx.fillRect(r.x, r.y, r.w, r.h)
  if (!isEvidenceRow) {
    ctx.strokeStyle = accent
    ctx.lineWidth = 1.5
    ctx.strokeRect(r.x, r.y, r.w, r.h)
  }
  text(
    ctx,
    r.label,
    isEvidenceRow ? r.x + 12 : r.x + r.w / 2,
    r.y + r.h / 2 - 9,
    {
      size: isEvidenceRow ? 14 : 16,
      bold: !isEvidenceRow,
      color: active ? C.bg : C.text,
      align: isEvidenceRow ? "left" : "center",
    },
  )
  ctx.restore()
}
