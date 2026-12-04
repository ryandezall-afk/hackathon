import { CASES } from "@/game/data/cases/index.ts"
import { ACHIEVEMENTS } from "@/game/data/progression.ts"
import type { CaseFile } from "@/game/model.ts"
import {
  isUnlocked,
  nextRank,
  rankFor,
  rankProgress,
  type ScoredCase,
} from "@/game/rules.ts"

import { meter, ratingBadge } from "../components/common.ts"
import { html } from "../dom.ts"
import { caseById, departmentById, type UiState } from "../state.ts"
import { VERDICTS } from "./investigation.ts"

const RATING_LINES = {
  S: "Flawless investigation.",
  A: "Excellent work, investigator.",
  B: "Solid work, with room to sharpen.",
  C: "Case closed, but evidence slipped past you.",
  D: "This one got away. Review the evidence.",
}

/** Every detail of a case, marked found, missed, false flag or checks out. */
export function evidenceReview(
  c: CaseFile,
  result: Pick<ScoredCase, "found" | "missed" | "falseFlags">,
) {
  const status = (id: string) => {
    if (result.found.includes(id))
      return { cls: "found", label: "Found", icon: "✓" }
    if (result.missed.includes(id))
      return { cls: "missed", label: "Missed", icon: "!" }
    if (result.falseFlags.includes(id))
      return { cls: "false", label: "False flag", icon: "✗" }
    return { cls: "clear", label: "Checks out", icon: "○" }
  }
  return html`
    <section class="panel" aria-labelledby="ev-title">
      <h2 id="ev-title" class="eyebrow">Evidence review</h2>
      <ul class="evidence-review">
        ${Object.entries(c.hotspots).map(([id, h]) => {
          const s = status(id)
          return html`
            <li class="ev ev--${s.cls}">
              <span class="ev__icon" aria-hidden="true">${s.icon}</span>
              <div>
                <strong>${h.label}</strong>
                <span class="ev__tag">${s.label}</span>
                <p>${h.explanation}</p>
              </div>
            </li>
          `
        })}
      </ul>
    </section>
  `
}

export function resultsScreen({ outcome, progress }: UiState) {
  if (!outcome) return html``
  const { result } = outcome
  const c = caseById(result.caseId)
  const verdict = VERDICTS.find((v) => v.id === result.decision)
  const correct = VERDICTS.find((v) => v.id === c.correctDecision)
  const nextCase = CASES.slice(CASES.indexOf(c) + 1).find((n) =>
    isUnlocked(departmentById(n.departmentId), progress, CASES),
  )
  const next = nextRank(progress.xp)

  return html`
    <main class="page results">
      <section class="results__hero panel">
        <div class="results__rating">
          <div class="rating-shield rating-shield--${result.rating}">
            ${ratingBadge(result.rating, "lg")}
            <span class="mono">Case rating</span>
          </div>
          <span class="stamp stamp--closed">Case closed</span>
        </div>
        <div class="results__summary">
          <p class="eyebrow mono">Case ${c.number} · ${c.title}</p>
          <h1>${RATING_LINES[result.rating]}</h1>
          <div class="results__numbers">
            <div>
              <span class="big mono" data-count="${result.score}"
                >${result.score}</span
              ><small>Score / 100</small>
            </div>
            <div>
              <span class="big mono"
                >${result.found.length + result.missed.length ? `${result.found.length}/${result.found.length + result.missed.length}` : "None"}</span
              ><small>Red flags found</small>
            </div>
            <div>
              <span class="big mono xp-text"
                >+<span data-count="${result.xpEarned}"
                  >${result.xpEarned}</span
                ></span
              ><small>XP earned</small>
            </div>
          </div>
          <div class="results__rank">
            <span class="mono">${rankFor(progress.xp).title}</span>
            ${meter(rankProgress(progress.xp), "", "Rank progress")}
            <span class="mono muted"
              >${next ? `${next.minXp - progress.xp} XP to ${next.title}` : "Highest rank reached"}</span
            >
          </div>
        </div>
      </section>

      ${
        outcome.rankUp
          ? html`<div class="banner banner--rank" role="status">
              <span aria-hidden="true">▲</span>
              <span
                >Promotion: you are now a
                <strong>${outcome.rankUp.title}</strong>.</span
              >
            </div>`
          : ""
      }
      ${outcome.newAchievements.map((id) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id)
        return a
          ? html`<div class="banner banner--ach" role="status">
              <span class="ach-icon" aria-hidden="true">${a.icon}</span>
              <span
                >Commendation unlocked: <strong>${a.name}</strong>.
                ${a.description}</span
              >
            </div>`
          : ""
      })}

      <div class="results__grid">
        <section
          class="panel verdict-review ${result.decisionCorrect ? "is-correct" : "is-wrong"}"
          aria-labelledby="vr-title"
        >
          <h2 id="vr-title" class="eyebrow">Verdict review</h2>
          <div class="verdict-review__row">
            <div>
              <small class="muted">Your verdict</small
              ><strong>${verdict?.icon} ${verdict?.label}</strong>
            </div>
            <div>
              <small class="muted">Best response</small
              ><strong>${correct?.icon} ${correct?.label}</strong>
            </div>
          </div>
          <p>${c.decisionFeedback[result.decision]}</p>
        </section>

        ${evidenceReview(c, result)}

        <section class="panel takeaways" aria-labelledby="tk-title">
          <h2 id="tk-title" class="eyebrow eyebrow--warn">Field notes</h2>
          <ul>
            ${c.takeaways.map((t) => html`<li>${t}</li>`)}
          </ul>
        </section>
      </div>

      <div class="row row--end results__actions">
        <button
          type="button"
          class="btn btn--ghost"
          data-action="open-case"
          data-id="${c.id}"
          data-key="retry"
        >
          Replay case
        </button>
        <button
          type="button"
          class="btn ${nextCase ? "btn--ghost" : "btn--primary"}"
          data-action="go"
          data-screen="hq"
          data-key="to-hq"
        >
          Return to HQ
        </button>
        ${
          nextCase
            ? html`<button
                type="button"
                class="btn btn--primary"
                data-action="open-case"
                data-id="${nextCase.id}"
                data-key="next"
              >
                Next case: ${nextCase.title} →
              </button>`
            : ""
        }
      </div>
    </main>
  `
}
