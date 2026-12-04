import { CASES } from "@/game/data/cases/index.ts"

import { panelHead } from "../components/common.ts"
import { html } from "../dom.ts"
import type { UiState } from "../state.ts"

/** Official sources from the game design document (GamePlan.md). */
const SOURCES = [
  {
    name: "Canadian Anti-Fraud Centre",
    url: "https://antifraudcentre-centreantifraude.ca/",
    about: "Report fraud and learn about current scam types.",
  },
  {
    name: "Canadian Centre for Cyber Security",
    url: "https://www.cyber.gc.ca/",
    about: "Guidance on phishing, passwords and staying safe online.",
  },
  {
    name: "Government of Canada",
    url: "https://www.canada.ca/",
    about: "Federal information on fraud and identity theft.",
  },
  {
    name: "Competition Bureau Canada",
    url: "https://competition-bureau.canada.ca/",
    about: "Advice on deceptive marketing and consumer fraud.",
  },
]

export function resourcesScreen({ progress }: UiState) {
  // Field notes from closed cases, so lessons stay available after the case.
  const notes = CASES.filter((c) => progress.completed[c.id])
  return html`
    <main class="page resources">
      <header class="page-head">
        <p class="eyebrow">Intelligence library</p>
        <h1>Resources</h1>
        <p class="muted">
          Real organisations that help Canadians recognise and report scams.
        </p>
      </header>

      <div class="resources__grid">
        ${SOURCES.map(
          (s) => html`
            <a
              class="panel resource"
              href="${s.url}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="resource__name">${s.name}</span>
              <span class="muted">${s.about}</span>
              <span class="mono resource__url"
                >${s.url.replace("https://", "")} ↗</span
              >
            </a>
          `,
        )}
      </div>

      <section class="panel" aria-labelledby="notes-title">
        ${panelHead("notes-title", `Field notes · ${notes.length} cases`)}
        ${
          notes.length
            ? html`<div class="notes">
                ${notes.map(
                  (c) => html`
                    <article class="note">
                      <p class="mono muted">${c.number} · ${c.title}</p>
                      <ul>
                        ${c.takeaways.map((t) => html`<li>${t}</li>`)}
                      </ul>
                    </article>
                  `,
                )}
              </div>`
            : html`<p class="muted">
                Close cases to collect their field notes here.
              </p>`
        }
      </section>

      <p class="muted small">
        All in-game cases are fictional. ScamQuest is an educational game and
        doesn't replace professional security advice.
      </p>
    </main>
  `
}
