import { CASES } from "@/game/data/cases/index.ts"
import { ACHIEVEMENTS, DEPARTMENTS, RANKS } from "@/game/data/progression.ts"
import { isUnlocked, mastery, rankFor } from "@/game/rules.ts"

import { meter, ratingBadge } from "../components/common.ts"
import { html } from "../dom.ts"
import type { UiState } from "../state.ts"

export function dossierScreen({ progress }: UiState) {
  const rank = rankFor(progress.xp)
  return html`
    <main class="page dossier">
      <header class="dossier__head">
        <div class="badge-card panel">
          <span class="badge-card__seal" aria-hidden="true">SCI</span>
          <div>
            <p class="eyebrow">Investigator dossier</p>
            <h1>Agent ${progress.codename}</h1>
            <p class="mono">${rank.title} · ${progress.xp} XP</p>
          </div>
        </div>
      </header>

      <div class="dossier__grid">
        <section class="panel" aria-labelledby="ranks-title">
          <h2 id="ranks-title" class="eyebrow">Rank ladder</h2>
          <ol class="ladder">
            ${RANKS.map(
              (r) => html`
                <li
                  class="${progress.xp >= r.minXp ? "is-reached" : ""} ${r === rank ? "is-current" : ""}"
                >
                  <span>${r.title}</span
                  ><span class="mono muted">${r.minXp} XP</span>
                </li>
              `,
            )}
          </ol>
        </section>

        <section class="panel" aria-labelledby="mastery-title">
          <h2 id="mastery-title" class="eyebrow">Knowledge mastery</h2>
          <ul class="mastery">
            ${DEPARTMENTS.map((d) => {
              const score = mastery(d, progress, CASES)
              const open = isUnlocked(d, progress, CASES)
              return html`
                <li>
                  <div class="row row--between">
                    <span>${d.category}</span>
                    <span class="mono muted"
                      >${score === null ? (open ? "Not started" : "Locked") : `${score}%`}</span
                    >
                  </div>
                  ${meter((score ?? 0) / 100, score !== null && score < 65 ? "meter--warn" : "", `${d.category} mastery`)}
                </li>
              `
            })}
          </ul>
        </section>

        <section class="panel dossier__wide" aria-labelledby="cases-title">
          <h2 id="cases-title" class="eyebrow">Case history</h2>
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

        <section class="panel dossier__wide" aria-labelledby="achs-title">
          <h2 id="achs-title" class="eyebrow">
            Commendations ·
            ${progress.achievements.length}/${ACHIEVEMENTS.length}
          </h2>
          <ul class="achievements">
            ${ACHIEVEMENTS.map((a) => {
              const got = progress.achievements.includes(a.id)
              return html`
                <li class="ach ${got ? "is-earned" : ""}">
                  <span class="ach-icon" aria-hidden="true"
                    >${got ? a.icon : "?"}</span
                  >
                  <div>
                    <strong>${a.name}</strong>
                    <p class="muted">${a.description}</p>
                  </div>
                  <span class="sr-only"
                    >${got ? "Earned" : "Not earned yet"}</span
                  >
                </li>
              `
            })}
          </ul>
        </section>
      </div>

      <div class="row row--end">
        <button
          type="button"
          class="btn btn--ghost btn--danger-text"
          data-action="reset"
          data-key="reset"
        >
          Reset all progress
        </button>
      </div>
    </main>
  `
}
