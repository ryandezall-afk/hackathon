import { Engine } from "@inglorious/engine/core/engine.js"

import { createGameConfig } from "@/game/config.ts"
import { dateKey, untilTomorrow } from "@/game/daily.ts"
import type { EventPayloads } from "@/game/entities.ts"
import type { Decision, DepartmentId } from "@/game/model.ts"
import {
  clearProgress,
  exportSave,
  loadProgress,
  parseSave,
  saveProgress,
} from "@/game/save.ts"

import { audioManager } from "./audio.ts"
import { sidebar, topBar } from "./components/common.ts"
import { type Html, html } from "./dom.ts"
import { bootScreen } from "./screens/boot.ts"
import { dailyScreen } from "./screens/daily.ts"
import { dossierScreen } from "./screens/dossier.ts"
import { departmentScreen, hqScreen } from "./screens/hq.ts"
import { investigationScreen } from "./screens/investigation.ts"
import { resourcesScreen } from "./screens/resources.ts"
import { resultsScreen } from "./screens/results.ts"
import {
  type GameEntities,
  type Screen,
  type UiState,
  viewOf,
} from "./state.ts"

const SCREENS: Record<Screen, (state: UiState) => Html> = {
  boot: bootScreen,
  hq: hqScreen,
  department: departmentScreen,
  investigation: investigationScreen,
  results: resultsScreen,
  dossier: dossierScreen,
  resources: resourcesScreen,
  daily: dailyScreen,
}

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

/**
 * Mounts the ScamQuest interface into `root`, backed by the Inglorious engine.
 * Returns the engine so tests and tools can inspect it.
 */
