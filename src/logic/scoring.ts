import type {
  Case,
  CaseRating,
  CaseResult,
  PlayerDecision,
} from "@/types/investigation.ts"

// MVP scoring, kept deliberately simple: half for the right decision, half for
// the share of red flags found, minus a little for each safe item flagged.
const DECISION_WEIGHT = 50
const FLAGS_WEIGHT = 50
const FALSE_POSITIVE_PENALTY = 10

const RATING_THRESHOLDS: [number, CaseRating][] = [
  [90, "S"],
  [75, "A"],
  [60, "B"],
  [40, "C"],
]

export function ratingFor(scorePercentage: number): CaseRating {
  return RATING_THRESHOLDS.find(([min]) => scorePercentage >= min)?.[1] ?? "D"
}

export function scoreCase(
  caseDef: Case,
  flaggedIds: string[],
  decision: PlayerDecision | null,
): CaseResult {
  const flagged = new Set(flaggedIds)
  const redFlags = caseDef.evidence.filter((e) => e.isRedFlag)
  const foundRedFlags = redFlags.filter((e) => flagged.has(e.id))
  const missedRedFlags = redFlags.filter((e) => !flagged.has(e.id))
  const falsePositives = caseDef.evidence.filter(
    (e) => !e.isRedFlag && flagged.has(e.id),
  )
  const decisionCorrect = decision === caseDef.correctDecision

  const flagShare = redFlags.length ? foundRedFlags.length / redFlags.length : 1
  const raw =
    (decisionCorrect ? DECISION_WEIGHT : 0) +
    FLAGS_WEIGHT * flagShare -
    FALSE_POSITIVE_PENALTY * falsePositives.length
  const scorePercentage = Math.round(Math.min(100, Math.max(0, raw)))

  return {
    caseId: caseDef.id,
    rating: ratingFor(scorePercentage),
    scorePercentage,
    xpEarned: Math.round((caseDef.baseXp * scorePercentage) / 100),
    decisionCorrect,
    foundRedFlags,
    missedRedFlags,
    falsePositives,
    summaryFeedback: caseDef.decisionExplanation,
  }
}
