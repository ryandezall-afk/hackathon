import type { Progress, Rating } from "@/game/model.ts"
import { nextRank, rankFor, rankProgress } from "@/game/rules.ts"

import { audioManager } from "../audio.ts"
import { html } from "../dom.ts"
import type { Screen } from "../state.ts"

export function logo(size: "sm" | "lg" = "sm") {
  return html`
    <span class="logo logo--${size}">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle
          cx="13"
          cy="13"
          r="8.5"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        />
        <path
          d="M19.5 19.5 28 28"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M9 13h8M13 9v8"
          stroke="currentColor"
          stroke-width="1.5"
          opacity=".6"
        />
      </svg>
      <span class="logo__text">Scam<b>Quest</b></span>
    </span>
  `
}

export function meter(fraction: number, tone = "", label = "") {
  const pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100)
  return html`
    <div
      class="meter ${tone}"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="${pct}"
      aria-label="${label}"
    >
      <span style="width:${pct}%"></span>
    </div>
  `
}

export function ratingBadge(rating: Rating, size: "sm" | "lg" = "sm") {
  return html`<span
    class="rating rating--${rating} rating--${size}"
    aria-label="Rating ${rating}"
    >${rating}</span
  >`
}

const NAV: { screen: Screen; label: string; icon: string }[] = [
  { screen: "hq", label: "Dashboard", icon: "▦" },
  { screen: "daily", label: "Daily Case", icon: "◷" },
  { screen: "department", label: "Cases", icon: "▤" },
  { screen: "dossier", label: "Profile", icon: "◎" },
  { screen: "resources", label: "Resources", icon: "❏" },
]

/**
 * Left-hand navigation, as in the reference designs. `daily.playing` keeps
 * "Daily Case" highlighted during a daily investigation; `daily.pending`
 * marks today's case as not yet played.
 */
export function sidebar(
  screen: Screen,
  departmentId?: string,
  daily: { playing?: boolean; pending?: boolean } = {},
) {
  const current = (target: Screen) =>
    target === screen ||
    (screen === "investigation" &&
      target === (daily.playing ? "daily" : "department"))
  return html`
    <aside class="sidebar">
      <div class="sidebar__brand">
        ${logo()}
        <span class="sidebar__org mono">Cyber Intelligence</span>
      </div>
      <nav class="sidebar__nav" aria-label="Main">
        ${NAV.map(
          (item) =>
            html`<button
              type="button"
              class="side-link ${current(item.screen) ? "is-active" : ""}"
              ${
                item.screen === "department"
                  ? html`data-action="open-dept"
                    data-id="${departmentId ?? "digital-deception"}"`
                  : html`data-action="go" data-screen="${item.screen}"`
              }
              data-key="nav-${item.screen}"
              ${current(item.screen) ? html`aria-current="page"` : ""}
            >
              <span class="side-link__icon" aria-hidden="true"
                >${item.icon}</span
              >
              ${item.label}
              ${
                item.screen === "daily" && daily.pending
                  ? html`<span class="side-link__pip mono"
                      ><span class="sr-only">: </span>New</span
                    >`
                  : ""
              }
            </button>`,
        )}
      </nav>
      <p class="sidebar__status mono">
        <span class="dot" aria-hidden="true"></span> Status: <b>Online</b>
        <span class="sidebar__saved">Progress auto-saved</span>
      </p>
    </aside>
  `
}

/** Header bar with the agent's rank and XP. */
export function topBar(progress: Progress) {
  const rank = rankFor(progress.xp)
  const next = nextRank(progress.xp)
  return html`
    <header class="topbar">
      <div class="rank-chip">
        <span class="rank-chip__seal" aria-hidden="true">⛨</span>
        <div class="rank-chip__body">
          <span class="rank-chip__title">${rank.title}</span>
          ${meter(rankProgress(progress.xp), "", "Progress to next rank")}
          <span class="mono rank-chip__xp"
            >XP:
            ${progress.xp}${next ? html` / ${next.minXp} to ${next.title}` : " · Max rank"}</span
          >
        </div>
      </div>
      <button
        type="button"
        class="nav-link"
        data-action="toggle-mute"
        data-key="toggle-mute"
        aria-pressed="${audioManager.isMuted}"
        aria-label="${audioManager.isMuted ? "Unmute music" : "Mute music"}"
      >
        ${audioManager.isMuted ? "Sound: Off" : "Sound: On"}
      </button>
      <div class="agent">
        <span class="agent__avatar" aria-hidden="true">◉</span>
        <div class="agent__id">
          <span class="agent__name">Agent ${progress.codename}</span>
          <span class="agent__rank mono">SCI investigator</span>
        </div>
      </div>
    </header>
  `
}

/** A panel heading in the reference style: uppercase label and a rule. */
export function panelHead(id: string, title: string, aside: unknown = "") {
  return html`<header class="panel__head">
    <h2 id="${id}">${title}</h2>
    ${aside}
  </header>`
}

const THREAT_ICON: Record<string, string> = {
  Low: "●",
  Moderate: "▲",
  High: "⚠",
  Critical: "⚠",
}

export function threatPill(level: string) {
  return html`<span
    class="pill pill--threat pill--threat-${level.toLowerCase()}"
    ><span aria-hidden="true">${THREAT_ICON[level] ?? "●"}</span> ${level}
    threat</span
  >`
}
