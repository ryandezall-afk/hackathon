import { createGame } from "@inglorious/engine/test.js"
import { beforeEach, describe, expect, test } from "vitest"

import { createGameConfig } from "@/game/config.ts"
import { CASES, findCase } from "@/game/data/cases/index.ts"
import { DEPARTMENTS, RANKS } from "@/game/data/progression.ts"
import type {
  InvestigationEntity,
  ProgressEntity,
  SessionEntity,
} from "@/game/entities.ts"
import type { CaseFile } from "@/game/model.ts"
import { applyResult, newProgress, ratingFor, scoreCase } from "@/game/rules.ts"
import { parseSave, serializeSave } from "@/game/save.ts"

const redFlagsOf = (c: CaseFile) =>
  Object.entries(c.hotspots)
    .filter(([, h]) => h.isRedFlag)
    .map(([id]) => id)

describe("engine game loop", () => {
  let game: ReturnType<typeof createGame>
  const session = () => game.entity<SessionEntity>("session")
  const inv = () => game.entity<InvestigationEntity>("investigation")
  const progress = () => game.entity<ProgressEntity>("progress").progress
  const send = (event: string, payload?: unknown) =>
    game.notify(event, payload).step()

  beforeEach(() => {
    game = createGame(createGameConfig())
    send("agentEnlist", "Falcon")
  })

  test("enlisting names the agent and opens headquarters", () => {
    game.check(progress().codename === "Falcon", "the codename is saved")
    game.check(session().screen === "hq", "headquarters is showing")
  })

  test("plays level 1 perfectly from start to report", () => {
    const level1 = CASES[0]
    send("caseOpen", level1.id)
    game.check(session().screen === "investigation", "the case opens")

    for (const id of redFlagsOf(level1)) {
      send("evidenceInspect", id)
      send("flagToggle", id)
    }
    send("verdictOpen")
    send("verdictPick", level1.correctDecision)
    send("verdictSubmit")

    game.check(session().screen === "results", "the report shows")
    game.check(session().outcome?.result.rating === "S", "a perfect case is S")
    game.check(progress().xp === level1.xp, "full XP is earned")
    game.check(
      ["first-case", "eagle-eye", "s-rank"].every((a) =>
        progress().achievements.includes(a),
      ),
      "and the matching achievements",
    )
    game.check(inv().caseId === null, "the investigation is cleared")
  })

  test("can't flag a detail before inspecting it", () => {
    send("caseOpen", CASES[0].id)
    send("flagToggle", redFlagsOf(CASES[0])[0])
    game.check(inv().flagged.length === 0, "nothing is flagged")
  })

  test("can't submit without a verdict", () => {
    send("caseOpen", CASES[0].id)
    send("verdictOpen")
    send("verdictSubmit")
    game.check(session().screen === "investigation", "still investigating")
  })

  test("locked departments can't be opened", () => {
    const locked = CASES.find((c) => c.departmentId === "marketplace-crimes")!
    send("caseOpen", locked.id)
    game.check(session().screen === "hq", "the case stays closed")
    send("departmentOpen", "marketplace-crimes")
    game.check(session().screen === "hq", "and so does its department")
  })

  test("closing a case unlocks the next department", () => {
    send("caseOpen", CASES[0].id)
    send("verdictOpen")
    send("verdictPick", "report")
    send("verdictSubmit")
    send("departmentOpen", "marketplace-crimes")
    game.check(session().screen === "department", "the department opens")
  })

  test("leaving a case returns to its department", () => {
    send("caseOpen", CASES[0].id)
    send("caseAbort")
    game.check(session().screen === "department", "back to the department")
    game.check(inv().caseId === null, "the investigation is cleared")
  })

  test("starting a new agent asks first, and can be cancelled", () => {
    send("screenGo", "boot")
    send("newAgentAsk")
    game.check(session().confirmingNew === true, "the warning shows")
    send("newAgentCancel")
    game.check(session().confirmingNew === false, "the warning closes")
    game.check(progress().codename === "Falcon", "the agent is kept")
  })

  test("confirming a new agent erases the old one", () => {
    send("screenGo", "boot")
    send("newAgentAsk")
    send("progressReset")
    game.check(progress().codename === "", "no agent")
    game.check(progress().xp === 0, "no XP")
    game.check(session().returning === false, "the enlist form shows")
    game.check(session().confirmingNew === false, "the warning is gone")
  })

  test("reset erases progress", () => {
    send("progressReset")
    game.check(progress().codename === "", "no agent")
    game.check(session().screen === "boot", "back to the start")
  })
})

