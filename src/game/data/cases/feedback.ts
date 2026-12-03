import type { Decision } from "../../model.ts"

/** Default verdict feedback for a scam that should be reported. */
export const reportFeedback = (
  over: Partial<Record<Decision, string>> = {},
): Record<Decision, string> => ({
  trust:
    "Trusting this message would have put you at risk. Never act on a message that shows these warning signs.",
  investigate:
    "Verifying is never wrong, but with this many red flags the safest move was to report it.",
  ignore:
    "Ignoring keeps you safe, but reporting helps protect others from the same scam.",
  report:
    "Correct. Reporting the scam protects you and helps stop it reaching others.",
  ...over,
})
