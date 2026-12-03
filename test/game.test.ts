import { createGame } from "@inglorious/engine/test.js"
import { beforeEach, describe, expect, test } from "vitest"

import { regionsFor } from "@/canvas/layout.ts"
import { HEIGHT } from "@/constants.ts"
import parcelFee from "@/data/cases/case-001-parcel-fee.ts"
import gameConfig from "@/game.ts"
import { ratingFor, scoreCase } from "@/logic/scoring.ts"
import type { DeskEntity, InvestigationEntity } from "#types"

const RED_FLAGS = parcelFee.evidence.filter((e) => e.isRedFlag).map((e) => e.id)

describe("investigation loop", () => {
  let game: ReturnType<typeof createGame>
  const inv = () => game.entity<InvestigationEntity>("investigation")

  /** Click the centre of a region, the way the browser would. */
  const click = (regionId: string) => {
    const desk = game.entity<DeskEntity>("desk")
    const region = regionsFor(inv(), desk.selectedEvidenceId).find(
      (r) => r.id === regionId,
    )
    if (!region) throw new Error(`no region ${regionId} on this screen`)
    const x = region.x + region.w / 2
    const y = region.y + region.h / 2
    return game.notify("mouseClick", [x, 0, HEIGHT - y]).step(2)
  }

  beforeEach(() => {
    game = createGame(gameConfig)
  })

  test("starts on case selection", () => {
    game.check(inv().status === "idle", "no case is open")
  })

  test("plays case 001 from start to debrief by clicking", () => {
    click("start-case-001")
    game.check(inv().status === "investigating", "the case opens")
    game.check(inv().activeCaseId === "case-001", "it is the parcel fee case")

    for (const id of RED_FLAGS) {
      click(`evidence-${id}`)
      click("flag-toggle")
    }
    game.check(
      inv().flaggedIds.length === RED_FLAGS.length,
      "all red flags marked",
    )

    click("decision-report")
    game.check(inv().selectedDecision === "report", "report is selected")

    click("submit")
    game.check(inv().status === "completed", "the case is closed")
    game.check(inv().result?.rating === "S", "a perfect investigation earns S")
    game.check(inv().result?.xpEarned === parcelFee.baseXp, "and full XP")

    click("back")
    game.check(inv().status === "idle", "back to case selection")
  })

  test("can't flag evidence before inspecting it", () => {
    game.notify("caseStart", "case-001").step(2)
    game.notify("evidenceFlagToggle", "e-link").step(2)
    game.check(inv().flaggedIds.length === 0, "nothing is flagged")
  })

  test("can't submit without a decision", () => {
    game.notify("caseStart", "case-001").step(2)
    game.notify("caseSubmit").step(2)
    game.check(inv().status === "investigating", "still investigating")
  })

  test("ignores unknown cases", () => {
    game.notify("caseStart", "case-999").step(2)
    game.check(inv().status === "idle", "still on case selection")
  })
})

describe("scoring", () => {
  test("wrong decision and no flags is a D", () => {
    const result = scoreCase(parcelFee, [], "trust")
    expect(result.decisionCorrect).toBe(false)
    expect(result.rating).toBe("D")
  })

  test("safe items flagged count as false positives", () => {
    const result = scoreCase(parcelFee, [...RED_FLAGS, "e-tracking"], "report")
    if (result.falsePositives.length !== 1)
      throw new Error("expected 1 false positive")
    if (result.scorePercentage !== 90)
      throw new Error(`got ${result.scorePercentage}`)
  })

  test("rating thresholds", () => {
    const ratings = [100, 90, 89, 75, 60, 40, 39].map(ratingFor).join("")
    if (ratings !== "SSAABCD") throw new Error(ratings)
  })
})
