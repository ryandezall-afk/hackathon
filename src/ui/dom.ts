/** Markup that is already safe to insert. */
export class Html {
  constructor(readonly value: string) {}
  toString(): string {
    return this.value
  }
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

export function escape(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c])
}

function toHtml(value: unknown): string {
  if (value instanceof Html) return value.value
  if (Array.isArray(value)) return value.map(toHtml).join("")
  if (value === null || value === undefined || value === false) return ""
  return escape(String(value))
}

/** Template tag: interpolated values are escaped unless they are Html. */
export function html(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Html {
  let out = strings[0]
  values.forEach((value, i) => {
    out += toHtml(value) + strings[i + 1]
  })
  return new Html(out)
}

export interface HotspotState {
  flagged: Set<string>
  inspected: Set<string>
  selected?: string
}

const HOTSPOT = /\[\[([\w-]+)\|([^\]]+)\]\]/g

/** Turns `[[id|text]]` into inspectable elements. Everything else is escaped. */
export function markup(text: string, state?: HotspotState): Html {
  let out = ""
  let last = 0
  for (const match of text.matchAll(HOTSPOT)) {
    const [whole, id, label] = match
    out += escape(text.slice(last, match.index))
    const classes = ["hs"]
    if (state?.inspected.has(id)) classes.push("hs--seen")
    if (state?.flagged.has(id)) classes.push("hs--flagged")
    if (state?.selected === id) classes.push("hs--selected")
    out += state
      ? `<span role="button" tabindex="0" class="${classes.join(" ")}" data-action="inspect" data-id="${escape(id)}" data-key="hs-${escape(id)}">${escape(label)}${state.flagged.has(id) ? '<span class="sr-only"> (flagged)</span>' : ""}</span>`
      : escape(label)
    last = match.index + whole.length
  }
  out += escape(text.slice(last))
  return new Html(out)
}

/** Plain text of a field, with hotspot markup removed. */
export function plain(text: string): string {
  return text.replace(HOTSPOT, "$2")
}
