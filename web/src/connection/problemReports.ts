import { createContext, useContext } from 'react'

/** Opens the form for reporting a problem; null where nobody can report one, as for spectators. */
export const ReportProblemContext = createContext<(() => void) | null>(null)

export function useReportProblem() {
  return useContext(ReportProblemContext)
}
