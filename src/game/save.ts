import type { Progress } from "./model.ts"

/** Versioned so a future change to Progress can migrate or ignore old saves. */
export const SAVE_KEY = "scamquest.save.v1"

export function loadProgress(): Progress | null {
  try {
    const raw = globalThis.localStorage?.getItem(SAVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<Progress>
    return typeof data.codename === "string" && typeof data.xp === "number"
      ? (data as Progress)
      : null
  } catch {
    return null
  }
}

export function saveProgress(progress: Progress) {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(progress))
  } catch {
    // Storage full or blocked (private mode): the game still works, unsaved.
  }
}

export function clearProgress() {
  try {
    globalThis.localStorage?.removeItem(SAVE_KEY)
  } catch {
    // Nothing to clear.
  }
}
