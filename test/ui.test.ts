import { beforeEach, describe, expect, test, vi } from "vitest"

import { CASES } from "@/game/data/cases/index.ts"
import { ACHIEVEMENTS, RANKS } from "@/game/data/progression.ts"
import { newProgress } from "@/game/rules.ts"
import { mountApp } from "@/ui/app.ts"
import { investigationScreen } from "@/ui/screens/investigation.ts"

function click(root: HTMLElement, selector: string) {
  const el = root.querySelector<HTMLElement>(selector)
  if (!el) throw new Error(`Nothing matches ${selector}`)
  el.click()
}

describe("ScamQuest UI", () => {
  let root: HTMLElement

  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = '<div id="app"></div>'
    root = document.querySelector("#app")!
    window.scrollTo = vi.fn() as typeof window.scrollTo
    mountApp(root)
  })

  function enlist(name = "Falcon") {
    root.querySelector<HTMLInputElement>("#codename")!.value = name
    root
      .querySelector<HTMLFormElement>("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  }

  test("enlists an agent and shows headquarters", () => {
    enlist()
    expect(root.querySelector("h1")?.textContent).toContain("Agent Falcon")
    expect(root.querySelectorAll(".dept")).toHaveLength(5)
    expect(root.querySelectorAll(".dept.is-locked").length).toBeGreaterThan(0)
  })

  test("starting a new agent warns, then erases the saved one", () => {
    enlist("Demo")
    // Come back later: the saved agent is welcomed back.
    document.body.innerHTML = '<div id="app"></div>'
    root = document.querySelector("#app")!
    mountApp(root)
    expect(root.querySelector(".boot__welcome")?.textContent).toContain(
      "Agent Demo",
    )

    click(root, '[data-key="new-agent"]')
    expect(root.querySelector(".boot__confirm")?.textContent).toContain(
      "can't be recovered",
    )
    expect(document.activeElement?.getAttribute("data-key")).toBe("cancel-new")
    expect(root.querySelector('[data-key="export-save"]')).not.toBeNull()

    click(root, '[data-key="cancel-new"]')
    expect(root.querySelector(".boot__confirm")).toBeNull()
    expect(localStorage.getItem("scamquest.save.v1")).toContain("Demo")

    click(root, '[data-key="new-agent"]')
    click(root, '[data-key="confirm-new"]')
    expect(root.querySelector("#codename")).not.toBeNull()
    expect(localStorage.getItem("scamquest.save.v1")).toBeNull()

    enlist("Falcon")
    expect(root.querySelector("h1")?.textContent).toContain("Agent Falcon")
  })

  test("escapes the codename", () => {
    enlist("<img src=x>")
    expect(root.querySelector("img")).toBeNull()
  })

  test("runs an investigation from evidence to results", () => {
    enlist()
    click(root, '[data-key="next-case"]')
    expect(root.querySelector(".phone")).not.toBeNull()

    click(root, '.hs[data-id="sender"]')
    expect(root.querySelector(".inspector__label")?.textContent).toBe(
      "Sender number",
    )
    click(root, '[data-action="toggle-flag"]')
    expect(root.querySelector('.hs[data-id="sender"]')?.className).toContain(
      "hs--flagged",
    )
    expect(root.querySelectorAll(".evidence-log li")).toHaveLength(1)

    click(root, '[data-key="open-verdict"]')
    expect(
      root.querySelector<HTMLButtonElement>('[data-key="submit-verdict"]')
        ?.disabled,
    ).toBe(true)
    click(root, '[data-key="verdict-report"]')
    click(root, '[data-key="submit-verdict"]')

    expect(root.querySelector(".results")).not.toBeNull()
    expect(root.querySelector(".ev--found")).not.toBeNull()
    expect(root.querySelector(".ev--missed")).not.toBeNull()
    expect(root.querySelector(".verdict-review.is-correct")).not.toBeNull()
  })

  test("renders the chat, email and listing viewers", () => {
    enlist()
    click(root, '[data-key="next-case"]')
    click(root, '[data-key="open-verdict"]')
    click(root, '[data-key="verdict-report"]')
    click(root, '[data-key="submit-verdict"]')

    click(root, '[data-key="next"]')
    expect(root.querySelector(".mail")).not.toBeNull()
    click(root, '[data-key="open-verdict"]')
    click(root, '[data-key="verdict-report"]')
    click(root, '[data-key="submit-verdict"]')

    click(root, '[data-key="next"]')
    expect(root.querySelector(".phone")).not.toBeNull()
    click(root, '[data-key="open-verdict"]')
    click(root, '[data-key="verdict-trust"]')
    click(root, '[data-key="submit-verdict"]')

    click(root, '[data-key="next"]')
    expect(root.querySelector(".listing")).not.toBeNull()
  })

  test("keeps progress after a reload", () => {
    enlist()
    click(root, '[data-key="next-case"]')
    click(root, '[data-key="open-verdict"]')
    click(root, '[data-key="verdict-report"]')
    click(root, '[data-key="submit-verdict"]')

    document.body.innerHTML = '<div id="app"></div>'
    root = document.querySelector("#app")!
    mountApp(root)
    expect(root.textContent).toContain("Falcon")
  })

  test("shows the dossier", () => {
    enlist()
    click(root, '[data-key="nav-dossier"]')
    expect(root.querySelectorAll(".rank-node")).toHaveLength(RANKS.length)
    expect(root.querySelectorAll(".ach-tile")).toHaveLength(ACHIEVEMENTS.length)
    expect(root.querySelector('[data-key="export-save"]')).not.toBeNull()
  })

  test("the sidebar reaches every main screen", () => {
    enlist()
    click(root, '[data-key="nav-department"]')
    expect(root.querySelectorAll(".dept-tab")).toHaveLength(5)
    expect(root.querySelectorAll(".case-tile")).toHaveLength(3)
    click(root, '[data-key="nav-resources"]')
    expect(root.querySelectorAll(".resource")).toHaveLength(4)
    click(root, '[data-key="nav-hq"]')
    expect(root.querySelector(".assignment")).not.toBeNull()
  })
})

