import type { CaseFile } from "../../model.ts"
import parcelFee from "./dd-001-parcel-fee.ts"
import lockedAccount from "./dd-002-locked-account.ts"
import newNumber from "./ic-001-new-number.ts"
import rental from "./mc-001-rental.ts"
import consoleSteal from "./mc-002-console.ts"
import supplier from "./md-001-supplier.ts"
import taskJob from "./mt-001-task-job.ts"

/**
 * Every case, in campaign order. The five starter levels from the team's
 * `cases` file are dd-001, dd-002, mc-001, mt-001 and md-001; mc-002 and
 * ic-001 are extra cases so every department has at least one.
 * To add a case: write its file in this folder and list it here.
 */
export const CASES: CaseFile[] = [
  parcelFee, // Level 1, Basic
  lockedAccount, // Level 2, Easy
  rental, // Level 3, Intermediate
  consoleSteal,
  newNumber,
  taskJob, // Level 4, Hard
  supplier, // Level 5, Expert
]

export function findCase(id: string | null | undefined): CaseFile | undefined {
  return id ? CASES.find((c) => c.id === id) : undefined
}
