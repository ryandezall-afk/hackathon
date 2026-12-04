import type {
  Artifact,
  ChatArtifact,
  ChatMessage,
  EmailArtifact,
  ListingArtifact,
} from "@/game/model.ts"

import { type HotspotState, html, markup } from "../dom.ts"

/** Renders the piece of evidence being investigated. */
export function renderArtifact(artifact: Artifact, state: HotspotState) {
  switch (artifact.kind) {
    case "email":
      return renderEmail(artifact, state)
    case "chat":
      return renderChat(artifact, state)
    case "listing":
      return renderListing(artifact, state)
  }
}

function renderEmail(email: EmailArtifact, s: HotspotState) {
  return html`
    <article class="mail" aria-label="Email under investigation">
      <header class="window-bar">
        <span class="window-dots" aria-hidden="true"
          ><i></i><i></i><i></i
        ></span>
        <span class="mono">SCI SecureMail · quarantine viewer</span>
      </header>
      <div class="mail__head">
        <h2 class="mail__subject">${markup(email.subject, s)}</h2>
        <dl class="mail__meta">
          <dt>From</dt>
          <dd>
            <strong>${email.fromName}</strong>
            <span class="mono">&lt;${markup(email.fromAddress, s)}&gt;</span>
          </dd>
          <dt>To</dt>
          <dd class="mono">${markup(email.to, s)}</dd>
          <dt>Date</dt>
          <dd class="mono">${email.date}</dd>
        </dl>
      </div>
      <div class="mail__body">
        ${email.body.map((p) => html`<p>${markup(p, s)}</p>`)}
      </div>
      ${
        email.attachments?.length
          ? html`<footer class="mail__attachments">
              ${email.attachments.map(
                (a) => html`<span class="chip mono">📎 ${markup(a, s)}</span>`,
              )}
            </footer>`
          : ""
      }
    </article>
  `
}

function renderMessages(messages: ChatMessage[], s: HotspotState) {
  return messages.map(
    (m) => html`
      <div class="bubble bubble--${m.from}">
        <p>${markup(m.text, s)}</p>
        <time class="mono">${m.time}</time>
      </div>
    `,
  )
}

function renderChat(chat: ChatArtifact, s: HotspotState) {
  return html`
    <article class="phone" aria-label="Message thread under investigation">
      <header class="phone__head">
        <span class="avatar" aria-hidden="true">?</span>
        <div>
          <strong>${markup(chat.contact, s)}</strong>
          <small>${chat.platform} · ${markup(chat.contactMeta, s)}</small>
        </div>
      </header>
      <div class="phone__thread">${renderMessages(chat.messages, s)}</div>
      <footer class="phone__input" aria-hidden="true">
        <span>Message</span>
      </footer>
    </article>
  `
}

function renderListing(listing: ListingArtifact, s: HotspotState) {
  return html`
    <article
      class="listing"
      aria-label="Marketplace listing under investigation"
    >
      <header class="window-bar">
        <span class="window-dots" aria-hidden="true"
          ><i></i><i></i><i></i
        ></span>
        <span class="mono">${listing.platform}</span>
      </header>
      <div class="listing__body">
        <div class="listing__photo" aria-hidden="true">
          <span>NO PHOTO VERIFIED</span>
        </div>
        <div class="listing__info">
          <h2>${listing.title}</h2>
          <p class="listing__price">${markup(listing.price, s)}</p>
          <p class="listing__market mono">${listing.marketPrice}</p>
          <p class="muted">📍 ${markup(listing.location, s)}</p>
          <div class="listing__seller">
            <span class="avatar" aria-hidden="true">${listing.seller[0]}</span>
            <div>
              <strong>${listing.seller}</strong>
              <small>${markup(listing.sellerMeta, s)}</small>
            </div>
          </div>
          ${listing.description.map((p) => html`<p>${markup(p, s)}</p>`)}
        </div>
      </div>
      <section class="listing__chat" aria-label="Chat with seller">
        <h3 class="eyebrow">Messages with seller</h3>
        ${renderMessages(listing.messages, s)}
      </section>
    </article>
  `
}