export function mountApp(root: HTMLElement) {
  const engine = new Engine(createGameConfig())
  const entities = () => engine.getState() as unknown as GameEntities

  /** Notify the engine, apply the event (and any it chains) at once, redraw. */
  function send<E extends keyof EventPayloads>(
    event: E,
    ...payload: EventPayloads[E] extends void ? [] : [EventPayloads[E]]
  ) {
    engine.notify(event, payload[0])
    engine.update(0)
    render()
  }

  const saved = loadProgress()
  if (saved) {
    engine.notify("progressLoad", saved)
    engine.update(0)
  }

  let shown: Screen | null = null
  let lastSaved = entities().progress
  let today = dateKey(new Date())

  function render() {
    const current = entities()
    if (current.progress !== lastSaved) {
      lastSaved = current.progress
      if (current.progress.progress.codename)
        saveProgress(current.progress.progress)
      else clearProgress()
    }
    today = dateKey(new Date())
    const state = viewOf(current, today)

    const entering = shown !== state.screen
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset
      ?.key

    const screen = SCREENS[state.screen](state)
    const body = html`<div class="screen ${entering ? "screen--enter" : ""}">
      ${screen}
    </div>`
    root.innerHTML = (
      state.screen === "boot"
        ? body
        : html`<div class="shell">
            ${sidebar(state.screen, state.departmentId, {
              playing: Boolean(state.investigation?.dailyKey),
              pending: !state.progress.daily[today],
            })}
            <div class="shell__main">${topBar(state.progress)} ${body}</div>
          </div>`
    ).value

    if (entering) {
      shown = state.screen
      audioManager.playForScreen(state.screen)
      window.scrollTo({ top: 0 })
      document.title = `ScamQuest · ${titleFor(state.screen)}`
      const first = root.querySelector<HTMLElement>("[autofocus], h1")
      if (first?.tagName === "H1") first.tabIndex = -1
      first?.focus()
      if (state.screen === "results") countUp(root)
    } else if (focusKey) {
      root.querySelector<HTMLElement>(`[data-key="${focusKey}"]`)?.focus()
    }
    if (
      state.investigation?.verdictOpen &&
      !root.contains(document.activeElement)
    ) {
      root.querySelector<HTMLElement>(".modal .verdict")?.focus()
    }
  }

  function closeVerdict() {
    send("verdictClose")
    root.querySelector<HTMLElement>('[data-key="open-verdict"]')?.focus()
  }

  const focus = (selector: string) =>
    root.querySelector<HTMLElement>(selector)?.focus()

  const actions: Record<string, (el: HTMLElement) => void> = {
    go: (el) => send("screenGo", el.dataset.screen as Screen),
    "new-agent": () => {
      send("newAgentAsk")
      focus('[data-key="cancel-new"]')
    },
    "cancel-new": () => {
      send("newAgentCancel")
      focus('[data-key="continue"]')
    },
    "confirm-new": () => {
      send("progressReset")
      focus("#codename")
    },
    "toggle-mute": () => {
      audioManager.toggleMute()
      render()
    },
    "open-dept": (el) => send("departmentOpen", el.dataset.id as DepartmentId),
    "open-case": (el) => send("caseOpen", el.dataset.id!),
    "start-daily": () => send("dailyStart", dateKey(new Date())),
    "copy-share": async (el) => {
      const text = root.querySelector("[data-share]")?.textContent ?? ""
      try {
        await navigator.clipboard.writeText(text)
        el.textContent = "Copied!"
      } catch {
        // No clipboard access (an insecure page, or denied): select the text
        // so the player can copy it themselves.
        const pre = root.querySelector("[data-share]")
        if (pre) window.getSelection()?.selectAllChildren(pre)
        el.textContent = "Press Ctrl+C to copy"
      }
    },
    abort: () => {
      const inv = entities().investigation
      const dirty = inv.flagged.length || inv.inspected.length
      if (dirty && !window.confirm("Leave this case? Your notes will be lost."))
        return
      send("caseAbort")
    },
    inspect: (el) => send("evidenceInspect", el.dataset.id!),
    "toggle-flag": (el) => send("flagToggle", el.dataset.id!),
    "open-verdict": () => send("verdictOpen"),
    "close-verdict": () => closeVerdict(),
    "pick-verdict": (el) => send("verdictPick", el.dataset.id as Decision),
    "submit-verdict": () => send("verdictSubmit"),
    "export-save": () => exportSave(entities().progress.progress),
    "import-save": () =>
      root.querySelector<HTMLInputElement>("[data-import]")?.click(),
    reset: () => {
      if (!window.confirm("Erase all progress, ranks and commendations?"))
        return
      send("progressReset")
    },
  }

  root.addEventListener("click", (event) => {
    const target = event.target as HTMLElement
    const el = target.closest<HTMLElement>("[data-action]")
    if (!el || !root.contains(el)) return
    // Clicks inside the dialog shouldn't fall through to the backdrop.
    if (el.classList.contains("modal") && target.closest("[data-stop]")) return
    actions[el.dataset.action!]?.(el)
  })

  root.addEventListener("submit", (event) => {
    const form = event.target as HTMLFormElement
    if (form.dataset.form !== "enlist") return
    event.preventDefault()
    const codename = String(new FormData(form).get("codename") ?? "").trim()
    if (codename) send("agentEnlist", codename)
  })

  // Importing a save file chosen in the dossier.
  root.addEventListener("change", async (event) => {
    const input = event.target as HTMLInputElement
    if (!input.matches("[data-import]") || !input.files?.[0]) return
    const progress = parseSave(await input.files[0].text())
    input.value = ""
    if (!progress) {
      window.alert("That file isn't a valid ScamQuest save.")
      return
    }
    if (
      window.confirm(
        `Load the save for Agent ${progress.codename}? This replaces your current progress.`,
      )
    )
      send("progressLoad", progress)
  })

  // Hotspots are inline spans (so long phrases wrap); make them keyboard-operable.
  root.addEventListener("keydown", (event) => {
    const el = event.target as HTMLElement
    if (el.getAttribute("role") !== "button" || !el.dataset.action) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      el.click()
    }
  })

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return
    if (entities().investigation.verdictOpen) closeVerdict()
    else if (entities().session.confirmingNew) actions["cancel-new"](root)
  })

  render()

  // Keep the Daily Case countdown current, and redraw when the day rolls over
  // so the new case (and the sidebar's "New" pip) appear without a reload.
  setInterval(() => {
    if (dateKey(new Date()) !== today) render()
    else
      root.querySelectorAll("[data-countdown]").forEach((el) => {
        el.textContent = untilTomorrow(new Date())
      })
  }, 30_000)

  return engine
}

function titleFor(screen: Screen): string {
  return {
    boot: "Investigate. Identify. Outsmart.",
    hq: "Headquarters",
    department: "Department",
    investigation: "Investigation",
    results: "Case Report",
    dossier: "Profile",
    resources: "Resources",
    daily: "Daily Case",
  }[screen]
}

/** Animates numbers marked with data-count from 0 to their value. */
function countUp(root: HTMLElement) {
  if (reducedMotion()) return
  root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count)
    const start = performance.now()
    const duration = 900
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      el.textContent = String(Math.round(target * (1 - (1 - t) ** 3)))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}
