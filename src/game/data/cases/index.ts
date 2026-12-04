import type { CaseFile } from "../../model.ts"
import parcelFee from "./dd-001-parcel-fee.ts"
import lockedAccount from "./dd-002-locked-account.ts"
import realCode from "./dd-003-real-code.ts"
import newNumber from "./ic-001-new-number.ts"
import grandparent from "./ic-002-grandparent.ts"
import wrongNumber from "./ic-003-wrong-number.ts"
import rental from "./mc-001-rental.ts"
import consoleSteal from "./mc-002-console.ts"
import honestBuyer from "./mc-003-honest-buyer.ts"
import supplier from "./md-001-supplier.ts"
import ceoRequest from "./md-002-ceo-request.ts"
import bankInvestigator from "./md-003-bank-investigator.ts"
import taskJob from "./mt-001-task-job.ts"
import investment from "./mt-002-investment.ts"
import mysteryShopper from "./mt-003-mystery-shopper.ts"

/**
 * Every case, in campaign order: three per department. The five starter
 * levels from the team's `cases` file are dd-001, dd-002, mc-001, mt-001 and
 * md-001. To add a case: write its file in this folder and list it here.
 */
export const CASES: CaseFile[] = [
  // Digital Deception (Beginner)
  parcelFee, // Level 1
  lockedAccount, // Level 2
  realCode, // genuine: Trust
  // Marketplace Crimes (Intermediate)
  rental, // Level 3
  consoleSteal,
  honestBuyer, // genuine: Trust
  // Identity Crisis (Intermediate)
  newNumber, // Verify
  grandparent, // Verify
  wrongNumber, // Ignore
  // The Money Trap (Advanced)
  taskJob, // Level 4
  investment,
  mysteryShopper,
  // Master Deception (Expert)
  supplier, // Level 5, Verify
  ceoRequest,
  bankInvestigator, // Verify
]

export function findCase(id: string | null | undefined): CaseFile | undefined {
  return id ? CASES.find((c) => c.id === id) : undefined
}
