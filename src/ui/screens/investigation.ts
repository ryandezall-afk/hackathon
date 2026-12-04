import type { Decision } from "@/game/model.ts"

import { renderArtifact } from "../components/artifacts.ts"
import { meter, threatPill } from "../components/common.ts"
import { html } from "../dom.ts"
import { caseById, departmentById, type UiState } from "../state.ts"

export const VERDICTS: {
  id: Decision
  label: string
  hint: string
  icon: string
}[] = [
  {
    id: "trust",
    label: "Trust",
    hint: "It's legitimate. Act on it normally.",
    icon: "✓",
  },
  {
    id: "investigate",
    label: "Verify",
    hint: "Check through an independent, trusted channel first.",
    icon: "⇄",
  },
  {
    id: "ignore",
    label: "Ignore",
    hint: "Don't engage. Delete it and move on.",
    icon: "⊘",
  },
  {
    id: "report",
    label: "Report",
    hint: "It's a scam. Report it and warn others.",
    icon: "⚑",
  },
]

export function investigationScreen({ investigation }: UiState) {
  if (!investigation) return html``
  const c = caseById(investigation.caseId)
  const { flagged, inspected, selected } = investigation
  const total = Object.keys(c.hotspots).length
  const spot = selected ? c.hotspots[selected] : undefined

  return html`
    <main class="page investigation">
      <header class="inv-head">
        <button type="button" class="back" data-action="abort" data-key="abort">
          ← Leave case
        </button>
        <div class="inv-head__title">
          <p class="eyebrow mono">
            Case ${c.number} · ${departmentById(c.departmentId).name}
          </p>
          <h1>${c.title}</h1>
        </div>
        <div class="inv-head__meta">
          ${threatPill(c.threatLevel)}
          <div class="inv-progress">
            <span class="mono muted"
              >Investigation progress · ${inspected.size}/${total}
              examined</span
            >
            ${meter(total ? inspected.size / total : 0, "", "Investigation progress")}
          </div>
        </div>
      </header>

      <div class="inv-grid">
        <aside class="inv-col">
          <section class="panel" aria-labelledby="brief-title">
            <h2 id="brief-title" class="eyebrow">Briefing</h2>
            <p>${c.briefing}</p>
          </section>
          <section class="panel how" aria-labelledby="how-title">
            <h2 id="how-title" class="eyebrow">Procedure</h2>
            <ol>
              <li>
                Select <span class="hs hs--demo">underlined details</span> to
                inspect them.
              </li>
              <li>Flag the ones that are suspicious.</li>
              <li>Submit your verdict.</li>
            </ol>
          </section>
          <section class="panel" aria-labelledby="log-title">
            <h2 id="log-title" class="eyebrow eyebrow--alert">
              Evidence log · ${flagged.size} flagged
            </h2>
            ${
              flagged.size
                ? html`<ul class="evidence-log">
                    ${[...flagged].map(
                      (id) => html`
                        <li>
                          <button
                            type="button"
                            class="evidence-log__item"
                            data-action="inspect"
                            data-id="${id}"
                            data-key="log-${id}"
                          >
                            <span aria-hidden="true">⚑</span>
                            ${c.hotspots[id].label}
                          </button>
                        </li>
                      `,
                    )}
                  </ul>`
                : html`<p class="muted">Nothing flagged yet.</p>`
            }
          </section>
        </aside>

        <section class="inv-evidence" aria-label="Evidence">
          ${renderArtifact(c.artifact, { flagged, inspected, selected })}
        </section>

        <aside class="inv-col">
          <section
            class="panel inspector"
            aria-live="polite"
            aria-labelledby="insp-title"
          >
            <h2 id="insp-title" class="eyebrow">Inspector</h2>
            ${
              spot && selected
                ? html`
                    <h3 class="inspector__label">${spot.label}</h3>
                    <pre class="inspector__data mono">${spot.inspect}</pre>
                    <button
                      type="button"
                      class="btn ${flagged.has(selected) ? "btn--ghost" : "btn--danger"} btn--block"
                      data-action="toggle-flag"
                      data-id="${selected}"
                      data-key="toggle-flag"
                    >
                      ${flagged.has(selected) ? "Remove flag" : "⚑ Flag as red flag"}
                    </button>
                  `
                : html`
                    <div class="inspector__empty">
                      <span class="scanner" aria-hidden="true"></span>
                      <p class="muted">
                        Select a detail in the evidence to examine it.
                      </p>
                    </div>
                  `
            }
          </section>
          <section class="panel verdict-cta">
            <p class="muted">
              Seen enough? Every verdict is final for this attempt.
            </p>
            <button
              type="button"
              class="btn btn--primary btn--block btn--lg"
              data-action="open-verdict"
              data-key="open-verdict"
            >
              Submit verdict
            </button>
          </section>
        </aside>
      </div>

      ${investigation.verdictOpen ? verdictDialog(investigation.verdict) : ""}
    </main>
  `
}

function verdictDialog(choice?: Decision) {
  return html`
    <div class="modal" data-action="close-verdict">
      <div
        class="modal__box panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="verdict-title"
        data-stop
      >
        <h2 id="verdict-title">What's your verdict?</h2>
        <p class="muted">
          Choose how the citizen should respond to this message.
        </p>
        <div class="verdicts" role="radiogroup" aria-label="Verdict">
          ${VERDICTS.map(
            (v) => html`
              <button
                type="button"
                role="radio"
                aria-checked="${choice === v.id}"
                class="verdict verdict--${v.id} ${choice === v.id ? "is-selected" : ""}"
                data-action="pick-verdict"
                data-id="${v.id}"
                data-key="verdict-${v.id}"
              >
                <span class="verdict__icon" aria-hidden="true">${v.icon}</span>
                <strong>${v.label}</strong>
                <small>${v.hint}</small>
              </button>
            `,
          )}
        </div>
        <div class="row row--end">
          <button
            type="button"
            class="btn btn--ghost"
            data-action="close-verdict"
            data-key="cancel-verdict"
          >
            Keep investigating
          </button>
          <button
            type="button"
            class="btn btn--primary"
            data-action="submit-verdict"
            data-key="submit-verdict"
            ${choice ? "" : html`disabled`}
          >
            Close the case
          </button>
        </div>
      </div>
    </div>
  `
}
