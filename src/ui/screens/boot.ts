import { rankFor } from "@/game/rules.ts"

import { logo } from "../components/common.ts"
import { html } from "../dom.ts"
import type { UiState } from "../state.ts"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Asks before a returning agent's save is erased to start a new one. */
function confirmNew({ progress }: UiState) {
  const cases = Object.keys(progress.completed).length
  return html`
    <div
      class="boot__confirm"
      role="group"
      aria-labelledby="new-title"
      aria-describedby="new-desc"
    >
      <p id="new-title" class="eyebrow eyebrow--warn">Start a new agent?</p>
      <p id="new-desc">
        Starting over permanently erases
        <strong>Agent ${progress.codename}</strong> and all of their progress.
        It is not saved anywhere and can't be recovered, unless you download a
        backup first.
      </p>
      <ul class="boot__loss mono">
        <li>${rankFor(progress.xp).title} · ${progress.xp} XP</li>
        <li>${plural(cases, "case")} closed</li>
        <li>${plural(progress.achievements.length, "commendation")}</li>
      </ul>
      <div class="boot__actions">
        <button
          type="button"
          class="btn btn--lg"
          data-action="cancel-new"
          data-key="cancel-new"
        >
          Keep my agent
        </button>
        <button
          type="button"
          class="btn btn--danger btn--lg"
          data-action="confirm-new"
          data-key="confirm-new"
        >
          Erase and start new
        </button>
      </div>
      <button
        type="button"
        class="btn btn--ghost btn--sm boot__backup"
        data-action="export-save"
        data-key="export-save"
      >
        Download a backup first
      </button>
    </div>
  `
}

const LINES = [
  "Establishing secure channel…",
  "Verifying investigator credentials…",
  "Loading threat intelligence feed…",
  "Case files decrypted.",
]

export function bootScreen(state: UiState) {
  const { progress, returning, confirmingNew } = state
  return html`
    <main class="boot">
      <div class="boot__grid" aria-hidden="true"></div>
      <section class="boot__panel panel">
        ${logo("lg")}
        <p class="boot__tagline mono">Investigate. Identify. Outsmart.</p>
        <ol class="boot__log mono" aria-hidden="true">
          ${LINES.map((line, i) => html`<li style="--i:${i}"><span>›</span> ${line}</li>`)}
        </ol>
        ${
          returning && confirmingNew
            ? confirmNew(state)
            : returning
              ? html`
                  <div class="boot__welcome">
                    <p>
                      Welcome back, <strong>Agent ${progress.codename}</strong>.
                    </p>
                    <p class="muted mono">
                      ${rankFor(progress.xp).title} · ${progress.xp} XP
                    </p>
                    <button
                      type="button"
                      class="btn btn--primary btn--lg"
                      data-action="go"
                      data-screen="hq"
                      data-key="continue"
                      autofocus
                    >
                      Resume shift
                    </button>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm boot__new"
                      data-action="new-agent"
                      data-key="new-agent"
                    >
                      Not ${progress.codename}? Start as a new agent
                    </button>
                  </div>
                `
              : html`
                  <form class="boot__form" data-form="enlist">
                    <p>
                      Welcome to <strong>ScamQuest Cyber Intelligence</strong>.
                      Suspicious messages are flooding in, and we need
                      investigators.
                    </p>
                    <label for="codename" class="eyebrow"
                      >Choose your agent codename</label
                    >
                    <div class="boot__input">
                      <span class="mono" aria-hidden="true">AGENT</span>
                      <input
                        id="codename"
                        name="codename"
                        maxlength="18"
                        autocomplete="off"
                        required
                        placeholder="e.g. Falcon"
                        autofocus
                      />
                    </div>
                    <button type="submit" class="btn btn--primary btn--lg">
                      Begin first shift
                    </button>
                  </form>
                `
        }
      </section>
      <p class="boot__footnote muted">
        All cases are fictional and based on documented fraud patterns. This is
        an educational game, not professional security advice.
      </p>
    </main>
  `
}
