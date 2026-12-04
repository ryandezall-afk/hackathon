import { CASES } from "@/game/data/cases/index.ts"
import { ACHIEVEMENTS, DEPARTMENTS, RANKS } from "@/game/data/progression.ts"
import {
  accuracy,
  departmentXp,
  isUnlocked,
  mastery,
  rankFor,
} from "@/game/rules.ts"

import { meter, panelHead, ratingBadge } from "../components/common.ts"
import { html } from "../dom.ts"
import type { UiState } from "../state.ts"

/** Profile & Investigator Rank, following the reference design. */
export function dossierScreen({ progress }: UiState) {
  const rank = rankFor(progress.xp)
  const top = RANKS[RANKS.length - 1]
  const acc = accuracy(progress)

  return html`
    <main class="page dossier">
      <header class="page-head">
        <p class="eyebrow">Investigator dossier</p>
        <h1>Profile &amp; Investigator Rank</h1>
      </header>

      <section class="panel profile" aria-labelledby="profile-title">
        <div class="profile__id">
          <span class="profile__seal" aria-hidden="true">SCI</span>
          <div>
            <h2 id="profile-title" class="profile__name mono">
              AGENT_${progress.codename.toUpperCase()}
            </h2>
            <p class="mono muted">
              Total XP: ${progress.xp} / ${top.minXp} · ${rank.title}
            </p>
          </div>
        </div>
        <ol class="rank-track" aria-label="Rank progression">
          ${RANKS.map((r, i) => {
            const reached = progress.xp >= r.minXp
            const nextMin = RANKS[i + 1]?.minXp
            const fill = !nextMin
              ? 0
              : Math.max(
                  0,
                  Math.min(1, (progress.xp - r.minXp) / (nextMin - r.minXp)),
                )
            return html`
              <li
                class="rank-node ${reached ? "is-reached" : ""} ${r === rank ? "is-current" : ""}"
                style="--fill:${Math.round(fill * 100)}%"
              >
                <span class="rank-node__dot" aria-hidden="true"></span>
                <span class="rank-node__label">${r.title}</span>
                <span class="rank-node__xp mono">${r.minXp} XP</span>
              </li>
            `
          })}
        </ol>
      </section>

      <div class="dossier__grid">
        <section class="panel" aria-labelledby="mastery-title">
          ${panelHead("mastery-title", "Knowledge mastery")}
          <ul class="mastery">
            ${DEPARTMENTS.map((d) => {
              const { earned, max } = departmentXp(d, progress, CASES)
              const open = isUnlocked(d, progress, CASES)
              const pct = max ? Math.round((earned / max) * 100) : 0
              // Weak = played, but the average best score there is low.
              const avg = mastery(d, progress, CASES)
              const weak = avg !== null && avg < 60
              return html`
                <li class="${open ? "" : "is-locked"}">
                  <div class="row row--between">
                    <span class="mastery__name">${d.name}</span>
                    <span class="mono muted">${earned} / ${max} XP</span>
                  </div>
                  <div class="mastery__bar ${weak ? "is-weak" : ""}">
                    ${meter(pct / 100, weak ? "meter--warn" : "", `${d.name} mastery`)}
                    <span class="mastery__pct mono"
                      >${open ? (earned ? `${pct}%` : "Not started") : "Locked"}</span
                    >
                  </div>
                  ${weak ? html`<span class="mastery__alert mono">Alert: low scores, review these cases</span>` : ""}
                </li>
              `
            })}
          </ul>
        </section>

        <section class="panel" aria-labelledby="achs-title">
          ${panelHead(
            "achs-title",
            "Achievements",
            html`<span class="mono muted"
              >${progress.achievements.length}/${ACHIEVEMENTS.length}</span
            >`,
          )}
          <ul class="ach-grid">
            ${ACHIEVEMENTS.map((a) => {
              const got = progress.achievements.includes(a.id)
              return html`
                <li
                  class="ach-tile ${got ? "is-earned" : ""}"
                  title="${a.description}"
                >
                  <span class="ach-tile__shield" aria-hidden="true"
                    >${got ? a.icon : "🔒"}</span
                  >
                  <strong>${a.name}</strong>
                  <small class="mono">${a.description}</small>
                  <span class="sr-only"
                    >${got ? "Earned" : "Not earned yet"}</span
                  >
                </li>
              `
            })}
          </ul>
        </section>

        <section class="panel dossier__wide" aria-labelledby="cases-title">
          ${panelHead(
            "cases-title",
            "Case history",
            html`<span class="mono muted"
              >Verdict accuracy: ${acc === null ? "—" : `${acc}%`} · Streak:
              ${progress.streak}</span
            >`,
          )}
          <table class="history">
            <thead>
              <tr>
                <th>Case</th>
                <th>Title</th>
                <th>Best</th>
                <th>Rating</th>
                <th>Attempts</th>
              </tr>
            </thead>
            <tbody>
              ${CASES.map((c) => {
                const r = progress.completed[c.id]
                return html`
                  <tr>
                    <td class="mono">${c.number}</td>
                    <td>${c.title}</td>
                    <td class="mono">${r ? `${r.bestScore}/100` : "—"}</td>
                    <td>
                      ${r ? ratingBadge(r.bestRating) : html`<span class="muted">—</span>`}
                    </td>
                    <td class="mono">${r?.attempts ?? 0}</td>
                  </tr>
                `
              })}
            </tbody>
          </table>
        </section>

        <section
          class="panel dossier__wide save-panel"
          aria-labelledby="save-title"
        >
          ${panelHead("save-title", "Save data")}
          <p class="muted">
            Progress saves automatically in this browser. Export a save file to
            back it up or continue on another device.
          </p>
          <div class="row">
            <button
              type="button"
              class="btn btn--primary"
              data-action="export-save"
              data-key="export-save"
            >
              ⤓ Export save file
            </button>
            <button
              type="button"
              class="btn btn--ghost"
              data-action="import-save"
              data-key="import-save"
            >
              ⤒ Import save file
            </button>
            <input
              type="file"
              accept="application/json,.json"
              data-import
              hidden
            />
            <button
              type="button"
              class="btn btn--ghost btn--danger-text"
              data-action="reset"
              data-key="reset"
            >
              Reset all progress
            </button>
          </div>
        </section>
      </div>
    </main>
  `
}
