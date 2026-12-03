/**
 * The five starter levels, from the repo's `cases` file.
 * A level is playable once its `caseId` points at a case in `data/cases`.
 */
export interface CampaignLevel {
  level: number
  difficultyLabel: string
  title: string
  summary: string
  caseId?: string
}

export const CAMPAIGN: CampaignLevel[] = [
  {
    level: 1,
    difficultyLabel: "Basic",
    title: "The Parcel Fee",
    summary:
      "A text claims a package is delayed and asks for a small fee through a link.",
    caseId: "case-001",
  },
  {
    level: 2,
    difficultyLabel: "Easy",
    title: "The Locked Account",
    summary:
      "An email warns the player their account will close unless they sign in.",
  },
  {
    level: 3,
    difficultyLabel: "Intermediate",
    title: "The Too-Good Rental",
    summary: "A landlord asks for a deposit before showing a cheap rental.",
  },
  {
    level: 4,
    difficultyLabel: "Hard",
    title: "The Fake Task Job",
    summary:
      "A recruiter promises easy online work, then asks for a deposit to unlock tasks.",
  },
  {
    level: 5,
    difficultyLabel: "Expert",
    title: "The Compromised Supplier",
    summary:
      "A familiar vendor emails new bank details just before an invoice is due.",
  },
]
