/*
 * The Daily Case: one case a day, the same for every agent, one attempt.
 *
 * Pure functions, like rules.ts. Days are identified by a local date key
 * ("2026-12-03"); the UI works out today's key and passes it in, so the game
 * logic never reads the clock and tests can pick any date.
 */
import { DAILY_CASES } from "./data/daily/cases.ts"
import type { CaseFile, DailyRecord, Progress } from "./model.ts"
import type { ScoredCase } from "./rules.ts"

/** Daily #1 is this date. Every case before it wraps round the rotation. */
export const DAILY_EPOCH = "2026-12-01"

const DAY_MS = 86_400_000
const KEY = /^(\d{4})-(\d{2})-(\d{2})$/

/** Local calendar date as "YYYY-MM-DD". */
export function dateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function isDateKey(key: unknown): key is string {
  if (typeof key !== "string") return false
  const m = KEY.exec(key)
  // Rejects impossible dates like 2026-02-31, which Date would roll over.
  return Boolean(m) && dateKey(new Date(+m![1], +m![2] - 1, +m![3])) === key
}

/** Whole days since 1970-01-01 for a date key (timezone-free). */
function dayIndex(key: string): number {
  const [y, m, d] = key.split("-").map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS)
}

export function addDays(key: string, days: number): string {
  const d = new Date((dayIndex(key) + days) * DAY_MS)
  return dateKey(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

/** "Daily #N": 1 on the epoch, counting up a day at a time. */
export function dailyNumber(key: string): number {
  return dayIndex(key) - dayIndex(DAILY_EPOCH) + 1
}

/** The case for a day. The rotation repeats every DAILY_CASES.length days. */
export function dailyCaseFor(key: string, cases = DAILY_CASES): CaseFile {
  const n = dailyNumber(key) - 1
  return cases[((n % cases.length) + cases.length) % cases.length]
}

export function findDailyCase(id: string | null | undefined) {
  return id ? DAILY_CASES.find((c) => c.id === id) : undefined
}

export function dailyRecordFor(
  key: string,
  caseFile: CaseFile,
  scored: ScoredCase,
  flagged: string[],
): DailyRecord {
  return {
    caseId: caseFile.id,
    score: scored.score,
    rating: scored.rating,
    decision: scored.decision,
    decisionCorrect: scored.decisionCorrect,
    flagged: [...new Set(flagged)].filter((id) => id in caseFile.hotspots),
    number: dailyNumber(key),
  }
}

// --- Stats -------------------------------------------------------------------

export interface DailyStats {
  played: number
  /** Share of dailies with the right verdict, 0–100, or null before any. */
  winRate: number | null
  /** Days in a row played, ending today (or yesterday, if today is still open). */
  streak: number
  maxStreak: number
}

export function dailyStats(progress: Progress, today: string): DailyStats {
  const keys = Object.keys(progress.daily).filter(isDateKey).sort()
  const wins = keys.filter((k) => progress.daily[k].decisionCorrect).length

  let maxStreak = 0
  let run = 0
  let prev: string | null = null
  for (const key of keys) {
    run = prev && addDays(prev, 1) === key ? run + 1 : 1
    maxStreak = Math.max(maxStreak, run)
    prev = key
  }

  let streak = 0
  let day = progress.daily[today] ? today : addDays(today, -1)
  while (progress.daily[day]) {
    streak++
    day = addDays(day, -1)
  }

  return {
    played: keys.length,
    winRate: keys.length ? Math.round((wins / keys.length) * 100) : null,
    streak,
    maxStreak,
  }
}

// --- Sharing -----------------------------------------------------------------

export type SquareStatus = "found" | "missed" | "false" | "clear"

const SQUARE: Record<SquareStatus, string> = {
  found: "🟩",
  missed: "🟥",
  false: "🟨",
  clear: "⬜",
}

/** One status per hotspot, in the order the case lists them. */
export function squaresFor(caseFile: CaseFile, flagged: string[]) {
  const marked = new Set(flagged)
  return Object.entries(caseFile.hotspots).map(([id, h]): SquareStatus => {
    if (h.isRedFlag) return marked.has(id) ? "found" : "missed"
    return marked.has(id) ? "false" : "clear"
  })
}

/**
 * The spoiler-free result to paste in a chat: rating, verdict and one square
 * per detail, without saying which detail is which.
 */
export function shareText(record: DailyRecord, caseFile: CaseFile, url = "") {
  const grid = squaresFor(caseFile, record.flagged)
    .map((s) => SQUARE[s])
    .join("")
  return [
    `ScamQuest Daily #${record.number} · ${record.rating} (${record.score}/100)`,
    `Verdict ${record.decisionCorrect ? "✅" : "❌"}`,
    grid,
    url,
  ]
    .filter(Boolean)
    .join("\n")
}

/** Time left until local midnight, as "5h 12m". */
export function untilTomorrow(now: Date): string {
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const mins = Math.max(
    0,
    Math.ceil((midnight.getTime() - now.getTime()) / 60_000),
  )
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}
