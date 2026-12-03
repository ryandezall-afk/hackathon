/*
 * MOCK GAME ADAPTER: a stand-in so the UI can be clicked through.
 *
 * These functions belong to the other developers:
 *   - scoreCase            → Developer 3 (investigation & case systems)
 *   - applyResult, ranks,
 *     unlocks, mastery     → Developer 4 (progression)
 *   - state & persistence  → Developer 1 (engine & integration)
 *
 * The rules below are deliberately crude placeholders. Swap this module for
 * the real implementation, keep the signatures, and the screens will follow.
 * Nothing is saved: progress lives in memory only.
 */
import type {
  CaseFile,
  CaseResult,
  Decision,
  Department,
  Progress,
  Rank,
  Rating,
} from "../model.ts"
import { DEPARTMENTS, RANKS } from "./progression.ts"

export interface Outcome {
  progress: Progress
  result: CaseResult
  newAchievements: string[]
  rankUp: Rank | null
}

export function newProgress(codename = ""): Progress {
  return {
    codename,
    xp: 0,
    completed: {},
    achievements: [],
    streak: 0,
    correctDecisions: 0,
    totalDecisions: 0,
  }
}

function ratingFor(score: number): Rating {
  if (score >= 95) return "S"
  if (score >= 80) return "A"
  if (score >= 65) return "B"
  if (score >= 50) return "C"
  return "D"
}

/** Placeholder: half for flags found, half for the verdict. */
export function scoreCase(
  caseFile: CaseFile,
  flagged: Iterable<string>,
  decision: Decision,
): Omit<CaseResult, "xpEarned"> {
  const marked = new Set(flagged)
  const entries = Object.entries(caseFile.hotspots)
  const red = entries.filter(([, h]) => h.isRedFlag).map(([id]) => id)
  const found = red.filter((id) => marked.has(id))
  const missed = red.filter((id) => !marked.has(id))
  const falseFlags = entries
    .filter(([id, h]) => !h.isRedFlag && marked.has(id))
    .map(([id]) => id)
  const decisionCorrect = decision === caseFile.correctDecision
  const score = Math.round(
    (red.length ? (found.length / red.length) * 50 : 50) +
      (decisionCorrect ? 50 : 0),
  )
  return {
    caseId: caseFile.id,
    score,
    rating: ratingFor(score),
    decision,
    decisionCorrect,
    found,
    missed,
    falseFlags,
  }
}

/** Placeholder: XP scales with score; awards "first-case" to preview banners. */
export function applyResult(
  before: Progress,
  caseFile: CaseFile,
  scored: Omit<CaseResult, "xpEarned">,
): Outcome {
  const xpEarned = Math.round((caseFile.xp * scored.score) / 100)
  const prev = before.completed[caseFile.id]
  const progress: Progress = {
    ...before,
    xp: before.xp + xpEarned,
    completed: {
      ...before.completed,
      [caseFile.id]: {
        bestScore: Math.max(scored.score, prev?.bestScore ?? 0),
        bestRating:
          prev && prev.bestScore > scored.score
            ? prev.bestRating
            : scored.rating,
        attempts: (prev?.attempts ?? 0) + 1,
      },
    },
    streak: scored.decisionCorrect ? before.streak + 1 : 0,
    correctDecisions:
      before.correctDecisions + (scored.decisionCorrect ? 1 : 0),
    totalDecisions: before.totalDecisions + 1,
  }
  const newAchievements = before.achievements.includes("first-case")
    ? []
    : ["first-case"]
  progress.achievements = [...before.achievements, ...newAchievements]
  const rankUp =
    rankFor(progress.xp) !== rankFor(before.xp) ? rankFor(progress.xp) : null
  return { progress, result: { ...scored, xpEarned }, newAchievements, rankUp }
}

export function rankFor(xp: number): Rank {
  return RANKS.reduce((best, r) => (xp >= r.minXp ? r : best), RANKS[0])
}

export function nextRank(xp: number): Rank | null {
  return RANKS.find((r) => r.minXp > xp) ?? null
}

/** Fraction (0–1) of the way to the next rank, for the XP bar. */
export function rankProgress(xp: number): number {
  const current = rankFor(xp)
  const next = nextRank(xp)
  return next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1
}

/** Placeholder: a department opens once a case in the previous one is closed. */
export function isUnlocked(
  department: Department,
  progress: Progress,
  cases: CaseFile[],
): boolean {
  const index = DEPARTMENTS.indexOf(department)
  if (index <= 0) return true
  const previous = DEPARTMENTS[index - 1]
  return cases.some(
    (c) => c.departmentId === previous.id && progress.completed[c.id],
  )
}

/** Placeholder: average best score in a department, or null if untouched. */
export function mastery(
  department: Department,
  progress: Progress,
  cases: CaseFile[],
): number | null {
  const scores = cases
    .filter((c) => c.departmentId === department.id)
    .map((c) => progress.completed[c.id]?.bestScore)
    .filter((s): s is number => s !== undefined)
  return scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : null
}