describe("rules", () => {
  const level1 = CASES[0]

  test("rating thresholds", () => {
    expect([100, 90, 89, 75, 60, 40, 39].map(ratingFor).join("")).toBe(
      "SSAABCD",
    )
  })

  test("wrong verdict with no flags is a D", () => {
    const scored = scoreCase(level1, [], "trust")
    expect(scored.decisionCorrect).toBe(false)
    expect(scored.rating).toBe("D")
  })

  test("flagging a detail that checks out costs points", () => {
    const decoy = Object.entries(level1.hotspots).find(([, h]) => !h.isRedFlag)!
    const scored = scoreCase(
      level1,
      [...redFlagsOf(level1), decoy[0]],
      level1.correctDecision,
    )
    expect(scored.falseFlags).toEqual([decoy[0]])
    expect(scored.score).toBe(90)
  })

  test("flagging everything is not a winning strategy", () => {
    const supplier = findCase("md-001")!
    const all = Object.keys(supplier.hotspots)
    expect(scoreCase(supplier, all, "investigate").rating).not.toBe("S")
  })

  test("replaying a case only pays XP for beating your best", () => {
    const first = applyResult(
      newProgress("A"),
      level1,
      scoreCase(level1, [], level1.correctDecision),
    )
    const same = applyResult(
      first.progress,
      level1,
      scoreCase(level1, [], level1.correctDecision),
    )
    expect(same.result.xpEarned).toBe(0)
    expect(same.progress.completed[level1.id].attempts).toBe(2)
  })
})

describe("case content", () => {
  const HOTSPOT = /\[\[([\w-]+)\|/g
  const textOf = (c: CaseFile) => JSON.stringify(c.artifact)

  test.each(CASES.map((c) => [c.id, c] as const))(
    "%s: every marked detail has a hotspot and vice versa",
    (_, c) => {
      const marked = [...textOf(c).matchAll(HOTSPOT)].map((m) => m[1])
      expect(new Set(marked).size).toBe(marked.length)
      expect(marked.sort()).toEqual(Object.keys(c.hotspots).sort())
      // Genuine messages (Trust) have no red flags: the test is not flagging.
      expect(redFlagsOf(c).length > 0).toBe(c.correctDecision !== "trust")
      expect(c.decisionFeedback[c.correctDecision]).toBeTruthy()
    },
  )

  test("case ids are unique and every department has a case", () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length)
    for (const d of DEPARTMENTS)
      expect(CASES.some((c) => c.departmentId === d.id)).toBe(true)
  })

  test("every verdict is the right answer somewhere", () => {
    expect(new Set(CASES.map((c) => c.correctDecision))).toEqual(
      new Set(["trust", "investigate", "ignore", "report"]),
    )
  })

  test("three cases per department, and the top rank is reachable", () => {
    for (const d of DEPARTMENTS)
      expect(CASES.filter((c) => c.departmentId === d.id)).toHaveLength(3)
    const maxXp = CASES.reduce((sum, c) => sum + c.xp, 0)
    expect(maxXp).toBeGreaterThanOrEqual(RANKS[RANKS.length - 1].minXp / 0.85)
  })
})

describe("save files", () => {
  const progress = applyResult(
    newProgress("Falcon"),
    CASES[0],
    scoreCase(CASES[0], [], "report"),
  ).progress

  test("a save round-trips", () => {
    expect(parseSave(serializeSave(progress))).toEqual(progress)
  })

  test("early saves (bare progress) still load", () => {
    expect(parseSave(JSON.stringify(progress))).toEqual(progress)
  })

  test("broken or foreign files are rejected", () => {
    expect(parseSave("not json")).toBeNull()
    expect(parseSave(JSON.stringify({ hello: "world" }))).toBeNull()
    expect(
      parseSave(JSON.stringify({ game: "scamquest", version: 99, progress })),
    ).toBeNull()
  })

  test("bad values are cleaned instead of trusted", () => {
    const loaded = parseSave(
      JSON.stringify({
        game: "scamquest",
        version: 1,
        progress: {
          codename: "A".repeat(40),
          xp: -50,
          completed: { "dd-001": { bestScore: 900, bestRating: "Z" } },
          achievements: ["first-case", 7, "first-case"],
        },
      }),
    )!
    expect(loaded.codename).toHaveLength(18)
    expect(loaded.xp).toBe(0)
    expect(loaded.completed).toEqual({})
    expect(loaded.achievements).toEqual(["first-case"])
  })
})
