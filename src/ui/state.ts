import type { Outcome } from "./mock/adapter.ts"
import { CASES } from "./mock/cases.ts"
import { DEPARTMENTS } from "./mock/progression.ts"
import type {
  CaseFile,
  Decision,
  Department,
  DepartmentId,
  Progress,
} from "./model.ts"

export type Screen =
  "boot" | "hq" | "department" | "investigation" | "results" | "dossier"

export interface Investigation {
  caseId: string
  flagged: Set<string>
  inspected: Set<string>
  selected?: string
  verdictOpen: boolean
  verdict?: Decision
}

export interface UiState {
  screen: Screen
  progress: Progress
  returning: boolean
  departmentId?: DepartmentId
  investigation?: Investigation
  outcome?: Outcome
}

export function caseById(id: string): CaseFile {
  const found = CASES.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown case ${id}`)
  return found
}

export function departmentById(id: DepartmentId): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0]
}

export function casesIn(id: DepartmentId): CaseFile[] {
  return CASES.filter((c) => c.departmentId === id)
}
