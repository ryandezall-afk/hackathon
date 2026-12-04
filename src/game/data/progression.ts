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
  },
  {
    id: "marketplace-crimes",
    code: "MC-02",
    name: "Marketplace Crimes",
    focus: "Online buying and selling fraud",
    difficulty: "Intermediate",
    category: "Marketplace",
  },
  {
    id: "identity-crisis",
    code: "IC-03",
    name: "Identity Crisis",
    focus: "Impersonation and identity theft",
    difficulty: "Intermediate",
    category: "Impersonation",
  },
  {
    id: "money-trap",
    code: "MT-04",
    name: "The Money Trap",
    focus: "Investment and employment scams",
    difficulty: "Advanced",
    category: "Financial",
  },
  {
    id: "master-deception",
    code: "MD-05",
    name: "Master Deception",
    focus: "Sophisticated multi-stage scams",
    difficulty: "Expert",
    category: "Advanced Threats",
  },
]

export const RANKS: Rank[] = [
  { title: "Rookie Investigator", minXp: 0 },
  { title: "Junior Analyst", minXp: 100 },
  { title: "Field Investigator", minXp: 200 },
  { title: "Senior Investigator", minXp: 300 },
  { title: "Master Investigator", minXp: 400 },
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
    description: "Find every red flag without a false flag.",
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
]
