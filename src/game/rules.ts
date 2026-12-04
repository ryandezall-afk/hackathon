/*
 * ScamQuest game rules: scoring, XP, ranks, unlocks, mastery, achievements.
 *
 * Pure functions with no state. The engine entities in `entities/` call them
 * to change state, and the UI calls the read-only ones (rankFor, isUnlocked,
 * mastery...) to display it. This is the only place these rules live.
 */
import { CASES } from "./data/cases/index.ts"
import {
  DEPARTMENT_ACHIEVEMENTS,
  DEPARTMENTS,
  RANKS,
} from "./data/progression.ts"
import type {
  CaseFile,
  CaseResult,
  Decision,
  Department,
  Progress,
  Rank,
  Rating,
} from "./model.ts"

// --- Scoring -----------------------------------------------------------------

/** Half the score is the verdict, half is the share of red flags found. */
export const DECISION_POINTS = 50
export const FLAG_POINTS = 50
/** Flagging a detail that checks out costs points, so flagging everything never pays. */
export const FALSE_FLAG_PENALTY = 10

const RATING_THRESHOLDS: [number, Rating][] = [
  [90, "S"],
  [75, "A"],
  [60, "B"],
  [40, "C"],
]

export function ratingFor(score: number): Rating {
  return RATING_THRESHOLDS.find(([min]) => score >= min)?.[1] ?? "D"
}

export type ScoredCase = Omit<CaseResult, "xpEarned">

export function scoreCase(
  caseFile: CaseFile,
  flagged: Iterable<string>,
  decision: Decision,
): ScoredCase {
  const marked = new Set(flagged)
  const entries = Object.entries(caseFile.hotspots)
  const red = entries.filter(([, h]) => h.isRedFlag).map(([id]) => id)
  const found = red.filter((id) => marked.has(id))
  const missed = red.filter((id) => !marked.has(id))
  const falseFlags = entries
    .filter(([id, h]) => !h.isRedFlag && marked.has(id))
    .map(([id]) => id)
  const decisionCorrect = decision === caseFile.correctDecision

  const flagShare = red.length ? found.length / red.length : 1
  const raw =
    (decisionCorrect ? DECISION_POINTS : 0) +
    FLAG_POINTS * flagShare -
    FALSE_FLAG_PENALTY * falseFlags.length
  const score = Math.round(Math.min(100, Math.max(0, raw)))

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

// --- Progression -------------------------------------------------------------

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

/** XP scales with score. Replaying a case only pays for beating your best. */
export function xpFor(caseFile: CaseFile, score: number, bestBefore = 0) {
  const earned = (caseFile.xp * score) / 100
  const already = (caseFile.xp * bestBefore) / 100
  return Math.max(0, Math.round(earned - already))
}

export function applyResult(
  before: Progress,
  caseFile: CaseFile,
  scored: ScoredCase,
  cases: CaseFile[] = CASES,
): Outcome {
  const prev = before.completed[caseFile.id]
  const xpEarned = xpFor(caseFile, scored.score, prev?.bestScore)
  const improved = !prev || scored.score > prev.bestScore

  const progress: Progress = {
    ...before,
    xp: before.xp + xpEarned,
    completed: {
      ...before.completed,
      [caseFile.id]: {
        bestScore: improved ? scored.score : prev.bestScore,
        bestRating: improved ? scored.rating : prev.bestRating,
        attempts: (prev?.attempts ?? 0) + 1,
      },
    },
    streak: scored.decisionCorrect ? before.streak + 1 : 0,
    correctDecisions:
      before.correctDecisions + (scored.decisionCorrect ? 1 : 0),
    totalDecisions: before.totalDecisions + 1,
    achievements: before.achievements,
  }

  const newAchievements = earnedAchievements(
    progress,
    scored,
    caseFile,
    cases,
  ).filter((id) => !before.achievements.includes(id))
  progress.achievements = [...before.achievements, ...newAchievements]

  const rankUp =
    rankFor(progress.xp) !== rankFor(before.xp) ? rankFor(progress.xp) : null
  return { progress, result: { ...scored, xpEarned }, newAchievements, rankUp }
}

/** Ids from ACHIEVEMENTS in data/progression.ts that this result earns. */
function earnedAchievements(
  progress: Progress,
  scored: ScoredCase,
  caseFile: CaseFile,
  cases: CaseFile[],
): string[] {
  const earned = ["first-case"]
  if (!scored.missed.length && !scored.falseFlags.length)
    earned.push("eagle-eye")
  if (scored.rating === "S") earned.push("s-rank")
  if (progress.streak >= 3) earned.push("hot-streak")
  if (scored.decisionCorrect && caseFile.correctDecision === "trust")
    earned.push("good-faith")
  if (scored.decisionCorrect && caseFile.correctDecision === "investigate")
    earned.push("trust-but-verify")

  for (const dept of DEPARTMENTS) {
    const inDept = cases.filter((c) => c.departmentId === dept.id)
    if (inDept.length && inDept.every((c) => progress.completed[c.id]))
      earned.push(DEPARTMENT_ACHIEVEMENTS[dept.id])
  }
  if (cases.every((c) => progress.completed[c.id]?.bestRating === "S"))
    earned.push("clean-sweep")
  return earned
}

/** XP earned so far in a department, and the most it can give. */
export function departmentXp(
  department: Department,
  progress: Progress,
  cases: CaseFile[] = CASES,
): { earned: number; max: number } {
  const inDept = cases.filter((c) => c.departmentId === department.id)
  return {
    earned: inDept.reduce(
      (sum, c) => sum + xpFor(c, progress.completed[c.id]?.bestScore ?? 0),
      0,
    ),
    max: inDept.reduce((sum, c) => sum + c.xp, 0),
  }
}

/** Share of verdicts that were correct, 0–100, or null before any case. */
export function accuracy(progress: Progress): number | null {
  return progress.totalDecisions
    ? Math.round((progress.correctDecisions / progress.totalDecisions) * 100)
    : null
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

/** A department opens once any case in the previous one is closed. */
export function isUnlocked(
  department: Department,
  progress: Progress,
  cases: CaseFile[],
): boolean {
  const index = DEPARTMENTS.findIndex((d) => d.id === department.id)
  if (index <= 0) return true
  const previous = DEPARTMENTS[index - 1]
  return cases.some(
    (c) => c.departmentId === previous.id && progress.completed[c.id],
  )
}

/** Average best score in a department, or null if untouched. */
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
