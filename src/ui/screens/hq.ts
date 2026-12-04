import { CASES } from "@/game/data/cases/index.ts"
import { ACHIEVEMENTS, DEPARTMENTS } from "@/game/data/progression.ts"
import { isUnlocked, mastery } from "@/game/rules.ts"

import { meter, ratingBadge, threatPill } from "../components/common.ts"
import { html } from "../dom.ts"
import { casesIn, departmentById, type UiState } from "../state.ts"

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function hqScreen({ progress }: UiState) {
  const next = CASES.find(
    (c) =>
      !progress.completed[c.id] &&
      isUnlocked(departmentById(c.departmentId), progress, CASES),
  )
  const closed = Object.keys(progress.completed).length
  const accuracy = progress.totalDecisions
    ? Math.round((progress.correctDecisions / progress.totalDecisions) * 100)
    : null
  const earned = ACHIEVEMENTS.filter((a) =>
    progress.achievements.includes(a.id),
  )

  return html`
    <main class="page hq">
      <section class="hq__hero">
        <div>
          <p class="eyebrow">Headquarters · Shift briefing</p>
          <h1>${greeting()}, Agent ${progress.codename}.</h1>
          <p class="muted">
            ${
              closed
                ? `${closed} of ${CASES.length} cases closed. Keep going: every scam you spot is one less victim.`
                : "Your desk is ready. Your first case file has just come in."
            }
          </p>
        </div>
        ${
          next
            ? html`
                <article class="panel assignment">
                  <div class="assignment__pulse" aria-hidden="true"></div>
                  <p class="eyebrow eyebrow--alert">● Incoming case</p>
                  <h2>
                    <span class="mono muted">${next.number}</span> ${next.title}
                  </h2>
                  <p>${next.briefing}</p>
                  <div class="row">
                    ${threatPill(next.threatLevel)}
                    <span class="pill"
                      >${departmentById(next.departmentId).name}</span
                    >
                    <span class="pill pill--xp">+${next.xp} XP</span>
                  </div>
                  <button
                    type="button"
                    class="btn btn--primary"
                    data-action="open-case"
                    data-id="${next.id}"
                    data-key="next-case"
                  >
                    Open case file →
                  </button>
                </article>
              `
            : html`
                <article class="panel assignment assignment--done">
                  <p class="eyebrow">All clear</p>
                  <h2>Every available case is closed.</h2>
                  <p class="muted">
                    Replay a case to improve your rating, or check your dossier.
                  </p>
                </article>
              `
        }
      </section>

      <div class="hq__grid">
        <section aria-labelledby="depts-title">
          <h2 id="depts-title" class="section-title">
            Investigation departments
          </h2>
          <div class="depts">
            ${DEPARTMENTS.map((d, i) => {
              const cases = casesIn(d.id)
              const done = cases.filter((c) => progress.completed[c.id]).length
              const unlocked = isUnlocked(d, progress, CASES)
              const score = mastery(d, progress, CASES)
              return html`
                <button
                  type="button"
                  class="dept panel ${unlocked ? "" : "is-locked"}"
                  data-action="open-dept"
                  data-id="${d.id}"
                  data-key="dept-${d.id}"
                  ${unlocked ? "" : html`aria-disabled="true"`}
                >
                  <span class="dept__code mono">${d.code}</span>
                  <span class="dept__name">${d.name}</span>
                  <span class="dept__focus muted">${d.focus}</span>
                  <span class="row">
                    <span class="pill pill--diff-${d.difficulty.toLowerCase()}"
                      >${d.difficulty}</span
                    >
                    <span class="mono muted"
                      >${done}/${cases.length} closed</span
                    >
                  </span>
                  ${meter((score ?? 0) / 100, "", `${d.name} mastery`)}
                  ${
                    unlocked
                      ? ""
                      : html`<span class="dept__lock"
                          ><span aria-hidden="true">🔒</span> Close a case in
                          ${DEPARTMENTS[i - 1].name} to unlock</span
                        >`
                  }
                </button>
              `
            })}
          </div>
        </section>

        <aside class="hq__side">
          <section class="panel stats" aria-labelledby="stats-title">
            <h2 id="stats-title" class="eyebrow">Service record</h2>
            <dl>
              <div>
                <dt>Cases closed</dt>
                <dd>${closed}</dd>
              </div>
              <div>
                <dt>Verdict accuracy</dt>
                <dd>${accuracy === null ? "—" : `${accuracy}%`}</dd>
              </div>
              <div>
                <dt>Current streak</dt>
                <dd>${progress.streak}</dd>
              </div>
            </dl>
          </section>
          <section class="panel" aria-labelledby="ach-title">
            <h2 id="ach-title" class="eyebrow">
              Commendations · ${earned.length}/${ACHIEVEMENTS.length}
            </h2>
            ${
              earned.length
                ? html`<ul class="mini-ach">
                    ${earned
                      .slice(-4)
                      .reverse()
                      .map(
                        (a) =>
                          html`<li>
                            <span class="ach-icon" aria-hidden="true"
                              >${a.icon}</span
                            >${a.name}
                          </li>`,
                      )}
                  </ul>`
                : html`<p class="muted">
                    No commendations yet. Close a case to earn your badge.
                  </p>`
            }
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              data-action="go"
              data-screen="dossier"
              data-key="to-dossier"
            >
              View dossier
            </button>
          </section>
          <section class="panel tip" aria-labelledby="tip-title">
            <h2 id="tip-title" class="eyebrow eyebrow--warn">Field tip</h2>
            <p>
              Scammers create urgency so you won't stop to check. When a message
              says <em>act now</em>, slow down.
            </p>
          </section>
        </aside>
      </div>
    </main>
  `
}

export function departmentScreen({ progress, departmentId }: UiState) {
  const dept = departmentById(departmentId ?? "digital-deception")
  const cases = casesIn(dept.id)
  return html`
    <main class="page">
      <button
        type="button"
        class="back"
        data-action="go"
        data-screen="hq"
        data-key="back"
      >
        ← Headquarters
      </button>
      <header class="dept-head">
        <p class="eyebrow mono">${dept.code} · ${dept.difficulty}</p>
        <h1>${dept.name}</h1>
        <p class="muted">${dept.focus}</p>
      </header>
      <div class="case-list">
        ${
          cases.length
            ? cases.map((c) => {
                const record = progress.completed[c.id]
                return html`
                  <article class="panel case-card">
                    <div class="case-card__main">
                      <p class="mono muted">CASE ${c.number}</p>
                      <h2>${c.title}</h2>
                      <p>${c.briefing}</p>
                      <div class="row">
                        ${threatPill(c.threatLevel)}
                        <span class="pill pill--xp">${c.xp} XP</span>
                        ${record ? html`<span class="mono muted">Best ${record.bestScore}/100 · ${record.attempts} attempt${record.attempts > 1 ? "s" : ""}</span>` : ""}
                      </div>
                    </div>
                    <div class="case-card__side">
                      ${record ? ratingBadge(record.bestRating, "lg") : html`<span class="stamp">NEW</span>`}
                      <button
                        type="button"
                        class="btn ${record ? "btn--ghost" : "btn--primary"}"
                        data-action="open-case"
                        data-id="${c.id}"
                        data-key="case-${c.id}"
                      >
                        ${record ? "Reopen" : "Investigate"}
                      </button>
                    </div>
                  </article>
                `
              })
            : html`<p class="panel muted">
                No case files in this department yet.
              </p>`
        }
      </div>
    </main>
  `
}
