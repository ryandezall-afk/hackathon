import { logo } from "../components/common.ts"
import { html } from "../dom.ts"
import { rankFor } from "../mock/adapter.ts"
import type { UiState } from "../state.ts"

const LINES = [
  "Establishing secure channel…",
  "Verifying investigator credentials…",
  "Loading threat intelligence feed…",
  "Case files decrypted.",
]

export function bootScreen(state: UiState) {
  const { progress, returning } = state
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
          returning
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
