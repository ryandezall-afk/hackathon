/**
 * View model the UI (Developer 2) renders. The case system (Developer 3) and
 * progression (Developer 4) produce data in these shapes; the placeholders in
 * `src/ui/mock/` show the format and can be replaced wholesale.
 *
 * Hotspot markup: any text field of an artifact may contain `[[id|text]]`.
 * The UI renders `text` as an inspectable element linked to the hotspot `id`.
 */

export type DepartmentId =
  | "digital-deception"
  | "marketplace-crimes"
  | "identity-crisis"
  | "money-trap"
  | "master-deception"

export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert"

export interface Department {
  id: DepartmentId
  name: string
  focus: string
  difficulty: Difficulty
  /** Mastery category tracked on the profile screen. */
  category: string
  code: string
  /** Minimum total XP required to unlock this department. */
  unlockXp: number
}

/** Every message is either genuine (trust) or a scam (report). */
export type Decision = "trust" | "report"

export interface Hotspot {
  /** Short name shown in the evidence log, e.g. "Sender address". */
  label: string
  /** What the investigator sees when they look closer (headers, real URL…). */
  inspect: string
  /** true for a genuine red flag, false for a detail that checks out. */
  isRedFlag: boolean
  /** Shown on the results screen. */
  explanation: string
}

export interface EmailArtifact {
  kind: "email"
  fromName: string
  fromAddress: string
  to: string
  subject: string
  date: string
  body: string[]
  attachments?: string[]
}

export interface ChatMessage {
  from: "them" | "me"
  text: string
  time: string
}

export interface ChatArtifact {
  kind: "chat"
  platform: string
  contact: string
  contactMeta: string
  messages: ChatMessage[]
}

export interface ListingArtifact {
  kind: "listing"
  platform: string
  title: string
  price: string
  marketPrice: string
  location: string
  seller: string
  sellerMeta: string
  description: string[]
  messages: ChatMessage[]
}

export type Artifact = EmailArtifact | ChatArtifact | ListingArtifact

export interface CaseFile {
  id: string
  departmentId: DepartmentId
  number: string
  title: string
  threatLevel: "Low" | "Moderate" | "High" | "Critical"
  briefing: string
  artifact: Artifact
  hotspots: Record<string, Hotspot>
  correctDecision: Decision
  /** Feedback for each possible verdict. */
  decisionFeedback: Record<Decision, string>
  takeaways: string[]
  /** XP awarded for a perfect investigation. */
  xp: number
}

export interface Rank {
  title: string
  minXp: number
}

export type Rating = "S" | "A" | "B" | "C" | "D"

export interface CaseRecord {
  bestScore: number
  bestRating: Rating
  attempts: number
}

/** One played Daily Case. Dailies give no XP and stay out of `completed`. */
export interface DailyRecord {
  caseId: string
  /** "Daily #N", kept so the share text matches even if the rotation changes. */
  number: number
  score: number
  rating: Rating
  decision: Decision
  decisionCorrect: boolean
  flagged: string[]
}

export interface Progress {
  codename: string
  xp: number
  completed: Record<string, CaseRecord>
  achievements: string[]
  streak: number
  correctDecisions: number
  totalDecisions: number
  /** Daily Case results by local date ("2026-12-03"). */
  daily: Record<string, DailyRecord>
}

export interface CaseResult {
  caseId: string
  score: number
  rating: Rating
  decision: Decision
  decisionCorrect: boolean
  found: string[]
  missed: string[]
  falseFlags: string[]
  xpEarned: number
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
}
