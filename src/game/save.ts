/*
 * Save data. Progress is saved to localStorage automatically, and players can
 * export it to a .json file and import it again (a backup, or to move to
 * another browser). Every save goes through `parseSave`, so a damaged or
 * hand-edited file can never put the game in a broken state.
 */
import { findDailyCase, isDateKey } from "./daily.ts"
import type {
  CaseRecord,
  DailyRecord,
  Decision,
  Progress,
  Rating,
} from "./model.ts"
import { newProgress } from "./rules.ts"

export const SAVE_KEY = "scamquest.save.v1"
export const SAVE_VERSION = 1

export interface SaveFile {
  game: "scamquest"
  version: number
  savedAt: string
  progress: Progress
}

const RATINGS: Rating[] = ["S", "A", "B", "C", "D"]

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v)
const count = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0

function cleanRecord(v: unknown): CaseRecord | null {
  if (!isObject(v)) return null
  const rating = RATINGS.includes(v.bestRating as Rating)
    ? (v.bestRating as Rating)
    : null
  if (!rating) return null
  return {
    bestScore: Math.min(100, count(v.bestScore)),
    bestRating: rating,
    attempts: Math.max(1, count(v.attempts)),
  }
}

const DECISIONS: Decision[] = ["trust", "report"]

/** A daily result, kept only if its date, case and verdict are real. */
function cleanDaily(v: unknown): Record<string, DailyRecord> {
  const daily: Record<string, DailyRecord> = {}
  if (!isObject(v)) return daily
  for (const [key, r] of Object.entries(v)) {
    if (!isDateKey(key) || !isObject(r)) continue
    const caseFile = findDailyCase(typeof r.caseId === "string" ? r.caseId : "")
    const rating = RATINGS.find((x) => x === r.rating)
    if (!caseFile || !rating || !DECISIONS.includes(r.decision as Decision))
      continue
    daily[key] = {
      caseId: caseFile.id,
      number: count(r.number),
      score: Math.min(100, count(r.score)),
      rating,
      decision: r.decision as Decision,
      decisionCorrect: r.decision === caseFile.correctDecision,
      flagged: Array.isArray(r.flagged)
        ? [...new Set(r.flagged)].filter(
            (id): id is string =>
              typeof id === "string" && id in caseFile.hotspots,
          )
        : [],
    }
  }
  return daily
}

/** Keeps only well-formed fields; anything else falls back to a default. */
function cleanProgress(v: unknown): Progress | null {
  if (!isObject(v) || typeof v.codename !== "string") return null
  const completed: Record<string, CaseRecord> = {}
  if (isObject(v.completed))
    for (const [id, record] of Object.entries(v.completed)) {
      const clean = cleanRecord(record)
      if (clean) completed[id] = clean
    }
  const correct = count(v.correctDecisions)
  return {
    ...newProgress(v.codename.trim().slice(0, 18)),
    xp: count(v.xp),
    completed,
    achievements: Array.isArray(v.achievements)
      ? [...new Set(v.achievements.filter((a) => typeof a === "string"))]
      : [],
    streak: count(v.streak),
    correctDecisions: correct,
    totalDecisions: Math.max(correct, count(v.totalDecisions)),
    daily: cleanDaily(v.daily), // absent in saves from before the Daily Case
  }
}

/** Reads a save (current format, or the earlier bare-Progress format). */
export function parseSave(text: string): Progress | null {
  try {
    const data: unknown = JSON.parse(text)
    if (isObject(data) && data.game === "scamquest") {
      if (typeof data.version !== "number" || data.version > SAVE_VERSION)
        return null
      return cleanProgress(data.progress)
    }
    return cleanProgress(data) // early saves stored Progress directly
  } catch {
    return null
  }
}

export function serializeSave(progress: Progress, now = new Date()): string {
  const file: SaveFile = {
    game: "scamquest",
    version: SAVE_VERSION,
    savedAt: now.toISOString(),
    progress,
  }
  return JSON.stringify(file, null, 2)
}

export function loadProgress(): Progress | null {
  try {
    const raw = globalThis.localStorage?.getItem(SAVE_KEY)
    return raw ? parseSave(raw) : null
  } catch {
    return null
  }
}

export function saveProgress(progress: Progress) {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, serializeSave(progress))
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

/** Downloads the save as a .json file. */
export function exportSave(progress: Progress) {
  const blob = new Blob([serializeSave(progress)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const name = progress.codename.replace(/[^\w-]+/g, "_") || "agent"
  link.href = url
  link.download = `scamquest-${name}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
