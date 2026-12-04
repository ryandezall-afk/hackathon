import {
  addDays,
  dailyCaseFor,
  dailyNumber,
  dailyStats,
  shareText,
  squaresFor,
  untilTomorrow,
} from "@/game/daily.ts"
import type { CaseFile, DailyRecord } from "@/game/model.ts"
import { scoreCase } from "@/game/rules.ts"

import { panelHead, ratingBadge, threatPill } from "../components/common.ts"
import { html } from "../dom.ts"
import { caseById, type UiState } from "../state.ts"
import { VERDICTS } from "./investigation.ts"
import { evidenceReview } from "./results.ts"

const SQUARE_LABEL = {
  found: "Red flag found",
  missed: "Red flag missed",
  false: "False flag",
  clear: "Correctly left unflagged",
}

const KIND_LABEL = { email: "Email", chat: "Message", listing: "Listing" }

/** "Thu 3 Dec" for a date key. */
function dayLabel(key: string, options: Intl.DateTimeFormatOptions = {}) {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...options,
  })
}

/** The Daily Case: one case a day, the same for every agent, one attempt. */
export function dailyScreen(state: UiState) {
  const { progress } = state
  const today = state.today!
  const key = state.dailyKey ?? today
  const record = progress.daily[key]
  const c = record ? caseById(record.caseId) : dailyCaseFor(key)

  return html`
    <main class="page daily">
      <header class="page-head">
        <p class="eyebrow">
          Daily Case #${dailyNumber(key)} ·
          ${dayLabel(key, { year: "numeric" })}
        </p>
        <h1>Daily Case</h1>
        <p class="muted">
          One case a day, the same for every agent. You get one attempt: no
          replays, no XP, just your streak and bragging rights.
        </p>
      </header>

      ${
        key !== today && !progress.daily[today]
          ? html`<div class="banner banner--rank" role="status">
              <span aria-hidden="true">◷</span>
              <span>Today's case is ready.</span>
              <button
                type="button"
                class="btn btn--primary btn--sm"
                data-action="start-daily"
                data-key="start-today"
              >
                Start Daily #${dailyNumber(today)}
              </button>
            </div>`
          : ""
      }

      <div class="daily__grid">
        ${record ? playedCard(c, record) : briefingCard(c)}
        ${statsPanel(state, today)}
      </div>

      ${record ? review(c, record) : ""}
    </main>
  `
}

function briefingCard(c: CaseFile) {
  return html`
    <section class="panel daily__card" aria-labelledby="daily-title">
      <div class="daily__meta">
        <span class="stamp">${KIND_LABEL[c.artifact.kind]}</span>
        ${threatPill(c.threatLevel)}
      </div>
      <h2 id="daily-title" class="daily__title">${c.title}</h2>
      <p>${c.briefing}</p>
      <ol class="daily__rules muted">
        <li>Inspect the details and flag the red flags.</li>
        <li>
          Decide: <strong>Trust</strong> it, or <strong>Report</strong> it.
        </li>
        <li>Share your result. A new case unlocks at midnight.</li>
      </ol>
      <button
        type="button"
        class="btn btn--primary btn--lg btn--block"
        data-action="start-daily"
        data-key="start-daily"
        autofocus
      >
        Open today's case
      </button>
    </section>
  `
}

function playedCard(c: CaseFile, record: DailyRecord) {
  const squares = squaresFor(c, record.flagged)
  const share = shareText(record, c, globalThis.location?.origin ?? "")
  const found = squares.filter((s) => s === "found").length
  const red = found + squares.filter((s) => s === "missed").length
  return html`
    <section class="panel daily__card" aria-labelledby="daily-title">
      <div class="daily__result">
        ${ratingBadge(record.rating, "lg")}
        <div>
          <p class="eyebrow mono">Daily #${record.number} · ${c.title}</p>
          <h2 id="daily-title" class="daily__title">
            ${record.decisionCorrect ? "Case cracked." : "This one got away."}
          </h2>
          <p class="mono muted">
            ${record.score}/100 · ${found}/${red} red flags · verdict
            ${record.decisionCorrect ? "correct" : "wrong"}
          </p>
        </div>
      </div>

      <ol class="squares" aria-label="Your result, detail by detail">
        ${squares.map(
          (s) =>
            html`<li class="sq sq--${s}" title="${SQUARE_LABEL[s]}">
              <span class="sr-only">${SQUARE_LABEL[s]}</span>
            </li>`,
        )}
      </ol>

      <div class="daily__share">
        <pre class="mono" data-share>${share}</pre>
        <button
          type="button"
          class="btn btn--primary"
          data-action="copy-share"
          data-key="copy-share"
          autofocus
        >
          Copy result
        </button>
      </div>
      <p class="mono muted daily__next">
        Next case in <span data-countdown>${untilTomorrow(new Date())}</span>
      </p>
    </section>
  `
}

function statsPanel({ progress }: UiState, today: string) {
  const stats = dailyStats(progress, today)
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => addDays(today, -n))
  const cells: [string, string | number][] = [
    ["Played", stats.played],
    ["Win %", stats.winRate ?? "—"],
    ["Streak", stats.streak],
    ["Best", stats.maxStreak],
  ]
  return html`
    <section class="panel daily__stats" aria-labelledby="dstats-title">
      ${panelHead("dstats-title", "Daily record")}
      <dl class="daily__numbers">
        ${cells.map(
          ([label, value]) =>
            html`<div>
              <dt class="muted">${label}</dt>
              <dd class="mono">${value}</dd>
            </div>`,
        )}
      </dl>
      <h3 class="eyebrow">Last 7 days</h3>
      <ol class="daily__week">
        ${week.map((k) => {
          const r = progress.daily[k]
          return html`<li
            class="day ${r ? `day--${r.decisionCorrect ? "win" : "loss"}` : ""} ${k === today ? "is-today" : ""}"
          >
            <span class="day__name"
              >${dayLabel(k, { day: undefined, month: undefined })}</span
            >
            <span class="day__mark mono"
              >${r ? r.rating : html`<span aria-hidden="true">·</span><span class="sr-only">Not played</span>`}</span
            >
          </li>`
        })}
      </ol>
    </section>
  `
}

function review(c: CaseFile, record: DailyRecord) {
  const scored = scoreCase(c, record.flagged, record.decision)
  const yours = VERDICTS.find((v) => v.id === record.decision)
  const best = VERDICTS.find((v) => v.id === c.correctDecision)
  return html`
    <div class="results__grid">
      <section
        class="panel verdict-review ${record.decisionCorrect ? "is-correct" : "is-wrong"}"
        aria-labelledby="vr-title"
      >
        <h2 id="vr-title" class="eyebrow">Verdict review</h2>
        <div class="verdict-review__row">
          <div>
            <small class="muted">Your verdict</small
            ><strong>${yours?.icon} ${yours?.label}</strong>
          </div>
          <div>
            <small class="muted">Best response</small
            ><strong>${best?.icon} ${best?.label}</strong>
          </div>
        </div>
        <p>${c.decisionFeedback[record.decision]}</p>
      </section>
      ${evidenceReview(c, scored)}
      <section class="panel takeaways" aria-labelledby="tk-title">
        <h2 id="tk-title" class="eyebrow eyebrow--warn">Field notes</h2>
        <ul>
          ${c.takeaways.map((t) => html`<li>${t}</li>`)}
        </ul>
      </section>
    </div>
  `
}