describe("evidence rendering", () => {
  test.each(CASES.map((c) => [c.id, c] as const))(
    "%s: every hotspot is clickable and no raw markup shows",
    (_, c) => {
      const out = investigationScreen({
        screen: "investigation",
        progress: newProgress("T"),
        returning: true,
        investigation: {
          caseId: c.id,
          flagged: new Set(),
          inspected: new Set(),
          verdictOpen: false,
        },
      }).value
      const host = document.createElement("div")
      host.innerHTML = out
      const artifact = host.querySelector("article")!
      expect(artifact.textContent).not.toContain("[[")
      const ids = [...artifact.querySelectorAll<HTMLElement>(".hs")].map(
        (el) => el.dataset.id,
      )
      expect(ids.sort()).toEqual(Object.keys(c.hotspots).sort())
    },
  )
})

describe("Daily Case UI", () => {
  let root: HTMLElement

  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = '<div id="app"></div>'
    root = document.querySelector("#app")!
    window.scrollTo = vi.fn() as typeof window.scrollTo
    mountApp(root)
    root.querySelector<HTMLInputElement>("#codename")!.value = "Falcon"
    root
      .querySelector<HTMLFormElement>("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  })

  test("plays today's case from the sidebar and shows a shareable result", () => {
    const nav = () => root.querySelector('[data-key="nav-daily"]')!
    expect(nav().textContent).toContain("New")

    click(root, '[data-key="nav-daily"]')
    expect(root.querySelector("h1")?.textContent).toBe("Daily Case")
    click(root, '[data-key="start-daily"]')
    expect(root.querySelector(".inv-head .eyebrow")?.textContent).toContain(
      "Daily Case #",
    )
    expect(nav().classList.contains("is-active")).toBe(true)

    click(root, '[data-key="open-verdict"]')
    expect(root.querySelectorAll(".verdict")).toHaveLength(2)
    click(root, '[data-key="verdict-report"]')
    click(root, '[data-key="submit-verdict"]')

    expect(root.querySelector("h1")?.textContent).toBe("Daily Case")
    expect(root.querySelector("[data-share]")?.textContent).toContain(
      "ScamQuest Daily #",
    )
    expect(root.querySelectorAll(".sq").length).toBeGreaterThan(0)
    expect(root.querySelector('[data-key="start-daily"]')).toBeNull()
    expect(nav().textContent).not.toContain("New")
  })
})
