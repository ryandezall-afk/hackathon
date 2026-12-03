// --- Core Enums & Unions ---

export type DepartmentId =
  | "digital-deception"
  | "marketplace-crimes"
  | "identity-crisis"
  | "the-money-trap"
  | "master-deception";

export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";

export type CommunicationType = "email" | "sms" | "marketplace" | "job-offer" | "dm";

export type PlayerDecision = "trust" | "investigate" | "ignore" | "report";

export type CaseRating = "S" | "A" | "B" | "C" | "D";

// --- Static Case Data (Authored by Dev 4, Loaded by You) ---

export interface EvidenceItem {
  id: string;
  /** Maps to the UI field Dev 2 renders (e.g., "senderEmail", "ctaLink", "body-1") */
  targetField: string;
  label: string;
  /** The hidden detail revealed when the player inspects this element */
  inspectionNote: string;
  /** True if this is an actual scam indicator; false if it's a safe decoy */
  isRedFlag: boolean;
  /** Shown on the results screen to explain why it was or wasn't a red flag */
  explanation: string;
}

export interface CaseContent {
  senderName: string;
  senderHandle: string; // Email address, phone number, or username
  subject?: string;
  timestamp: string;
  body: string;
  attachments?: string[];
  links?: { id: string; displayText: string; actualUrl: string }[];
}

export interface Case {
  id: string;
  title: string;
  department: DepartmentId;
  difficulty: Difficulty;
  type: CommunicationType;
  briefing: string;
  content: CaseContent;
  evidence: EvidenceItem[];
  correctDecision: PlayerDecision;
  decisionExplanation: string;
  baseXp: number;
}

// --- Active Investigation Entity (Stored in Inglorious Engine) ---

export interface InvestigationEntity {
  id: string;
  type: "investigation";
  activeCaseId: string | null;
  status: "idle" | "investigating" | "completed";
  /** IDs of EvidenceItems the player has clicked/hovered to inspect */
  inspectedIds: string[];
  /** IDs of EvidenceItems the player has actively marked as red flags */
  flaggedIds: string[];
  selectedDecision: PlayerDecision | null;
  result: CaseResult | null;
}

// --- Scoring & Feedback Payload (Handed off to Dev 2 & Dev 4) ---

export interface CaseResult {
  caseId: string;
  rating: CaseRating;
  scorePercentage: number; // 0 to 100
  xpEarned: number;
  decisionCorrect: boolean;
  foundRedFlags: EvidenceItem[];
  missedRedFlags: EvidenceItem[];
  falsePositives: EvidenceItem[]; // Safe items the player wrongly flagged
  summaryFeedback: string;
}
