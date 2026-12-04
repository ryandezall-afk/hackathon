import { beforeEach, describe, expect, test, vi } from "vitest"

import { mountApp } from "@/ui/app.ts"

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
    expect(root.querySelectorAll(".ladder li")).toHaveLength(5)
    expect(root.querySelectorAll(".ach")).toHaveLength(4)
  })
})
