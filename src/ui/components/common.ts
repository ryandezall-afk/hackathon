import type { Progress, Rating } from "@/game/model.ts"
import { nextRank, rankFor, rankProgress } from "@/game/rules.ts"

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

export function topBar(progress: Progress, screen: Screen) {
  const rank = rankFor(progress.xp)
  const next = nextRank(progress.xp)
  const nav = (target: Screen, label: string) =>
    html`<button
      type="button"
      class="nav-link ${screen === target ? "is-active" : ""}"
      data-action="go"
      data-screen="${target}"
      data-key="nav-${target}"
      ${screen === target ? html`aria-current="page"` : ""}
    >
      ${label}
    </button>`

  return html`
    <header class="topbar">
      <div class="topbar__brand">
        ${logo()}
        <span class="topbar__org mono">Cyber Intelligence</span>
      </div>
      <nav class="topbar__nav" aria-label="Main">
        ${nav("hq", "Headquarters")} ${nav("dossier", "Dossier")}
      </nav>
      <div class="agent">
        <div class="agent__id">
          <span class="agent__name">Agent ${progress.codename}</span>
          <span class="agent__rank mono">${rank.title}</span>
        </div>
        <div class="agent__xp">
          ${meter(rankProgress(progress.xp), "", "Progress to next rank")}
          <span class="mono"
            >${progress.xp} XP${next ? html` / ${next.minXp}` : " · MAX"}</span
          >
        </div>
      </div>
    </header>
  `
}

export function threatPill(level: string) {
  return html`<span class="pill pill--threat-${level.toLowerCase()}"
    >${level} threat</span
  >`
}
