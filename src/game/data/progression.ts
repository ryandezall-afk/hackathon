import type { Achievement, Department, Rank } from "../model.ts"

/*
 * PLACEHOLDER DATA — owned by Developer 4 (progression).
 * Departments follow the table in GamePlan.md. Rank names, XP thresholds and
 * achievements are stand-ins so the UI has something to display.
 */

export const DEPARTMENTS: Department[] = [
  {
    id: "digital-deception",
    code: "DD-01",
    name: "Digital Deception",
    focus: "Phishing and suspicious communications",
    difficulty: "Beginner",
    category: "Phishing",
    unlockXp: 0,
  },
  {
    id: "marketplace-crimes",
    code: "MC-02",
    name: "Marketplace Crimes",
    focus: "Online buying and selling fraud",
    difficulty: "Intermediate",
    category: "Marketplace",
    unlockXp: 60,
  },
  {
    id: "identity-crisis",
    code: "IC-03",
    name: "Identity Crisis",
    focus: "Impersonation and identity theft",
    difficulty: "Intermediate",
    category: "Impersonation",
    unlockXp: 400,
  },
  {
    id: "money-trap",
    code: "MT-04",
    name: "The Money Trap",
    focus: "Investment and employment scams",
    difficulty: "Advanced",
    category: "Financial",
    unlockXp: 750,
  },
  {
    id: "master-deception",
    code: "MD-05",
    name: "Master Deception",
    focus: "Sophisticated multi-stage scams",
    difficulty: "Expert",
    category: "Advanced Threats",
    unlockXp: 1150,
  },
]

/*
 * Ranks and achievements. XP thresholds are tuned against the total XP the
 * campaign offers (about 2,000 for 15 cases): Master Investigator needs
 * roughly 85% of everything. A test keeps the top rank reachable.
 */
export const RANKS: Rank[] = [
  { title: "Rookie", minXp: 0 },
  { title: "Sleuth", minXp: 250 },
  { title: "Detective", minXp: 650 },
  { title: "Inspector", minXp: 1150 },
  { title: "Master Investigator", minXp: 1700 },
]

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-case",
    name: "Badge Issued",
    description: "Close your first case.",
    icon: "◆",
  },
  {
    id: "eagle-eye",
    name: "Eagle Eye",
    description: "Find every red flag on a case without a false flag.",
    icon: "◉",
  },
  {
    id: "s-rank",
    name: "By the Book",
    description: "Earn an S rating on any case.",
    icon: "★",
  },
  {
    id: "hot-streak",
    name: "Hot Streak",
    description: "Make three correct verdicts in a row.",
    icon: "▲",
  },
  {
    id: "good-faith",
    name: "Good Faith",
    description: "Correctly trust a genuine message.",
    icon: "✓",
  },
  {
    id: "trust-but-verify",
    name: "Trust but Verify",
    description: "Correctly verify a request through a trusted channel.",
    icon: "⇄",
  },
  {
    id: "phish-hunter",
    name: "Phish Hunter",
    description: "Close every Digital Deception case.",
    icon: "✉",
  },
  {
    id: "market-watch",
    name: "Market Watch",
    description: "Close every Marketplace Crimes case.",
    icon: "⚖",
  },
  {
    id: "identity-shield",
    name: "Identity Shield",
    description: "Close every Identity Crisis case.",
    icon: "⛨",
  },
  {
    id: "paper-trail",
    name: "Paper Trail",
    description: "Close every Money Trap case.",
    icon: "₿",
  },
  {
    id: "master-mind",
    name: "Master Mind",
    description: "Close every Master Deception case.",
    icon: "♛",
  },
  {
    id: "clean-sweep",
    name: "Clean Sweep",
    description: "Earn an S rating on every case.",
    icon: "✦",
  },
]

/** Department achievements, by department. */
export const DEPARTMENT_ACHIEVEMENTS: Record<string, string> = {
  "digital-deception": "phish-hunter",
  "marketplace-crimes": "market-watch",
  "identity-crisis": "identity-shield",
  "money-trap": "paper-trail",
  "master-deception": "master-mind",
}
