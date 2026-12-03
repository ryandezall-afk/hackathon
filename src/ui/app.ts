import { topBar } from "./components/common.ts"
import { type Html, html } from "./dom.ts"
import {
  applyResult,
  isUnlocked,
  newProgress,
  scoreCase,
} from "./mock/adapter.ts"
import { CASES } from "./mock/cases.ts"
import type { Decision, DepartmentId } from "./model.ts"
import { bootScreen } from "./screens/boot.ts"
import { dossierScreen } from "./screens/dossier.ts"
import { departmentScreen, hqScreen } from "./screens/hq.ts"
import { investigationScreen } from "./screens/investigation.ts"
import { resultsScreen } from "./screens/results.ts"
import { caseById, departmentById, type Screen, type UiState } from "./state.ts"

const SCREENS: Record<Screen, (state: UiState) => Html> = {
  boot: bootScreen,
  hq: hqScreen,
  department: departmentScreen,
  investigation: investigationScreen,
  results: resultsScreen,
  dossier: dossierScreen,
}

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

/** Mounts the ScamQuest interface into `root`. */
export function mountApp(root: HTMLElement) {
  // Progress is in-memory until Developer 1 wires up the engine and storage.
  let state: UiState = {
    screen: "boot",
    progress: newProgress(),
    returning: false,
  }
  let shown: Screen | null = null

  function render() {
    const entering = shown !== state.screen
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset
      ?.key

    const screen = SCREENS[state.screen](state)
    root.innerHTML = html`
      ${state.screen === "boot" ? "" : topBar(state.progress, state.screen)}
      <div class="screen ${entering ? "screen--enter" : ""}">${screen}</div>
    `.value

    if (entering) {
      shown = state.screen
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

  function set(patch: Partial<UiState>) {
    state = { ...state, ...patch }
    render()
  }

  function openCase(id: string) {
    const c = caseById(id)
    if (!isUnlocked(departmentById(c.departmentId), state.progress, CASES))
      return
    set({
      screen: "investigation",
      investigation: {
        caseId: id,
        flagged: new Set(),
        inspected: new Set(),
        verdictOpen: false,
      },
    })
  }

  function updateInvestigation(
    patch: Partial<NonNullable<UiState["investigation"]>>,
  ) {
    if (!state.investigation) return
    set({ investigation: { ...state.investigation, ...patch } })
  }

  function closeVerdict() {
    updateInvestigation({ verdictOpen: false })
    root.querySelector<HTMLElement>('[data-key="open-verdict"]')?.focus()
  }

  const actions: Record<string, (el: HTMLElement) => void> = {
    go: (el) => set({ screen: el.dataset.screen as Screen }),
    "open-dept": (el) => {
      const dept = departmentById(el.dataset.id as DepartmentId)
      if (!isUnlocked(dept, state.progress, CASES)) return
      set({ screen: "department", departmentId: dept.id })
    },
    "open-case": (el) => openCase(el.dataset.id!),
    abort: () => {
      const inv = state.investigation
      const dirty = inv && (inv.flagged.size || inv.inspected.size)
      if (dirty && !window.confirm("Leave this case? Your notes will be lost."))
        return
      set({
        screen: "department",
        departmentId: inv
          ? caseById(inv.caseId).departmentId
          : state.departmentId,
        investigation: undefined,
      })
    },
    inspect: (el) => {
      const inv = state.investigation
      if (!inv) return
      const id = el.dataset.id!
      updateInvestigation({
        selected: id,
        inspected: new Set(inv.inspected).add(id),
      })
    },
    "toggle-flag": (el) => {
      const inv = state.investigation
      if (!inv) return
      const id = el.dataset.id!
      const flagged = new Set(inv.flagged)
      if (flagged.has(id)) flagged.delete(id)
      else flagged.add(id)
      updateInvestigation({ flagged })
    },
    "open-verdict": () => updateInvestigation({ verdictOpen: true }),
    "close-verdict": () => closeVerdict(),
    "pick-verdict": (el) =>
      updateInvestigation({ verdict: el.dataset.id as Decision }),
    "submit-verdict": () => {
      const inv = state.investigation
      if (!inv?.verdict) return
      const c = caseById(inv.caseId)
      const outcome = applyResult(
        state.progress,
        c,
        scoreCase(c, inv.flagged, inv.verdict),
      )
      set({
        screen: "results",
        progress: outcome.progress,
        outcome,
        investigation: undefined,
        departmentId: c.departmentId,
      })
    },
    reset: () => {
      if (!window.confirm("Erase all progress, ranks and commendations?"))
        return
      set({ screen: "boot", progress: newProgress(), returning: false })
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
    const codename = String(new FormData(form).get("codename") ?? "")
      .trim()
      .slice(0, 18)
    if (!codename) return
    const progress = { ...state.progress, codename }
    set({ screen: "hq", progress, returning: true })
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
    if (event.key === "Escape" && state.investigation?.verdictOpen) {
      closeVerdict()
    }
  })

  render()
}

function titleFor(screen: Screen): string {
  return {
    boot: "Investigate. Identify. Outsmart.",
    hq: "Headquarters",
    department: "Department",
    investigation: "Investigation",
    results: "Case Report",
    dossier: "Dossier",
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
