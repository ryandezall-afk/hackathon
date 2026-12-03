import type { Case } from "@/types/investigation.ts"

import parcelFee from "./case-001-parcel-fee.ts"

/** Every playable case, by id. Add a case by adding its file here. */
export const CASES: Record<string, Case> = {
  [parcelFee.id]: parcelFee,
}

export function getCase(id: string | null): Case | undefined {
  return id ? CASES[id] : undefined
}
